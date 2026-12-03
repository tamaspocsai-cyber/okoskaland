import type { Question } from '../types';
import { shuffle, randInt, uid } from '../lib/random';

/** Okosító Akadémia – tanító modulok (1. tanító fázis, 2. gyakorló fázis). */

export interface SequenceStep {
  icon: string; // emoji, vagy 'cocoon' → egyedi SVG
  label: string;
  say: string;
}

export type LessonKind =
  | { type: 'sequence'; intro: string; outro: string; steps: SequenceStep[] }
  | { type: 'colors' }
  | { type: 'clock' };

export interface Lesson {
  id: string;
  emoji: string;
  title: string; // felolvasott cím
  bg: string;
  kind: LessonKind;
  practice: () => Question[];
}

const COLORS = {
  red: { css: '#ef4444', name: 'piros' },
  yellow: { css: '#facc15', name: 'sárga' },
  blue: { css: '#3b82f6', name: 'kék' },
  green: { css: '#22c55e', name: 'zöld' },
  orange: { css: '#fb923c', name: 'narancssárga' },
  purple: { css: '#a855f7', name: 'lila' },
} as const;
export type ColorKey = keyof typeof COLORS;
export const COLOR_INFO = COLORS;

export const COLOR_MIXES: { a: ColorKey; b: ColorKey; result: ColorKey }[] = [
  { a: 'blue', b: 'yellow', result: 'green' },
  { a: 'red', b: 'yellow', result: 'orange' },
  { a: 'red', b: 'blue', result: 'purple' },
];

/** Egyszerű képes kérdés készítése – az első válasz a helyes. */
function q(prompt: string, choices: [string, string][], scene?: string): Question {
  return {
    id: uid('lp'),
    prompt,
    visual: scene ? { kind: 'scene', emojis: scene } : undefined,
    choices: shuffle(choices.map(([emoji, label], i) => ({ id: `c${i}`, emoji, label }))),
    correctId: 'c0',
  };
}

function clockQuestion(): Question {
  const hour = randInt(1, 12);
  const opts = new Set<number>([hour]);
  while (opts.size < 3) opts.add(randInt(1, 12));
  return {
    id: uid('clk'),
    prompt: 'Nézd meg a kismutatót! Hány óra van?',
    visual: { kind: 'clock', hour },
    choices: shuffle([...opts]).map((n) => ({ id: `n${n}`, label: `${n} óra`, number: n, plain: true })),
    correctId: `n${hour}`,
  };
}

function colorQuestion(i: number): Question {
  const m = COLOR_MIXES[i];
  const all: ColorKey[] = ['green', 'orange', 'purple'];
  return {
    id: uid('col'),
    prompt: `Milyen szín lesz, ha a ${COLORS[m.a].name} és a ${COLORS[m.b].name} festéket összekeverjük?`,
    visual: { kind: 'mix', a: COLORS[m.a].css, b: COLORS[m.b].css },
    choices: shuffle(all).map((k) => ({ id: k, label: COLORS[k].name, color: COLORS[k].css })),
    correctId: m.result,
  };
}

