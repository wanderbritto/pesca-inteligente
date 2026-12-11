// Card da melhor janela de pesca nas próximas 48 horas.
// Mostra o melhor horário em destaque e outros dois como alternativas.

import type { HoraComIndice } from '../../services/score/previsaoIndice';
import type { Classificacao } from '../../types';

interface Props {
  janelas: HoraComIndice[];
  totalHoras: number;
  nomeLocal: string;
}

/** Rótulo curto: "Sáb, 05h". */
function rotuloCurto(data: Date): string {
  const dia = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
    .format(data)
    .replace('.', '');
  const hora = String(data.getHours()).padStart(2, '0');
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)}, ${hora}h`;
}

/** Rótulo completo: "Sábado, 14h de 12/12". */
function rotuloLongo(data: Date): string {
  const dia = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(data);
  const diaMes = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  }).format(data);
  const hora = String(data.getHours()).padStart(2, '0');
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)}, ${hora}h de ${diaMes}`;
}

const CORES: Record<Classificacao, string> = {
  favoravel: 'text-emerald-400',
  atencao: 'text-amber-400',
  desfavoravel: 'text-red-400',
};

const FUNDOS: Record<Classificacao, string> = {
  favoravel: 'bg-emerald-950 border-emerald-900',
  atencao: 'bg-amber-950 border-amber-900',
  desfavoravel: 'bg-red-950 border-red-900',
};

const TEXTOS: Record<Classificacao, string> = {
  favoravel: 'Favorável',
  atencao: 'Atenção',
  desfavoravel: 'Desfavorável',
};

export default function BestWindowCard({ janelas, totalHoras, nomeLocal }: Props) {
  if (janelas.length === 0) {
    return (
      <div className="rounded-xl border border-marinho-700 bg-marinho-800 p-6">
        <p className="text-sm font-semibold text-slate-200">Melhor janela</p>
        <p className="mt-2 text-sm text-slate-400">
          Sem previsão suficiente para recomendar um horário.
        </p>
      </div>
    );
  }

  const [melhor, ...alternativas] = janelas;

  return (
    <div className="rounded-xl border border-marinho-700 bg-marinho-800 p-6">
      <p className="text-sm font-semibold text-slate-200">
        Melhor janela · próximas {totalHoras} h
      </p>
      <p className="mt-1 text-xs text-slate-500">{nomeLocal}</p>

      <div className={`mt-4 rounded-lg border p-4 ${FUNDOS[melhor.indice.classificacao]}`}>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className={`text-2xl font-bold ${CORES[melhor.indice.classificacao]}`}>
              {rotuloCurto(melhor.hora)}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              {rotuloLongo(melhor.hora)}
            </p>
          </div>
          <div className="text-right">
            <p className={`text-2xl font-bold ${CORES[melhor.indice.classificacao]}`}>
              {melhor.indice.pontuacao}
            </p>
            <p className="text-xs text-slate-400">
              {TEXTOS[melhor.indice.classificacao]}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-300">{melhor.indice.resumo}</p>
      </div>

      {alternativas.length > 0 && (
        <div className="mt-4">
          <p className="text-xs text-slate-500">Também vale considerar</p>
          <div className="mt-2 space-y-2">
            {alternativas.map((janela) => (
              <div
                key={janela.hora.toISOString()}
                className="flex items-center justify-between rounded-lg bg-marinho-900 px-3 py-2"
              >
                <span className="text-sm text-slate-300">{rotuloCurto(janela.hora)}</span>
                <span className="flex items-center gap-2">
                  <span className={`text-sm font-semibold ${CORES[janela.indice.classificacao]}`}>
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

      <p className="mt-4 text-xs text-slate-600">
        Índice calculado hora a hora com os mesmos pesos do card principal.
        Janelas vizinhas são agrupadas para não repetir o mesmo horário.
      </p>
    </div>
  );
}