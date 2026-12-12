// Ponto único de importação dos tipos do domínio.
// Reexporta tudo de cada módulo: evita manter listas de nomes manuais,
// que quebram a cada tipo novo ou movido.

export type * from './weather';
export type * from './score';
export type * from './api';
export type * from './astronomy';
export type * from './forecast';
export type * from './daily';