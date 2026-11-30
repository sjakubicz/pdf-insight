// Odczyt tekstu z PDF w przeglądarce (F-02).
// Sam plik PDF nigdzie nie jest wysyłany - dalej idzie tylko tekst.
import type { PDFDocumentProxy } from 'pdfjs-dist';

// Mniej tekstu niż tyle znaków = PDF to najpewniej skan (obrazek bez warstwy tekstowej).
const MIN_TEXT_CHARACTERS = 20;

export const hasEnoughText = (text: string): boolean => text.length >= MIN_TEXT_CHARACTERS;

const readPageText = async (pdf: PDFDocumentProxy, pageNumber: number): Promise<string> => {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    // Każdy element to kawałek tekstu; hasEOL = po nim jest koniec linii.
    return textContent.items
        .map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : ''))
        .join('');
};

export const extractPdfText = async (pdf: PDFDocumentProxy): Promise<string> => {
    const pageNumbers = Array.from({ length: pdf.numPages }, (_, index) => index + 1);
    const pageTexts = await Promise.all(pageNumbers.map((number) => readPageText(pdf, number)));
    // Strony oddzielamy pustą linią, a wielokrotne spacje zamieniamy na jedną.
    return pageTexts
        .join('\n\n')
        .replace(/[ \t]+/g, ' ')
        .trim();
};
