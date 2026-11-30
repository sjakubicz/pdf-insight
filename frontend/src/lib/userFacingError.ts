// Błąd, który pokazujemy użytkownikowi. Zamiast tekstu niesie identyfikator
// tłumaczenia, więc komunikat wyświetli się w języku wybranym na stronie.
import type { MessageId } from '../i18n/locales';

export class UserFacingError extends Error {
    readonly messageId: MessageId;

    constructor(messageId: MessageId) {
        super(messageId);
        this.messageId = messageId;
    }
}

// Każdy inny (nieprzewidziany) błąd zamieniamy na ogólny komunikat,
// żeby nie pokazywać użytkownikowi technicznych szczegółów.
export const toUserMessageId = (error: unknown): MessageId =>
    error instanceof UserFacingError ? error.messageId : 'error.unexpected';
