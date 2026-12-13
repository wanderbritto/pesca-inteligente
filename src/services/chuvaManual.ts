// Relato manual de chuva: o usuário corrige o modelo.
// Nenhum modelo vê chuva convectiva de célula pequena: a grade do ECMWF
// é de ~27 km e não há pluviômetro em Vila Velha. Quando o usuário diz
// "está chovendo aqui", esse relato tem prioridade sobre a estimativa —
// por tempo limitado, para não envelhecer.

import type { CondicoesAtuais } from '../types';

const CHAVE = 'pesca-inteligente:chuva-manual';

/** Quanto tempo um relato vale depois de feito. */
export const VALIDADE_MINUTOS = 90;

export type IntensidadeManual = 'garoa' | 'chuva';

/** mm/h equivalente de cada intensidade relatada. */
export const CHUVA_POR_INTENSIDADE: Record<IntensidadeManual, number> = {
  // Mesma ordem de grandeza dos limiares de `avaliarChuva`:
  // garoa fica abaixo de 0,5 mm/h; chuva passa de 2 mm/h e aciona o teto.
  garoa: 0.3,
  chuva: 3,
};

/** Código WMO coerente com cada intensidade, para o card não dizer "Nublado"
 *  enquanto chove. 51 = garoa fraca, 63 = chuva moderada. */
const CODIGO_POR_INTENSIDADE: Record<IntensidadeManual, number> = {
  garoa: 51,
  chuva: 63,
};

export interface RelatoChuva {
  intensidade: IntensidadeManual;
  /** mm/h equivalente, já resolvido. */
  precipitacao: number;
  reportadoEm: Date;
}

interface RelatoSalvo {
  intensidade: IntensidadeManual;
  reportadoEm: string;
}

/** Minutos desde o relato, arredondados. */
export function idadeEmMinutos(
  relato: RelatoChuva,
  agora = new Date(),
): number {
  const diferenca = agora.getTime() - relato.reportadoEm.getTime();
  return Math.max(0, Math.round(diferenca / 60000));
}

/** Um relato só vale dentro da janela de validade. */
export function relatoValido(
  relato: RelatoChuva | null,
  agora = new Date(),
): boolean {
  if (!relato) return false;
  return idadeEmMinutos(relato, agora) <= VALIDADE_MINUTOS;
}

/**
 * Lê o relato salvo. Devolve `null` quando não existe, quando expirou ou
 * quando o `localStorage` está bloqueado (aba privada no Safari).
 */
export function lerRelato(agora = new Date()): RelatoChuva | null {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;

    const salvo = JSON.parse(bruto) as RelatoSalvo;

    if (salvo.intensidade !== 'garoa' && salvo.intensidade !== 'chuva') {
      return null;
    }

    const reportadoEm = new Date(salvo.reportadoEm);
    if (Number.isNaN(reportadoEm.getTime())) return null;

    const relato: RelatoChuva = {
      intensidade: salvo.intensidade,
      precipitacao: CHUVA_POR_INTENSIDADE[salvo.intensidade],
      reportadoEm,
    };

    if (!relatoValido(relato, agora)) {
      localStorage.removeItem(CHAVE);
      return null;
    }

    return relato;
  } catch {
    return null;
  }
}

/** Salva e devolve o relato já normalizado. */
export function salvarRelato(
  intensidade: IntensidadeManual,
  agora = new Date(),
): RelatoChuva | null {
  try {
    const salvo: RelatoSalvo = {
      intensidade,
      reportadoEm: agora.toISOString(),
    };
    localStorage.setItem(CHAVE, JSON.stringify(salvo));
    return lerRelato(agora);
  } catch {
    return null;
  }
}

export function limparRelato(): void {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // Sem localStorage não há o que limpar.
  }
}

/**
 * Condições com o relato aplicado. Sem relato válido, devolve o objeto
 * original — o modelo continua mandando.
 */
export function aplicarRelato(
  condicoes: CondicoesAtuais,
  relato: RelatoChuva | null,
  agora = new Date(),
): CondicoesAtuais {
  if (!relatoValido(relato, agora)) return condicoes;

  const terminaEm = new Date(
    relato!.reportadoEm.getTime() + VALIDADE_MINUTOS * 60_000,
  );

  return {
    ...condicoes,
    precipitacao: relato!.precipitacao,
    chuvaAgora: relato!.precipitacao,
    codigoTempo: CODIGO_POR_INTENSIDADE[relato!.intensidade],
    // A chuva relatada acaba quando o relato expira, não quando o modelo diz.
    chuvaTerminaEm: terminaEm,
  };
}