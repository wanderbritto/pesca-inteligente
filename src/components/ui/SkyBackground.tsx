// Fundo de céu do app, no estilo do app Clima do iOS.
// Gradiente puro em vez de foto: muda com o tempo real e pesa zero bytes.
// Busca as condições direto no serviço; o cache do httpClient evita
// uma segunda requisição quando o Dashboard já consultou o mesmo local.

import { useEffect, useState } from 'react';

import { LOCAL_PADRAO } from '../../config/app';
import { buscarCondicoesAtuais } from '../../services/weather/openMeteo';

export type EstadoCeu = 'noite' | 'tarde' | 'nublado' | 'dia';

const GRADIENTES: Record<EstadoCeu, string> = {
  noite: 'linear-gradient(165deg, #070c18 0%, #16283f 55%, #0a1526 100%)',
  dia: 'linear-gradient(165deg, #16344f 0%, #3d6f96 60%, #24506f 100%)',
  nublado: 'linear-gradient(165deg, #1b242d 0%, #414e59 60%, #2a343d 100%)',
  tarde: 'linear-gradient(165deg, #251a33 0%, #7a4a4e 55%, #3b2530 100%)',
};

interface Brilho {
  cor: string;
  x: number;
  y: number;
  tam: number;
  op: number;
}

const BRILHOS: Record<EstadoCeu, Brilho[]> = {
  noite: [
    { cor: '#2dd4bf', x: 20, y: 15, tam: 45, op: 0.1 },
    { cor: '#3b82f6', x: 80, y: 70, tam: 50, op: 0.12 },
  ],
  dia: [
    { cor: '#e0f2fe', x: 75, y: 10, tam: 55, op: 0.16 },
    { cor: '#5eead4', x: 15, y: 75, tam: 45, op: 0.1 },
  ],
  nublado: [
    { cor: '#94a3b8', x: 30, y: 20, tam: 60, op: 0.12 },
    { cor: '#64748b', x: 80, y: 65, tam: 50, op: 0.1 },
  ],
  tarde: [
    { cor: '#fbbf24', x: 20, y: 25, tam: 55, op: 0.16 },
    { cor: '#f472b6', x: 80, y: 60, tam: 50, op: 0.12 },
  ],
};

interface CondicaoCeu {
  nuvens?: number;
  chuva?: number;
}

/** Classifica o céu pela hora e pela condição real. */
export function estadoDoCeu(hora: Date, condicao: CondicaoCeu = {}): EstadoCeu {
  const h = hora.getHours() + hora.getMinutes() / 60;

  // Fora do horário aproximado de luz: noite, independente de nuvens.
  if (h < 6 || h >= 19) return 'noite';

  const nuvens = condicao.nuvens ?? 0;
  const chuva = condicao.chuva ?? 0;

  if (chuva > 0 || nuvens >= 70) return 'nublado';
  if (h >= 17 || h < 8) return 'tarde';
  return 'dia';
}

export default function SkyBackground() {
  const [nuvens, setNuvens] = useState<number | undefined>(undefined);
  const [chuva, setChuva] = useState<number | undefined>(undefined);
  const [agora, setAgora] = useState(() => new Date());

  // Relógio interno: reavalia o estado do céu sem depender de nova requisição.
  useEffect(() => {
    const id = window.setInterval(() => setAgora(new Date()), 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let ativo = true;

    buscarCondicoesAtuais(LOCAL_PADRAO).then((resultado) => {
      if (!ativo || !resultado.ok) return;

      setNuvens(resultado.dados.coberturaNuvens);
      setChuva(resultado.dados.chuvaAgora ?? resultado.dados.precipitacao);
    });

    return () => {
      ativo = false;
    };
  }, []);

  const estado = estadoDoCeu(agora, { nuvens, chuva });
  const brilhos = BRILHOS[estado];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-[background] duration-700 ease-out"
      style={{ background: GRADIENTES[estado] }}
    >
      {brilhos.map((b, i) => (
        <div
          key={i}
          className="absolute rounded-full blur-3xl transition-all duration-700"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            width: `${b.tam}vw`,
            height: `${b.tam}vw`,
            marginLeft: `${-b.tam / 2}vw`,
            marginTop: `${-b.tam / 2}vw`,
            background: b.cor,
            opacity: b.op,
          }}
        />
      ))}

      {/* Vinheta inferior: profundidade e contraste para o texto. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, transparent 0%, transparent 55%, rgb(6 15 28 / 0.55) 100%)',
        }}
      />
    </div>
  );
}