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
  precipitacao: number;
  coberturaNuvens: number;
  lua: DadosLua;
  horasDeLuz: number;
}

function avaliarVento(velocidade: number): AvaliacaoFator {
  if (velocidade > 35) {
    return {
      contribuicao: -1,
      explicacao: `Vento muito forte (${velocidade.toFixed(1)} km/h): difícil manter posição e arremessar.`,
    };
  }
  if (velocidade > 25) {
    return {
      contribuicao: -0.3,
      explicacao: `Vento forte (${velocidade.toFixed(1)} km/h): pesca desconfortável e arremesso impreciso.`,
    };
  }
  if (velocidade > 18) {
    return {
      contribuicao: 0.5,
      explicacao: `Vento moderado (${velocidade.toFixed(1)} km/h): incômodo, mas ainda pescável em abrigo.`,
    };
  }
  if (velocidade >= 5) {
    return {
      contribuicao: 1,
      explicacao: `Vento leve (${velocidade.toFixed(1)} km/h): movimenta a água e ajuda a disfarçar o pescador.`,
    };
  }
  return {
    contribuicao: 0.3,
    explicacao: `Quase sem vento (${velocidade.toFixed(1)} km/h): água parada, peixe mais desconfiado.`,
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
      explicacao: `Rajadas de ${rajada.toFixed(1)} km/h: instabilidade que atrapalha a linha.`,
    };
  }
  if (rajada > 25) {
    return {
      contribuicao: 0.5,
      explicacao: `Rajadas de ${rajada.toFixed(1)} km/h: dentro do tolerável.`,
    };
  }
  return {
    contribuicao: 1,
    explicacao: `Rajadas amenas (${rajada.toFixed(1)} km/h): condição estável.`,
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

function avaliarChuva(precipitacao: number): AvaliacaoFator {
  if (precipitacao > 2) {
    return {
      contribuicao: -1,
      explicacao: `Chuva forte (${precipitacao.toFixed(1)} mm/h): desconforto e água turva.`,
    };
  }
  if (precipitacao > 0.5) {
    return {
      contribuicao: 0,
      explicacao: `Chuva moderada (${precipitacao.toFixed(1)} mm/h): pesca possível, mas molhada.`,
    };
  }
  if (precipitacao > 0) {
    return {
      contribuicao: 0.6,
      explicacao: `Garoa fina (${precipitacao.toFixed(1)} mm/h): costuma ativar a superfície.`,
    };
  }
  return { contribuicao: 1, explicacao: 'Sem chuva no momento.' };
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

function avaliarLuz(horas: number): AvaliacaoFator {
  const h = horas.toFixed(1).replace('.', ',');

  if (horas >= 13) {
    return {
      contribuicao: 1,
      explicacao: `${h} h de luz: dia longo, ampla janela de pesca.`,
    };
  }
  if (horas >= 12) {
    return {
      contribuicao: 0.7,
      explicacao: `${h} h de luz: janela de pesca confortável.`,
    };
  }
  if (horas >= 11) {
    return {
      contribuicao: 0.4,
      explicacao: `${h} h de luz: dia na média do ano.`,
    };
  }
  return {
    contribuicao: 0.1,
    explicacao: `${h} h de luz: dia curto, menos tempo em água.`,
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
    { nome: 'Pressão', peso: PESOS_INDICE.pressao, avaliacao: avaliarPressao(entrada.pressao) },
    { nome: 'Chuva', peso: PESOS_INDICE.chuva, avaliacao: avaliarChuva(entrada.precipitacao) },
    { nome: 'Nuvens', peso: PESOS_INDICE.nuvens, avaliacao: avaliarNuvens(entrada.coberturaNuvens) },
    { nome: 'Lua', peso: PESOS_INDICE.lua, avaliacao: avaliarLua(entrada.lua) },
    { nome: 'Luz do dia', peso: PESOS_INDICE.luz, avaliacao: avaliarLuz(entrada.horasDeLuz) },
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

  const pontuacao = Math.round(((somaPonderada + 1) / 2) * 100);
  const classificacao = classificar(pontuacao);

  return {
    pontuacao,
    classificacao,
    fatores,
    resumo: montarResumo(classificacao, fatores),
  };
}

/** Índice a partir das condições do momento. */
export function calcularIndice(
  condicoes: CondicoesAtuais,
  astronomia: DadosAstronomicos,
): IndicePesca {
  return calcularIndiceDeEntrada({
    vento: condicoes.vento.velocidade,
    rajada: condicoes.vento.rajada,
    pressao: condicoes.pressao,
    precipitacao: condicoes.precipitacao,
    coberturaNuvens: condicoes.coberturaNuvens,
    lua: astronomia.lua,
    horasDeLuz: astronomia.horasDeLuz,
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
    coberturaNuvens: hora.coberturaNuvens,
    lua: astronomia.lua,
    horasDeLuz: astronomia.horasDeLuz,
  });
}