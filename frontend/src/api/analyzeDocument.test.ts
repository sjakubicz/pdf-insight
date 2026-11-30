// Testy komunikacji z backendem z "udawanym" fetch (bez prawdziwego serwera).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { sampleAnalysis } from '../lib/sampleAnalysis';
import { analyzeDocument } from './analyzeDocument';

const request = { fileName: 'umowa.pdf', pages: 4, text: 'Treść umowy' };

const mockApiResponse = (body: unknown, status = 200): void => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));
};

describe('analyzeDocument', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('zwraca wynik, który przeszedł walidację schematu', async () => {
    mockApiResponse(sampleAnalysis);
    await expect(analyzeDocument(request)).resolves.toEqual(sampleAnalysis);
  });

  it('nie wyświetla wyniku, który nie pasuje do schematu', async () => {
    mockApiResponse({ ...sampleAnalysis, keyPoints: [] });
    await expect(analyzeDocument(request)).rejects.toThrow('niepoprawny format');
  });

  it('pokazuje polski komunikat przy limicie zapytań', async () => {
    mockApiResponse({ detail: 'Too many' }, 429);
    await expect(analyzeDocument(request)).rejects.toThrow('Zbyt wiele analiz');
  });

  it('pokazuje polski komunikat, gdy serwer jest nieosiągalny', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(analyzeDocument(request)).rejects.toThrow('Brak połączenia');
  });
});
