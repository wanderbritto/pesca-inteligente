// Funções auxiliares de formatação numérica.

const RUMOS = [
  'N', 'NNE', 'NE', 'ENE',
  'L', 'LES', 'SE', 'SSE',
  'S', 'SSO', 'SO', 'OSO',
  'O', 'ONO', 'NO', 'NNO',
];

/** Converte graus (0–360) em rumo cardinal em português. */
export function grausParaRumo(graus: number): string {
  const normalizado = ((graus % 360) + 360) % 360;
  const indice = Math.round(normalizado / 22.5) % 16;
  return RUMOS[indice];
}

/** Formata com uma casa decimal e vírgula, padrão brasileiro. */
export function umaCasa(valor: number): string {
  return valor.toFixed(1).replace('.', ',');
}

/** Hora e minuto no fuso local do navegador. */
export function horaCurta(data: Date): string {
  return data.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}