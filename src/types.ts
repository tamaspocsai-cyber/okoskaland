export type Screen = 'start' | 'map' | 'math' | 'explore' | 'academy' | 'album';

export type Mood = 'idle' | 'happy' | 'encourage';

/** Egy válaszlehetőség. A `label` mindig felolvasható szöveg. */
export interface Choice {
  id: string;
  label: string;
  emoji?: string;
  number?: number; // számkártya (számjegy + pöttyök)
  plain?: boolean; // számkártya pöttyök nélkül (pl. óra)
  symbol?: '<' | '>' | '=';
  color?: string; // színkártya (CSS szín)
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
  | { kind: 'mix'; a: string; b: string };

export interface Question {
  id: string;
  prompt: string; // hangosan felolvasott feladat
  visual?: Visual;
  choices: Choice[];
  correctId: string;
}
