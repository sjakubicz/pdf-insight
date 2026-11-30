// Mówi bibliotece react-intl, jakie identyfikatory tekstów istnieją.
// Dzięki temu literówka w <FormattedMessage id="..."> jest błędem kompilacji.
import type { MessageId } from './locales';

declare global {
    namespace FormatjsIntl {
        interface Message {
            ids: MessageId;
        }
    }
}
