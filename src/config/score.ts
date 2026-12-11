// Pesos e limiares do índice de condições de pesca.
// Alterar aqui muda o cálculo do sistema inteiro, sem tocar em código de UI.

/**
 * Peso de cada fator no índice final. A soma deve ser 1.
 * Calibragem v2: inclui lua e horas de luz.
 * Será refinada na Etapa 7 com dados históricos.
 */
export const PESOS_INDICE = {
  vento: 0.25,
  rajada: 0.17,
  pressao: 0.2,
  chuva: 0.12,
  nuvens: 0.08,
  lua: 0.1,
  luz: 0.08,
} as const;

/** Faixas de corte da classificação final. */
export const LIMIARES = {
  /** De 70 para cima: favorável. */
  favoravel: 70,
  /** De 40 a 69: atenção. Abaixo de 40: desfavorável. */
  atencao: 40,
} as const;