/** Fase da lua em oito estágios. */
export type FaseLua =
  | 'nova'
  | 'crescente-inicial'
  | 'quarto-crescente'
  | 'crescente-gibosa'
  | 'cheia'
  | 'minguante-gibosa'
  | 'quarto-minguante'
  | 'minguante-final';

/** Dados do sol para um dia e local. */
export interface DadosSol {
  /** Nascer do sol, ou null em dia polar. */
  nascer: Date | null;
  /** Pôr do sol, ou null em dia polar. */
  por: Date | null;
  /** Duração do dia em minutos. Zero quando não há nascer nem pôr. */
  duracaoMinutos: number;
  /** O sol não nasce nem se põe neste dia (região polar). */
  diaPolar: boolean;
}

/** Dados da lua para um instante. */
export interface DadosLua {
  fase: FaseLua;
  /** Nome legível da fase. */
  nomeFase: string;
  /** Ícone representativo. */
  icone: string;
  /** Fração iluminada, de 0 a 1. */
  iluminacao: number;
  /** Dias desde a última lua nova, de 0 a 29,53. */
  idadeDias: number;
}

/** Conjunto astronômico completo de um dia. */
export interface DadosAstronomicos {
  sol: DadosSol;
  lua: DadosLua;
  /** Horas de luz do dia, com uma casa decimal. */
  horasDeLuz: number;
}