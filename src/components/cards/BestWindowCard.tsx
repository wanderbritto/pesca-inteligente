// Card da melhor janela de pesca nas próximas 48 horas.
// Mostra o melhor horário em destaque e outros dois como alternativas.

import type { HoraComIndice } from '../../services/score/previsaoIndice';
import type { Classificacao } from '../../types';

interface Props {
  janelas: HoraComIndice[];
  totalHoras: number;
  nomeLocal: string;
}

// Nomes fixos em vez de Intl: `weekday` varia de formato e de idioma
// conforme o ambiente, e chegou a sair vazio em produção.
const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DIAS_LONGOS = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

function doisDigitos(valor: number): string {
  return String(valor).padStart(2, '0');
}

function dataCurta(data: Date): string {
  return `${doisDigitos(data.getDate())}/${doisDigitos(data.getMonth() + 1)}`;
}

/** Rótulo curto: "Sáb, 05h". */
function rotuloCurto(data: Date): string {
  return `${DIAS_CURTOS[data.getDay()]}, ${doisDigitos(data.getHours())}h`;
}

/** Rótulo completo: "Sábado, 14h de 12/12". */
function rotuloLongo(data: Date): string {
  return `${DIAS_LONGOS[data.getDay()]}, ${doisDigitos(data.getHours())}h de ${dataCurta(data)}`;
}

const CORES: Record<Classificacao, string> = {
  favoravel: 'text-emerald-300',
  atencao: 'text-amber-300',
  desfavoravel: 'text-red-300',
};

const FUNDOS: Record<Classificacao, string> = {
  favoravel: 'bg-emerald-400/10 border-emerald-400/25',
  atencao: 'bg-amber-400/10 border-amber-400/25',
  desfavoravel: 'bg-red-400/10 border-red-400/25',
};

const TEXTOS: Record<Classificacao, string> = {
  favoravel: 'Favorável',
  atencao: 'Atenção',
  desfavoravel: 'Desfavorável',
};

export default function BestWindowCard({
  janelas,
  totalHoras,
  nomeLocal,
}: Props) {
  if (janelas.length === 0) {
    return (
      <div className="vidro rounded-vidro p-6">
        <p className="text-sm font-semibold text-slate-100">Melhor janela</p>
        <p className="mt-2 text-sm text-slate-400">
          Sem previsão suficiente para recomendar um horário.
        </p>
      </div>
    );
  }

  const [melhor, ...alternativas] = janelas;

  return (
    <div className="vidro rounded-vidro p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-slate-100">
          Melhor janela · próximas {totalHoras} h
        </p>
        <span className="shrink-0 text-micro uppercase text-slate-500">
          {nomeLocal}
        </span>
      </div>

      <div
        className={`mt-4 rounded-xl border p-4 ${FUNDOS[melhor.indice.classificacao]}`}
      >
        <div className="flex items-end justify-between gap-3">
          <div>
            <p
              className={`tabular text-2xl font-bold ${CORES[melhor.indice.classificacao]}`}
            >
              {rotuloCurto(melhor.hora)}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              {rotuloLongo(melhor.hora)}
            </p>
          </div>
          <div className="text-right">
            <p
              className={`tabular text-2xl font-bold ${CORES[melhor.indice.classificacao]}`}
            >
              {melhor.indice.pontuacao}
            </p>
            <p className="text-xs text-slate-400">
              {TEXTOS[melhor.indice.classificacao]}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-200">{melhor.indice.resumo}</p>
      </div>

      {alternativas.length > 0 && (
        <div className="mt-4">
          <p className="text-micro uppercase text-slate-500">
            Também vale considerar
          </p>
          <div className="mt-2 space-y-2">
            {alternativas.map((janela) => (
              <div
                key={janela.hora.toISOString()}
                className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 px-3 py-2"
              >
                <span className="tabular text-sm text-slate-300">
                  {rotuloCurto(janela.hora)}
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className={`tabular text-sm font-semibold ${CORES[janela.indice.classificacao]}`}
                  >
                    {janela.indice.pontuacao}
                  </span>
                  <span className="text-xs text-slate-500">
                    {TEXTOS[janela.indice.classificacao]}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="mt-4 text-xs text-slate-500">
        Considera apenas horários entre o nascer e o pôr do sol. Janelas
        vizinhas são agrupadas para não repetir o mesmo horário.
      </p>
    </div>
  );
}