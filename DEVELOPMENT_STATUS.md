# STATUS DO DESENVOLVIMENTO

Última atualização: 10/12/2026

## Versão do projeto
v0.3.0 — Etapa 3 concluída

## Etapas concluídas
- [x] Etapa 1 — Preparação do ambiente — 10/12/2026
- [x] Etapa 2 — Estrutura inicial — 10/12/2026
- [x] Etapa 3 — Tipos e camada de dados — 10/12/2026

## Etapa em andamento
Etapa 4 — Astronomia local

## Stack e versões instaladas
- Node: v24.16.0 (LTS) | npm: 11.13.0 | Git: 2.54.0
- React: 19.3.1 | Vite: 8.4.2 | TypeScript: 6.0.3
- Tailwind CSS: v4 (@tailwindcss/vite, sem arquivo de config)
- React Router: instalado
- ESLint: 10.15.0

## O que já funciona
- Dashboard com condições reais da Open-Meteo para Vitória - ES
- Cliente HTTP central com timeout de 10s, cache em memória e erros em português
- Índice de pesca 0–100 com 5 fatores ponderados e explicação por fator
- Card de condições (temperatura, vento, rajada, umidade, pressão, nuvens, chuva)
- 7 rotas navegáveis com sidebar e destaque do item ativo
- Estado de erro testado em modo Offline (card vermelho, sem tela branca)

## Decisões técnicas tomadas
- Arquitetura frontend puro, sem backend próprio
- Hospedagem: Netlify Free (GitHub Pages descartado: não suporta rotas SPA)
- React Router aprovado pelo usuário como dependência de navegação
- Tailwind v4; paleta em @theme (marinho 900/800/700, turquesa 500/400)
- `erasableSyntaxOnly`: proibido enum — usar union types
- `verbatimModuleSyntax`: obrigatório `import type`
- Serviços devolvem `ResultadoApi<T>` (union discriminada), nunca lançam exceção
- Funções de cálculo são puras (sem rede, sem estado) para permitir testes na Etapa 7
- Pesos do índice centralizados em src/config/score.ts
- Marés fora do escopo ativo (sem fonte gratuita viável)

## Calibragem do índice (v1)
- vento 0.30 | rajada 0.20 | pressão 0.25 | chuva 0.15 | nuvens 0.10
- Limiares: favorável ≥70, atenção ≥40, abaixo disso desfavorável
- Calibragem a refinar na Etapa 7 com dados históricos

## Pendências conhecidas
- Marés: aguardando fonte gratuita autorizada
- Tornar o repositório privado antes da Etapa 10
- Atualizar Node 24.16.0 → 24.24.0 (opcional, não bloqueante)

## Próximo passo exato
Etapa 4.1 — criar src/utils/sun.ts e src/utils/moon.ts com cálculo local
de nascer/pôr do sol e fases da lua, mais o card de astronomia no Dashboard.

## Último commit
b393eab — feat: indice de pesca com pesos configuraveis e card de destaque
Repositório: https://github.com/wanderbritto/pesca-inteligente