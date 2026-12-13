// Cálculo do índice de condições de pesca.
// Função pura: recebe dados, devolve índice.
// Sem rede, sem estado, sem efeitos colaterais.

import { LIMIARES, PESOS_INDICE } from '../../config/score';
import type {
  Classificacao,
  CondicoesAtuais,
  FatorIndice,
  IndicePesca,
  PrevisaoHora,
} from '../../types';
import type { DadosAstronomicos, DadosLua } from '../../types/astronomy';

/** Número com uma casa decimal e vírgula, como o resto do app. */
function n1(valor: number): string {
  return valor.toFixed(1).replace('.', ',');
}

/** Resultado interno de um fator: contribuição de -1 a 1 e o porquê. */
interface AvaliacaoFator {
  contribuicao: number;
  explicacao: string;
}

/**
 * Campos mínimos para calcular o índice.
 * Desacopla o cálculo da origem do dado: serve para o agora e para cada hora.
 */
export interface EntradaIndice {
  vento: number;
  rajada: number;
  pressao: number;
  /** Chuva em mm/h. */
  precipitacao: number;
  /** Código WMO do tempo. Opcional: dados antigos de cache não têm. */
  codigoTempo?: number;
  coberturaNuvens: number;
  lua: DadosLua;
  /** Duração total do dia, em horas. Usada só como reserva quando o
   *  chamador não informa as horas restantes. */
  horasDeLuz: number;
  /**
   * Horas de luz que ainda restam a partir do instante avaliado.
   * É o que importa para pescar: às 20h, "13,3 h de luz" não vale nada.
   */
  horasDeLuzRestantes?: number;
  /** O valor de chuva veio de relato do usuário, não do modelo. */
  chuvaManual?: boolean;
}

// --- Teto por chuva -------------------------------------------------------
// A chuva pesa só 12%, então sozinha nunca tira o índice da faixa favorável.
// Em vez de recalibrar todos os pesos, limitamos o resultado quando a chuva
// é forte o bastante para incomodar de verdade. Garoa não trava: é o caso
// em que o índice de propósito sobe.

/** Pontuação máxima quando a chuva é relevante. */
const TETO_CHUVA_MODERADA = 74;
const TETO_CHUVA_FORTE = 49;

/** Limiares em mm/h, os mesmos usados por `avaliarChuva`. */
const LIMIAR_MODERADA = 0.5;
const LIMIAR_FORTE = 2;

function tetoPorChuva(precipitacao: number): number {
  if (precipitacao > LIMIAR_FORTE) return TETO_CHUVA_FORTE;
  if (precipitacao > LIMIAR_MODERADA) return TETO_CHUVA_MODERADA;
  return 100;
}

// --- Fatores --------------------------------------------------------------

function avaliarVento(velocidade: number): AvaliacaoFator {
  if (velocidade > 35) {
    return {
      contribuicao: -1,
      explicacao: `Vento muito forte (${n1(velocidade)} km/h): difícil manter posição e arremessar.`,
    };
  }

  if (velocidade > 25) {
    return {
      contribuicao: -0.3,
      explicacao: `Vento forte (${n1(velocidade)} km/h): pesca desconfortável e arremesso impreciso.`,
    };
  }

  if (velocidade > 18) {
    return {
      contribuicao: 0.5,
      explicacao: `Vento moderado (${n1(velocidade)} km/h): incômodo, mas ainda pescável em abrigo.`,
    };
  }

  if (velocidade >= 5) {
    return {
      contribuicao: 1,
      explicacao: `Vento leve (${n1(velocidade)} km/h): movimenta a água e ajuda a disfarçar o pescador.`,
    };
  }

  return {
    contribuicao: 0.3,
    explicacao: `Quase sem vento (${n1(velocidade)} km/h): água parada, peixe mais desconfiado.`,
  };
}

function avaliarRajada(rajada: number): AvaliacaoFator {
  if (rajada > 45) {
    return {
      contribuicao: -1,
      explicacao: 'Rajadas acima de 45 km/h: risco para embarcação pequena.',
    };
  }

  if (rajada > 35) {
    return {
      contribuicao: -0.3,
      explicacao: `Rajadas de ${n1(rajada)} km/h: instabilidade que atrapalha a linha.`,
    };
  }

  if (rajada > 25) {
    return {
      contribuicao: 0.5,
      explicacao: `Rajadas de ${n1(rajada)} km/h: dentro do tolerável.`,
    };
  }

  return {
    contribuicao: 1,
    explicacao: `Rajadas amenas (${n1(rajada)} km/h): condição estável.`,
  };
}

