import type { Classificacao } from './weather';

/** Um fator que compôs o cálculo do índice, com sua contribuição. */
export interface FatorIndice {
  /** Nome legível do fator (ex.: "Vento", "Pressão"). */
  nome: string;
  /** Peso do fator no cálculo final, de 0 a 1. */
  peso: number;
  /** Contribuição no resultado, de -1 (péssimo) a 1 (ótimo). */
  contribuicao: number;
  /** Explicação em linguagem simples para o pescador. */
  explicacao: string;
}

/** Índice de condições de pesca. */
export interface IndicePesca {
  /** Pontuação final, de 0 a 100. */
  pontuacao: number;
  classificacao: Classificacao;
  /** Os fatores que levaram a esta pontuação, para transparência. */
  fatores: FatorIndice[];
  /** Resumo curto do resultado (ex.: "Boas condições pela manhã"). */
  resumo: string;
}