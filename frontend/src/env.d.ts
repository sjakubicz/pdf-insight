// Typy zmiennych środowiskowych Vite (z pliku .env lub ustawień GitHub Actions).
interface ImportMetaEnv {
    // Adres backendu, np. https://pdf-insight-api.vercel.app
    readonly VITE_API_URL: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
