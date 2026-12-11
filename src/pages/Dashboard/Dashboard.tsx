import { useEffect, useState } from 'react';

import AstronomyCard from '../../components/cards/AstronomyCard';
import BestWindowCard from '../../components/cards/BestWindowCard';
import ScoreCard from '../../components/cards/ScoreCard';
import WeatherCard from '../../components/cards/WeatherCard';
import { LOCAL_PADRAO } from '../../config/app';
import { calcularAstronomia } from '../../services/astronomy/astronomia';
import { calcularIndice } from '../../services/score/calcularIndice';
import {
  calcularIndicesHorarios,
  melhoresJanelas,
} from '../../services/score/previsaoIndice';
import {
  buscarCondicoesAtuais,
  buscarPrevisaoHoraria,
} from '../../services/weather/openMeteo';
import type { CondicoesAtuais, ErroApi, PrevisaoHoraria } from '../../types';

type Estado = { fase: 'carregando' } | { fase: 'pronto' } | { fase: 'erro'; erro: ErroApi };

export default function Dashboard() {
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' });
  const [condicoes, setCondicoes] = useState<CondicoesAtuais | null>(null);
  const [origem, setOrigem] = useState<'rede' | 'cache'>('rede');
  const [previsao, setPrevisao] = useState<PrevisaoHoraria | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      const [resultadoCondicoes, resultadoPrevisao] = await Promise.all([
        buscarCondicoesAtuais(LOCAL_PADRAO),
        buscarPrevisaoHoraria(LOCAL_PADRAO),
      ]);

      if (!ativo) return;

      if (!resultadoCondicoes.ok) {
        setEstado({ fase: 'erro', erro: resultadoCondicoes.erro });
        return;
      }

      setCondicoes(resultadoCondicoes.dados);
      setOrigem(resultadoCondicoes.origem);
      setPrevisao(resultadoPrevisao.ok ? resultadoPrevisao.dados : null);
      setEstado({ fase: 'pronto' });
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, []);

  const astronomia = calcularAstronomia(new Date(), LOCAL_PADRAO);

  const janelas = previsao
    ? melhoresJanelas(calcularIndicesHorarios(previsao, LOCAL_PADRAO))
    : [];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-turquesa-400">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-400">
        Condições atuais para {LOCAL_PADRAO.nome}.
      </p>

      {estado.fase === 'carregando' && (
        <div className="mt-6 max-w-4xl rounded-xl bg-marinho-800 p-6 text-slate-400">
          Carregando condições...
        </div>
      )}

      {estado.fase === 'erro' && (
        <div className="mt-6 max-w-4xl rounded-xl border border-red-900 bg-red-950 p-6">
          <p className="text-sm font-semibold text-red-300">
            Não foi possível carregar as condições
          </p>
          <p className="mt-1 text-sm text-red-200">{estado.erro.mensagem}</p>
        </div>
      )}

      {estado.fase === 'pronto' && condicoes && (
        <div className="mt-6 grid max-w-4xl gap-4 lg:grid-cols-2">
          <ScoreCard
            indice={calcularIndice(condicoes, astronomia)}
            nomeLocal={LOCAL_PADRAO.nome}
          />
          <WeatherCard
            dados={condicoes}
            origem={origem}
            nomeLocal={LOCAL_PADRAO.nome}
          />
          <BestWindowCard
            janelas={janelas}
            totalHoras={previsao?.horas.length ?? 0}
            nomeLocal={LOCAL_PADRAO.nome}
          />
          <AstronomyCard dados={astronomia} />
        </div>
      )}
    </div>
  );
}