// Sprawdzenie pliku przed odczytem (F-01): tylko PDF, maksymalnie 10 MB.
export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;

// Zwraca opis problemu po polsku albo null, gdy plik jest w porządku.
export const findPdfFileProblem = (file: File): string | null => {
  // Niektóre systemy nie podają typu pliku, dlatego sprawdzamy też rozszerzenie.
  const looksLikePdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!looksLikePdf) return 'To nie jest plik PDF. Wybierz plik z rozszerzeniem .pdf.';
  if (file.size === 0) return 'Plik jest pusty.';
  if (file.size > MAX_PDF_SIZE_BYTES) return 'Plik jest większy niż 10 MB. Wybierz mniejszy plik.';
  return null;
};
