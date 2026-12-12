import { useCallback } from 'react';

import DailyList from '../../components/cards/DailyList';
import ForecastChart from '../../components/charts/ForecastChart';
import EstadoCarregando from '../../components/ui/EstadoCarregando';
import EstadoErro from '../../components/ui/EstadoErro';
import StatusDados from '../../components/ui/StatusDados';
import { LOCAL_PADRAO } from '../../config/app';
import { useConsulta } from '../../hooks/useConsulta';
import { useOnline } from '../../hooks/useOnline';
import { calcularIndicesHorarios } from '../../services/score/previsaoIndice';
import { agruparPorDia } from '../../services/score/resumoDiario';
import { buscarPrevisaoHoraria } from '../../services/weather/openMeteo';
import type { PrevisaoHoraria, ResultadoApi } from '../../types';

/** A série cobre 7 dias; o gráfico mostra só as primeiras 48 h. */
const HORAS_SERIE = 168;
const HORAS_GRAFICO = 48;

export default function Forecast() {
  const online = useOnline();

  const carregar = useCallback(
    (): Promise<ResultadoApi<PrevisaoHoraria>> =>
      buscarPrevisaoHoraria(LOCAL_PADRAO, HORAS_SERIE),
    [],
  );

  const { fase, dados, origem, erro, atualizando, refazer } = useConsulta(carregar);

  const todas = dados ? calcularIndicesHorarios(dados, LOCAL_PADRAO) : [];
  const paraGrafico = todas.slice(0, HORAS_GRAFICO);
  const dias = agruparPorDia(todas);

  const pico = paraGrafico.reduce((maior, j) => Math.max(maior, j.indice.pontuacao), 0);

  return (
    <div className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-turquesa-400">Previsão</h1>
          <p className="mt-1 text-sm text-slate-400">
            Índice de pesca hora a hora em {LOCAL_PADRAO.nome}.
          </p>
        </div>

        {dados && origem && (
          <StatusDados
            origem={origem}
            atualizadoEm={dados.atualizadoEm}
            atualizando={atualizando}
            online={online}
            onAtualizar={refazer}
          />
        )}
      </div>

      <div className="mt-6 max-w-4xl space-y-4">
        {!online && fase !== 'carregando' && (
          <div className="rounded-lg border border-amber-900 bg-amber-950 px-3 py-2 text-xs text-amber-200">
            Você está sem conexão.{' '}
            {dados
              ? 'Mostrando a última previsão salva.'
              : 'Conecte-se para carregar a previsão.'}
          </div>
        )}

        {fase === 'carregando' && (
          <EstadoCarregando nomeLocal={LOCAL_PADRAO.nome} blocos={2} />
        )}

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
          <>
            <ForecastChart janelas={paraGrafico} />
            <p className="text-xs text-slate-500">
              Pico de {pico} pontos nas próximas {paraGrafico.length} horas.
              Calculado com os mesmos pesos do índice atual.
            </p>
            <DailyList dias={dias.slice(0, 7)} />
          </>
        )}
      </div>
    </div>
  );
}