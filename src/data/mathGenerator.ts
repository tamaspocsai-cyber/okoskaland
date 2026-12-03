import type { Choice, Question } from '../types';
import type { MaxNumber } from '../state/store';
import { pick, randInt, shuffle, uid } from '../lib/random';

/** Végtelenített matematikai feladatgenerátor (10-es / 20-as számkör). */

export type MathKind =
  | 'count'
  | 'add'
  | 'sub'
  | 'compare'
  | 'sequence'
  // nehezebb (🔥, 2 csillag)
  | 'missing'
  | 'twostep'
  | 'balance'
  | 'compareExpr'
  | 'skip';

export const MATH_KINDS: { kind: MathKind; emoji: string; label: string; hard?: boolean }[] = [
  { kind: 'count', emoji: '🐞', label: 'Számlálás' },
  { kind: 'add', emoji: '➕', label: 'Összeadás' },
  { kind: 'sub', emoji: '➖', label: 'Kivonás' },
  { kind: 'compare', emoji: '🐊', label: 'Kisebb, nagyobb, egyenlő' },
  { kind: 'sequence', emoji: '❓', label: 'Hiányzó szám' },
  { kind: 'missing', emoji: '🕵️', label: 'Mennyi hiányzik?', hard: true },
  { kind: 'twostep', emoji: '🔁', label: 'Kétlépéses történetek', hard: true },
  { kind: 'balance', emoji: '⚖️', label: 'Mennyit ér egy kép?', hard: true },
  { kind: 'compareExpr', emoji: '🧮', label: 'Krokodil fejszámolással', hard: true },
  { kind: 'skip', emoji: '🐸', label: 'Ugráló számsorok', hard: true },
];

export const HARD_MATH_KINDS = MATH_KINDS.filter((k) => k.hard).map((k) => k.kind);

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

// ── Nehezebb feladatok ─────────────────────────────────────────

/** Hiányzó tag: 3 + ? = 7, illetve 8 − ? = 3 */
function missingQ(max: MaxNumber): Question {
  const item = pick(ITEMS);
  const total = randInt(3, max);
  const a = randInt(1, total - 1);
  const answer = total - a;
  if (Math.random() < 0.5) {
    return {
      id: uid('mis'),
      prompt: `Van ${a} ${item.name}. Hány ${item.acc} kell még kapnod, hogy ${total} legyen?`,
      visual: { kind: 'missing', emoji: item.emoji, a, total, op: '+' },
      ...numberChoices(answer, 1, max),
      stars: 2,
    };
  }
  return {
    id: uid('mis'),
    prompt: `Volt ${total} ${item.name}. Néhány elment, és ${a} maradt. Hány ment el?`,
    visual: { kind: 'missing', emoji: item.emoji, a, total, op: '-' },
    ...numberChoices(answer, 1, max),
    stars: 2,
  };
}

/** Kétlépéses történet: 5 + 3 − 2, illetve 7 − 4 + 2 */
function twostepQ(max: MaxNumber): Question {
  const item = pick(ITEMS);
  if (Math.random() < 0.5) {
    const a = randInt(1, max - 2);
    const b = randInt(1, max - a);
    const c = randInt(1, a + b - 1);
    return {
      id: uid('two'),
      prompt: `Van ${a} ${item.name}. Kapsz még ${b} ${item.acc}, aztán ${c} elmegy. Hány marad?`,
      visual: { kind: 'twostep', emoji: item.emoji, a, b, c, first: '+' },
      ...numberChoices(a + b - c, 0, max),
      stars: 2,
    };
  }
  const a = randInt(3, max);
  const b = randInt(1, a - 1);
  const c = randInt(1, Math.max(1, max - (a - b)));
  return {
    id: uid('two'),
    prompt: `Van ${a} ${item.name}. ${b} elmegy, aztán kapsz még ${c} ${item.acc}. Hány lesz?`,
    visual: { kind: 'twostep', emoji: item.emoji, a, b, c, first: '-' },
    ...numberChoices(a - b + c, 0, max),
    stars: 2,
  };
}

