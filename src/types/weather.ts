// Tipos do domínio meteorológico e marítimo.
// Estes contratos descrevem o formato dos dados que circulam pelo sistema.

/** Classificação qualitativa de uma condição. */
export type Classificacao = 'favoravel' | 'atencao' | 'desfavoravel';

/** Coordenada geográfica. */
export interface Coordenada {
  latitude: number;
  longitude: number;
}

/** Condições do momento atual. */
export interface CondicoesAtuais {
  /** Temperatura do ar em graus Celsius. */
  temperatura: number;
  /** Sensação térmica em graus Celsius. */
  sensacaoTermica: number;
  /** Umidade relativa do ar, de 0 a 100. */
  umidade: number;
  /** Pressão atmosférica em hPa. */
  pressao: number;
  /** Cobertura de nuvens, de 0 a 100. */
  coberturaNuvens: number;
  /** Precipitação acumulada na última hora, em mm. */
  precipitacao: number;
  /** Código WMO do tempo (0 = céu limpo, 61 = chuva leve, etc.). */
  codigoTempo: number;
  vento: {
    /** Velocidade média em km/h. */
    velocidade: number;
    /** Rajada máxima em km/h. */
    rajada: number;
    /** Direção em graus (0 = norte, 90 = leste, 180 = sul, 270 = oeste). */
    direcao: number;
  };
  /** Momento da medição. */
  atualizadoEm: Date;
}

/** Um ponto da previsão hora a hora. */
export interface PrevisaoHoraria {
  hora: Date;
  temperatura: number;
  velocidadeVento: number;
  rajada: number;
  direcaoVento: number;
  precipitacao: number;
  /** Probabilidade de chuva, de 0 a 100. */
  probabilidadeChuva: number;
  codigoTempo: number;
}

/** Um dia da previsão diária. */
export interface PrevisaoDiaria {
  data: Date;
  tempMaxima: number;
  tempMinima: number;
  /** Nascer do sol do dia, quando disponível. */
  nascerDoSol: Date | null;
  porDoSol: Date | null;
  probabilidadeChuva: number;
  ventoMaximo: number;
  codigoTempo: number;
}

/** Condições do mar. */
export interface CondicoesMaritimas {
  /** Altura significativa das ondas em metros. */
  alturaOnda: number;
  /** Período entre ondas, em segundos. */
  periodoOnda: number;
  /** Direção das ondas em graus. */
  direcaoOnda: number;
  /** Temperatura da superfície do mar em graus Celsius, quando disponível. */
  temperaturaAgua: number | null;
  atualizadoEm: Date;
}