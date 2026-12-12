// Índice de pesca calculado hora a hora sobre a previsão.
// Função pura: a astronomia de cada hora é derivada da própria data.

import { calcularAstronomia } from '../astronomy/astronomia';
import { calcularIndiceHora } from './calcularIndice';
import type { Coordenada, IndicePesca, PrevisaoHora, PrevisaoHoraria } from '../../types';

/** Uma hora da previsão já com o índice calculado. */
export interface HoraComIndice {
  hora: Date;
  indice: IndicePesca;
  /** A hora cai entre o nascer e o pôr do sol. */
  eDia: boolean;
  /** Sol do dia daquela hora, para desenhar os marcadores no gráfico. */
  sol: { nascer: Date | null; por: Date | null };
}

/** Uma hora da previsão já com o índice calculado. */
export interface HoraComIndice {
  hora: Date;
  indice: IndicePesca;
  /** A hora cai entre o nascer e o pôr do sol. */
  eDia: boolean;
  /** Sol do dia daquela hora, para desenhar os marcadores no gráfico. */
  sol: { nascer: Date | null; por: Date | null };
  /** Dados brutos da hora, usados no resumo diário. */
  dados: PrevisaoHora;
}

/**
 * Calcula o índice para cada hora da série.
 * A astronomia é recalculada por hora: as horas de luz mudam de um dia para o outro.
 */
export function calcularIndicesHorarios(
  previsao: PrevisaoHoraria,
  local: Coordenada,
): HoraComIndice[] {
  return previsao.horas.map((hora) => {
    const astro = calcularAstronomia(hora.hora, local);
    const { nascer, por } = astro.sol;
    const instante = hora.hora.getTime();

    // Em dia polar nascer e por são null: consideramos dia para não zerar a lista.
    const depoisDoNascer = nascer ? instante >= nascer.getTime() : true;
    const antesDoPor = por ? instante <= por.getTime() : true;

    return {
      hora: hora.hora,
      indice: calcularIndiceHora(hora, astro),
      eDia: depoisDoNascer && antesDoPor,
      sol: { nascer, por },
      dados: hora,
    };
  });
}

/**
 * Escolhe as melhores janelas da série.
 * O retorno vem ordenado por pontuação: o primeiro item é sempre o melhor.
 * Horas vizinhas são agrupadas: 05h, 06h e 07h são a mesma janela,
 * não três oportunidades distintas.
 */
export function melhoresJanelas(
  janelas: HoraComIndice[],
  quantidade = 3,
  separacaoMinimaHoras = 3,
  apenasLuzDoDia = true,
): HoraComIndice[] {
  const uteis = apenasLuzDoDia ? janelas.filter((j) => j.eDia) : janelas;

  // Se o filtro esvaziar a lista (série curta ou dia polar), usa a série inteira.
  const base = uteis.length > 0 ? uteis : janelas;

  const ordenadas = [...base].sort(
    (a, b) => b.indice.pontuacao - a.indice.pontuacao,
  );

  const escolhidas: HoraComIndice[] = [];

  for (const candidata of ordenadas) {
    if (escolhidas.length >= quantidade) break;

    const distancia = (hora: Date): number =>
      Math.abs(hora.getTime() - candidata.hora.getTime()) / 3_600_000;

    const coladaEmAlguma = escolhidas.some((e) => distancia(e.hora) < separacaoMinimaHoras);

    if (!coladaEmAlguma) {
      escolhidas.push(candidata);
    }
  }

  // Mantém a ordem por pontuação: o card usa o primeiro item como destaque.
  return escolhidas;
}