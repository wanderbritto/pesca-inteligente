// Hook único de consulta: carrega, guarda o resultado e sabe refazer.
// Concentra o padrão que estava copiado no Dashboard e na Previsão.

import { useCallback, useEffect, useRef, useState } from 'react';

import { limparCache } from '../services/core/httpClient';
import type { ErroApi, ResultadoApi } from '../types';

export type FaseConsulta = 'carregando' | 'pronto' | 'erro';

export interface EstadoConsulta<T> {
  fase: FaseConsulta;
  dados: T | null;
  origem: 'rede' | 'cache' | null;
  erro: ErroApi | null;
  /** Há uma nova busca em andamento com dados antigos ainda na tela. */
  atualizando: boolean;
  /** Limpa o cache e busca de novo. */
  refazer: () => void;
}

/**
 * Executa uma consulta uma vez e devolve o estado dela.
 * `carregar` deve ser estável (useCallback no chamador) para não repetir a busca.
 */
export function useConsulta<T>(carregar: () => Promise<ResultadoApi<T>>): EstadoConsulta<T> {
  const funcaoRef = useRef(carregar);
  const [fase, setFase] = useState<FaseConsulta>('carregando');
  const [dados, setDados] = useState<T | null>(null);
  const [origem, setOrigem] = useState<'rede' | 'cache' | null>(null);
  const [erro, setErro] = useState<ErroApi | null>(null);
  const [atualizando, setAtualizando] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    funcaoRef.current = carregar;
  });

  useEffect(() => {
    let ativo = true;

    funcaoRef.current().then((resultado) => {
      if (!ativo) return;

      setAtualizando(false);

      if (resultado.ok) {
        setDados(resultado.dados);
        setOrigem(resultado.origem);
        setErro(null);
        setFase('pronto');
        return;
      }

      setErro(resultado.erro);
      setFase('erro');
    });

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  // `atualizando` é ligado AQUI, no manipulador do evento, e não dentro do
  // efeito. setState síncrono no corpo do useEffect dispara renders em
  // cascata — é o que a regra react-hooks/set-state-in-effect aponta.
  // O desligamento continua no `.then`, que já é assíncrono.
  const refazer = useCallback(() => {
    // Sem isso, o "atualizar" devolveria o mesmo cache e pareceria travado.
    limparCache();
    setAtualizando(true);
    setTentativa((n) => n + 1);
  }, []);

  return { fase, dados, origem, erro, atualizando, refazer };
}