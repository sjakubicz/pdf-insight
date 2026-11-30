// Testy walidacji schematu (Vitest): poprawne dane przechodzą, błędne są odrzucane.
import { describe, expect, it } from 'vitest';
import { analysisSchema } from './analysisSchema';
import { sampleAnalysis } from './sampleAnalysis';

const withChanges = (changes: object): unknown => ({ ...sampleAnalysis, ...changes });
const withDocumentChanges = (changes: object): unknown =>
    withChanges({ document: { ...sampleAnalysis.document, ...changes } });

describe('analysisSchema', () => {
    it('przyjmuje poprawny wynik ze schematu z briefu', () => {
        expect(analysisSchema.safeParse(sampleAnalysis).success).toBe(true);
    });

    it('przyjmuje null i puste listy, gdy brak informacji', () => {
        const emptyResult = withChanges({ amounts: [], dates: [], keywords: [] });
        expect(analysisSchema.safeParse(emptyResult).success).toBe(true);
        expect(analysisSchema.safeParse(withDocumentChanges({ date: null })).success).toBe(true);
    });

    it.each([
        ['za mało punktów', withChanges({ keyPoints: ['jeden'] })],
        ['za dużo punktów', withChanges({ keyPoints: Array(8).fill('punkt') })],
        ['data nie w ISO 8601', withChanges({ dates: [{ date: '01.10.2026', context: 'x' }] })],
        [
            'waluta nie w ISO 4217',
            withChanges({ amounts: [{ value: 1, currency: 'zł', context: 'x' }] }),
        ],
        [
            'kwota jako tekst',
            withChanges({ amounts: [{ value: '12 500', currency: 'PLN', context: 'x' }] }),
        ],
        ['nieznany typ dokumentu', withDocumentChanges({ type: 'list' })],
        ['język nie w ISO 639-1', withDocumentChanges({ language: 'polski' })],
        ['brak podsumowania', withChanges({ summary: '' })],
        ['brak sekcji entities', withChanges({ entities: undefined })],
    ])('odrzuca wynik: %s', (_description, invalidResult) => {
        expect(analysisSchema.safeParse(invalidResult).success).toBe(false);
    });
});
