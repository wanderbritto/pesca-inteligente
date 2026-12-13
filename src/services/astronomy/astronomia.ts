// Serviço de astronomia local.
// Nenhuma chamada de rede: sol e lua são calculados no navegador.

import { calcularLua } from '../../utils/moon';
import { calcularSol } from '../../utils/sun';
import type { Coordenada } from '../../types';
import type { DadosAstronomicos } from '../../types/astronomy';

/**
 * Meio-dia local da data recebida.
 *
 * `calcularSol` deriva o dia de getters UTC. Às 21h em UTC−3 já é o dia
 * seguinte em UTC, então a astronomia de 13/12 era usada às 21:30 de 12/12.
 * O sintoma: "Luz do dia: nota 100" três horas depois do pôr do sol, porque
 * o instante caía antes do nascer do sol do dia seguinte.
 *
 * Ancorar ao meio-dia local resolve para qualquer fuso: o meio-dia local
 * cai sempre no mesmo dia UTC do nascer do sol daquele dia.
 */
function meioDiaLocal(data: Date): Date {
  return new Date(
    data.getFullYear(),
    data.getMonth(),
    data.getDate(),
    12,
    0,
    0,
    0,
  );
}

/** Calcula sol e lua para um dia e local. */
export function calcularAstronomia(
  data: Date,
  local: Coordenada,
): DadosAstronomicos {
  const referencia = meioDiaLocal(data);
  const sol = calcularSol(referencia, local.latitude, local.longitude);
  const lua = calcularLua(referencia);

  return {
    sol,
    lua,
    horasDeLuz: Math.round((sol.duracaoMinutos / 60) * 10) / 10,
  };
}