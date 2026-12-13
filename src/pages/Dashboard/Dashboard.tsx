import { useCallback } from 'react';

import AstronomyCard from '../../components/cards/AstronomyCard';
import BestWindowCard from '../../components/cards/BestWindowCard';
import ScoreCard from '../../components/cards/ScoreCard';
import WeatherCard from '../../components/cards/WeatherCard';
import ChuvaManual from '../../components/ui/ChuvaManual';
import ErrorBoundary from '../../components/ui/ErrorBoundary';
import EstadoCarregando from '../../components/ui/EstadoCarregando';
import EstadoErro from '../../components/ui/EstadoErro';
import StatusDados from '../../components/ui/StatusDados';
import { LOCAL_PADRAO } from '../../config/app';
import { useChuvaManual } from '../../hooks/useChuvaManual';
import { useConsulta } from '../../hooks/useConsulta';
import { useOnline } from '../../hooks/useOnline';
import { calcularAstronomia } from '../../services/astronomy/astronomia';
import { aplicarRelato } from '../../services/chuvaManual';
import { calcularIndice } from '../../services/score/calcularIndice';
import { calcularIndicesHorarios, melhoresJanelas } from '../../services/score/previsaoIndice';
import {
  buscarCondicoesAtuais,
  buscarPrevisaoHoraria,
} from '../../services/weather/openMeteo';
import type { CondicoesAtuais, PrevisaoHoraria, ResultadoApi } from '../../types';

interface DadosDashboard {
  condicoes: CondicoesAtuais;
  origem: 'rede' | 'cache';
  /** A previsão pode falhar sem derrubar o resto da tela. */
  previsao: PrevisaoHoraria | null;
}

export default function Dashboard() {
  const online = useOnline();
  const { relato, reportar, limpar } = useChuvaManual();

  // Condições são obrigatórias; previsão é complementar.
  const carregar = useCallback(async (): Promise<ResultadoApi<DadosDashboard>> => {
    const [resultadoCondicoes, resultadoPrevisao] = await Promise.all([
      buscarCondicoesAtuais(LOCAL_PADRAO),
      buscarPrevisaoHoraria(LOCAL_PADRAO),
    ]);

    if (!resultadoCondicoes.ok) {
      return resultadoCondicoes;
    }

    return {
      ok: true,
      origem: resultadoCondicoes.origem,
      dados: {
        condicoes: resultadoCondicoes.dados,
        origem: resultadoCondicoes.origem,
        previsao: resultadoPrevisao.ok ? resultadoPrevisao.dados : null,
      },
    };
  }, []);

  const { fase, dados, erro, atualizando, refazer } = useConsulta(carregar);

  // A astronomia precisa ser do mesmo dia da medição: o índice usa
  // `atualizadoEm` para calcular a luz restante, e uma astronomia de
  // outro dia faz a conta cair no vazio.
  const referencia = dados?.condicoes.atualizadoEm ?? new Date();
  const astronomia = calcularAstronomia(referencia, LOCAL_PADRAO);

  // Relato manual tem prioridade sobre o modelo enquanto vale.
  const condicoesEfetivas = dados
    ? aplicarRelato(dados.condicoes, relato)
    : null;

  const janelas = dados?.previsao
    ? melhoresJanelas(calcularIndicesHorarios(dados.previsao, LOCAL_PADRAO))
    : [];

  return (
    <div className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-turquesa-400">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            Condições atuais para {LOCAL_PADRAO.nome}.
          </p>
        </div>

        {dados && (
          <StatusDados
            origem={dados.origem}
            atualizadoEm={dados.condicoes.atualizadoEm}
            significadoHora="medicao"
            atualizando={atualizando}
            online={online}
            onAtualizar={refazer}
          />
        )}
      </div>

      <div className="mt-6 max-w-4xl space-y-4">
        {!online && fase !== 'carregando' && (
          <div className="rounded-lg border border-amber-900 bg-amber-950 px-3 py-2 text-xs text-amber-200">
            Você está sem conexão. {dados ? 'Mostrando a última consulta salva.' : 'Conecte-se para ver as condições.'}
          </div>
        )}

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

        {/*
          Um ErrorBoundary por card: se um deles quebrar na renderização, os
          outros continuam na tela e a faixa mostra qual falhou. Sem isso, um
          erro de reconciliação (removeChild / <Text>) derruba o app inteiro.
        */}
        {dados && condicoesEfetivas && (
          <div className="grid gap-4 lg:grid-cols-2">
            <ErrorBoundary rotulo="ScoreCard">
              <ScoreCard
                indice={calcularIndice(condicoesEfetivas, astronomia, {
                  chuvaManual: relato !== null,
                })}
                nomeLocal={LOCAL_PADRAO.nome}
              />
            </ErrorBoundary>

            <ErrorBoundary rotulo="WeatherCard">
              <WeatherCard
                dados={dados.condicoes}
                origem={dados.origem}
                nomeLocal={LOCAL_PADRAO.nome}
              />
            </ErrorBoundary>

            <ErrorBoundary rotulo="BestWindowCard">
              <BestWindowCard
                janelas={janelas}
                totalHoras={dados.previsao?.horas.length ?? 0}
                nomeLocal={LOCAL_PADRAO.nome}
              />
            </ErrorBoundary>

            <ErrorBoundary rotulo="AstronomyCard">
              <AstronomyCard dados={astronomia} />
            </ErrorBoundary>
          </div>
        )}

        {fase !== 'carregando' && (
          <ErrorBoundary rotulo="ChuvaManual">
            <ChuvaManual relato={relato} onReportar={reportar} onLimpar={limpar} />
          </ErrorBoundary>
        )}

        {dados && !dados.previsao && (
          <p className="text-xs text-slate-500">
            A previsão horária não pôde ser carregada. O índice acima continua válido
            para o momento atual.{' '}
            <button
              type="button"
              onClick={refazer}
              className="underline transition hover:text-slate-300"
            >
              Tentar novamente
            </button>
          </p>
        )}
      </div>
    </div>
  );
}