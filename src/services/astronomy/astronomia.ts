// Serviço de astronomia local.
// Nenhuma chamada de rede: sol e lua são calculados no navegador.

import { calcularLua } from '../../utils/moon';
import { calcularSol } from '../../utils/sun';
import type { Coordenada } from '../../types';
import type { DadosAstronomicos } from '../../types/astronomy';

/** Calcula sol e lua para um dia e local. */
export function calcularAstronomia(
  data: Date,
  local: Coordenada,
): DadosAstronomicos {
  const sol = calcularSol(data, local.latitude, local.longitude);
  const lua = calcularLua(data);

  return {
    sol,
    lua,
    horasDeLuz: Math.round((sol.duracaoMinutos / 60) * 10) / 10,
  };
}