import type { Choice, Question } from '../types';
import type { MaxNumber } from '../state/store';
import { pick, randInt, shuffle, uid } from '../lib/random';

/** Végtelenített matematikai feladatgenerátor (10-es / 20-as számkör). */

export type MathKind = 'count' | 'add' | 'sub' | 'compare' | 'sequence';

export const MATH_KINDS: { kind: MathKind; emoji: string; label: string }[] = [
  { kind: 'count', emoji: '🐞', label: 'Számlálás' },
  { kind: 'add', emoji: '➕', label: 'Összeadás' },
  { kind: 'sub', emoji: '➖', label: 'Kivonás' },
  { kind: 'compare', emoji: '🐊', label: 'Kisebb, nagyobb, egyenlő' },
  { kind: 'sequence', emoji: '❓', label: 'Hiányzó szám' },
];

// name: alanyeset, acc: tárgyeset (pl. „kapsz még 2 almát”)
const ITEMS = [
  { emoji: '🍎', name: 'alma', acc: 'almát' },
  { emoji: '🐞', name: 'katicabogár', acc: 'katicabogarat' },
  { emoji: '🚗', name: 'autó', acc: 'autót' },
  { emoji: '🐥', name: 'kiscsibe', acc: 'kiscsibét' },
  { emoji: '⚽', name: 'labda', acc: 'labdát' },
  { emoji: '⭐', name: 'csillag', acc: 'csillagot' },
  { emoji: '🐟', name: 'halacska', acc: 'halacskát' },
  { emoji: '🍓', name: 'eper', acc: 'epret' },
  { emoji: '🦕', name: 'dínó', acc: 'dínót' },
  { emoji: '🎈', name: 'lufi', acc: 'lufit' },
] as const;

function numberChoices(correct: number, min: number, max: number): { choices: Choice[]; correctId: string } {
  const set = new Set<number>([correct]);
  const offsets = shuffle([-2, -1, 1, 2, 3, -3]);
  for (const o of offsets) {
    if (set.size >= 3) break;
    const v = correct + o;
    if (v >= min && v <= max) set.add(v);
  }
  // biztonsági tartalék, ha a tartomány nagyon szűk
  let extra = min;
  while (set.size < 3) {
    set.add(extra);
    extra += 1;
  }
  const choices = shuffle([...set]).map((n) => ({ id: `n${n}`, label: String(n), number: n }));
  return { choices, correctId: `n${correct}` };
}

function countQ(max: MaxNumber): Question {
  const item = pick(ITEMS);
  const n = randInt(1, max === 10 ? 10 : 15);
  return {
    id: uid('count'),
    prompt: `Számold meg, hány ${item.name} van a képen!`,
    visual: { kind: 'count', emoji: item.emoji, n },
    ...numberChoices(n, 1, max),
  };
}

function addQ(max: MaxNumber): Question {
  const item = pick(ITEMS);
  const total = randInt(2, max);
  const a = randInt(1, total - 1);
  const b = total - a;
  return {
    id: uid('add'),
    prompt: `Van ${a} ${item.name}, és kapsz még ${b} ${item.acc}. Mennyi lesz összesen?`,
    visual: { kind: 'add', emoji: item.emoji, a, b },
    ...numberChoices(total, 0, max),
  };
}

function subQ(max: MaxNumber): Question {
  const item = pick(ITEMS);
  const a = randInt(2, max);
  const b = randInt(1, a - 1);
  return {
    id: uid('sub'),
    prompt: `Volt ${a} ${item.name}. Ebből ${b} elment. Hány maradt?`,
    visual: { kind: 'sub', emoji: item.emoji, a, b },
    ...numberChoices(a - b, 0, max),
  };
}

/** Névelő szám előtt: „az 1”, „az 5”, egyébként „a” (20-ig). */
function art(n: number) {
  return n === 1 || n === 5 ? 'az' : 'a';
}

function compareQ(max: MaxNumber): Question {
  const item = pick(ITEMS);
  const left = randInt(1, max);
  const right = Math.random() < 0.25 ? left : randInt(1, max);
  const symbol: '<' | '>' | '=' = left > right ? '>' : left < right ? '<' : '=';
  const choices: Choice[] = shuffle([
    { id: '>', label: 'nagyobb', symbol: '>' as const },
    { id: '<', label: 'kisebb', symbol: '<' as const },
    { id: '=', label: 'egyenlő', symbol: '=' as const },
  ]);
  return {
    id: uid('cmp'),
    prompt: `Melyik jel kell ${art(left)} ${left} és ${art(right)} ${right} közé? A krokodil mindig a többet akarja megenni!`,
    visual: { kind: 'compare', emoji: item.emoji, left, right },
    choices,
    correctId: symbol,
  };
}

function sequenceQ(max: MaxNumber): Question {
  const len = randInt(4, 5);
  const start = randInt(0, max - len + 1);
  const items: (number | null)[] = Array.from({ length: len }, (_, i) => start + i);
  const hideIdx = randInt(1, len - 1);
  const answer = items[hideIdx] as number;
  items[hideIdx] = null;
  return {
    id: uid('seq'),
    prompt: 'Melyik szám bújt el a kérdőjel mögé?',
    visual: { kind: 'sequence', items },
    ...numberChoices(answer, 0, max),
  };
}

export function makeMathQuestion(max: MaxNumber, kind?: MathKind): Question {
  const k = kind ?? pick(MATH_KINDS).kind;
  switch (k) {
    case 'count':
      return countQ(max);
    case 'add':
      return addQ(max);
    case 'sub':
      return subQ(max);
    case 'compare':
      return compareQ(max);
    case 'sequence':
      return sequenceQ(max);
  }
}
