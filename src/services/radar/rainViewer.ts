// Serviço de radar: RainViewer API pública.
// Responsabilidade única: buscar o manifesto, validar e montar as URLs
// das imagens de radar já centradas no ponto.

import { buscarJson } from '../core/httpClient';
import type { Coordenada, ResultadoApi } from '../../types';

const URL_MANIFESTO = 'https://api.rainviewer.com/public/weather-maps.json';

/** A API pública limita o zoom a 7. Acima disso ela devolve erro. */
const ZOOM = 7;
/** Lado da imagem em pixels. 256 é o único tamanho pequeno documentado. */
const TAMANHO = 256;
/**
 * Esquema de cores 4 (verde → amarelo → vermelho): o de maior contraste
 * sobre fundo escuro, que é o caso do app.
 */
const ESQUEMA_DE_CORES = 4;
/** options = {smooth}_{snow}. Suaviza o eco; neve não se aplica ao Brasil. */
const OPCOES = '1_0';

/** Espera no máximo isto antes de trocar por cache. */
const MINUTOS_CACHE = 5;

interface FrameBruto {
  /** Momento do frame, em segundos Unix (UTC). */
  time: number;
  /** Caminho base daquele frame, ex: /v2/radar/a6ec1044a4c4 */
  path: string;
}

interface RespostaBruta {
  version?: string;
  generated?: number;
  host?: string;
  radar?: {
    past?: FrameBruto[];
    nowcast?: FrameBruto[];
  };
}

export interface FrameRadar {
  momento: Date;
  /** URL completa do PNG, já com as coordenadas embutidas. */
  url: string;
}

export interface DadosRadar {
  frames: FrameRadar[];
  /** Quando a RainViewer gerou o manifesto. */
  geradoEm: Date;
  /** Frame mais recente. `null` quando não há nenhum. */
  atual: FrameRadar | null;
}

/**
 * Monta a URL de um frame.
 * Usa o endpoint por coordenada (`/{lat}/{lon}/`), que dispensa a conta de
 * projeção Mercator que o formato `/{z}/{x}/{y}/` exigiria.
 * A documentação pede ponto decimal explícito — `toFixed` garante isso.
 */
function urlDoFrame(host: string, path: string, local: Coordenada): string {
  const lat = local.latitude.toFixed(4);
  const lon = local.longitude.toFixed(4);

  return `${host}${path}/${TAMANHO}/${ZOOM}/${lat}/${lon}/${ESQUEMA_DE_CORES}/${OPCOES}.png`;
}

/** Host só é aceito se for https — evita montar imagem sobre http. */
function hostValido(host: unknown): host is string {
  return typeof host === 'string' && host.startsWith('https://');
}

function pathValido(path: unknown): path is string {
  return typeof path === 'string' && path.startsWith('/');
}

export async function buscarRadar(
  local: Coordenada,
): Promise<ResultadoApi<DadosRadar>> {
  const resultado = await buscarJson<RespostaBruta>(URL_MANIFESTO, {
    minutosCache: MINUTOS_CACHE,
  });

  if (!resultado.ok) {
    return resultado;
  }

  const bruto = resultado.dados;

  if (!hostValido(bruto.host)) {
    return {
      ok: false,
      erro: {
        tipo: 'dados',
        mensagem: 'O serviço de radar respondeu sem um host de imagens válido.',
      },
    };
  }

  const passado = bruto.radar?.past;

  if (!Array.isArray(passado) || passado.length === 0) {
    return {
      ok: false,
      erro: {
        tipo: 'dados',
        mensagem: 'O serviço de radar não retornou nenhum frame.',
      },
    };
  }

  const frames: FrameRadar[] = [];

  for (const frame of passado) {
    if (typeof frame.time !== 'number' || !pathValido(frame.path)) {
      continue;
    }

    frames.push({
      // `time` vem em segundos; Date espera milissegundos.
      momento: new Date(frame.time * 1000),
      url: urlDoFrame(bruto.host, frame.path, local),
    });
  }

  if (frames.length === 0) {
    return {
      ok: false,
      erro: {
        tipo: 'dados',
        mensagem: 'Nenhum frame de radar pôde ser montado.',
      },
    };
  }

  // A ordem da API é cronológica, mas ordenar garante a animação crescente.
  frames.sort((a, b) => a.momento.getTime() - b.momento.getTime());

  return {
    ok: true,
    origem: resultado.origem,
    dados: {
      frames,
      geradoEm: bruto.generated
        ? new Date(bruto.generated * 1000)
        : new Date(),
      atual: frames[frames.length - 1],
    },
  };
}