// Serviço de clima: Open-Meteo.
// Responsabilidade única: buscar, validar e TRADUZIR a resposta bruta
// da API para os tipos do nosso domínio.

import { buscarJson } from '../core/httpClient';
import { CACHE_MINUTOS } from '../../config/app';
import type {
  CondicoesAtuais,
  Coordenada,
  PrevisaoHora,
  PrevisaoHoraria,
  ResultadoApi,
} from '../../types';

/** Formato exato devolvido pela Open-Meteo (nomes em inglês e snake_case). */
interface RespostaBruta {
  current: {
    time: string;
    /** Duração da janela de acumulação de `precipitation`, em segundos. */
    interval?: number;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    pressure_msl: number;
    cloud_cover: number;
    precipitation: number;
    rain: number;
    showers: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_gusts_10m: number;
    wind_direction_10m: number;
  };
  /** Janelas de 15 min. Irmão de `current`, não filho. */
  minutely_15?: {
    time: string[];
    precipitation: number[];
    weather_code: number[];
  };
}

const CAMPOS = [
  'temperature_2m',
  'apparent_temperature',
  'relative_humidity_2m',
  'pressure_msl',
  'cloud_cover',
  'precipitation',
  'rain',
  'showers',
  'weather_code',
  'wind_speed_10m',
  'wind_gusts_10m',
  'wind_direction_10m',
].join(',');

const CAMPOS_MINUTO = ['precipitation', 'weather_code'].join(',');

/** Quantas janelas de 15 min somam os próximos 60 minutos. */
const JANELAS_PROXIMA_HORA = 4;

/** Quantas janelas de 15 min pedimos à API. */
const JANELAS_PEDIDAS = 8;

// --- Chuva vista por outros modelos --------------------------------------
// O `best_match` erra chuva convectiva: a grade é de ~27 km e não existe
// pluviômetro em Vila Velha. Em 12/12/2026, com 100% de nuvens e 92% de
// umidade, ele devolvia 0,0 mm/h enquanto o ECMWF via 0,04 mm/h e código 51
// na mesma coordenada. Uma segunda consulta, só com a precipitação, resolve
// isso sem tocar na validação dos demais campos.

/** Modelos consultados além do padrão. */
const MODELOS_ALTERNATIVOS = ['ecmwf_ifs025', 'meteofrance_seamless'].join(',');

/** Resposta de uma consulta multi-modelo: `current` pode vir sufixado. */
interface RespostaBrutaModelos {
  current?: Record<string, unknown>;
}

/**
 * Valores numéricos de uma variável em `current`.
 * Aceita as duas formas que a Open-Meteo devolve: campo único
 * (`precipitation`) ou sufixado por modelo (`precipitation_ecmwf_ifs025`).
 * Assim não dependemos do nome exato de cada chave.
 */
function valoresPorPrefixo(
  objeto: Record<string, unknown>,
  prefixo: string,
): number[] {
  const valores: number[] = [];

  for (const [chave, valor] of Object.entries(objeto)) {
    if (typeof valor !== 'number') continue;
    if (chave !== prefixo && !chave.startsWith(`${prefixo}_`)) continue;
    valores.push(valor);
  }

  return valores;
}

/**
 * Chuva agora segundo os modelos alternativos, em mm/h.
 * Devolve `null` quando a consulta falha — o chamador mantém o valor padrão.
 */
