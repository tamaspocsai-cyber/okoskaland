import { createContext, useContext, type Dispatch } from 'react';
import type { Action, AppState } from './store';
import type { Mood } from '../types';

export interface GameCtx {
  state: AppState;
  dispatch: Dispatch<Action>;
  /** Csillag jóváírása + repülő csillag animáció. true, ha új kincsesláda nyílt. */
  awardStar: (from: DOMRect | null, amount?: number) => boolean;
  /** Épp látszik-e a kincsesláda (ilyenkor a kvíz vár). */
  chestOpen: boolean;
  setMood: (m: Mood) => void;
  /** Véletlen dicséret (néha a becenévvel). */
  praise: () => string;
}

export const GameContext = createContext<GameCtx | null>(null);

export function useGame(): GameCtx {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame csak GameContext-en belül használható');
  return ctx;
}
