// Gráfico do índice de pesca ao longo da previsão, em SVG puro.
// Sem biblioteca de gráficos: 48 pontos não justificam 60 kB de bundle.

import { useState } from 'react';

import type { HoraComIndice } from '../../services/score/previsaoIndice';

interface Props {
  janelas: HoraComIndice[];
}

const LARGURA = 720;
const ALTURA = 230;
const TOPO = 14;
const BASE = 30;
const ESQ = 34;
const DIR = 14;

const AREA_L = LARGURA - ESQ - DIR;
const AREA_A = ALTURA - TOPO - BASE;

const FAIXAS = [
  { de: 70, ate: 100, cor: '#10b981' },
  { de: 40, ate: 70, cor: '#f59e0b' },
  { de: 0, ate: 40, cor: '#ef4444' },
] as const;

const CORES_TEXTO: Record<string, string> = {
  favoravel: 'text-emerald-400',
  atencao: 'text-amber-400',
  desfavoravel: 'text-red-400',
};

const NOMES: Record<string, string> = {
  favoravel: 'Favorável',
  atencao: 'Atenção',
  desfavoravel: 'Desfavorável',
};

function px(i: number, total: number): number {
  return total <= 1 ? ESQ : ESQ + (i / (total - 1)) * AREA_L;
}

function py(valor: number): number {
  return TOPO + (1 - valor / 100) * AREA_A;
}

function rotuloHora(data: Date): string {
  return `${String(data.getHours()).padStart(2, '0')}h`;
}

function rotuloDiaMes(data: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
  }).format(data);
}

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function rotuloDiaSemana(data: Date): string {
  return DIAS_CURTOS[data.getDay()];
}

