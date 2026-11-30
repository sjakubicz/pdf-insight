// Konfiguracja Vite (budowanie frontendu) i Vitest (testy jednostkowe).
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // GitHub Pages serwuje stronę pod https://<user>.github.io/pdf-insight/
  base: '/pdf-insight/',
  plugins: [react()],
  test: { environment: 'node' },
});
