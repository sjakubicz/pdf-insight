// Zamiana pierwszych stron PDF na obrazy JPEG - potrzebne do OCR skanu (F-10).
import type { PDFDocumentProxy } from 'pdfjs-dist';

// 1 strona obrazu to ok. 2 000 tokenów AI, a darmowy limit to 8 000/min (jak na serwerze).
const MAX_OCR_PAGES = 3;
// Szerokość obrazu strony: tekst jest czytelny, a obraz zużywa mało tokenów.
const PAGE_IMAGE_WIDTH = 850;
const JPEG_QUALITY = 0.7;

const renderPage = async (pdf: PDFDocumentProxy, pageNumber: number): Promise<string> => {
    const page = await pdf.getPage(pageNumber);
    const scale = PAGE_IMAGE_WIDTH / page.getViewport({ scale: 1 }).width;
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    await page.render({ canvas, viewport }).promise;
    // Wynik: "data:image/jpeg;base64,..." - tekstowy zapis obrazu.
    return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
};

export const renderPageImages = async (pdf: PDFDocumentProxy): Promise<string[]> => {
    const pageCount = Math.min(pdf.numPages, MAX_OCR_PAGES);
    const images: string[] = [];
    // Po kolei, a nie naraz - kilka dużych obrazów jednocześnie zajęłoby dużo pamięci.
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
        images.push(await renderPage(pdf, pageNumber));
    }
    return images;
};
