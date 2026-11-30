// Kod błędu HTTP z naszego serwera -> komunikat po polsku dla użytkownika.
const MESSAGE_FOR_STATUS: Record<number, string> = {
  413: 'Dokument jest za duży do analizy.',
  422: 'Serwer nie przyjął treści dokumentu.',
  429: 'Zbyt wiele analiz w krótkim czasie. Spróbuj ponownie za minutę.',
  502: 'Usługa AI nie zwróciła poprawnego wyniku. Spróbuj ponownie.',
  503: 'Usługa AI jest chwilowo przeciążona. Spróbuj ponownie za minutę.',
};

export const messageForStatus = (status: number): string =>
  MESSAGE_FOR_STATUS[status] ?? 'Serwer analizy zwrócił błąd. Spróbuj ponownie.';
