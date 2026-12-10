import type { CondicoesAtuais } from '../../types';
import { descricaoTempo } from '../../utils/weatherCode';
import { grausParaRumo, horaCurta, umaCasa } from '../../utils/format';

interface Props {
  dados: CondicoesAtuais;
  origem: 'rede' | 'cache';
  nomeLocal: string;
}

function Item({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-lg bg-marinho-900 p-3">
      <p className="text-xs uppercase tracking-wide text-slate-500">{rotulo}</p>
      <p className="mt-1 text-base font-semibold text-slate-100">{valor}</p>
    </div>
  );
}

export default function WeatherCard({ dados, origem, nomeLocal }: Props) {
  const tempo = descricaoTempo(dados.codigoTempo);

  return (
    <div className="rounded-xl border border-marinho-700 bg-marinho-800 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{nomeLocal}</p>
          <p className="mt-1 text-4xl font-bold text-turquesa-400">
            {umaCasa(dados.temperatura)} °C
          </p>
          <p className="mt-1 text-sm text-slate-300">
            {tempo.icone} {tempo.texto} · sensação de {umaCasa(dados.sensacaoTermica)} °C
          </p>
        </div>

        <span className="rounded-full bg-marinho-700 px-3 py-1 text-xs text-slate-300">
          {origem === 'cache' ? 'cache' : 'ao vivo'}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Item
          rotulo="Vento"
          valor={`${umaCasa(dados.vento.velocidade)} km/h ${grausParaRumo(dados.vento.direcao)}`}
        />
        <Item rotulo="Rajada" valor={`${umaCasa(dados.vento.rajada)} km/h`} />
        <Item rotulo="Umidade" valor={`${Math.round(dados.umidade)}%`} />
        <Item rotulo="Pressão" valor={`${Math.round(dados.pressao)} hPa`} />
        <Item rotulo="Nuvens" valor={`${Math.round(dados.coberturaNuvens)}%`} />
        <Item rotulo="Chuva (1h)" valor={`${umaCasa(dados.precipitacao)} mm`} />
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Medição de {horaCurta(dados.atualizadoEm)} · Open-Meteo
      </p>
    </div>
  );
}