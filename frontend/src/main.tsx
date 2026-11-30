// Start aplikacji: React "wkleja" komponent App do <div id="root"> z index.html.
// ChakraProvider daje style (domyślny motyw Chakra), Provider - stan Redux,
// a PersistGate czeka, aż historia zostanie wczytana z przeglądarki.
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { App } from './App';
import { persistor, store } from './store/store';

const rootElement = document.getElementById('root');

if (rootElement) {
    createRoot(rootElement).render(
        <StrictMode>
            <Provider store={store}>
                <PersistGate loading={null} persistor={persistor}>
                    <ChakraProvider value={defaultSystem}>
                        <App />
                    </ChakraProvider>
                </PersistGate>
            </Provider>
        </StrictMode>,
    );
}
