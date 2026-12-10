// Cálculo local da fase da lua.
// Base: ciclo sinódico médio de 29,530588853 dias, referenciado à
// lua nova de 6 de janeiro de 2000 (18:14 UTC).

import type { DadosLua, FaseLua } from '../types/astronomy';

/** Duração média do ciclo lunar, em dias. */
const CICLO_SINODICO = 29.530588853;

/** Dia juliano da lua nova de referência. */
const NOVA_REFERENCIA = 2451550.26;

interface InfoFase {
  fase: FaseLua;
  nome: string;
  icone: string;
}

/**
 * As oito fases, distribuídas por idade lunar.
 * Cada faixa cobre 1/8 do ciclo (3,69 dias).
 */
function fasePorIdade(idade: number): InfoFase {
  const oitavo = CICLO_SINODICO / 8;
  const indice = Math.floor((idade + oitavo / 2) / oitavo) % 8;

  const tabela: InfoFase[] = [
    { fase: 'nova', nome: 'Lua nova', icone: '🌑' },
    { fase: 'crescente-inicial', nome: 'Lua crescente inicial', icone: '🌒' },
    { fase: 'quarto-crescente', nome: 'Quarto crescente', icone: '🌓' },
    { fase: 'crescente-gibosa', nome: 'Lua crescente gibosa', icone: '🌔' },
    { fase: 'cheia', nome: 'Lua cheia', icone: '🌕' },
    { fase: 'minguante-gibosa', nome: 'Lua minguante gibosa', icone: '🌖' },
    { fase: 'quarto-minguante', nome: 'Quarto minguante', icone: '🌗' },
    { fase: 'minguante-final', nome: 'Lua minguante final', icone: '🌘' },
  ];

  return tabela[indice];
}

/** Calcula fase e iluminação da lua para um instante. */
export function calcularLua(data: Date): DadosLua {
  const dj = data.getTime() / 86400000 + 2440587.5;

  const fraccaoCiclo = ((dj - NOVA_REFERENCIA) / CICLO_SINODICO) % 1;
  const idade = (fraccaoCiclo < 0 ? fraccaoCiclo + 1 : fraccaoCiclo) * CICLO_SINODICO;

  // Fração iluminada: 0 na lua nova, 1 na cheia.
  const iluminacao = (1 - Math.cos((idade / CICLO_SINODICO) * 2 * Math.PI)) / 2;

  const info = fasePorIdade(idade);

  return {
    fase: info.fase,
    nomeFase: info.nome,
    icone: info.icone,
    iluminacao,
    idadeDias: idade,
  };
}