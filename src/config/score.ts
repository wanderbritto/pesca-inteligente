// Pesos e limiares do índice de condições de pesca.
// Alterar aqui muda o cálculo do sistema inteiro, sem tocar em código de UI.

/**
 * Peso de cada fator no índice final. A soma deve ser 1.
 * Calibragem inicial baseada em prática de pesqueiro e literatura
 * de pesca costeira — será refinada na Etapa 7, com dados históricos.
 */
export const PESOS_INDICE = {
  vento: 0.3,
  rajada: 0.2,
  pressao: 0.25,
  chuva: 0.15,
  nuvens: 0.1,
} as const;

/** Faixas de corte da classificação final. */
export const LIMIARES = {
  /** De 70 para cima: favorável. */
  favoravel: 70,
  /** De 40 a 69: atenção. Abaixo de 40: desfavorável. */
  atencao: 40,
} as const;