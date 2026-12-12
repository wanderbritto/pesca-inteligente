// Agrupa a série horária em dias e resume cada um.
// O índice do dia é a média das horas de luz: o pico já vive no gráfico.

import { LIMIARES } from '../../config/score';
import { classificar } from './calcularIndice';
import type { HoraComIndice } from './previsaoIndice';
import type { ResumoDia } from '../../types';

/** Chave estável do dia no fuso local: "2026-12-12". */
function chaveDoDia(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/**
 * Converte a série horária em uma lista de dias.
 * Dias com poucas horas (o primeiro e o último da série) são resumidos
 * com o que existe — o total de horas de luz deixa isso explícito.
 *
 * Dia sem nenhuma hora de luz na série recebe `indice: null`. É o caso do
 * "hoje" consultado depois do pôr do sol: antes recebia a média das horas
 * noturnas, o que exibia 91 com "0 / 0 h favoráveis" na mesma linha.
 */
export function agruparPorDia(janelas: HoraComIndice[]): ResumoDia[] {
  const grupos = new Map<string, HoraComIndice[]>();

  for (const janela of janelas) {
    const chave = chaveDoDia(janela.hora);
    const existente = grupos.get(chave);

    if (existente) {
      existente.push(janela);
    } else {
      grupos.set(chave, [janela]);
    }
  }

  const dias: ResumoDia[] = [];

  for (const horas of grupos.values()) {
    const diurnas = horas.filter((h) => h.eDia);
    const temLuz = diurnas.length > 0;

    // Sem horas de luz não há média, nem melhor horário, nem classificação.
    // Dia polar não cai aqui: `eDia` já é verdadeiro quando nascer/por são null.
    const media = temLuz
      ? Math.round(
          diurnas.reduce((soma, h) => soma + h.indice.pontuacao, 0) /
            diurnas.length,
        )
      : null;

    const melhor = temLuz
      ? diurnas.reduce((a, b) =>
          b.indice.pontuacao > a.indice.pontuacao ? b : a,
        )
      : null;

    const temperaturas = horas.map((h) => h.dados.temperatura);

    const nascer =
      horas.map((h) => h.sol.nascer).find((v): v is Date => v !== null) ?? null;
    const por =
      horas.map((h) => h.sol.por).find((v): v is Date => v !== null) ?? null;

    dias.push({
      data: new Date(`${chaveDoDia(horas[0].hora)}T00:00:00`),
      indice: media,
      classificacao: media === null ? null : classificar(media),
      horasFavoraveis: diurnas.filter(
        (h) => h.indice.pontuacao >= LIMIARES.favoravel,
      ).length,
      horasDeLuz: diurnas.length,
      melhorHora: melhor ? melhor.hora : null,
      melhorIndice: melhor ? melhor.indice.pontuacao : null,
      tempMaxima: Math.max(...temperaturas),
      tempMinima: Math.min(...temperaturas),
      chuva: horas.reduce((soma, h) => soma + h.dados.precipitacao, 0),
      probabilidadeChuva: Math.max(
        ...horas.map((h) => h.dados.probabilidadeChuva),
      ),
      ventoMaximo: Math.max(...horas.map((h) => h.dados.vento.velocidade)),
      rajadaMaxima: Math.max(...horas.map((h) => h.dados.vento.rajada)),
      nascer,
      por,
    });
  }

  return dias.sort((a, b) => a.data.getTime() - b.data.getTime());
}