async function buscarChuvaMultimodelo(
  local: Coordenada,
): Promise<number | null> {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${local.latitude}` +
    `&longitude=${local.longitude}` +
    '&current=precipitation' +
    `&models=${MODELOS_ALTERNATIVOS}` +
    '&timezone=America%2FSao_Paulo';

  const resultado = await buscarJson<RespostaBrutaModelos>(url, {
    minutosCache: CACHE_MINUTOS.condicoesAtuais,
  });

  if (!resultado.ok || !resultado.dados.current) {
    return null;
  }

  const chuvas = valoresPorPrefixo(resultado.dados.current, 'precipitation');

  if (chuvas.length === 0) {
    return null;
  }

  // A janela vem em `interval`, que também pode estar sufixado.
  // Sem ele, assume 900 s (15 min), o padrão do `current`.
  const intervalos = valoresPorPrefixo(resultado.dados.current, 'interval');
  const intervalo = intervalos.find((valor) => valor > 0) ?? 900;

  // Cada modelo devolve mm na janela: convertemos todos para mm/h.
  return Math.max(...chuvas) * (3600 / intervalo);
}

export async function buscarCondicoesAtuais(
  local: Coordenada,
): Promise<ResultadoApi<CondicoesAtuais>> {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${local.latitude}` +
    `&longitude=${local.longitude}` +
    `&current=${CAMPOS}` +
    `&minutely_15=${CAMPOS_MINUTO}` +
    `&forecast_minutely_15=${JANELAS_PEDIDAS}` +
    '&timezone=America%2FSao_Paulo';

  // As duas consultas saem juntas: se a multi-modelo falhar, devolve null e
  // seguimos com o `best_match` como antes.
  const [resultado, chuvaAlternativa] = await Promise.all([
    buscarJson<RespostaBruta>(url, {
      minutosCache: CACHE_MINUTOS.condicoesAtuais,
    }),
    buscarChuvaMultimodelo(local),
  ]);

  if (!resultado.ok) {
    return resultado;
  }

  const bruto = resultado.dados.current;

  if (!bruto || typeof bruto.temperature_2m !== 'number') {
    return {
      ok: false,
      erro: {
        tipo: 'dados',
        mensagem: 'O serviço de clima respondeu em formato inesperado.',
      },
    };
  }

  // `current.precipitation` vem acumulado na janela `interval` (900 s = 15 min),
  // enquanto `hourly.precipitation` vem em mm por hora. Normalizamos tudo para
  // mm/h para que o mesmo limiar de `avaliarChuva` valha nas duas origens.
  const intervalo = bruto.interval && bruto.interval > 0 ? bruto.interval : 900;
  const paraHora = (mm: number | undefined) => ((mm ?? 0) * 3600) / intervalo;

  const chuvaDoModeloPadrao = Math.max(
    paraHora(bruto.precipitation),
    paraHora((bruto.rain ?? 0) + (bruto.showers ?? 0)),
  );

  // O maior entre o modelo padrão e os alternativos: se algum vê chuva,
  // o app mostra chuva. Modelos concordando em zero mantém zero.
  const chuvaAgora =
    chuvaAlternativa !== null
      ? Math.max(chuvaDoModeloPadrao, chuvaAlternativa)
      : chuvaDoModeloPadrao;

  // Atenção: `minutely_15` é irmão de `current`, não filho dele.
  const minuto = resultado.dados.minutely_15;
  const janelas: number[] | undefined = minuto?.precipitation;

  const previsaoChuvaProximaHora = janelas
    ? janelas
        .slice(0, JANELAS_PROXIMA_HORA)
        .reduce((total: number, valor: number) => total + (valor ?? 0), 0)
    : 0;

  // Primeira janela de 15 min seca: quando a chuva deve parar.
  // Só faz sentido se estiver chovendo agora.
  let chuvaTerminaEm: Date | null = null;

  if (chuvaAgora > 0 && janelas && minuto?.time) {
    const indiceFim = janelas.findIndex((valor: number) => (valor ?? 0) === 0);
    const momento = indiceFim >= 0 ? minuto.time[indiceFim] : undefined;

    if (momento) {
      chuvaTerminaEm = new Date(momento);
    }
  }

  const dados: CondicoesAtuais = {
    temperatura: bruto.temperature_2m,
    sensacaoTermica: bruto.apparent_temperature,
    umidade: bruto.relative_humidity_2m,
    pressao: bruto.pressure_msl,
    coberturaNuvens: bruto.cloud_cover,
    // Já normalizado em mm/h, para bater com a previsão horária.
    precipitacao: chuvaAgora,
    codigoTempo: bruto.weather_code,
    chuvaAgora,
    previsaoChuvaProximaHora,
    chuvaTerminaEm,
    vento: {
      velocidade: bruto.wind_speed_10m,
      rajada: bruto.wind_gusts_10m,
      direcao: bruto.wind_direction_10m,
    },
    atualizadoEm: new Date(bruto.time),
  };

  return { ok: true, dados, origem: resultado.origem };
}

