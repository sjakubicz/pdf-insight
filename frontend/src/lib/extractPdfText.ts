// Odczyt tekstu z PDF w przeglądarce (F-02).
// Sam plik PDF nigdzie nie jest wysyłany - dalej idzie tylko tekst.
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { openPdf } from './openPdf';
import { UserFacingError } from './userFacingError';

// Mniej tekstu niż tyle znaków = PDF to najpewniej skan (obrazek bez warstwy tekstowej).
const MIN_TEXT_CHARACTERS = 20;

export interface ExtractedPdf {
  text: string;
  pages: number;
}

const readPageText = async (pdf: PDFDocumentProxy, pageNumber: number): Promise<string> => {
  const page = await pdf.getPage(pageNumber);
  const textContent = await page.getTextContent();
  // Każdy element to kawałek tekstu; hasEOL = po nim jest koniec linii.
  return textContent.items
    .map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : ''))
    .join('');
};

export const extractPdfText = async (file: File): Promise<ExtractedPdf> => {
  const pdf = await openPdf(file);
  const pageNumbers = Array.from({ length: pdf.numPages }, (_, index) => index + 1);
  const pageTexts = await Promise.all(pageNumbers.map((number) => readPageText(pdf, number)));
  // Strony oddzielamy pustą linią, a wielokrotne spacje zamieniamy na jedną.
  const text = pageTexts
    .join('\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
  if (text.length < MIN_TEXT_CHARACTERS) {
    throw new UserFacingError(
      'Ten PDF nie zawiera tekstu (to prawdopodobnie skan). Wgraj PDF z tekstem.',
    );
  }
  return { text, pages: pdf.numPages };
};
