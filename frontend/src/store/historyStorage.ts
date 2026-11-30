// Zapis historii w localStorage (redux-persist). Przy odczycie sprawdzamy każdy
// wpis schematem, bo dane w przeglądarce mogły zostać zmienione ręcznie albo
// pochodzić ze starszej wersji aplikacji (F-04: walidacja przed wyświetleniem).
import { createTransform, type PersistConfig } from 'redux-persist';
// Wersja es (ESM) - wersja lib (CommonJS) w Vite daje opakowanie zamiast storage.
import storage from 'redux-persist/es/storage';
import { z } from 'zod';
import { analysisSchema } from '../lib/analysisSchema';
import type { HistoryEntry, HistoryState } from './historySlice';

const historyEntrySchema = z.object({
    id: z.string(),
    analyzedAt: z.iso.datetime(),
    analysis: analysisSchema,
});

const isValidEntry = (entry: unknown): entry is HistoryEntry =>
    historyEntrySchema.safeParse(entry).success;

const keepOnlyValidEntries = createTransform<HistoryEntry[], unknown>(
    (entries) => entries,
    (storedEntries) => (Array.isArray(storedEntries) ? storedEntries.filter(isValidEntry) : []),
    { whitelist: ['entries'] },
);

export const historyPersistConfig: PersistConfig<HistoryState> = {
    key: 'pdf-insight-history',
    storage,
    whitelist: ['entries'],
    transforms: [keepOnlyValidEntries],
};
