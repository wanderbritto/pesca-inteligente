// Estado do radar, reaproveitando o mesmo ciclo de consulta do app.

import { useCallback } from 'react';

import { LOCAL_PADRAO } from '../config/app';
import { buscarRadar } from '../services/radar/rainViewer';
import { useConsulta } from './useConsulta';

export function useRadar() {
  const carregar = useCallback(() => buscarRadar(LOCAL_PADRAO), []);

  return useConsulta(carregar);
}