// Serviço de clima: Open-Meteo.
// Responsabilidade única: buscar, validar e TRADUZIR a resposta bruta
// da API para o tipo CondicoesAtuais do nosso domínio.

import { buscarJson } from '../core/httpClient';
import { CACHE_MINUTOS } from '../../config/app';
import type { CondicoesAtuais, Coordenada, ResultadoApi } from '../../types';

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