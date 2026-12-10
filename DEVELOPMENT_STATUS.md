# STATUS DO DESENVOLVIMENTO

Última atualização: 10/12/2026

## Versão do projeto
v0.2.0 — Etapa 2 concluída

## Etapas concluídas
- [x] Etapa 1 — Preparação do ambiente — 10/12/2026
- [x] Etapa 2 — Estrutura inicial — 10/12/2026

## Etapa em andamento
Etapa 3 — Tipos e camada de dados

## Stack e versões instaladas
- Node: v24.16.0 (LTS)
- npm: 11.13.0
- Git: 2.54.0.windows.1
- React: 19.3.1
- Vite: 8.4.2
- TypeScript: 6.0.3
- Tailwind CSS: v4 (plugin @tailwindcss/vite)
- React Router: instalado
- ESLint: 10.15.0

## Estrutura criada
- src/components/{cards,charts,layout,maps}
- src/pages/{Dashboard,Conditions,Forecast,FishingMap,Calendar,Profile,Credits}
- src/services/{core,weather,marine,astronomy,tides}
- src/{hooks,utils,types,config,routes,styles}
- Sidebar com 7 rotas funcionais

## Decisões técnicas tomadas
- Arquitetura frontend puro, sem backend próprio
- Hospedagem será Netlify Free; GitHub Pages descartado (não suporta rotas de SPA)
- Pasta do projeto: D:\Site-Pesca\pesca-inteligente (sem espaços no caminho)
- Node 24 mantido (atende com folga, evita risco)
- Repositório público temporariamente; tornar privado até a Etapa 9
- React Router aprovado pelo usuário como dependência de navegação
- Tailwind v4 sem arquivo tailwind.config.js (configuração vive no CSS, via @theme)
- Paleta definida em @theme: marinho 900/800/700 e turquesa 500/400
- Marés fora do escopo ativo (sem fonte gratuita viável)

## Pendências conhecidas
- Marés: aguardando fonte gratuita autorizada
- Atualizar Node 24.16.0 para 24.24.0 (opcional, não bloqueante)
- Tornar o repositório privado antes da Etapa 10

## Próximo passo exato
Etapa 3.1 — criar os tipos TypeScript do domínio em src/types
(clima, mar, índice de pesca e resultado de API).

## Último commit
032817e — feat: estrutura React, Tailwind e rotas com 7 telas
Repositório: https://github.com/wanderbritto/pesca-inteligente