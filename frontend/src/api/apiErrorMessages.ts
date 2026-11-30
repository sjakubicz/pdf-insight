// Kod błędu HTTP z naszego serwera -> identyfikator komunikatu dla użytkownika.
import type { MessageId } from '../i18n/locales';

const MESSAGE_ID_FOR_STATUS: Record<number, MessageId> = {
    413: 'error.tooLarge',
    422: 'error.rejected',
    429: 'error.tooManyRequests',
    502: 'error.badAiAnswer',
    503: 'error.aiUnavailable',
};

export const messageIdForStatus = (status: number): MessageId =>
    MESSAGE_ID_FOR_STATUS[status] ?? 'error.server';
