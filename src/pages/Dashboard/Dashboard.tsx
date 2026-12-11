import { useEffect, useState } from 'react';

import AstronomyCard from '../../components/cards/AstronomyCard';
import ScoreCard from '../../components/cards/ScoreCard';
import WeatherCard from '../../components/cards/WeatherCard';
import { LOCAL_PADRAO } from '../../config/app';
import { calcularAstronomia } from '../../services/astronomy/astronomia';
import { calcularIndice } from '../../services/score/calcularIndice';
import { buscarCondicoesAtuais } from '../../services/weather/openMeteo';
import type { CondicoesAtuais, ErroApi } from '../../types';

type Estado =
  | { fase: 'carregando' }
  | { fase: 'ok'; dados: CondicoesAtuais; origem: 'rede' | 'cache' }
  | { fase: 'erro'; erro: ErroApi };

export default function Dashboard() {
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' });

  useEffect(() => {
    let ativo = true;

    buscarCondicoesAtuais(LOCAL_PADRAO).then((resultado) => {
      if (!ativo) return;

      if (resultado.ok) {
        setEstado({ fase: 'ok', dados: resultado.dados, origem: resultado.origem });
      } else {
        setEstado({ fase: 'erro', erro: resultado.erro });
      }
    });

    return () => {
      ativo = false;
    };
  }, []);

  const astronomia = calcularAstronomia(new Date(), LOCAL_PADRAO);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-turquesa-400">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-400">
        Condições atuais para {LOCAL_PADRAO.nome}.
      </p>

      <div className="mt-6 grid max-w-4xl gap-4 lg:grid-cols-2">
        {estado.fase === 'carregando' && (
          <div className="rounded-xl bg-marinho-800 p-6 text-slate-400">
            Carregando condições...
          </div>
        )}

        {estado.fase === 'erro' && (
          <div className="rounded-xl border border-red-900 bg-red-950 p-6 lg:col-span-2">
            <p className="text-sm font-semibold text-red-300">
              Não foi possível carregar as condições
            </p>
            <p className="mt-1 text-sm text-red-200">{estado.erro.mensagem}</p>
          </div>
        )}

        {estado.fase === 'ok' && (
          <>
            <ScoreCard
              indice={calcularIndice(estado.dados, astronomia)}
              nomeLocal={LOCAL_PADRAO.nome}
            />
            <WeatherCard
              dados={estado.dados}
              origem={estado.origem}
              nomeLocal={LOCAL_PADRAO.nome}
            />
          </>
        )}

        <AstronomyCard dados={astronomia} />
      </div>
    </div>
  );
}