function avaliarPressao(pressao: number): AvaliacaoFator {
  if (pressao >= 1015) {
    return {
      contribuicao: 1,
      explicacao: `Pressão alta (${Math.round(pressao)} hPa): tempo firme, peixe ativo.`,
    };
  }

  if (pressao >= 1010) {
    return {
      contribuicao: 0.6,
      explicacao: `Pressão em ${Math.round(pressao)} hPa: condição favorável.`,
    };
  }

  if (pressao >= 1005) {
    return {
      contribuicao: 0.2,
      explicacao: `Pressão em ${Math.round(pressao)} hPa: neutra.`,
    };
  }

  if (pressao >= 1000) {
    return {
      contribuicao: -0.3,
      explicacao: `Pressão baixa (${Math.round(pressao)} hPa): tempo virando, peixe menos ativo.`,
    };
  }

  return {
    contribuicao: -1,
    explicacao: `Pressão muito baixa (${Math.round(pressao)} hPa): indicativo de frente fria ou chuva forte.`,
  };
}

/** Códigos WMO que indicam chuva, garoa, pancada ou trovoada. */
function codigoIndicaChuva(codigo?: number): boolean {
  if (typeof codigo !== 'number') return false;

  return (
    (codigo >= 51 && codigo <= 67) || // garoa e chuva
    (codigo >= 80 && codigo <= 82) || // pancadas
    (codigo >= 95 && codigo <= 99) // trovoada
  );
}

function avaliarChuvaBase(
  precipitacao: number,
  codigoTempo?: number,
): AvaliacaoFator {
  const chove = precipitacao > 0 || codigoIndicaChuva(codigoTempo);

  if (!chove) {
    // "detectada pelo modelo" e não "0,0 mm/h": o app não mede, estima.
    // Sem essa ressalva o card afirma seca com cara de instrumento.
    return {
      contribuicao: 1,
      explicacao: 'Sem chuva detectada pelo modelo.',
    };
  }

  if (precipitacao > LIMIAR_FORTE) {
    return {
      contribuicao: -1,
      explicacao: `Chuva forte (${n1(precipitacao)} mm/h): desconforto e água turva.`,
    };
  }

  if (precipitacao > LIMIAR_MODERADA) {
    return {
      contribuicao: 0,
      explicacao: `Chuva moderada (${n1(precipitacao)} mm/h): pesca possível, mas molhada.`,
    };
  }

  if (precipitacao > 0) {
    return {
      contribuicao: 0.6,
      explicacao: `Garoa fina (${n1(precipitacao)} mm/h): costuma ativar a superfície.`,
    };
  }

  // Chuva indicada pelo código, mas abaixo do que o modelo mede em mm.
  return {
    contribuicao: 0.2,
    explicacao:
      'Chuva indicada pelo código do tempo, com volume abaixo do que o modelo mede: trate como chuva fraca.',
  };
}

/**
 * Chuva com a marcação de origem quando o valor veio do relato do usuário.
 * A contribuição é a mesma: um relato de garoa vale como garoa.
 */
function avaliarChuva(
  precipitacao: number,
  codigoTempo?: number,
  manual = false,
): AvaliacaoFator {
  const base = avaliarChuvaBase(precipitacao, codigoTempo);

  if (!manual || precipitacao <= 0) return base;

  return {
    ...base,
    explicacao: `${base.explicacao} (relatado por você)`,
  };
}

function avaliarNuvens(cobertura: number): AvaliacaoFator {
  if (cobertura > 90) {
    return {
      contribuicao: 0.2,
      explicacao: `Céu muito encoberto (${Math.round(cobertura)}%): pouca luz, peixe fundo.`,
    };
  }

  if (cobertura > 70) {
    return {
      contribuicao: 0.5,
      explicacao: `Céu nublado (${Math.round(cobertura)}%): sombra sobre a água ajuda a aproximação.`,
    };
  }

  if (cobertura >= 20) {
    return {
      contribuicao: 0.8,
      explicacao: `Céu parcialmente nublado (${Math.round(cobertura)}%): boa luz difusa.`,
    };
  }

  return {
    contribuicao: 0.4,
    explicacao: `Céu limpo (${Math.round(cobertura)}%): sol direto, peixe busca água mais funda.`,
  };
}