export const LESSONS: Lesson[] = [
  {
    id: 'butterfly',
    emoji: '🦋',
    title: 'Hogyan lesz a hernyóból pillangó?',
    bg: 'from-lime-200 to-emerald-300',
    kind: {
      type: 'sequence',
      intro: 'Hogyan lesz a hernyóból pillangó? Koppints mindig a csillogó képre, és elmesélem!',
      outro: 'Ugye milyen csodás? A pici petéből hernyó lesz, a hernyóból báb, a bábból pedig gyönyörű pillangó!',
      steps: [
        { icon: '🥚', label: 'pete', say: 'A pillangó egy pici petét rak egy levélre.' },
        { icon: '🐛', label: 'hernyó', say: 'A petéből kibújik egy éhes kis hernyó. Sokat eszik, és nagyon megnő.' },
        { icon: 'cocoon', label: 'báb', say: 'Aztán a hernyó bebábozódik. A bábban csendben pihen és átalakul.' },
        { icon: '🦋', label: 'pillangó', say: 'Végül a bábból gyönyörű pillangó bújik elő, kitárja a szárnyait, és elrepül!' },
      ],
    },
    practice: () => [
      q('Mi bújik ki a pici petéből?', [['🐛', 'hernyó'], ['🦋', 'pillangó'], ['🐝', 'méhecske']], '🥚'),
      q('Mi lesz a hernyóból a végén?', [['🦋', 'pillangó'], ['🐞', 'katicabogár'], ['🐦', 'madár']], '🐛'),
      q('Melyik volt a legelső lépés?', [['🥚', 'pete'], ['🐛', 'hernyó'], ['🦋', 'pillangó']]),
    ],
  },
  {
    id: 'colors',
    emoji: '🎨',
    title: 'Alapszínek és kevert színek',
    bg: 'from-pink-200 to-violet-300',
    kind: { type: 'colors' },
    practice: () => shuffle([0, 1, 2]).map(colorQuestion),
  },
  {
    id: 'clock',
    emoji: '🕒',
    title: 'Az óra kismutatója és nagymutatója',
    bg: 'from-sky-200 to-blue-300',
    kind: { type: 'clock' },
    practice: () => [clockQuestion(), clockQuestion(), clockQuestion()],
  },
  {
    id: 'bread',
    emoji: '🍞',
    title: 'Miből lesz a kenyér?',
    bg: 'from-amber-200 to-orange-300',
    kind: {
      type: 'sequence',
      intro: 'Miből lesz a finom kenyér? Koppints mindig a csillogó képre!',
      outro: 'A búzából liszt lesz, a lisztből tészta, a tésztából pedig ropogós kenyér. Jó étvágyat!',
      steps: [
        { icon: '🌾', label: 'búza', say: 'A földeken búza nő. A búza kalászában vannak a búzaszemek.' },
        { icon: '🚜', label: 'aratás', say: 'Nyáron a nagy gépek learatják a búzát, és kiszedik belőle a szemeket.' },
        { icon: '🏭', label: 'malom', say: 'A malomban a búzaszemekből fehér, puha lisztet őrölnek.' },
        { icon: '🧑‍🍳', label: 'pék', say: 'A pék a lisztből, vízből, sóból és élesztőből tésztát gyúr.' },
        { icon: '🍞', label: 'kenyér', say: 'A forró kemencében megsül a finom, ropogós kenyér!' },
      ],
    },
    practice: () => [
      q('Melyik növényből lesz a liszt?', [['🌾', 'búza'], ['🌷', 'tulipán'], ['🍄', 'gomba']], '🍞'),
      q('Ki süti a kenyeret?', [['🧑‍🍳', 'pék'], ['👨‍🚒', 'tűzoltó'], ['👮', 'rendőr']], '🍞'),
      q('Hol őrlik a búzából a lisztet?', [['🏭', 'malom'], ['🏫', 'iskola'], ['🏥', 'kórház']], '🌾'),
    ],
  },
  {
    id: 'seasons',
    emoji: '🍂',
    title: 'Az évszakok körforgása',
    bg: 'from-yellow-200 to-rose-300',
    kind: {
      type: 'sequence',
      intro: 'Egy évben négy évszak van. Koppints a csillogó képre, és sorban megismered őket!',
      outro: 'A tél után megint jön a tavasz, és minden kezdődik elölről. Ez az évszakok körforgása!',
      steps: [
        { icon: '🌷', label: 'tavasz', say: 'Tavasszal kinyílnak a virágok, és kizöldülnek a fák.' },
        { icon: '☀️', label: 'nyár', say: 'Nyáron meleg van. Strandolunk és fagyizunk.' },
        { icon: '🍂', label: 'ősz', say: 'Ősszel lehullanak a színes falevelek, és elkezdődik az iskola.' },
        { icon: '⛄', label: 'tél', say: 'Télen hideg van, esik a hó, és hóembert építünk.' },
      ],
    },
    practice: () => [
      q('Melyik évszak jön a nyár után?', [['🍂', 'ősz'], ['⛄', 'tél'], ['🌷', 'tavasz']], '☀️'),
      q('Melyik évszak jön a tél után?', [['🌷', 'tavasz'], ['🍂', 'ősz'], ['☀️', 'nyár']], '⛄'),
      q('Melyik évszakban fagyizunk a strandon?', [['☀️', 'nyár'], ['⛄', 'tél'], ['🍂', 'ősz']], '🍦'),
    ],
  },
];
