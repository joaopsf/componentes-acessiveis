/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // No GitHub Pages o app mora em /componentes-acessiveis/. Localmente fica na raiz.
  base: process.env.GITHUB_PAGES ? '/componentes-acessiveis/' : '/',
  server: { port: 5195, strictPort: true },
  preview: { port: 5195, strictPort: true },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/testes/preparar.ts'],
    // O Vitest troca todo CSS por vazio. O tokens.css precisa ser lido de verdade pelo teste de contraste.
    css: { include: [/tokens\.css/] },
  },
})