export default function ForecastChart({ janelas }: Props) {
  const [ativo, setAtivo] = useState<number | null>(null);

  if (janelas.length < 2) {
    return (
      <div className="rounded-xl border border-marinho-700 bg-marinho-800 p-6 text-sm text-slate-400">
        Sem dados suficientes para desenhar o gráfico.
      </div>
    );
  }

  const total = janelas.length;

  const pontos = janelas.map(
    (j, i) => `${px(i, total).toFixed(2)},${py(j.indice.pontuacao).toFixed(2)}`,
  );

  const linha = `M ${pontos.join(' L ')}`;
  const area = `M ${px(0, total).toFixed(2)},${py(0).toFixed(2)} L ${pontos.join(' L ')} L ${px(total - 1, total).toFixed(2)},${py(0).toFixed(2)} Z`;

  const rotulosX = janelas
    .map((j, i) => ({ i, hora: j.hora }))
    .filter((item) => item.hora.getHours() % 6 === 0);

  const transicoes = janelas.reduce<Array<{ i: number; tipo: 'nascer' | 'por' }>>(
    (acc, item, i) => {
      if (i === 0) return acc;
      const anterior = janelas[i - 1];
      if (!anterior.eDia && item.eDia) acc.push({ i, tipo: 'nascer' });
      if (anterior.eDia && !item.eDia) acc.push({ i, tipo: 'por' });
      return acc;
    },
    [],
  );

  /** Converte o ponteiro para o índice mais próximo na série. */
  function aoMover(evento: React.MouseEvent<SVGSVGElement>) {
    const caixa = evento.currentTarget.getBoundingClientRect();
    const xViewBox = ((evento.clientX - caixa.left) / caixa.width) * LARGURA;
    const fracao = (xViewBox - ESQ) / AREA_L;
    const indice = Math.round(fracao * (total - 1));
    setAtivo(Math.min(total - 1, Math.max(0, indice)));
  }

  const selecionado = ativo !== null ? janelas[ativo] : null;

  return (
    <div className="rounded-xl border border-marinho-700 bg-marinho-800 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2">
        <p className="text-sm font-semibold text-slate-200">Índice nas próximas {total} h</p>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-emerald-500" /> favorável
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-amber-500" /> atenção
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-red-500" /> desfavorável
          </span>
        </div>
      </div>

      <div className="relative mt-2">
        <svg
          viewBox={`0 0 ${LARGURA} ${ALTURA}`}
          className="h-auto w-full cursor-crosshair"
          role="img"
          aria-label="Gráfico do índice de pesca ao longo das próximas horas"
          onMouseMove={aoMover}
          onMouseLeave={() => setAtivo(null)}
          onTouchStart={(e) => {
            const toque = e.touches[0];
            const caixa = e.currentTarget.getBoundingClientRect();
            const xViewBox = ((toque.clientX - caixa.left) / caixa.width) * LARGURA;
            const fracao = (xViewBox - ESQ) / AREA_L;
            const indice = Math.round(fracao * (total - 1));
            setAtivo(Math.min(total - 1, Math.max(0, indice)));
          }}
        >
          <defs>
            <linearGradient id="gradienteIndice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
            </linearGradient>
          </defs>

          {FAIXAS.map((faixa) => (
            <rect
              key={faixa.de}
              x={ESQ}
              y={py(faixa.ate)}
              width={AREA_L}
              height={py(faixa.de) - py(faixa.ate)}
              fill={faixa.cor}
              opacity={0.08}
            />
          ))}

          {[0, 50, 100].map((valor) => (
            <g key={valor}>
              <line
                x1={ESQ}
                y1={py(valor)}
                x2={LARGURA - DIR}
                y2={py(valor)}
                stroke="#334155"
                strokeWidth={0.6}
              />
              <text
                x={ESQ - 6}
                y={py(valor) + 3}
                textAnchor="end"
                fontSize={9}
                fill="#64748b"
              >
                {valor}
              </text>
            </g>
          ))}

          {transicoes
            .filter((t) => t.tipo === 'por')
            .map((t) => {
              const proxima = transicoes.find((o) => o.tipo === 'nascer' && o.i > t.i);
              if (!proxima) return null;
              return (
                <rect
                  key={`noite-${t.i}`}
                  x={px(t.i, total)}
                  y={TOPO}
                  width={px(proxima.i, total) - px(t.i, total)}
                  height={AREA_A}
                  fill="#0f172a"
                  opacity={0.45}
                />
              );
            })}

          {transicoes.map((t) => (
            <g key={`${t.tipo}-${t.i}`}>
              <line
                x1={px(t.i, total)}
                y1={TOPO}
                x2={px(t.i, total)}
                y2={ALTURA - BASE}
                stroke="#94a3b8"
                strokeWidth={0.8}
                strokeDasharray="3 3"
                opacity={0.5}
              />
              <text x={px(t.i, total) + 3} y={TOPO + 8} fontSize={8} fill="#94a3b8">
                {t.tipo === 'nascer' ? '☀ nascer' : '☾ pôr'}
              </text>
            </g>
          ))}

          <path d={area} fill="url(#gradienteIndice)" />
          <path d={linha} fill="none" stroke="#2dd4bf" strokeWidth={2} strokeLinejoin="round" />

          {ativo !== null && (
            <>
              <line
                x1={px(ativo, total)}
                y1={TOPO}
                x2={px(ativo, total)}
                y2={ALTURA - BASE}
                stroke="#2dd4bf"
                strokeWidth={1}
                opacity={0.6}
              />
              <circle
                cx={px(ativo, total)}
                cy={py(janelas[ativo].indice.pontuacao)}
                r={4}
                fill="#0f172a"
                stroke="#2dd4bf"
                strokeWidth={2}
              />
            </>
          )}

          {rotulosX.map((item) => (
            <text
              key={`x-${item.i}`}
              x={px(item.i, total)}
              y={ALTURA - 10}
              textAnchor="middle"
              fontSize={9}
              fill="#64748b"
            >
              {item.hora.getHours() === 0 ? rotuloDiaMes(item.hora) : rotuloHora(item.hora)}
            </text>
          ))}

          {/* Área invisível que garante captura do ponteiro em todo o gráfico. */}
          <rect
            x={ESQ}
            y={TOPO}
            width={AREA_L}
            height={AREA_A}
            fill="transparent"
            pointerEvents="all"
          />
        </svg>

        {selecionado && ativo !== null && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-lg border border-marinho-600 bg-marinho-900/95 px-3 py-2 shadow-lg"
                        style={{
              left: `${Math.min(92, Math.max(8, (px(ativo, total) / LARGURA) * 100))}%`,
              top: `${(py(selecionado.indice.pontuacao) / ALTURA) * 100}%`,
              transform: 'translate(-50%, -125%)',
            }}
          >
            <p className="whitespace-nowrap text-xs font-semibold text-slate-100">
              {rotuloDiaSemana(selecionado.hora)}, {rotuloDiaMes(selecionado.hora)} ·{' '}
              {rotuloHora(selecionado.hora)}
            </p>
            <p className="mt-0.5 whitespace-nowrap text-xs text-slate-400">
              Índice{' '}
              <span className={`font-semibold ${CORES_TEXTO[selecionado.indice.classificacao]}`}>
                {selecionado.indice.pontuacao}
              </span>{' '}
              · {NOMES[selecionado.indice.classificacao]}
            </p>
          </div>
        )}
      </div>

      <p className="mt-1 px-2 text-xs text-slate-600">
        Faixa escura = noite. Linhas tracejadas marcam o nascer e o pôr do sol.
        Passe o mouse sobre o gráfico para ver cada horário.
      </p>
    </div>
  );
}