function avaliarLua(lua: DadosLua): AvaliacaoFator {
  const percentual = Math.round(lua.iluminacao * 100);
  const nome = lua.nomeFase;

  if (lua.iluminacao <= 0.15) {
    return {
      contribuicao: 1,
      explicacao: `${nome} (${percentual}% iluminada): noite escura, peixe menos pressionado.`,
    };
  }

  if (lua.iluminacao >= 0.85) {
    return {
      contribuicao: 0.9,
      explicacao: `${nome} (${percentual}% iluminada): forte movimentação ao amanhecer e ao anoitecer.`,
    };
  }

  if (lua.iluminacao >= 0.4 && lua.iluminacao <= 0.6) {
    return {
      contribuicao: -0.4,
      explicacao: `${nome} (${percentual}% iluminada): fase de transição, atividade imprevisível.`,
    };
  }

  return {
    contribuicao: 0.2,
    explicacao: `${nome} (${percentual}% iluminada): efeito discreto.`,
  };
}

/**
 * Avalia o tempo de pesca que ainda resta hoje.
 * Antes lia a duração total do dia: às 20h dava nota máxima citando
 * "13,3 h de luz", horas que já tinham passado.
 */
function avaliarLuz(horasRestantes: number): AvaliacaoFator {
  const h = n1(horasRestantes);

  if (horasRestantes >= 8) {
    return {
      contribuicao: 1,
      explicacao: `${h} h de luz pela frente: dia inteiro de pesca disponível.`,
    };
  }

  if (horasRestantes >= 4) {
    return {
      contribuicao: 0.7,
      explicacao: `${h} h de luz pela frente: janela de pesca confortável.`,
    };
  }

  if (horasRestantes >= 2) {
    return {
      contribuicao: 0.4,
      explicacao: `${h} h de luz pela frente: ainda dá para pescar.`,
    };
  }

  if (horasRestantes >= 0.25) {
    return {
      contribuicao: 0.1,
      explicacao: `Apenas ${h} h de luz pela frente: pesque perto do pôr do sol.`,
    };
  }

  if (horasRestantes > 0) {
    return {
      contribuicao: 0,
      explicacao: 'O sol está se pondo: menos de 15 min de luz útil.',
    };
  }

  return {
    contribuicao: -0.3,
    explicacao: 'Sem luz do dia: o dia já escureceu, pesca noturna exige iluminação.',
  };
}

export function classificar(pontuacao: number): Classificacao {
  if (pontuacao >= LIMIARES.favoravel) return 'favoravel';
  if (pontuacao >= LIMIARES.atencao) return 'atencao';
  return 'desfavoravel';
}

function montarResumo(
  classificacao: Classificacao,
  fatores: FatorIndice[],
): string {
  const ordenados = [...fatores].sort((a, b) => b.contribuicao - a.contribuicao);
  const melhor = ordenados[0];
  const pior = ordenados[ordenados.length - 1];

  const abertura =
    classificacao === 'favoravel'
      ? 'Boas condições para pescar.'
      : classificacao === 'atencao'
        ? 'Condições regulares: dá para pescar com atenção.'
        : 'Condições ruins: considere adiar.';

  if (melhor.contribuicao > 0.5 && pior.contribuicao < 0) {
    return `${abertura} Ponto forte: ${melhor.nome.toLowerCase()}. Atenção: ${pior.nome.toLowerCase()}.`;
  }

  return abertura;
}

