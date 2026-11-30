// ESLint: reguły jakości kodu. Prettier odpowiada za formatowanie.
import js from '@eslint/js';
import prettierConfig from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
    { ignores: ['dist'] },
    {
        files: ['**/*.{ts,tsx}'],
        extends: [
            js.configs.recommended,
            tseslint.configs.strict,
            reactHooks.configs.flat.recommended,
            reactRefresh.configs.vite,
            prettierConfig,
        ],
        languageOptions: { globals: globals.browser },
        rules: {
            // Standardy z briefu i nasze: bez any, bez console.log, tylko funkcje strzałkowe,
            // max 50 linii na plik.
            '@typescript-eslint/no-explicit-any': 'error',
            'no-console': 'error',
            'func-style': ['error', 'expression'],
            'prefer-arrow-callback': 'error',
            'max-lines': ['error', { max: 50 }],
        },
    },
]);
