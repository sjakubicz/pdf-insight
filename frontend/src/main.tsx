// Start aplikacji: React "wkleja" komponent App do <div id="root"> z index.html.
// ChakraProvider z domyślnym motywem Chakra (defaultSystem) daje style komponentów.
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

const rootElement = document.getElementById('root');

if (rootElement) {
    createRoot(rootElement).render(
        <StrictMode>
            <ChakraProvider value={defaultSystem}>
                <App />
            </ChakraProvider>
        </StrictMode>,
    );
}
