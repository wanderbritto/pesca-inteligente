// Índice de pesca calculado hora a hora sobre a previsão.
// Função pura: a astronomia de cada hora é derivada da própria data.

import { calcularAstronomia } from '../astronomy/astronomia';
import { calcularIndiceHora } from './calcularIndice';
import type { Coordenada, IndicePesca, PrevisaoHoraria } from '../../types';

/** Uma hora da previsão já com o índice calculado. */
export interface HoraComIndice {
  hora: Date;
  indice: IndicePesca;
}

/**
 * Calcula o índice para cada hora da série.
 * A astronomia é recalculada por hora: horas de luz mudam de um dia para o outro.
 */
export function calcularIndicesHorarios(
  previsao: PrevisaoHoraria,
  local: Coordenada,
): HoraComIndice[] {
  return previsao.horas.map((hora) => ({
    hora: hora.hora,
    indice: calcularIndiceHora(hora, calcularAstronomia(hora.hora, local)),
  }));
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
): HoraComIndice[] {
  const ordenadas = [...janelas].sort(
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