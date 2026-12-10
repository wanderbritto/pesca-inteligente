/** Tipos de falha possíveis numa chamada de API. */
export type TipoErroApi = 'rede' | 'servidor' | 'dados' | 'limite' | 'desconhecido';

/** Detalhes de uma falha. */
export interface ErroApi {
  tipo: TipoErroApi;
  /** Mensagem pronta para exibir ao usuário, em português. */
  mensagem: string;
  /** Código HTTP quando a falha veio do servidor. */
  statusHttp?: number;
}

/**
 * Resultado de uma chamada de API.
 * Use sempre verificando `ok` antes de acessar os dados.
 */
export type ResultadoApi<T> =
  | { ok: true; dados: T; origem: 'rede' | 'cache' }
  | { ok: false; erro: ErroApi };