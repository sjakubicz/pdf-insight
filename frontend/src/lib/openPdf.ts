// Otwieranie pliku PDF biblioteką pdf.js.
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist';
// "?url" = Vite poda poprawny adres pliku workera, także pod /pdf-insight/ na GitHub Pages.
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { UserFacingError } from './userFacingError';

// Worker = osobny wątek, w którym pdf.js czyta plik, nie blokując strony.
GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const openPdf = async (file: File): Promise<PDFDocumentProxy> => {
  try {
    return await getDocument({ data: await file.arrayBuffer() }).promise;
  } catch {
    throw new UserFacingError(
      'Nie udało się otworzyć PDF. Plik może być uszkodzony lub zaszyfrowany.',
    );
  }
};
