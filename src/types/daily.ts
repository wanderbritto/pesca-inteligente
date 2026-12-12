// Resumo de um dia de previsão, já com o índice calculado.

import type { Classificacao } from './weather';

export interface ResumoDia {
  /** Meia-noite do dia, no fuso local. */
  data: Date;
  /**
   * Média das pontuações das horas de luz, arredondada.
   * `null` quando o dia não tem nenhuma hora de luz na série — o "hoje"
   * depois do pôr do sol. Média de zero horas não existe, e um índice
   * noturno contradiz a própria definição do campo.
   */
  indice: number | null;
  /** `null` acompanha `indice`: sem índice não há classificação. */
  classificacao: Classificacao | null;
  /** Quantas horas de luz passam da faixa favorável. */
  horasFavoraveis: number;
  /** Total de horas de luz consideradas no dia. Zero no dia já escurecido. */
  horasDeLuz: number;
  /** `null` quando não há hora de luz para destacar. */
  melhorHora: Date | null;
  /** `null` acompanha `melhorHora`. */
  melhorIndice: number | null;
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