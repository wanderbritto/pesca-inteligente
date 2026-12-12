import { useEffect, useState } from 'react';

import DailyList from '../../components/cards/DailyList';
import ForecastChart from '../../components/charts/ForecastChart';
import { LOCAL_PADRAO } from '../../config/app';
import { calcularIndicesHorarios } from '../../services/score/previsaoIndice';
import { agruparPorDia } from '../../services/score/resumoDiario';
import { buscarPrevisaoHoraria } from '../../services/weather/openMeteo';
import type { ErroApi, PrevisaoHoraria } from '../../types';

/** A série cobre 7 dias; o gráfico mostra só as primeiras 48 h. */
const HORAS_SERIE = 168;
const HORAS_GRAFICO = 48;

type Estado =
  | { fase: 'carregando' }
  | { fase: 'ok'; previsao: PrevisaoHoraria }
  | { fase: 'erro'; erro: ErroApi };

export default function Forecast() {
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' });

  useEffect(() => {
    let ativo = true;

    buscarPrevisaoHoraria(LOCAL_PADRAO, HORAS_SERIE).then((resultado) => {
      if (!ativo) return;
      setEstado(
        resultado.ok
          ? { fase: 'ok', previsao: resultado.dados }
          : { fase: 'erro', erro: resultado.erro },
      );
    });

    return () => {
      ativo = false;
    };
  }, []);

  const todas =
    estado.fase === 'ok' ? calcularIndicesHorarios(estado.previsao, LOCAL_PADRAO) : [];

  const paraGrafico = todas.slice(0, HORAS_GRAFICO);
  const dias = agruparPorDia(todas);

  const pico = paraGrafico.reduce(
    (maior, j) => Math.max(maior, j.indice.pontuacao),
    0,
  );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-turquesa-400">Previsão</h1>
      <p className="mt-1 text-sm text-slate-400">
        Índice de pesca hora a hora em {LOCAL_PADRAO.nome}.
      </p>

      <div className="mt-6 max-w-4xl space-y-4">
        {estado.fase === 'carregando' && (
          <div className="rounded-xl bg-marinho-800 p-6 text-slate-400">
            Carregando previsão...
          </div>
        )}

        {estado.fase === 'erro' && (
          <div className="rounded-xl border border-red-900 bg-red-950 p-6">
            <p className="text-sm font-semibold text-red-300">
              Não foi possível carregar a previsão
            </p>
            <p className="mt-1 text-sm text-red-200">{estado.erro.mensagem}</p>
          </div>
        )}

        {estado.fase === 'ok' && (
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