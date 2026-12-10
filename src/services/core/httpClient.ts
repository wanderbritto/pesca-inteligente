// Cliente HTTP central do Pesca Inteligente.
// Toda chamada externa do sistema passa por aqui.
// Não use fetch diretamente em componentes: centralize para ter cache,
// timeout e mensagens de erro consistentes.

import type { ErroApi, ResultadoApi } from '../../types/api';

/** Tempo máximo de espera por resposta, em milissegundos. */
const TIMEOUT_MS = 10000;

interface EntradaCache<T> {
  dados: T;
  expiraEm: number;
}

const cache = new Map<string, EntradaCache<unknown>>();

/** Esvazia o cache. Usado em testes e no botão "atualizar" das telas. */
export function limparCache(): void {
  cache.clear();
}

function erroRede(mensagem: string): ErroApi {
  return { tipo: 'rede', mensagem };
}

function erroPorStatus(status: number): ErroApi {
  if (status === 429) {
    return {
      tipo: 'limite',
      mensagem: 'Muitas consultas em pouco tempo. Aguarde um minuto e tente novamente.',
      statusHttp: status,
    };
  }

  if (status >= 500) {
    return {
      tipo: 'servidor',
      mensagem: 'O serviço de dados está instável no momento. Tente novamente em alguns minutos.',
      statusHttp: status,
    };
  }

  return {
    tipo: 'servidor',
    mensagem: 'Não foi possível obter os dados solicitados.',
    statusHttp: status,
  };
}

interface OpcoesRequisicao {
  /** Minutos que a resposta fica guardada. 0 desativa o cache. */
  minutosCache?: number;
}

/**
 * Busca um JSON e devolve sucesso ou falha, nunca lança exceção.
 * Verifique `ok` antes de acessar `dados` ou `erro`.
 */
export async function buscarJson<T>(
  url: string,
  opcoes: OpcoesRequisicao = {},
): Promise<ResultadoApi<T>> {
  const minutos = opcoes.minutosCache ?? 0;

  if (minutos > 0) {
    const guardado = cache.get(url) as EntradaCache<T> | undefined;

    if (guardado && guardado.expiraEm > Date.now()) {
      return { ok: true, dados: guardado.dados, origem: 'cache' };
    }

    if (guardado) {
      cache.delete(url);
    }
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIMEOUT_MS);

  let resposta: Response;

  try {
    resposta = await fetch(url, { signal: controlador.signal });
  } catch (causa) {
    clearTimeout(temporizador);

    if (causa instanceof DOMException && causa.name === 'AbortError') {
      return {
        ok: false,
        erro: erroRede('A consulta demorou demais para responder. Verifique sua conexão.'),
      };
    }

    return {
      ok: false,
      erro: erroRede('Não foi possível conectar. Verifique sua internet e tente novamente.'),
    };
  } finally {
    clearTimeout(temporizador);
  }

  if (!resposta.ok) {
    return { ok: false, erro: erroPorStatus(resposta.status) };
  }

  let dados: T;

  try {
    dados = (await resposta.json()) as T;
  } catch {
    return {
      ok: false,
      erro: {
        tipo: 'dados',
        mensagem: 'A resposta recebida veio em formato inesperado.',
      },
    };
  }

  if (dados === null || dados === undefined) {
    return {
      ok: false,
      erro: { tipo: 'dados', mensagem: 'A resposta recebida veio vazia.' },
    };
  }

  if (minutos > 0) {
    cache.set(url, { dados, expiraEm: Date.now() + minutos * 60_000 });
  }

  return { ok: true, dados, origem: 'rede' };
}