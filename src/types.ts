export type Screen = 'start' | 'map' | 'math' | 'explore' | 'academy' | 'logic' | 'album';

export type Mood = 'idle' | 'happy' | 'encourage';

/** Egy válaszlehetőség. A `label` mindig felolvasható szöveg. */
export interface Choice {
  id: string;
  label: string;
  emoji?: string;
  number?: number; // számkártya (számjegy + pöttyök)
  plain?: boolean; // számkártya pöttyök nélkül (pl. óra, nagy számok)
  symbol?: '<' | '>' | '=';
  color?: string; // színkártya (CSS szín)
}

/** Egy „mérleg-egyenlet” sora: képek összege = szám (vagy kérdőjel). */
export interface BalanceRow {
  items: string[];
  total: number | '?';
}

/** A feladat képi része – az olvasni nem tudó gyermek ebből számol / következtet. */
export type Visual =
  | { kind: 'count'; emoji: string; n: number }
  | { kind: 'add'; emoji: string; a: number; b: number }
  | { kind: 'sub'; emoji: string; a: number; b: number }
  | { kind: 'compare'; emoji: string; left: number; right: number }
  | { kind: 'sequence'; items: (number | null)[] }
  | { kind: 'scene'; emojis: string }
  | { kind: 'clock'; hour: number }
  | { kind: 'mix'; a: string; b: string }
  // ── nehezebb feladatok ──
  | { kind: 'missing'; emoji: string; a: number; total: number; op: '+' | '-' }
  | { kind: 'twostep'; emoji: string; a: number; b: number; c: number; first: '+' | '-' }
  | { kind: 'balance'; rows: BalanceRow[] }
  | { kind: 'compareExpr'; left: string; right: string }
  | { kind: 'pattern'; items: (string | null)[] }
  | { kind: 'grid'; cells: (string | null)[][]; target: [number, number] }
  | { kind: 'shadow'; emoji: string }
  | { kind: 'memory'; shown: string[]; missingIdx: number };

export interface Question {
  id: string;
  prompt: string; // hangosan felolvasott feladat
  visual?: Visual;
  choices: Choice[];
  correctId: string;
  /** Jutalom első próbálkozásra (alap: 1). A nehéz feladatok 2 csillagot érnek. */
  stars?: number;
  /** Jó válasz után felolvasott magyarázat („miért?”). */
  explain?: string;
}
