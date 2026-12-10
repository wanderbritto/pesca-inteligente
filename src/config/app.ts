// Configurações centrais do Pesca Inteligente.
// Alterar aqui reflete no sistema inteiro — não espalhe essas constantes pelo código.

export const APP = {
  nome: 'Pesca Inteligente',
  versao: '0.2.0',
  fusoHorario: 'America/Sao_Paulo',
} as const;

// Localização padrão: Vitória - ES, área de testes do projeto.
export const LOCAL_PADRAO = {
  nome: 'Vitória - ES',
  latitude: -20.3155,
  longitude: -40.3128,
} as const;

// Validade do cache por tipo de dado, em minutos.
// Evita gastar o limite gratuito da Open-Meteo com consultas repetidas.
export const CACHE_MINUTOS = {
  condicoesAtuais: 10,
  previsaoHoraria: 60,
  dadosDoDia: 1440,
} as const;