/** Formato bruto da série horária da Open-Meteo. */
interface RespostaBrutaHoraria {
  hourly: {
    time: string[];
    temperature_2m: number[];
    apparent_temperature: number[];
    relative_humidity_2m: number[];
    pressure_msl: number[];
    cloud_cover: number[];
    precipitation: number[];
    precipitation_probability: number[];
    weather_code: number[];
    wind_speed_10m: number[];
    wind_gusts_10m: number[];
    wind_direction_10m: number[];
  };
}

const CAMPOS_HORARIOS = [
  'temperature_2m',
  'apparent_temperature',
  'relative_humidity_2m',
  'pressure_msl',
  'cloud_cover',
  'precipitation',
  'precipitation_probability',
  'weather_code',
  'wind_speed_10m',
  'wind_gusts_10m',
  'wind_direction_10m',
].join(',');

/**
 * Busca a previsão horária a partir da hora atual.
 * Horas com dado faltante (null) são descartadas em vez de virar zero.
 */
export async function buscarPrevisaoHoraria(
  local: Coordenada,
  horas = 48,
): Promise<ResultadoApi<PrevisaoHoraria>> {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${local.latitude}` +
    `&longitude=${local.longitude}` +
    `&hourly=${CAMPOS_HORARIOS}` +
    `&forecast_hours=${horas}` +
    '&timezone=America%2FSao_Paulo';

  const resultado = await buscarJson<RespostaBrutaHoraria>(url, {
    minutosCache: CACHE_MINUTOS.previsaoHoraria,
  });

  if (!resultado.ok) {
    return resultado;
  }

  const bruto = resultado.dados.hourly;

  if (!bruto || !Array.isArray(bruto.time) || bruto.time.length === 0) {
    return {
      ok: false,
      erro: {
        tipo: 'dados',
        mensagem: 'O serviço de previsão respondeu em formato inesperado.',
      },
    };
  }

  const lista: PrevisaoHora[] = [];

  for (let i = 0; i < bruto.time.length; i += 1) {
    const temperatura = bruto.temperature_2m?.[i];

    // Lacunas existem: a Open-Meteo devolve null em horas que ainda não calculou.
    if (typeof temperatura !== 'number') {
      continue;
    }

    lista.push({
      hora: new Date(bruto.time[i]),
      temperatura,
      sensacaoTermica: bruto.apparent_temperature?.[i] ?? temperatura,
      umidade: bruto.relative_humidity_2m?.[i] ?? 0,
      pressao: bruto.pressure_msl?.[i] ?? 1013,
      coberturaNuvens: bruto.cloud_cover?.[i] ?? 0,
      precipitacao: bruto.precipitation?.[i] ?? 0,
      probabilidadeChuva: bruto.precipitation_probability?.[i] ?? 0,
      codigoTempo: bruto.weather_code?.[i] ?? 0,
      vento: {
        velocidade: bruto.wind_speed_10m?.[i] ?? 0,
        rajada: bruto.wind_gusts_10m?.[i] ?? 0,
        direcao: bruto.wind_direction_10m?.[i] ?? 0,
      },
    });
  }

  if (lista.length === 0) {
    return {
      ok: false,
      erro: {
        tipo: 'dados',
        mensagem: 'A previsão retornada veio sem nenhuma hora válida.',
      },
    };
  }

  return {
    ok: true,
    dados: { horas: lista, atualizadoEm: new Date() },
    origem: resultado.origem,
  };
}