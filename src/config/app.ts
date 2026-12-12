// Configurações centrais do Pesca Inteligente.
// Alterar aqui reflete no sistema inteiro — não espalhe essas constantes pelo código.

export const APP = {
  nome: 'Pesca Inteligente',
  versao: '0.2.0',
  fusoHorario: 'America/Sao_Paulo',
} as const;

// Localização padrão: IBES, Vila Velha - ES.
// O centro de Vitória ficava a ~4 km daqui e caía em outra célula do modelo,
// que reportava 0 mm enquanto chovia. Coordenada do teste real.
export const LOCAL_PADRAO = {
  nome: 'Vila Velha - ES',
  latitude: -20.281195,
  longitude: -40.30121,
} as const;

// Validade do cache por tipo de dado, em minutos.
// Evita gastar o limite gratuito da Open-Meteo com consultas repetidas.
export const CACHE_MINUTOS = {
  condicoesAtuais: 10,
  previsaoHoraria: 60,
  dadosDoDia: 1440,
} as const;