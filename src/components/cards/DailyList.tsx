// Lista dos próximos dias com o resumo do índice de pesca.

import type { Classificacao, ResumoDia } from '../../types';

interface Props {
  dias: ResumoDia[];
}

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** Acima deste acumulado o dia ganha o selo âmbar de chuva. */
const LIMIAR_CHUVA_DIA = 5;

const CORES_TEXTO: Record<Classificacao, string> = {
  favoravel: 'text-emerald-300',
  atencao: 'text-amber-300',
  desfavoravel: 'text-red-300',
};

const CORES_BARRA: Record<Classificacao, string> = {
  favoravel: 'bg-emerald-400',
  atencao: 'bg-amber-400',
  desfavoravel: 'bg-red-400',
};

/** Número com uma casa decimal e vírgula, como o resto do app. */
function umaCasa(valor: number): string {
  return valor.toFixed(1).replace('.', ',');
}

/** "Hoje", "Amanhã" ou "Sáb". */
function rotuloDia(data: Date, posicao: number): string {
  if (posicao === 0) return 'Hoje';
  if (posicao === 1) return 'Amanhã';
  return DIAS_CURTOS[data.getDay()];
}

function doisDigitos(valor: number): string {
  return String(valor).padStart(2, '0');
}

function dataCurta(data: Date): string {
  return `${doisDigitos(data.getDate())}/${doisDigitos(data.getMonth() + 1)}`;
}

function graus(valor: number): string {
  return `${Math.round(valor)}°`;
}

export default function DailyList({ dias }: Props) {
  if (dias.length === 0) {
    return (
      <div className="vidro rounded-vidro p-6 text-sm text-slate-400">
        Sem previsão diária disponível.
      </div>
    );
  }

  return (
    <div className="vidro rounded-vidro p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-2">
        <p className="text-sm font-semibold text-slate-100">Próximos dias</p>
        <p className="text-xs text-slate-500">Índice = média das horas de luz</p>
      </div>

      <div className="mt-2 divide-y divide-white/5">
        {dias.map((dia, i) => {
          const temIndice = dia.indice !== null;
          const estiloTexto = dia.classificacao
            ? CORES_TEXTO[dia.classificacao]
            : 'text-slate-500';
          const estiloBarra = dia.classificacao
            ? CORES_BARRA[dia.classificacao]
            : 'bg-slate-600';

          return (
            <div key={dia.data.toISOString()} className="py-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-baseline gap-2">
                  <span className="w-14 shrink-0 text-sm font-semibold text-slate-100">
                    {rotuloDia(dia.data, i)}
                  </span>
                  <span className="tabular shrink-0 text-xs text-slate-500">
                    {dataCurta(dia.data)}
                  </span>
                </div>

                <div className="flex shrink-0 items-baseline gap-3">
                  <span className="tabular text-xs text-slate-400">
                    {graus(dia.tempMinima)} / {graus(dia.tempMaxima)}
                  </span>
                  <span className="tabular text-xs text-slate-500">
                    {dia.probabilidadeChuva}% chuva
                  </span>
                  <span
                    className={`tabular w-8 text-right text-sm font-bold ${estiloTexto}`}
                  >
                    {temIndice ? dia.indice : '—'}
                  </span>
                </div>
              </div>

              {temIndice ? (
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full ${estiloBarra}`}
                      style={{ width: `${dia.indice}%` }}
                    />
                  </div>
                  <span className="tabular shrink-0 text-xs text-slate-500">
                    {dia.horasFavoraveis}/{dia.horasDeLuz} h favoráveis
                  </span>
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  Sem horas de luz restantes hoje — o índice volta amanhã, ao
                  amanhecer.
                </p>
              )}

              {dia.melhorHora && dia.melhorIndice !== null && (
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span>
                    Melhor horário:{' '}
                    <span className="tabular text-slate-300">
                      {doisDigitos(dia.melhorHora.getHours())}h
                    </span>{' '}
                    ({dia.melhorIndice})
                  </span>

                  {dia.rajadaMaxima > 35 && (
                    <span>· rajada até {Math.round(dia.rajadaMaxima)} km/h</span>
                  )}

                  {/* Acumulado do dia: o que decide se vale sair de casa.
                      A probabilidade na linha de cima não diz o volume. */}
                  {dia.chuva >= LIMIAR_CHUVA_DIA && (
                    <span className="tabular rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-amber-200">
                      {umaCasa(dia.chuva)} mm no dia
                    </span>
                  )}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-3 px-2 text-xs text-slate-500">
        O primeiro e o último dia podem ter menos horas: a série começa na hora
        atual e termina no limite da previsão.
      </p>
    </div>
  );
}