import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Obrigatório no GitHub Pages: o site vive em /pesca-inteligente/.
  // Sem isto, o HTML carrega mas os assets dão 404 e a tela fica branca.
  base: '/pesca-inteligente/',

  // O plugin do Tailwind precisa vir junto do React. Sem ele, @theme,
  // @utility e @apply passam direto como CSS inválido e nenhum utilitário
  // é gerado — o app fica sem estilo.
  plugins: [react(), tailwindcss()],
});