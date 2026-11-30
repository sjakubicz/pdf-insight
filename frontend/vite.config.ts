// Konfiguracja Vite (budowanie frontendu) i Vitest (testy jednostkowe).
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // GitHub Pages serwuje stronę pod https://<user>.github.io/pdf-insight/
  base: '/pdf-insight/',
  plugins: [react()],
  // Testy nie czytają pliku .env (w CI go nie ma), więc podajemy stały adres testowy.
  test: { environment: 'node', env: { VITE_API_URL: 'http://api.test' } },
});
