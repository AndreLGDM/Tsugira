import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // RS-27: o .env fica na raiz do repositório e só variáveis com o prefixo CONTATO_ chegam ao navegador (import.meta.env);
  // DB_, JWT_, ADMIN_ e DEMO_ nunca entram no bundle. Nunca ponha segredo em variável CONTATO_.
  envDir: '..',
  envPrefix: 'CONTATO_',
  server: {
    // RS-24: o frontend chama a API por caminho relativo (/api); o proxy mantém a mesma origem no desenvolvimento.
    proxy: { '/api': 'http://localhost:8080' },
  },
  test: {
    environment: 'jsdom',
    // os formulários digitam dezenas de campos com userEvent; com a cobertura ligada (v8) um teste passa de 5 s sem estar quebrado
    testTimeout: 15000,
    globals: true, // o cleanup automático da Testing Library depende de afterEach global
    setupFiles: ['./src/setupTests.js'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/**/*.test.{js,jsx}', 'src/setupTests.js', 'src/main.jsx'],
      reporter: ['text', 'json-summary'], // o CI lê coverage/coverage-summary.json
      thresholds: { lines: 70 },
    },
  },
});
