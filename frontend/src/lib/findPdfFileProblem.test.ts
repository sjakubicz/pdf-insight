// Testy sprawdzania pliku: tylko PDF, nie pusty, maksymalnie 10 MB.
import { describe, expect, it } from 'vitest';
import { findPdfFileProblem, MAX_PDF_SIZE_BYTES } from './findPdfFileProblem';

const fileOfSize = (name: string, type: string, sizeInBytes: number): File =>
  new File([new Uint8Array(sizeInBytes)], name, { type });

describe('findPdfFileProblem', () => {
  it('akceptuje PDF do 10 MB', () => {
    expect(findPdfFileProblem(fileOfSize('a.pdf', 'application/pdf', 1000))).toBeNull();
    expect(
      findPdfFileProblem(fileOfSize('a.pdf', 'application/pdf', MAX_PDF_SIZE_BYTES)),
    ).toBeNull();
  });

  it('odrzuca plik, który nie jest PDF', () => {
    expect(findPdfFileProblem(fileOfSize('a.docx', 'application/msword', 10))).toMatch(/PDF/);
  });

  it('odrzuca PDF większy niż 10 MB', () => {
    const tooBigFile = fileOfSize('a.pdf', 'application/pdf', MAX_PDF_SIZE_BYTES + 1);
    expect(findPdfFileProblem(tooBigFile)).toMatch(/10 MB/);
  });

  it('odrzuca pusty plik', () => {
    expect(findPdfFileProblem(fileOfSize('a.pdf', 'application/pdf', 0))).toMatch(/pusty/);
  });
});
