// Faixa de correção manual do "está chovendo agora".
// O modelo erra chuva convectiva; o relato do usuário manda enquanto vale.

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

const ESTILO_BOTAO =
  'rounded-full border px-3 py-1.5 text-xs font-semibold transition ' +
  'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-turquesa-400';

export default function ChuvaManual({ relato, onReportar, onLimpar }: Props) {
  if (!relato) {
    return (
      <div className="vidro rounded-vidro flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-100">
            Está chovendo aí agora?
          </p>
          <p className="mt-1 text-xs text-slate-500">
            O modelo usa grade de ~27 km e não tem pluviômetro na cidade. Seu
            relato tem prioridade sobre ele por {VALIDADE_MINUTOS} minutos.
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => onReportar('garoa')} className={ESTILO_BOTAO}>
            Garoa
          </button>
          <button type="button" onClick={() => onReportar('chuva')} className={ESTILO_BOTAO}>
            Chuva
          </button>
        </div>
      </div>
    );
  }

  const minutos = idadeEmMinutos(relato);
  const restam = Math.max(0, VALIDADE_MINUTOS - minutos);

  return (
    <div className="rounded-vidro flex flex-wrap items-center justify-between gap-3 border border-amber-400/30 bg-amber-400/10 p-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-amber-100">
          {ROTULO[relato.intensidade]}
        </p>
        <p className="mt-1 text-xs text-amber-200/70">
          {relato.precipitacao.toFixed(1).replace('.', ',')} mm/h · há {minutos}{' '}
          min · vale por mais {restam} min
        </p>
      </div>

      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => onReportar(relato.intensidade === 'garoa' ? 'chuva' : 'garoa')}
          className={ESTILO_BOTAO}
        >
          {relato.intensidade === 'garoa' ? 'Na verdade, chuva' : 'Na verdade, garoa'}
        </button>
        <button
          type="button"
          onClick={onLimpar}
          className={ESTILO_BOTAO}
        >
          Não está chovendo
        </button>
      </div>
    </div>
  );
}