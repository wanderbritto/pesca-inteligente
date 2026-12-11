import type { Classificacao, IndicePesca } from '../../types';

interface Estilo {
  rotulo: string;
  texto: string;
  fundo: string;
  borda: string;
  barra: string;
}

const ESTILOS: Record<Classificacao, Estilo> = {
  favoravel: {
    rotulo: 'Favorável',
    texto: 'text-emerald-400',
    fundo: 'bg-emerald-950',
    borda: 'border-emerald-700',
    barra: 'bg-emerald-500',
  },
  atencao: {
    rotulo: 'Atenção',
    texto: 'text-amber-400',
    fundo: 'bg-amber-950',
    borda: 'border-amber-700',
    barra: 'bg-amber-500',
  },
  desfavoravel: {
    rotulo: 'Desfavorável',
    texto: 'text-red-400',
    fundo: 'bg-red-950',
    borda: 'border-red-800',
    barra: 'bg-red-500',
  },
};

interface Props {
  indice: IndicePesca;
  nomeLocal: string;
}

export default function ScoreCard({ indice, nomeLocal }: Props) {
  const estilo = ESTILOS[indice.classificacao];

  return (
    <div className="rounded-xl border border-marinho-700 bg-marinho-800 p-6">
      <p className="text-sm text-slate-400">Índice de pesca · {nomeLocal}</p>

      <div className="mt-2 flex items-end gap-4">
        <p className={`text-5xl font-bold ${estilo.texto}`}>{indice.pontuacao}</p>
        <span className="pb-2 text-sm text-slate-500">/ 100</span>

        <span
          className={`mb-2 ml-auto rounded-full border px-3 py-1 text-xs font-semibold ${estilo.borda} ${estilo.fundo} ${estilo.texto}`}
        >
          {estilo.rotulo}
        </span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-marinho-900">
        <div
          className={`h-full rounded-full ${estilo.barra}`}
          style={{ width: `${indice.pontuacao}%` }}
        />
      </div>

      <p className="mt-4 text-sm text-slate-300">{indice.resumo}</p>

            <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
        <span>Fator</span>
        <span>nota (50 = neutro)</span>
      </div>

      <div className="mt-2 space-y-3">
        {indice.fatores.map((fator) => {
          const percentual = Math.round(((fator.contribuicao + 1) / 2) * 100);

          return (
            <div key={fator.nome}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  {fator.nome}
                  <span className="ml-2 font-normal text-slate-500">
                    peso {Math.round(fator.peso * 100)}%
                  </span>
                </span>
                <span className="font-mono text-slate-300">nota {percentual}</span>
              </div>

              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-marinho-900">
                <div
                  className={`h-full rounded-full ${estilo.barra}`}
                  style={{ width: `${percentual}%` }}
                />
              </div>

              <p className="mt-1 text-xs text-slate-500">{fator.explicacao}</p>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-slate-500">
        A nota de cada fator vai de 0 a 100, onde 50 é neutro. O peso indica
        quanto o fator influencia o índice final — não é a nota dele.
      </p>
    </div>
  );
}