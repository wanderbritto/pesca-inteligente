// Resumo de um dia de previsão, já com o índice calculado.

import type { Classificacao } from './weather';

export interface ResumoDia {
  /** Meia-noite do dia, no fuso local. */
  data: Date;
  /** Média das pontuações das horas de luz, arredondada. */
  indice: number;
  classificacao: Classificacao;
  /** Quantas horas de luz passam da faixa favorável. */
  horasFavoraveis: number;
  /** Total de horas de luz consideradas no dia. */
  horasDeLuz: number;
  melhorHora: Date;
  melhorIndice: number;
  tempMaxima: number;
  tempMinima: number;
  /** Chuva acumulada no dia, em mm. */
  chuva: number;
  /** Maior probabilidade de chuva do dia, de 0 a 100. */
  probabilidadeChuva: number;
  ventoMaximo: number;
  rajadaMaxima: number;
  nascer: Date | null;
  por: Date | null;
}

export interface SerieDiaria {
  dias: ResumoDia[];
  atualizadoEm: Date;
}