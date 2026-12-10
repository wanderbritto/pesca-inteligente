// Cálculo local de nascer e pôr do sol.
// Algoritmo da "sunrise equation" (precisão de poucos minutos).
// Não depende de rede: funciona offline.

import type { DadosSol } from '../types/astronomy';

const RAD = Math.PI / 180;

/** Dia juliano de uma data. */
function diaJuliano(data: Date): number {
  return data.getTime() / 86400000 + 2440587.5;
}

/** Converte dia juliano de volta para Date. */
function deDiaJuliano(dj: number): Date {
  return new Date((dj - 2440587.5) * 86400000);
}

/**
 * Calcula nascer e pôr do sol para um dia (meio-dia UTC) e coordenada.
 * Devolve null nos casos em que o sol não cruza o horizonte.
 */
export function calcularSol(data: Date, latitude: number, longitude: number): DadosSol {
  const meioDiaUtc = new Date(
    Date.UTC(data.getUTCFullYear(), data.getUTCMonth(), data.getUTCDate(), 12, 0, 0),
  );

  const dj = diaJuliano(meioDiaUtc);
  const n = Math.round(dj - 2451545.0 + 0.0008);
  const jEstrela = n - longitude / 360;

  // Anomalia média do sol.
  const m = (357.5291 + 0.98560028 * jEstrela) % 360;

  // Equação do centro.
  const c =
    1.9148 * Math.sin(m * RAD) +
    0.02 * Math.sin(2 * m * RAD) +
    0.0003 * Math.sin(3 * m * RAD);

  // Longitude eclíptica.
  const lambda = (m + c + 180 + 102.9372) % 360;

  // Trânsito solar (meio-dia solar verdadeiro).
  const jTransito =
    2451545.0 + jEstrela + 0.0053 * Math.sin(m * RAD) - 0.0069 * Math.sin(2 * lambda * RAD);

  // Declinação solar.
  const senDeclinacao = Math.sin(lambda * RAD) * Math.sin(23.4397 * RAD);
  const declinacao = Math.asin(senDeclinacao);

  // Ângulo horário do nascer/pôr (-0,833° compensa refração e raio solar).
  const cosH =
    (Math.sin(-0.833 * RAD) - Math.sin(latitude * RAD) * senDeclinacao) /
    (Math.cos(latitude * RAD) * Math.cos(declinacao));

  if (cosH > 1) {
    // Sol nunca nasce neste dia.
    return { nascer: null, por: null, duracaoMinutos: 0, diaPolar: true };
  }

  if (cosH < -1) {
    // Sol nunca se põe neste dia.
    return { nascer: null, por: null, duracaoMinutos: 1440, diaPolar: true };
  }

  const h = (Math.acos(cosH) * 180) / Math.PI;

  const jPor = jTransito + h / 360;
  const jNascer = jTransito - h / 360;

  const nascer = deDiaJuliano(jNascer);
  const por = deDiaJuliano(jPor);

  return {
    nascer,
    por,
    duracaoMinutos: Math.round((por.getTime() - nascer.getTime()) / 60000),
    diaPolar: false,
  };
}