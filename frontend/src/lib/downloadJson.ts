// Pobieranie wyniku jako pliku .json (F-05).

// "umowa.pdf" -> "umowa-insight.json"
export const toJsonFileName = (pdfFileName: string): string =>
  `${pdfFileName.replace(/\.pdf$/i, '')}-insight.json`;

export const downloadJson = (data: unknown, fileName: string): void => {
  // Tworzymy plik w pamięci przeglądarki i "klikamy" ukryty link, który go pobiera.
  const jsonBlob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const downloadUrl = URL.createObjectURL(jsonBlob);
  const downloadLink = document.createElement('a');
  downloadLink.href = downloadUrl;
  downloadLink.download = fileName;
  downloadLink.click();
  // Zwalniamy pamięć zajętą przez plik.
  URL.revokeObjectURL(downloadUrl);
};
