// Página Mapa: radar de chuva das últimas 2 horas sobre o ponto de pesca.
// Sem biblioteca de mapa: a RainViewer devolve a imagem já centrada nas
// coordenadas, e o limite da API pública (zoom 7) não pede navegação livre.

import RadarCard from '../../components/cards/RadarCard';
import ErrorBoundary from '../../components/ui/ErrorBoundary';
import EstadoCarregando from '../../components/ui/EstadoCarregando';
import EstadoErro from '../../components/ui/EstadoErro';
import { LOCAL_PADRAO } from '../../config/app';
import { useRadar } from '../../hooks/useRadar';
import { horaCurta } from '../../utils/format';

export default function FishingMap() {
  const { fase, dados, erro, atualizando, refazer } = useRadar();

  return (
    <div className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-turquesa-400">Mapa de Pesca</h1>
          <p className="mt-1 text-sm text-slate-400">
            Radar de chuva sobre {LOCAL_PADRAO.nome}.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {dados && (
            <p className="tabular text-xs text-slate-500">
              Atualizado às {horaCurta(dados.geradoEm)}
            </p>
          )}
          <button
            type="button"
            onClick={refazer}
            disabled={atualizando}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
          >
            {atualizando ? 'Atualizando…' : 'Atualizar'}
          </button>
        </div>
      </div>

      <div className="mt-6 max-w-2xl space-y-4">
        {fase === 'carregando' && <EstadoCarregando nomeLocal={LOCAL_PADRAO.nome} />}

        {fase === 'erro' && erro && !dados && (
          <EstadoErro erro={erro} onTentarNovamente={refazer} tentando={atualizando} />
        )}

        {erro && dados && (
          <EstadoErro
            erro={erro}
            onTentarNovamente={refazer}
            tentando={atualizando}
            compacto
          />
        )}

        {dados && (
          <ErrorBoundary rotulo="RadarCard">
            <RadarCard dados={dados} nomeLocal={LOCAL_PADRAO.nome} />
          </ErrorBoundary>
        )}

        <div className="rounded-vidro border border-white/10 bg-white/[0.03] p-4">
          <p className="text-micro uppercase text-slate-400">
            O que este radar não faz
          </p>
          <ul className="mt-2 space-y-1 text-xs text-slate-500">
            <li>
              · A API pública para no zoom 7: cerca de 290 km de janela e ~1,1 km
              por pixel.
            </li>
            <li>
              · Não há previsão futura pelo radar — apenas as últimas 2 horas, em
              passos de 10 min.
            </li>
            <li>
              · Chuva menor que a célula do radar pode não aparecer. Se estiver
              chovendo aí e o mapa estiver limpo, use o relato no Dashboard.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}