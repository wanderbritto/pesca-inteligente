// Erro de consulta com explicação e botão de tentar novamente.
// Cada tipo de falha tem um texto próprio: "sem internet" e "servidor fora"
// exigem ações diferentes do usuário.

import type { ErroApi, TipoErroApi } from '../../types';

interface Props {
  erro: ErroApi;
  onTentarNovamente: () => void;
  tentando?: boolean;
  /** Erro parcial: os dados antigos continuam na tela abaixo. */
  compacto?: boolean;
}

const TITULOS: Record<TipoErroApi, string> = {
  rede: 'Sem conexão',
  servidor: 'Serviço indisponível',
  dados: 'Resposta inesperada',
  limite: 'Muitas consultas seguidas',
  desconhecido: 'Algo deu errado',
};

const DICAS: Record<TipoErroApi, string> = {
  rede: 'Verifique se o aparelho está com internet e tente de novo.',
  servidor: 'A fonte de dados está instável. Costuma normalizar em alguns minutos.',
  dados: 'A fonte respondeu em formato diferente do esperado. Tente novamente.',
  limite: 'Aguarde cerca de um minuto antes de consultar de novo.',
  desconhecido: 'Tente novamente. Se persistir, recarregue a página.',
};

export default function EstadoErro({ erro, onTentarNovamente, tentando, compacto }: Props) {
  const titulo = TITULOS[erro.tipo] ?? TITULOS.desconhecido;
  const dica = DICAS[erro.tipo] ?? DICAS.desconhecido;

  if (compacto) {
    return (
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-900 bg-amber-950 px-3 py-2"
        role="status"
      >
        <p className="text-xs text-amber-200">
          <span className="font-semibold">{titulo}:</span> {erro.mensagem} Os dados
          abaixo são da última consulta bem-sucedida.
        </p>
        <button
          type="button"
          onClick={onTentarNovamente}
          disabled={tentando}
          className="shrink-0 rounded-md border border-amber-700 px-2 py-1 text-xs font-semibold text-amber-200 transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {tentando ? 'Tentando...' : 'Tentar novamente'}
        </button>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border border-red-900 bg-red-950 p-6"
      role="alert"
      aria-live="assertive"
    >
      <p className="text-sm font-semibold text-red-300">{titulo}</p>
      <p className="mt-1 text-sm text-red-200">{erro.mensagem}</p>
      <p className="mt-2 text-xs text-red-300/80">{dica}</p>

      {typeof erro.statusHttp === 'number' && (
        <p className="mt-1 text-xs text-red-400/70">Código HTTP {erro.statusHttp}</p>
      )}

      <button
        type="button"
        onClick={onTentarNovamente}
        disabled={tentando}
        className="mt-4 rounded-lg bg-red-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {tentando ? 'Tentando...' : 'Tentar novamente'}
      </button>
    </div>
  );
}