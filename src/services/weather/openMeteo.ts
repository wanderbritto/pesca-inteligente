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
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    pressure_msl: number;
    cloud_cover: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_gusts_10m: number;
    wind_direction_10m: number;
  };
}

const CAMPOS = [
  'temperature_2m',
  'apparent_temperature',
  'relative_humidity_2m',
  'pressure_msl',
  'cloud_cover',
  'precipitation',
  'weather_code',
  'wind_speed_10m',
  'wind_gusts_10m',
  'wind_direction_10m',
].join(',');

export async function buscarCondicoesAtuais(
  local: Coordenada,
): Promise<ResultadoApi<CondicoesAtuais>> {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${local.latitude}` +
    `&longitude=${local.longitude}` +
    `&current=${CAMPOS}` +
    '&timezone=America%2FSao_Paulo';

  const resultado = await buscarJson<RespostaBruta>(url, {
    minutosCache: CACHE_MINUTOS.condicoesAtuais,
  });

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

  const dados: CondicoesAtuais = {
    temperatura: bruto.temperature_2m,
    sensacaoTermica: bruto.apparent_temperature,
    umidade: bruto.relative_humidity_2m,
    pressao: bruto.pressure_msl,
    coberturaNuvens: bruto.cloud_cover,
    precipitacao: bruto.precipitation,
    codigoTempo: bruto.weather_code,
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