import type { DadosAstronomicos } from '../../types/astronomy';
import { horaCurta } from '../../utils/format';

interface Props {
  dados: DadosAstronomicos;
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex items-center justify-between border-b border-marinho-700 py-2 last:border-0">
      <span className="text-sm text-slate-400">{rotulo}</span>
      <span className="text-sm font-semibold text-slate-100">{valor}</span>
    </div>
  );
}

export default function AstronomyCard({ dados }: Props) {
  const { sol, lua } = dados;

  const textoNascer = sol.nascer ? horaCurta(sol.nascer) : '—';
  const textoPor = sol.por ? horaCurta(sol.por) : '—';

  const duracao =
    sol.diaPolar && !sol.nascer
      ? 'Noite polar'
      : sol.diaPolar
        ? 'Sol da meia-noite'
        : `${dados.horasDeLuz.toFixed(1).replace('.', ',')} h de luz`;

  const iluminacao = `${Math.round(lua.iluminacao * 100)}% iluminada`;

  return (
    <div className="rounded-xl border border-marinho-700 bg-marinho-800 p-6">
      <p className="text-sm text-slate-400">Astronomia</p>

      <div className="mt-3 flex items-center gap-3">
        <span className="text-4xl leading-none">{lua.icone}</span>
        <div>
          <p className="text-lg font-semibold text-slate-100">{lua.nomeFase}</p>
          <p className="text-xs text-slate-400">{iluminacao}</p>
        </div>
      </div>

      <div className="mt-4">
        <Linha rotulo="Nascer do sol" valor={textoNascer} />
        <Linha rotulo="Pôr do sol" valor={textoPor} />
        <Linha rotulo="Duração do dia" valor={duracao} />
        <Linha rotulo="Idade da lua" valor={`${lua.idadeDias.toFixed(1).replace('.', ',')} dias`} />
      </div>

      <p className="mt-4 text-xs text-slate-600">
        Calculado no dispositivo, sem consulta à internet. Precisão de poucos minutos.
        Não use para navegação.
      </p>
    </div>
  );
}