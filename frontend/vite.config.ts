// Konfiguracja Vite (budowanie frontendu). Vitest używa jej też do testów.
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    // GitHub Pages serwuje stronę pod https://<user>.github.io/pdf-insight/
    base: '/pdf-insight/',
    plugins: [react()],
});
