// Historia analiz (F-09): ostatnie wyniki, zapisywane w przeglądarce (redux-persist).
import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import type { Analysis } from '../lib/analysisSchema';

// Tyle ostatnich analiz pamiętamy.
const MAX_HISTORY_ENTRIES = 5;

export interface HistoryEntry {
    id: string;
    analyzedAt: string;
    analysis: Analysis;
}

export interface HistoryState {
    entries: HistoryEntry[];
}

const initialState: HistoryState = { entries: [] };

export const historySlice = createSlice({
    name: 'history',
    initialState,
    reducers: {
        analysisSaved: {
            // prepare tworzy id i datę poza reducerem, bo reducer musi być "czysty".
            prepare: (analysis: Analysis) => ({
                payload: { id: nanoid(), analyzedAt: new Date().toISOString(), analysis },
            }),
            reducer: (state, action: PayloadAction<HistoryEntry>) => {
                // Najnowsza na górze; najstarsze ponad limit odpadają.
                state.entries = [action.payload, ...state.entries].slice(0, MAX_HISTORY_ENTRIES);
            },
        },
        historyCleared: (state) => {
            state.entries = [];
        },
    },
});

export const { analysisSaved, historyCleared } = historySlice.actions;
