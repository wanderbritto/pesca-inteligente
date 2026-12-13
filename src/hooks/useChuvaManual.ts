// Estado do relato manual de chuva, com revalidação a cada minuto.

import { useCallback, useEffect, useState } from 'react';

import {
  lerRelato,
  limparRelato,
  salvarRelato,
  type IntensidadeManual,
  type RelatoChuva,
} from '../services/chuvaManual';

export interface EstadoChuvaManual {
  relato: RelatoChuva | null;
  reportar: (intensidade: IntensidadeManual) => void;
  limpar: () => void;
}

export function useChuvaManual(): EstadoChuvaManual {
  // Inicialização preguiçosa: o app é SPA puro, o localStorage já existe
  // na primeira renderização. Ler dentro de um efeito dispararia
  // `react-hooks/set-state-in-effect` sem necessidade.
  const [relato, setRelato] = useState<RelatoChuva | null>(() => lerRelato());

  // Releitura a cada minuto: `lerRelato` devolve null quando expira, então
  // o relato some sozinho e o índice volta ao modelo sem recarregar a página.
  const chave = relato ? relato.reportadoEm.getTime() : null;

  useEffect(() => {
    if (chave === null) return;

    const id = setInterval(() => setRelato(lerRelato()), 60_000);
    return () => clearInterval(id);
  }, [chave]);

  const reportar = useCallback((intensidade: IntensidadeManual) => {
    setRelato(salvarRelato(intensidade));
  }, []);

  const limpar = useCallback(() => {
    limparRelato();
    setRelato(null);
  }, []);

  return { relato, reportar, limpar };
}