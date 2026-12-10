// Tradução dos códigos WMO da Open-Meteo para português.

interface DescricaoTempo {
  texto: string;
  icone: string;
}

const TABELA: Record<number, DescricaoTempo> = {
  0: { texto: 'Céu limpo', icone: '☀️' },
  1: { texto: 'Predominantemente limpo', icone: '🌤️' },
  2: { texto: 'Parcialmente nublado', icone: '⛅' },
  3: { texto: 'Nublado', icone: '☁️' },
  45: { texto: 'Nevoeiro', icone: '🌫️' },
  48: { texto: 'Nevoeiro com geada', icone: '🌫️' },
  51: { texto: 'Garoa leve', icone: '🌦️' },
  53: { texto: 'Garoa moderada', icone: '🌦️' },
  55: { texto: 'Garoa intensa', icone: '🌦️' },
  56: { texto: 'Garoa congelante leve', icone: '🌧️' },
  57: { texto: 'Garoa congelante intensa', icone: '🌧️' },
  61: { texto: 'Chuva leve', icone: '🌧️' },
  63: { texto: 'Chuva moderada', icone: '🌧️' },
  65: { texto: 'Chuva forte', icone: '🌧️' },
  66: { texto: 'Chuva congelante leve', icone: '🌧️' },
  67: { texto: 'Chuva congelante forte', icone: '🌧️' },
  71: { texto: 'Neve leve', icone: '🌨️' },
  73: { texto: 'Neve moderada', icone: '🌨️' },
  75: { texto: 'Neve forte', icone: '🌨️' },
  77: { texto: 'Grãos de neve', icone: '🌨️' },
  80: { texto: 'Pancadas leves', icone: '🌦️' },
  81: { texto: 'Pancadas moderadas', icone: '🌦️' },
  82: { texto: 'Pancadas fortes', icone: '⛈️' },
  85: { texto: 'Pancadas de neve leves', icone: '🌨️' },
  86: { texto: 'Pancadas de neve fortes', icone: '🌨️' },
  95: { texto: 'Trovoada', icone: '⛈️' },
  96: { texto: 'Trovoada com granizo leve', icone: '⛈️' },
  99: { texto: 'Trovoada com granizo forte', icone: '⛈️' },
};

const DESCONHECIDO: DescricaoTempo = { texto: 'Condição não identificada', icone: '❓' };

/** Devolve texto e ícone para um código WMO, com fallback seguro. */
export function descricaoTempo(codigo: number): DescricaoTempo {
  return TABELA[codigo] ?? DESCONHECIDO;
}