// Faixa de correção manual do "está chovendo agora".
// O modelo erra chuva convectiva; o relato do usuário manda enquanto vale.
//
// Estrutura única de propósito: o mesmo conjunto de nós é renderizado nos
// dois estados, e só texto, classes e rótulos mudam. Alternar entre duas
// árvores diferentes na mesma posição é o que provoca o erro
// "removeChild ... is not a child of this node".

import { idadeEmMinutos, VALIDADE_MINUTOS } from '../../services/chuvaManual';
import type { IntensidadeManual, RelatoChuva } from '../../services/chuvaManual';

interface Props {
  relato: RelatoChuva | null;
  onReportar: (intensidade: IntensidadeManual) => void;
  onLimpar: () => void;
}

const ROTULO: Record<IntensidadeManual, string> = {
  garoa: 'Garoa relatada',
  chuva: 'Chuva relatada',
};

const BOTAO =
  'rounded-full border px-3 py-1.5 text-xs font-semibold transition ' +
  'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-turquesa-400';

export default function ChuvaManual({ relato, onReportar, onLimpar }: Props) {
  const ativo = relato !== null;
  const minutos = relato ? idadeEmMinutos(relato) : 0;
  const restam = Math.max(0, VALIDADE_MINUTOS - minutos);

  return (
    <div
      className={
        ativo
          ? 'rounded-vidro flex flex-wrap items-center justify-between gap-3 border border-amber-400/30 bg-amber-400/10 p-4'
          : 'vidro rounded-vidro flex flex-wrap items-center justify-between gap-3 p-4'
      }
    >
      <div className="min-w-0">
        <p
          className={
            ativo
              ? 'text-sm font-semibold text-amber-100'
              : 'text-sm font-semibold text-slate-100'
          }
        >
          {ativo ? 'Está chovendo aqui agora' : 'Está chovendo aí agora?'}
        </p>

        <p
          className={
            ativo
              ? 'mt-1 text-xs text-amber-200/70'
              : 'mt-1 text-xs text-slate-500'
          }
        >
          {ativo && relato
            ? `${ROTULO[relato.intensidade]} · ${relato.precipitacao
                .toFixed(1)
                .replace('.', ',')} mm/h · há ${minutos} min · vale por mais ${restam} min`
            : `O modelo usa grade de ~27 km e não tem pluviômetro na cidade. Seu relato tem prioridade sobre ele por ${VALIDADE_MINUTOS} minutos.`}
        </p>
      </div>

      <div className="flex shrink-0 gap-2">
        {ativo && relato ? (
          <>
            <button
              type="button"
              onClick={() =>
                onReportar(relato.intensidade === 'garoa' ? 'chuva' : 'garoa')
              }
              className={BOTAO}
            >
              {relato.intensidade === 'garoa' ? 'Na verdade, chuva' : 'Na verdade, garoa'}
            </button>
            <button type="button" onClick={onLimpar} className={BOTAO}>
              Não está chovendo
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => onReportar('garoa')} className={BOTAO}>
              Garoa
            </button>
            <button type="button" onClick={() => onReportar('chuva')} className={BOTAO}>
              Chuva
            </button>
          </>
        )}
      </div>
    </div>
  );
}