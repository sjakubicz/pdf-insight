// Schemat wyniku analizy (sekcja 04 briefu) zapisany w Zod.
// Każda odpowiedź z serwera jest sprawdzana tym schematem PRZED wyświetleniem.
import { z } from 'zod';

// Data w formacie ISO 8601, np. "2026-09-01".
const isoDate = z.iso.date();

const DOCUMENT_TYPES = ['faktura', 'umowa', 'oferta', 'raport', 'inne'] as const;

export const analysisSchema = z.object({
    document: z.object({
        fileName: z.string(),
        pages: z.number().int().min(1),
        // ISO 639-1: dwie małe litery, np. "pl".
        language: z.string().regex(/^[a-z]{2}$/),
        type: z.enum(DOCUMENT_TYPES),
        title: z.string().nullable(),
        date: isoDate.nullable(),
        // Nasze dodatkowe pole: true = przeanalizowano tylko część dokumentu.
        partialAnalysis: z.boolean().optional(),
    }),
    summary: z.string().min(1),
    keyPoints: z.array(z.string()).min(3).max(7),
    entities: z.object({
        organizations: z.array(z.string()),
        people: z.array(z.string()),
    }),
    amounts: z.array(
        z.object({
            value: z.number(),
            // ISO 4217: trzy wielkie litery, np. "PLN".
            currency: z.string().regex(/^[A-Z]{3}$/),
            context: z.string(),
        }),
    ),
    dates: z.array(z.object({ date: isoDate, context: z.string() })),
    keywords: z.array(z.string()),
});

// Typ TypeScript wygenerowany automatycznie ze schematu - jedno źródło prawdy.
export type Analysis = z.infer<typeof analysisSchema>;
