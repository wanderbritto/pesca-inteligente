/** Uma hora de previsão. */
export interface PrevisaoHora {
  /** Início da hora, no fuso America/Sao_Paulo. */
  hora: Date;
  temperatura: number;
  sensacaoTermica: number;
  umidade: number;
  pressao: number;
  coberturaNuvens: number;
  /** Volume de chuva previsto para a hora, em mm. */
  precipitacao: number;
  /** Probabilidade de chuva, de 0 a 100. */
  probabilidadeChuva: number;
  codigoTempo: number;
  vento: {
    velocidade: number;
    rajada: number;
    direcao: number;
  };
}

/** Série de previsão horária. */
export interface PrevisaoHoraria {
  /** Horas em ordem cronológica, começando na hora atual. */
  horas: PrevisaoHora[];
  /** Quando esta série foi obtida. */
  atualizadoEm: Date;
}