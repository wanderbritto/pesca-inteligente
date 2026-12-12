// Avisa quando o navegador perde a conexão.
// Na beira do rio o sinal cai: a tela precisa dizer isso, não fingir erro de servidor.

import { useEffect, useState } from 'react';

export function useOnline(): boolean {
  const [online, setOnline] = useState(
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );

  useEffect(() => {
    const aoMudar = () => setOnline(navigator.onLine);

    window.addEventListener('online', aoMudar);
    window.addEventListener('offline', aoMudar);

    return () => {
      window.removeEventListener('online', aoMudar);
      window.removeEventListener('offline', aoMudar);
    };
  }, []);

  return online;
}