// Testy budowania adresu: z ukośnikiem na końcu i bez niego wynik jest taki sam.
import { describe, expect, it } from 'vitest';
import { toAnalyzeUrl } from './analyzeUrl';

describe('toAnalyzeUrl', () => {
  it('nie tworzy podwójnego ukośnika', () => {
    expect(toAnalyzeUrl('https://api.example.com/')).toBe('https://api.example.com/analyze');
    expect(toAnalyzeUrl('https://api.example.com')).toBe('https://api.example.com/analyze');
  });
});
