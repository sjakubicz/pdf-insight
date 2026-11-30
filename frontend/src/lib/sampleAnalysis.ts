// Przykładowy poprawny wynik analizy - używany w testach.
import type { Analysis } from './analysisSchema';

export const sampleAnalysis: Analysis = {
    document: {
        fileName: 'umowa.pdf',
        pages: 4,
        language: 'pl',
        type: 'umowa',
        title: 'Umowa serwisowa',
        date: '2026-09-01',
    },
    summary: 'Umowa określa zasady serwisu. Obowiązuje 12 miesięcy. Wynagrodzenie to 12500 PLN.',
    keyPoints: ['Okres umowy 12 mies.', 'Wynagrodzenie 12 500 PLN', 'Płatność do 10 dnia'],
    entities: { organizations: ['Przykład sp. z o.o.'], people: [] },
    amounts: [{ value: 12500, currency: 'PLN', context: 'wynagrodzenie' }],
    dates: [{ date: '2026-10-01', context: 'termin płatności' }],
    keywords: ['serwis', 'SLA'],
};
