// Origem dos dados exibidos: ao vivo ou do cache, com botão de atualizar.
// O horário precisa dizer O QUE foi medido: a Open-Meteo devolve o instante da
// medição (hora cheia), enquanto a previsão usa o instante da nossa consulta.

interface Props {
  origem: 'rede' | 'cache';
  atualizadoEm: Date;
  atualizando?: boolean;
  online: boolean;
  onAtualizar: () => void;
  /** 'medicao' quando o horário vem da API; 'consulta' quando é gerado aqui. */
  significadoHora?: 'medicao' | 'consulta';
}

function horaCurta(data: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(data);
}

export default function StatusDados({
  origem,
  atualizadoEm,
  atualizando,
  online,
  onAtualizar,
  significadoHora = 'consulta',
}: Props) {
  const doCache = origem === 'cache';
  const prefixo = significadoHora === 'medicao' ? 'medido às' : 'consultado às';

  return (
    <div className="flex flex-wrap items-center gap-3 text-xs">
      <span className="flex items-center gap-1.5 text-slate-400">
        <span
          className={`inline-block h-2 w-2 rounded-full ${
            !online ? 'bg-slate-500' : doCache ? 'bg-amber-400' : 'bg-emerald-400'
          }`}
        />
        {!online ? (
          <span className="text-amber-300">Sem internet</span>
        ) : doCache ? (
          <span className="text-amber-300">Do cache</span>
        ) : (
          <span className="text-emerald-300">Ao vivo</span>
        )}
        <span className="text-slate-500">
          · {prefixo} {horaCurta(atualizadoEm)}
        </span>
      </span>

      <button
        type="button"
        onClick={onAtualizar}
        disabled={atualizando || !online}
        className="rounded-md border border-marinho-600 px-2 py-1 font-semibold text-slate-300 transition hover:bg-marinho-800 disabled:cursor-not-allowed disabled:opacity-40"
        title={!online ? 'Sem conexão para atualizar' : 'Buscar dados novos'}
      >
        {atualizando ? 'Atualizando...' : 'Atualizar'}
      </button>
    </div>
  );
}