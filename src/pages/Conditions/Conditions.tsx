import { useCallback, useEffect, useState } from 'react';

import { LOCAL_PADRAO } from '../../config/app';
import { limparCache } from '../../services/core/httpClient';
import { buscarCondicoesAtuais } from '../../services/weather/openMeteo';
import { grausParaRumo, horaCurta, umaCasa } from '../../utils/format';
import { descricaoTempo } from '../../utils/weatherCode';
import type { CondicoesAtuais, ErroApi } from '../../types';

type Estado =
  | { fase: 'carregando' }
  | { fase: 'ok'; dados: CondicoesAtuais; origem: 'rede' | 'cache' }
  | { fase: 'erro'; erro: ErroApi };

interface LinhaProps {
  rotulo: string;
  valor: string;
  detalhe?: string;
}

function Linha({ rotulo, valor, detalhe }: LinhaProps) {
  return (
    <div className="flex items-center justify-between border-b border-marinho-700 py-3 last:border-0">
      <div>
        <p className="text-sm text-slate-300">{rotulo}</p>
        {detalhe && <p className="text-xs text-slate-500">{detalhe}</p>}
      </div>
      <p className="text-sm font-semibold text-slate-100">{valor}</p>
    </div>
  );
}

export default function Conditions() {
  const [estado, setEstado] = useState<Estado>({ fase: 'carregando' });

  const carregar = useCallback((ignorarCache = false) => {
    if (ignorarCache) limparCache();
    setEstado({ fase: 'carregando' });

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

  useEffect(() => {
    carregar();
  }, [carregar]);

  const tempo =
    estado.fase === 'ok' ? descricaoTempo(estado.dados.codigoTempo) : null;

  return (
    <div className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-turquesa-400">Condições</h1>
          <p className="mt-1 text-sm text-slate-400">
            Detalhamento das condições ambientais em {LOCAL_PADRAO.nome}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => carregar(true)}
          className="rounded-lg bg-marinho-700 px-4 py-2 text-sm font-semibold text-turquesa-400 transition hover:bg-marinho-600"
        >
          Atualizar
        </button>
      </div>

      <div className="mt-6 max-w-2xl">
        {estado.fase === 'carregando' && (
          <div className="rounded-xl bg-marinho-800 p-6 text-slate-400">
            Carregando condições...
          </div>
        )}

        {estado.fase === 'erro' && (
          <div className="rounded-xl border border-red-900 bg-red-950 p-6">
            <p className="text-sm font-semibold text-red-300">
              Não foi possível carregar as condições
            </p>
            <p className="mt-1 text-sm text-red-200">{estado.erro.mensagem}</p>
          </div>
        )}

        {estado.fase === 'ok' && (
          <div className="rounded-xl border border-marinho-700 bg-marinho-800 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-3xl font-bold text-turquesa-400">
                  {umaCasa(estado.dados.temperatura)} °C
                </p>
                <p className="mt-1 text-sm text-slate-300">
                  {tempo?.icone} {tempo?.texto} · sensação de{' '}
                  {umaCasa(estado.dados.sensacaoTermica)} °C
                </p>
              </div>
              <span className="rounded-full bg-marinho-700 px-3 py-1 text-xs text-slate-300">
                {estado.origem === 'cache' ? 'cache' : 'ao vivo'}
              </span>
            </div>

            <div className="mt-5">
              <Linha
                rotulo="Vento"
                detalhe="Velocidade média sustentada"
                valor={`${umaCasa(estado.dados.vento.velocidade)} km/h ${grausParaRumo(estado.dados.vento.direcao)}`}
              />
              <Linha
                rotulo="Rajada"
                detalhe="Pico de velocidade"
                valor={`${umaCasa(estado.dados.vento.rajada)} km/h`}
              />
              <Linha
                rotulo="Pressão atmosférica"
                detalhe="Referência ao nível do mar"
                valor={`${Math.round(estado.dados.pressao)} hPa`}
              />
              <Linha
                rotulo="Umidade relativa"
                valor={`${Math.round(estado.dados.umidade)}%`}
              />
              <Linha
                rotulo="Cobertura de nuvens"
                valor={`${Math.round(estado.dados.coberturaNuvens)}%`}
              />
              <Linha
                rotulo="Precipitação"
                detalhe="Acumulada na última hora"
                valor={`${umaCasa(estado.dados.precipitacao)} mm`}
              />
            </div>

            <p className="mt-5 text-xs text-slate-500">
              Medição de {horaCurta(estado.dados.atualizadoEm)} · fonte Open-Meteo
            </p>
          </div>
        )}
      </div>
    </div>
  );
}