// Dostępne języki strony i ich słowniki tłumaczeń.
// Każdy język ma 2 pliki: teksty interfejsu (common) i komunikaty błędów (errors).
import enCommon from './en/common.json';
import enErrors from './en/errors.json';
import plCommon from './pl/common.json';
import plErrors from './pl/errors.json';

// Identyfikator tekstu, np. 'upload.title'. Polski słownik jest wzorcem.
export type MessageId = keyof typeof plCommon | keyof typeof plErrors;
export type Locale = 'pl' | 'en';

// Typ Record<MessageId, string> sprawia, że brak tłumaczenia to błąd kompilacji.
export const MESSAGES: Record<Locale, Record<MessageId, string>> = {
    pl: { ...plCommon, ...plErrors },
    en: { ...enCommon, ...enErrors },
};

// Przeglądarka po angielsku = strona po angielsku, w każdym innym przypadku po polsku.
export const detectInitialLocale = (): Locale =>
    navigator.language.toLowerCase().startsWith('en') ? 'en' : 'pl';