/** Núcleo do cálculo: recebe os campos já extraídos, devolve o índice. */
export function calcularIndiceDeEntrada(entrada: EntradaIndice): IndicePesca {
  const avaliacoes: Array<{ nome: string; peso: number; avaliacao: AvaliacaoFator }> = [
    { nome: 'Vento', peso: PESOS_INDICE.vento, avaliacao: avaliarVento(entrada.vento) },
    { nome: 'Rajada', peso: PESOS_INDICE.rajada, avaliacao: avaliarRajada(entrada.rajada) },
    {
      nome: 'Pressão',
      peso: PESOS_INDICE.pressao,
      avaliacao: avaliarPressao(entrada.pressao),
    },
    {
      nome: 'Chuva',
      peso: PESOS_INDICE.chuva,
      avaliacao: avaliarChuva(
        entrada.precipitacao,
        entrada.codigoTempo,
        entrada.chuvaManual,
      ),
    },
    {
      nome: 'Nuvens',
      peso: PESOS_INDICE.nuvens,
      avaliacao: avaliarNuvens(entrada.coberturaNuvens),
    },
    { nome: 'Lua', peso: PESOS_INDICE.lua, avaliacao: avaliarLua(entrada.lua) },
    {
      nome: 'Luz do dia',
      peso: PESOS_INDICE.luz,
      avaliacao: avaliarLuz(entrada.horasDeLuzRestantes ?? entrada.horasDeLuz),
    },
  ];

  const fatores: FatorIndice[] = avaliacoes.map((item) => ({
    nome: item.nome,
    peso: item.peso,
    contribuicao: item.avaliacao.contribuicao,
    explicacao: item.avaliacao.explicacao,
  }));

  const somaPonderada = fatores.reduce(
    (total, fator) => total + fator.peso * fator.contribuicao,
    0,
  );

  const bruta = Math.round(((somaPonderada + 1) / 2) * 100);
  const teto = tetoPorChuva(entrada.precipitacao);
  const pontuacao = Math.min(bruta, teto);
  const classificacao = classificar(pontuacao);

  const resumo =
    bruta > teto
      ? `${montarResumo(classificacao, fatores)} Pontuação limitada pela chuva (${n1(entrada.precipitacao)} mm/h).`
      : montarResumo(classificacao, fatores);

  return { pontuacao, classificacao, fatores, resumo };
}

/** Mesmo dia no calendário local. */
function mesmoDiaLocal(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Horas de luz ainda disponíveis a partir de um instante.
 * Antes do nascer devolve o dia inteiro; depois do pôr do sol, zero.
 */
function horasRestantes(
  instante: Date,
  sol: { nascer: Date | null; por: Date | null },
  horasDeLuz: number,
): number {
  // Dia polar: sem nascer nem pôr, a duração total é a melhor referência.
  if (!sol.nascer || !sol.por) return horasDeLuz;

  // Astronomia de um dia diferente do instante — dado de cache com data
  // anterior, app aberto depois da meia-noite. Comparar seria enganoso:
  // é assim que o instante "cai antes do nascer" e devolve o dia inteiro.
  if (!mesmoDiaLocal(instante, sol.por)) {
    return instante.getTime() > sol.por.getTime() ? 0 : horasDeLuz;
  }

  const agora = instante.getTime();

  if (agora >= sol.por.getTime()) return 0;
  if (agora <= sol.nascer.getTime()) return horasDeLuz;

  return (sol.por.getTime() - agora) / 3_600_000;
}

/** Índice a partir das condições do momento. */
export function calcularIndice(
  condicoes: CondicoesAtuais,
  astronomia: DadosAstronomicos,
  opcoes?: { chuvaManual?: boolean },
): IndicePesca {
  return calcularIndiceDeEntrada({
    chuvaManual: opcoes?.chuvaManual,
    vento: condicoes.vento.velocidade,
    rajada: condicoes.vento.rajada,
    pressao: condicoes.pressao,
    precipitacao: condicoes.chuvaAgora ?? condicoes.precipitacao,
    codigoTempo: condicoes.codigoTempo,
    coberturaNuvens: condicoes.coberturaNuvens,
    lua: astronomia.lua,
    horasDeLuz: astronomia.horasDeLuz,
    horasDeLuzRestantes: horasRestantes(
      condicoes.atualizadoEm,
      astronomia.sol,
      astronomia.horasDeLuz,
    ),
  });
}

/** Índice a partir de uma hora prevista. */
export function calcularIndiceHora(
  hora: PrevisaoHora,
  astronomia: DadosAstronomicos,
): IndicePesca {
  return calcularIndiceDeEntrada({
    vento: hora.vento.velocidade,
    rajada: hora.vento.rajada,
    pressao: hora.pressao,
    precipitacao: hora.precipitacao,
    codigoTempo: hora.codigoTempo,
    coberturaNuvens: hora.coberturaNuvens,
    lua: astronomia.lua,
    horasDeLuz: astronomia.horasDeLuz,
    horasDeLuzRestantes: horasRestantes(
      hora.hora,
      astronomia.sol,
      astronomia.horasDeLuz,
    ),
  });
}