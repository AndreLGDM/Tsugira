import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // RS-24: o frontend chama a API por caminho relativo (/api); o proxy mantém a mesma origem no desenvolvimento.
    proxy: { '/api': 'http://localhost:8080' },
  },
  test: {
    environment: 'jsdom',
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
