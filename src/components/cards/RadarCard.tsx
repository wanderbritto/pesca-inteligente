// Radar de chuva das últimas 2 horas sobre o mapa.
// Os PNGs da RainViewer são transparentes: sem a camada do OpenStreetMap
// embaixo, a chuva aparece solta sobre um fundo preto.

import { useEffect, useState } from 'react';

import { LOCAL_PADRAO } from '../../config/app';
import type { DadosRadar } from '../../services/radar/rainViewer';
import { calcularMapaBase } from '../../services/radar/mapaBase';
import { horaCurta } from '../../utils/format';

interface Props {
  dados: DadosRadar;
  nomeLocal: string;
}

/** Intervalo entre frames na animação, em milissegundos. */
const INTERVALO_ANIMACAO = 600;

const mapaBase = calcularMapaBase(
  LOCAL_PADRAO.latitude,
  LOCAL_PADRAO.longitude,
);

/** Converte pixels do mosaico em porcentagem, para escalar com o card. */
const pct = (pixels: number) => `${(pixels / mapaBase.lado) * 100}%`;

export default function RadarCard({ dados, nomeLocal }: Props) {
  const frames = dados.frames;
  const total = frames.length;

  // `null` = segue o frame mais recente. Evita `setState` dentro de efeito.
  const [escolhido, setEscolhido] = useState<number | null>(null);
  const [tocando, setTocando] = useState(false);

  const indice = escolhido !== null && escolhido < total ? escolhido : total - 1;
  const frame = frames[indice];

  // Pré-carrega todos os frames: sem isto a animação pisca no primeiro ciclo.
  useEffect(() => {
    frames.forEach((item) => {
      const imagem = new Image();
      imagem.src = item.url;
    });
  }, [frames]);

  useEffect(() => {
    if (!tocando || total <= 1) return;

    const id = setInterval(() => {
      setEscolhido((anterior) => {
        const base = anterior ?? total - 1;
        return (base + 1) % total;
      });
    }, INTERVALO_ANIMACAO);

    return () => clearInterval(id);
  }, [tocando, total]);

  if (!frame) {
    return (
      <div className="vidro rounded-vidro p-6">
        <p className="text-sm font-semibold text-slate-100">Radar de chuva</p>
        <p className="mt-2 text-xs text-slate-500">
          Nenhum frame de radar disponível agora.
        </p>
      </div>
    );
  }

  return (
    <div className="vidro rounded-vidro p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-micro uppercase text-slate-400">Radar · últimas 2 h</p>
          <p className="mt-1 text-sm font-semibold text-slate-100">{nomeLocal}</p>
        </div>
        <p className="tabular text-xs text-slate-400">{horaCurta(frame.momento)}</p>
      </div>

      {/*
        O mosaico é posicionado em porcentagem, então escala junto com o card.
        A camada de tiles leva um filtro para escurecer: o OpenStreetMap é
        claro por padrão e brigaria com o tema.
      */}
      <div className="relative mt-3 aspect-square w-full overflow-hidden rounded-lg border border-white/10 bg-slate-950">
        <div
          className="absolute inset-0"
          style={{ filter: 'invert(0.92) hue-rotate(180deg) brightness(0.85) saturate(0.6)' }}
        >
          {mapaBase.tiles.map((tile) => (
            <img
              key={tile.chave}
              src={tile.url}
              alt=""
              aria-hidden="true"
              className="absolute select-none"
              style={{
                left: pct(tile.esquerda),
                top: pct(tile.topo),
                width: pct(256),
                height: pct(256),
              }}
              loading="lazy"
              draggable={false}
            />
          ))}
        </div>

        {/* Eco de chuva por cima do mapa. */}
        <img
          src={frame.url}
          alt={`Radar de chuva sobre ${nomeLocal} às ${horaCurta(frame.momento)}`}
          className="pointer-events-none absolute select-none"
          style={{
            left: pct(mapaBase.radarEsquerda),
            top: pct(mapaBase.radarTopo),
            width: pct(256),
            height: pct(256),
          }}
          draggable={false}
        />

        {/* Ponto de pesca: o radar vem centrado nele. */}
        <span
          className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 bg-turquesa-400 shadow-[0_0_0_3px_rgba(15,23,42,0.6)]"
          style={{
            left: pct(mapaBase.radarEsquerda + 128),
            top: pct(mapaBase.radarTopo + 128),
          }}
        />
      </div>

      {total > 1 && (
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setTocando((valor) => !valor)}
            className="shrink-0 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            {tocando ? 'Pausar' : 'Animar'}
          </button>

          <input
            type="range"
            min={0}
            max={total - 1}
            value={indice}
            onChange={(evento) => {
              setTocando(false);
              setEscolhido(Number(evento.target.value));
            }}
            aria-label="Escolher o frame do radar"
            className="w-full accent-turquesa-400"
          />

          <span className="tabular shrink-0 text-xs text-slate-500">
            {indice + 1}/{total}
          </span>
        </div>
      )}

      <p className="mt-3 text-xs text-slate-500">
        Eco de chuva medido por radar, com ~1,1 km por pixel. Zona sem cor pode
        ser chuva fraca abaixo da sensibilidade do radar — não é garantia de
        tempo seco.
      </p>

      <p className="mt-1 text-xs text-slate-600">
        Radar:{' '}
        <a
          href="https://www.rainviewer.com/"
          target="_blank"
          rel="noreferrer"
          className="underline transition hover:text-slate-400"
        >
          RainViewer
        </a>
        {' · Mapa: '}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="underline transition hover:text-slate-400"
        >
          OpenStreetMap
        </a>
      </p>
    </div>
  );
}