// Magazyn stanu Redux. Trzyma historię analiz i zapisuje ją w przeglądarce.
import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import {
    FLUSH,
    PAUSE,
    PERSIST,
    persistReducer,
    persistStore,
    PURGE,
    REGISTER,
    REHYDRATE,
} from 'redux-persist';
import { historyPersistConfig } from './historyStorage';
import { historySlice, type HistoryState } from './historySlice';

export const store = configureStore({
    reducer: { history: persistReducer(historyPersistConfig, historySlice.reducer) },
    // Akcje redux-persist niosą funkcje, więc wyłączamy dla nich sprawdzanie danych.
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
});

export const persistor = persistStore(store);

// Typ stanu podajemy jawnie: redux-persist 6 (pisany pod starszy Redux) gubi go
// w configureStore i bez tego stan miałby typ any.
interface RootState {
    history: HistoryState;
}

// Wersje useDispatch/useSelector, które znają typy naszego stanu.
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