/** Képes „egyenlet”: két alma = 6 → egy alma = ? (néha két ismeretlennel) */
function balanceQ(max: MaxNumber): Question {
  const [x, y] = shuffle(ITEMS).slice(0, 2);
  if (Math.random() < 0.5) {
    const k = max === 10 ? 2 : pick([2, 3]);
    const v = randInt(1, Math.floor(max / k));
    return {
      id: uid('bal'),
      prompt: `${k === 2 ? 'Két' : 'Három'} egyforma ${x.name} együtt ${v * k}. Mennyit ér egy ${x.name}?`,
      visual: {
        kind: 'balance',
        rows: [
          { items: Array(k).fill(x.emoji), total: v * k },
          { items: [x.emoji], total: '?' },
        ],
      },
      ...numberChoices(v, 1, max),
      stars: 2,
    };
  }
  const xv = randInt(1, Math.floor(max / 2));
  const yv = randInt(1, max - xv);
  return {
    id: uid('bal'),
    prompt: `Két ${x.name} együtt ${2 * xv}. Egy ${x.name} és egy ${y.name} együtt ${xv + yv}. Mennyit ér egy ${y.name}?`,
    visual: {
      kind: 'balance',
      rows: [
        { items: [x.emoji, x.emoji], total: 2 * xv },
        { items: [x.emoji, y.emoji], total: xv + yv },
        { items: [y.emoji], total: '?' },
      ],
    },
    ...numberChoices(yv, 1, max),
    stars: 2,
  };
}

function randomExpr(max: number): { text: string; value: number } {
  const value = randInt(2, max - 1);
  if (Math.random() < 0.5) {
    const a = randInt(1, value - 1);
    return { text: `${a} + ${value - a}`, value };
  }
  const a = randInt(value + 1, max);
  return { text: `${a} − ${a - value}`, value };
}

/** Összehasonlítás fejben számolással: 3 + 4 ? 6 */
function compareExprQ(max: MaxNumber): Question {
  const left = randomExpr(max);
  let right: { text: string; value: number };
  const r = Math.random();
  if (r < 0.3) {
    // csavar: ugyanaz az érték, másképp felírva
    right = randomExpr(max);
    for (let i = 0; i < 20 && right.value !== left.value; i++) right = randomExpr(max);
    if (right.value !== left.value) right = { text: String(left.value), value: left.value };
  } else if (r < 0.65) {
    const v = randInt(1, max);
    right = { text: String(v), value: v };
  } else {
    right = randomExpr(max);
  }
  const [L, R] = Math.random() < 0.5 ? [left, right] : [right, left];
  const symbol: '<' | '>' | '=' = L.value > R.value ? '>' : L.value < R.value ? '<' : '=';
  return {
    id: uid('cx'),
    prompt: 'Melyik jel kell a két oldal közé? Előbb számold ki mindkét oldalt! A krokodil a többet akarja megenni!',
    visual: { kind: 'compareExpr', left: L.text, right: R.text },
    choices: shuffle([
      { id: '>', label: 'nagyobb', symbol: '>' as const },
      { id: '<', label: 'kisebb', symbol: '<' as const },
      { id: '=', label: 'egyenlő', symbol: '=' as const },
    ]),
    correctId: symbol,
    stars: 2,
  };
}

/** Ugráló számsor: kettesével, hármasával, ötösével, visszafelé */
function skipQ(max: MaxNumber): Question {
  const steps = max === 10 ? [2, -1, -2] : [2, 3, 5, -1, -2, -3];
  const step = pick(steps);
  const len = 5;
  const span = Math.abs(step) * (len - 1);
  const lo = randInt(0, Math.max(0, max - span));
  const start = step > 0 ? lo : lo + span;
  const items: (number | null)[] = Array.from({ length: len }, (_, i) => start + i * step);
  const hideIdx = randInt(0, len - 1);
  const answer = items[hideIdx] as number;
  items[hideIdx] = null;
  return {
    id: uid('skip'),
    prompt: 'Figyeld meg, hogyan ugrálnak a számok! Melyik szám hiányzik?',
    visual: { kind: 'sequence', items },
    ...numberChoices(answer, 0, max),
    stars: 2,
  };
}

export function makeMathQuestion(max: MaxNumber, kind?: MathKind | 'hardmix'): Question {
  const k: MathKind =
    kind === 'hardmix' ? pick(HARD_MATH_KINDS) : kind ?? pick(MATH_KINDS).kind;
  switch (k) {
    case 'missing':
      return missingQ(max);
    case 'twostep':
      return twostepQ(max);
    case 'balance':
      return balanceQ(max);
    case 'compareExpr':
      return compareExprQ(max);
    case 'skip':
      return skipQ(max);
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
