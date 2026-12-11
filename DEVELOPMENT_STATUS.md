# STATUS DO DESENVOLVIMENTO

Última atualização: 11/12/2026

## Versão do projeto
v0.4.0 — Etapa 4 concluída

## Etapas concluídas
- [x] Etapa 1 — Preparação do ambiente — 10/12/2026
- [x] Etapa 2 — Estrutura inicial — 10/12/2026
- [x] Etapa 3 — Tipos e camada de dados — 10/12/2026
- [x] Etapa 4 — Astronomia local — 11/12/2026

## Etapa em andamento
Etapa 5 — Previsão horária e diária

## Stack e versões instaladas
- Node: v24.16.0 (LTS) | npm: 11.13.0 | Git: 2.54.0
- React: 19.3.1 | Vite: 8.4.2 | TypeScript: 6.0.3
- Tailwind CSS: v4 (@tailwindcss/vite, sem arquivo de config)
- React Router: instalado
- ESLint: 10.15.0

## O que já funciona
- Dashboard com índice de pesca e condições reais da Open-Meteo
- Índice 0–100 com 7 fatores ponderados (vento, rajada, pressão, chuva, nuvens, lua, luz)
- Astronomia calculada no dispositivo, sem rede (sol e fases da lua)
- Tela de Condições com detalhamento completo e botão de atualizar
- Cliente HTTP central com timeout de 10s, cache em memória e erros em português
- 7 rotas navegáveis com sidebar e destaque do item ativo
- Estados de erro testados (card vermelho, nunca tela branca)

## Decisões técnicas tomadas
- Arquitetura frontend puro, sem backend próprio
- Hospedagem: Netlify Free (GitHub Pages descartado: não suporta rotas SPA)
- React Router aprovado pelo usuário como dependência de navegação
- Tailwind v4; paleta em @theme (marinho 900/800/700, turquesa 500/400)
- `erasableSyntaxOnly`: proibido enum — usar union types
- `verbatimModuleSyntax`: obrigatório `import type`
- Serviços devolvem `ResultadoApi<T>` (union discriminada), nunca lançam exceção
- Cálculos puros (sem rede, sem estado) para permitir testes na Etapa 7
- Pesos do índice centralizados em src/config/score.ts
- Marés fora do escopo ativo (sem fonte gratuita viável)

## Calibragem do índice (v2)
- vento 0.25 | rajada 0.17 | pressão 0.20 | chuva 0.12
- nuvens 0.08 | lua 0.10 | luz 0.08
- Limiares: favorável ≥70, atenção ≥40, abaixo disso desfavorável
- Nome da fase da lua exibido igual ao card de astronomia (fonte única: moon.ts)

## Pendências conhecidas
- Marés: aguardando fonte gratuita autorizada
- Tornar o repositório privado antes da Etapa 10
- Atualizar Node 24.16.0 → 24.24.0 (opcional, não bloqueante)

## Próximo passo exato
Etapa 5.1 — tipos de previsão horária/diária e serviço Open-Meteo
com os endpoints hourly e daily.

## Último commit
b393eab (Etapa 3) + ajustes da Etapa 4
Repositório: https://github.com/wanderbritto/pesca-inteligente

