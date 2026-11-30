// Nazwa pobieranego pliku z wynikiem: "umowa.pdf" -> "umowa-insight.json".
export const toJsonFileName = (pdfFileName: string): string =>
    `${pdfFileName.replace(/\.pdf$/i, '')}-insight.json`;
