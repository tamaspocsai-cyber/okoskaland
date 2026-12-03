/**
 * Alkalmazás-állapot: beállítások + haladás.
 * Kizárólag az eszköz localStorage-ában tárolódik (semmi nem kerül szerverre).
 */

export type MaxNumber = 10 | 20;

export interface Settings {
  nickname: string;
  maxNumber: MaxNumber;
  rate: number;
}

export interface Progress {
  stars: number;
  chestsOpened: number;
  stickers: string[]; // megszerzett matricák azonosítói (ismétlődés nélkül)
}

export interface AppState {
  settings: Settings;
  progress: Progress;
}

export const STARS_PER_CHEST = 5;
const STORAGE_KEY = 'okos-kaland:v1';

export const defaultState: AppState = {
  settings: { nickname: '', maxNumber: 10, rate: 0.9 },
  progress: { stars: 0, chestsOpened: 0, stickers: [] },
};

export type Action =
  | { type: 'ADD_STAR'; amount?: number }
  | { type: 'OPEN_CHEST'; stickerId: string }
  | { type: 'SET_SETTINGS'; settings: Partial<Settings> }
  | { type: 'RESET_PROGRESS' };

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_STAR':
      return { ...state, progress: { ...state.progress, stars: state.progress.stars + (action.amount ?? 1) } };
    case 'OPEN_CHEST': {
      const stickers = state.progress.stickers.includes(action.stickerId)
        ? state.progress.stickers
        : [...state.progress.stickers, action.stickerId];
      return {
        ...state,
        progress: { ...state.progress, chestsOpened: state.progress.chestsOpened + 1, stickers },
      };
    }
    case 'SET_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.settings } };
    case 'RESET_PROGRESS':
      return { ...state, progress: defaultState.progress };
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      settings: { ...defaultState.settings, ...(parsed.settings ?? {}) },
      progress: { ...defaultState.progress, ...(parsed.progress ?? {}) },
    };
  } catch {
    return defaultState;
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* privát mód / letiltott tároló – nem baj, csak nem mentünk */
  }
}

export function pendingChests(p: Progress) {
  return Math.floor(p.stars / STARS_PER_CHEST) - p.chestsOpened;
}
