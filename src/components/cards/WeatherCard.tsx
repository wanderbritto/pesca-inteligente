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
    <div className="rounded-lg border border-white/5 bg-white/5 p-3">
      <p className="text-micro uppercase text-slate-400">{rotulo}</p>
      <p className="tabular mt-1 text-base font-semibold text-slate-100">{valor}</p>
    </div>
  );
}

export default function WeatherCard({ dados, origem, nomeLocal }: Props) {
  const tempo = descricaoTempo(dados.codigoTempo);
  const chuva = dados.chuvaAgora ?? dados.precipitacao;
  const termina = dados.chuvaTerminaEm;

  return (
    <div className="vidro rounded-vidro p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{nomeLocal}</p>
          <p className="tabular mt-1 text-4xl font-bold text-turquesa-300">
            {umaCasa(dados.temperatura)} °C
          </p>
          <p className="mt-1 text-sm text-slate-300">
            {tempo.icone} {tempo.texto} · sensação de {umaCasa(dados.sensacaoTermica)} °C
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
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
        {/* "Estimada" e não "agora": o Open-Meteo não mede, interpola modelo.
            Sem essa palavra o card afirma 0,0 mm/h com cara de instrumento. */}
        <Item rotulo="Chuva estimada" valor={`${umaCasa(chuva)} mm/h`} />
      </div>

      {termina && termina > new Date() && (
        <p className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
          Chuva prevista para parar por volta das {horaCurta(termina)}.
        </p>
      )}

      <p className="mt-4 text-xs text-slate-500">
        Estimativa de {horaCurta(dados.atualizadoEm)} · Open-Meteo · modelo de
        grade (~11–27 km), não estação meteorológica
      </p>
    </div>
  );
}