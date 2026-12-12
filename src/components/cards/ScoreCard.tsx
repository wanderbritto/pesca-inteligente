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
    texto: 'text-emerald-300',
    fundo: 'bg-emerald-400/15',
    borda: 'border-emerald-400/30',
    barra: 'bg-emerald-400',
  },
  atencao: {
    rotulo: 'Atenção',
    texto: 'text-amber-300',
    fundo: 'bg-amber-400/15',
    borda: 'border-amber-400/30',
    barra: 'bg-amber-400',
  },
  desfavoravel: {
    rotulo: 'Desfavorável',
    texto: 'text-red-300',
    fundo: 'bg-red-400/15',
    borda: 'border-red-400/30',
    barra: 'bg-red-400',
  },
};

interface Props {
  indice: IndicePesca;
  nomeLocal: string;
}

export default function ScoreCard({ indice, nomeLocal }: Props) {
  const estilo = ESTILOS[indice.classificacao];

  return (
    <div className="vidro rounded-vidro p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-micro uppercase text-slate-400">Índice de pesca</p>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${estilo.borda} ${estilo.fundo} ${estilo.texto}`}
        >
          {estilo.rotulo}
        </span>
      </div>

      {/* Herói: o número é o motivo de a pessoa abrir o app. */}
      <div className="mt-1 flex items-baseline gap-2">
        <p className={`tabular text-indice font-bold leading-none ${estilo.texto}`}>
          {indice.pontuacao}
        </p>
        <span className="pb-2 text-sm text-slate-500">/ 100</span>
      </div>

      <p className="mt-1 text-sm text-slate-400">{nomeLocal}</p>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-500 ${estilo.barra}`}
          style={{ width: `${indice.pontuacao}%` }}
        />
      </div>

      <p className="mt-4 text-sm text-slate-200">{indice.resumo}</p>

      <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-4 text-xs text-slate-500">
        <span>Fator</span>
        <span>nota (50 = neutro)</span>
      </div>

      <div className="mt-3 space-y-3">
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
                <span className="tabular font-mono text-slate-300">
                  nota {percentual}
                </span>
              </div>

              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full ${estilo.barra}`}
                  style={{ width: `${percentual}%` }}
                />
              </div>

              <p className="mt-1 text-xs text-slate-400">{fator.explicacao}</p>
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