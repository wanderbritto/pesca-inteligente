// Lista dos próximos dias com o resumo do índice de pesca.

import type { Classificacao, ResumoDia } from '../../types';

interface Props {
  dias: ResumoDia[];
}

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const CORES_TEXTO: Record<Classificacao, string> = {
  favoravel: 'text-emerald-400',
  atencao: 'text-amber-400',
  desfavoravel: 'text-red-400',
};

const CORES_BARRA: Record<Classificacao, string> = {
  favoravel: 'bg-emerald-500',
  atencao: 'bg-amber-500',
  desfavoravel: 'bg-red-500',
};

/** "Hoje", "Amanhã" ou "Sáb". */
function rotuloDia(data: Date, posicao: number): string {
  if (posicao === 0) return 'Hoje';
  if (posicao === 1) return 'Amanhã';
  return DIAS_CURTOS[data.getDay()];
}

function dataCurta(data: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  }).format(data);
}

function graus(valor: number): string {
  return `${Math.round(valor)}°`;
}

export default function DailyList({ dias }: Props) {
  if (dias.length === 0) {
    return (
      <div className="rounded-xl border border-marinho-700 bg-marinho-800 p-6 text-sm text-slate-400">
        Sem previsão diária disponível.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-marinho-700 bg-marinho-800 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-2">
        <p className="text-sm font-semibold text-slate-200">Próximos dias</p>
        <p className="text-xs text-slate-500">
          Índice = média das horas de luz
        </p>
      </div>

      <div className="mt-2 divide-y divide-marinho-700">
        {dias.map((dia, i) => (
          <div key={dia.data.toISOString()} className="py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="w-14 shrink-0 text-sm font-semibold text-slate-200">
                  {rotuloDia(dia.data, i)}
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  {dataCurta(dia.data)}
                </span>
              </div>

              <div className="flex shrink-0 items-baseline gap-3">
                <span className="text-xs text-slate-400">
                  {graus(dia.tempMinima)} / {graus(dia.tempMaxima)}
                </span>
                <span className="text-xs text-slate-500">
                  {dia.probabilidadeChuva}% chuva
                </span>
                <span className={`w-8 text-right text-sm font-bold ${CORES_TEXTO[dia.classificacao]}`}>
                  {dia.indice}
                </span>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-marinho-900">
                <div
                  className={`h-full rounded-full ${CORES_BARRA[dia.classificacao]}`}
                  style={{ width: `${dia.indice}%` }}
                />
              </div>
              <span className="shrink-0 text-xs text-slate-500">
                {dia.horasFavoraveis}/{dia.horasDeLuz} h favoráveis
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Melhor horário:{' '}
              <span className="text-slate-300">
                {String(dia.melhorHora.getHours()).padStart(2, '0')}h
              </span>{' '}
              ({dia.melhorIndice})
              {dia.chuva > 0 && ` · ${dia.chuva.toFixed(1)} mm de chuva`}
              {dia.rajadaMaxima > 35 && ` · rajada até ${Math.round(dia.rajadaMaxima)} km/h`}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-3 px-2 text-xs text-slate-600">
        O primeiro e o último dia podem ter menos horas: a série começa na hora
        atual e termina no limite da previsão.
      </p>
    </div>
  );
}