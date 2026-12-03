import type { Choice, Question } from '../types';
import { cycleDeck, pick, randInt, shuffle, uid } from '../lib/random';

/**
 * Fejtörő Hegy – logikai feladatok. Mind 2 csillagot ér első próbálkozásra.
 * Mintázat, képes sudoku, árnyékkereső, memória, kakukktojás, találós/beugratós kérdések.
 */

export type LogicKind = 'pattern' | 'grid' | 'shadow' | 'memory' | 'oddone' | 'riddle';

export const LOGIC_KINDS: { kind: LogicKind; emoji: string; label: string }[] = [
  { kind: 'pattern', emoji: '🔴🔵', label: 'Mi jön ezután? (mintázat)' },
  { kind: 'grid', emoji: '🧩', label: 'Képes sudoku' },
  { kind: 'shadow', emoji: '👤', label: 'Kinek az árnyéka?' },
  { kind: 'memory', emoji: '🙈', label: 'Mi tűnt el? (memória)' },
  { kind: 'oddone', emoji: '🥚', label: 'Kakukktojás' },
  { kind: 'riddle', emoji: '🤔', label: 'Találós és beugratós kérdések' },
];

/** Emojik felolvasható neve. */
const NAMES: Record<string, string> = {
  '🔴': 'piros kör', '🟡': 'sárga kör', '🔵': 'kék kör', '🟢': 'zöld kör', '🟣': 'lila kör', '🟠': 'narancssárga kör',
  '⭐': 'csillag', '🔺': 'háromszög', '⬛': 'fekete négyzet', '❤️': 'szív', '🔷': 'kék rombusz', '🌙': 'holdacska',
  '🐶': 'kutya', '🐱': 'cica', '🐰': 'nyuszi', '🐸': 'béka', '🐵': 'majom', '🐷': 'malac', '🐮': 'tehén', '🦊': 'róka',
  '🍎': 'alma', '🍌': 'banán', '🍇': 'szőlő', '🍓': 'eper', '🍊': 'narancs', '🍐': 'körte', '🍋': 'citrom', '🍑': 'barack',
  '🐈': 'macska', '🐕': 'kutya', '🐇': 'nyúl', '🐿️': 'mókus',
  '🚗': 'autó', '🚙': 'terepjáró', '🚌': 'busz', '🚚': 'teherautó', '🚜': 'traktor',
  '✈️': 'repülőgép', '🚁': 'helikopter', '🚀': 'rakéta', '🛸': 'ufó',
  '🦒': 'zsiráf', '🦌': 'szarvas', '🐎': 'ló', '🐫': 'teve', '🦙': 'láma',
  '🦆': 'kacsa', '🐓': 'kakas', '🐧': 'pingvin', '🦉': 'bagoly', '🦜': 'papagáj',
  '🐟': 'hal', '🐬': 'delfin', '🐳': 'bálna', '🦈': 'cápa', '🐙': 'polip',
  '🎸': 'gitár', '🎻': 'hegedű', '🎺': 'trombita', '🥁': 'dob',
  '🔨': 'kalapács', '🔧': 'csavarkulcs', '🪚': 'fűrész', '✂️': 'olló',
  '⚽': 'focilabda', '🏀': 'kosárlabda', '🎈': 'lufi', '🧸': 'maci', '🪁': 'papírsárkány', '🎲': 'dobókocka',
  '🌻': 'napraforgó', '🌷': 'tulipán', '🍄': 'gomba', '🌵': 'kaktusz', '🌲': 'fenyőfa',
};

const nameOf = (e: string) => NAMES[e] ?? 'kép';
const emojiChoice = (e: string): Choice => ({ id: e, label: nameOf(e), emoji: e });

// ── 1. Mintázat ─────────────────────────────────────────────────
const PATTERN_POOLS = [
  ['🔴', '🟡', '🔵', '🟢', '🟣', '🟠'],
  ['⭐', '🔺', '⬛', '❤️', '🔷', '🌙'],
  ['🐶', '🐱', '🐰', '🐸', '🐵', '🐷'],
  ['🍎', '🍌', '🍇', '🍓', '🍊', '🍐'],
];
const TEMPLATES = ['AB', 'ABB', 'AAB', 'ABC', 'AABB', 'ABBC', 'ABCB', 'AABC'];

function patternQ(): Question {
  const pool = shuffle(pick(PATTERN_POOLS));
  const tpl = pick(TEMPLATES);
  const letters = [...new Set(tpl.split(''))];
  const map = new Map(letters.map((l, i) => [l, pool[i]]));
  const len = Math.max(7, tpl.length * 2 + 1) + (Math.random() < 0.5 ? 1 : 0);
  const full = Array.from({ length: len }, (_, i) => map.get(tpl[i % tpl.length])!);
  // többnyire a következőt kell kitalálni, néha egy középen hiányzót (csavar)
  const hideIdx = Math.random() < 0.65 ? len - 1 : randInt(tpl.length, len - 2);
  const answer = full[hideIdx];
  const items: (string | null)[] = full.map((e, i) => (i === hideIdx ? null : e));
  const used = [...map.values()];
  const extra = pool.filter((e) => !used.includes(e));
  const opts = new Set<string>([answer]);
  for (const e of shuffle(used)) if (opts.size < 3) opts.add(e);
  for (const e of extra) if (opts.size < 3) opts.add(e);
  return {
    id: uid('pat'),
    prompt:
      hideIdx === len - 1
        ? 'Figyeld meg a sort! Melyik kép jön a kérdőjel helyére, hogy folytatódjon a minta?'
        : 'Valami kimaradt a sor közepéből! Melyik kép bújt el a kérdőjel mögé?',
    visual: { kind: 'pattern', items },
    choices: shuffle([...opts]).map(emojiChoice),
    correctId: answer,
    stars: 2,
  };
}

// ── 2. Képes sudoku (latin négyzet) ─────────────────────────────
const GRID_POOLS = [
  ['🐶', '🐱', '🐰', '🐸'],
  ['🍎', '🍌', '🍇', '🍓'],
  ['🔴', '🟡', '🔵', '🟢'],
  ['⚽', '🎈', '🧸', '🎲'],
];

function gridQ(): Question {
  const n = Math.random() < 0.45 ? 4 : 3;
  const symbols = shuffle(pick(GRID_POOLS)).slice(0, n);
  const rowPerm = shuffle([...Array(n).keys()]);
  const colPerm = shuffle([...Array(n).keys()]);
  const solved = rowPerm.map((r) => colPerm.map((c) => symbols[(r + c) % n]));
  const tr = randInt(0, n - 1);
  const tc = randInt(0, n - 1);
  const answer = solved[tr][tc];

  // Elrejtünk néhány további mezőt, de úgy, hogy a sor és oszlop együtt egyértelműen kiadja a választ
  const extraHidden = n === 3 ? 2 : 5;
  let cells: (string | null)[][] = solved.map((row) => [...row]);
  for (let attempt = 0; attempt < 200; attempt++) {
    const c = solved.map((row) => [...row]) as (string | null)[][];
    c[tr][tc] = null;
    const others = shuffle(
      [...Array(n * n).keys()].map((k) => [Math.floor(k / n), k % n] as const).filter(([r, cc]) => !(r === tr && cc === tc)),
    ).slice(0, extraHidden);
    for (const [r, cc] of others) c[r][cc] = null;
    const known = new Set<string>();
    for (let i = 0; i < n; i++) {
      if (c[tr][i]) known.add(c[tr][i]!);
      if (c[i][tc]) known.add(c[i][tc]!);
    }
    // akkor jó, ha sorban VAGY oszlopban önmagában nem dönthető el (csavar), de együtt igen
    const rowKnown = c[tr].filter(Boolean).length;
    const colKnown = c.map((row) => row[tc]).filter(Boolean).length;
    if (known.size === n - 1 && (rowKnown < n - 1 || colKnown < n - 1)) {
      cells = c;
      break;
    }
    if (attempt === 199) {
      cells = solved.map((row) => [...row]);
      cells[tr][tc] = null;
    }
  }

  const opts = new Set<string>([answer]);
  for (const s of shuffle(symbols)) if (opts.size < 3) opts.add(s);
  return {
    id: uid('grid'),
    prompt:
      'Képes sudoku! Minden sorban és minden oszlopban mindegyik kép csak egyszer lehet. Melyik kép kerül a kérdőjel helyére?',
    visual: { kind: 'grid', cells, target: [tr, tc] },
    choices: shuffle([...opts]).map(emojiChoice),
    correctId: answer,
    stars: 2,
  };
}

// ── 3. Árnyékkereső ─────────────────────────────────────────────
const SHADOW_GROUPS = [
  ['🐈', '🐕', '🐇', '🐿️'],
  ['🚗', '🚙', '🚌', '🚚', '🚜'],
  ['🍎', '🍐', '🍊', '🍋', '🍑'],
  ['✈️', '🚁', '🚀', '🛸'],
  ['🦒', '🦌', '🐎', '🐫', '🦙'],
  ['🦆', '🐓', '🐧', '🦉', '🦜'],
  ['🐟', '🐬', '🐳', '🦈', '🐙'],
  ['🎸', '🎻', '🎺', '🥁'],
  ['🔨', '🔧', '🪚', '✂️'],
];

function shadowQ(): Question {
  const group = shuffle(pick(SHADOW_GROUPS)).slice(0, 3);
  const target = group[0];
  return {
    id: uid('shd'),
    prompt: 'Kinek az árnyéka ez? Figyeld meg jól a formáját!',
    visual: { kind: 'shadow', emoji: target },
    choices: shuffle(group).map(emojiChoice),
    correctId: target,
    stars: 2,
  };
}

// ── 4. Memória: mi tűnt el? ─────────────────────────────────────
const MEMORY_POOL = [
  '🐶', '🐱', '🐰', '🐸', '🐵', '🐷', '🐮', '🦊', '🍎', '🍌', '🍇', '🍓', '🚗', '🚌', '🚀', '✈️',
  '⚽', '🎈', '🧸', '🪁', '🎲', '🌻', '🍄', '🌵', '🌲', '🎸', '🥁', '⭐',
];

function memoryQ(): Question {
  const count = Math.random() < 0.5 ? 4 : 5;
  const picked = shuffle(MEMORY_POOL).slice(0, count + 2);
  const shown = picked.slice(0, count);
  const missingIdx = randInt(0, count - 1);
  const answer = shown[missingIdx];
  return {
    id: uid('mem'),
    prompt: 'Jól nézd meg a képeket, és jegyezd meg őket! Mindjárt eltűnik az egyik.',
    visual: { kind: 'memory', shown, missingIdx },
    choices: shuffle([answer, picked[count], picked[count + 1]]).map(emojiChoice),
    correctId: answer,
    stars: 2,
  };
}

// ── 5. Kakukktojás ──────────────────────────────────────────────
interface OddItem {
  odd: [string, string];
  rest: [string, string][];
  explain: string;
}

const ODD_BANK: OddItem[] = [
  { odd: ['🥕', 'répa'], rest: [['🍎', 'alma'], ['🍌', 'banán'], ['🍇', 'szőlő']], explain: 'A répa zöldség, a többi gyümölcs.' },
  { odd: ['🐝', 'méhecske'], rest: [['🦆', 'kacsa'], ['🦉', 'bagoly'], ['🐧', 'pingvin']], explain: 'A méhecske rovar, a többi madár. A pingvin is madár, pedig nem tud repülni!' },
  { odd: ['🐬', 'delfin'], rest: [['🐟', 'hal'], ['🦈', 'cápa'], ['🐠', 'trópusi hal']], explain: 'A delfin nem hal! Emlős: levegőt vesz, és tejjel eteti a kicsinyét.' },
  { odd: ['🚲', 'bicikli'], rest: [['🚗', 'autó'], ['🚌', 'busz'], ['🏍️', 'motor']], explain: 'A biciklinek nincs motorja, azt a lábunkkal hajtjuk. A többinek van motorja.' },
  { odd: ['☀️', 'Nap'], rest: [['🌍', 'Föld'], ['🪐', 'Szaturnusz'], ['🔴', 'Mars']], explain: 'A Nap egy csillag, a többi bolygó.' },
  { odd: ['🐔', 'tyúk'], rest: [['🐄', 'tehén'], ['🐖', 'malac'], ['🐑', 'bárány']], explain: 'A tyúknak két lába van, a többinek négy.' },
  { odd: ['🧊', 'jég'], rest: [['☕', 'forró tea'], ['🍲', 'leves'], ['🔥', 'tűz']], explain: 'A jég hideg, a többi forró.' },
  { odd: ['🦇', 'denevér'], rest: [['🦅', 'sas'], ['🦆', 'kacsa'], ['🦜', 'papagáj']], explain: 'A denevér nem madár, hanem emlős, pedig tud repülni!' },
  { odd: ['✏️', 'ceruza'], rest: [['🍴', 'villa'], ['🥄', 'kanál'], ['🔪', 'kés']], explain: 'A ceruzával rajzolunk, a többivel eszünk.' },
  { odd: ['🐢', 'teknős'], rest: [['🐆', 'gepárd'], ['🐎', 'ló'], ['🐇', 'nyúl']], explain: 'A teknős lassú, a többiek gyorsan futnak.' },
  { odd: ['🧤', 'kesztyű'], rest: [['🩳', 'rövidnadrág'], ['🩴', 'papucs'], ['🕶️', 'napszemüveg']], explain: 'A kesztyűt télen hordjuk, a többit nyáron.' },
  { odd: ['🐍', 'kígyó'], rest: [['🐕', 'kutya'], ['🐈', 'macska'], ['🐒', 'majom']], explain: 'A kígyónak nincs lába, a többi állatnak van.' },
  { odd: ['🍋', 'citrom'], rest: [['🍬', 'cukorka'], ['🍯', 'méz'], ['🍫', 'csoki']], explain: 'A citrom savanyú, a többi édes.' },
  { odd: ['🌵', 'kaktusz'], rest: [['🐟', 'hal'], ['🐳', 'bálna'], ['🐙', 'polip']], explain: 'A kaktusz a száraz sivatagban él, a többi a vízben.' },
  { odd: ['🚂', 'vonat'], rest: [['✈️', 'repülő'], ['🚁', 'helikopter'], ['🎈', 'léggömb']], explain: 'A vonat nem tud repülni, a többi igen.' },
  { odd: ['🕷️', 'pók'], rest: [['🐞', 'katica'], ['🐝', 'méhecske'], ['🦋', 'pillangó']], explain: 'A póknak nyolc lába van, ezért nem rovar. A rovaroknak hat lábuk van.' },
  { odd: ['🥚', 'tojás'], rest: [['🥛', 'tej'], ['🧀', 'sajt'], ['🧈', 'vaj']], explain: 'A tojást a tyúk tojja, a többi a tehén tejéből készül.' },
];

function oddToQuestion(item: OddItem): Question {
  const all = [item.odd, ...item.rest];
  return {
    id: uid('odd'),
    prompt: 'Kakukktojás! Melyik nem illik a többi közé? Gondold végig, miben más!',
    choices: shuffle(all.map(([emoji, label], i) => ({ id: `o${i}`, emoji, label }))),
    correctId: 'o0',
    explain: item.explain,
    stars: 2,
  };
}

// ── 6. Találós és beugratós kérdések ────────────────────────────
interface Riddle {
  prompt: string;
  /** Az első a helyes. Csupa számjegy → számkártya. */
  choices: [string, string][];
  explain: string;
}

const RIDDLES: Riddle[] = [
  { prompt: 'Találós kérdés: négy lába van, mégsem jár. Mi az?', choices: [['🪑', 'szék'], ['🐕', 'kutya'], ['🚗', 'autó']], explain: 'A széknek négy lába van, de járni nem tud!' },
  { prompt: 'Találós kérdés: van foga, mégsem harap, hanem fát vág. Mi az?', choices: [['🪚', 'fűrész'], ['🐊', 'krokodil'], ['🦈', 'cápa']], explain: 'A fűrésznek fogai vannak, azokkal vágja a fát.' },
  { prompt: 'Találós kérdés: minél többet ásol ki belőle, annál nagyobb lesz. Mi az?', choices: [['🕳️', 'gödör'], ['🍰', 'torta'], ['🎈', 'lufi']], explain: 'A gödör! Minél több földet ásol ki, annál nagyobb lesz.' },
  { prompt: 'Találós kérdés: nappal alszik, éjjel vadászik, és azt mondja: huhu. Ki az?', choices: [['🦉', 'bagoly'], ['🐓', 'kakas'], ['🐝', 'méhecske']], explain: 'A bagoly éjszaka vadászik.' },
  { prompt: 'Beugratós kérdés! Három madár ül a fán. Egy elrepül. Hány madár marad a fán?', choices: [['2', 'kettő'], ['3', 'három'], ['1', 'egy']], explain: 'Háromból egy elrepül, kettő marad.' },
  { prompt: 'Hány lába van két kutyának összesen?', choices: [['8', 'nyolc'], ['4', 'négy'], ['6', 'hat']], explain: 'Egy kutyának négy lába van, két kutyának nyolc.' },
  { prompt: 'Beugratós kérdés! Melyik a nehezebb: egy kiló toll, vagy egy kiló vas?', choices: [['⚖️', 'egyformák'], ['🪶', 'a toll'], ['🔩', 'a vas']], explain: 'Mindkettő egy kiló, tehát egyformán nehezek!' },
  { prompt: 'Találós kérdés: fehér és hideg, és ha kisüt a nap, elolvad. Mi az?', choices: [['⛄', 'hóember'], ['🧁', 'süti'], ['🐑', 'bárány']], explain: 'A hóember hóból van, ezért a napon elolvad.' },
  { prompt: 'Találós kérdés: esik, esik, mégsem üti meg magát. Mi az?', choices: [['🌧️', 'eső'], ['🍎', 'alma'], ['🧒', 'gyerek']], explain: 'Az eső esik, de nem üti meg magát.' },
  { prompt: 'Beugratós kérdés! Peti anyukájának három gyereke van: Dóri, Bence, és még valaki. Ki a harmadik?', choices: [['👦', 'Peti'], ['👧', 'Zsófi'], ['👶', 'Marci']], explain: 'Peti! Hiszen Peti anyukájáról van szó.' },
  { prompt: 'Beugratós kérdés! A kakas tojik egy tojást a háztető tetején. Merre gurul le a tojás?', choices: [['🚫', 'sehova, mert a kakas nem tojik'], ['⬅️', 'balra'], ['➡️', 'jobbra']], explain: 'A kakas nem tojik tojást, csak a tyúk!' },
  { prompt: 'Egy tortát négy egyforma szeletre vágunk. Megeszel egy szeletet. Hány szelet marad?', choices: [['3', 'három'], ['4', 'négy'], ['2', 'kettő']], explain: 'Négyből egy elfogyott, három marad.' },
  { prompt: 'Hány lába van egy póknak?', choices: [['8', 'nyolc'], ['6', 'hat'], ['4', 'négy']], explain: 'A póknak nyolc lába van.' },
  { prompt: 'Gondolkodj! Anna magasabb, mint Bori. Bori magasabb, mint Cili. Ki a legalacsonyabb?', choices: [['👧', 'Cili'], ['👩', 'Anna'], ['🧒', 'Bori']], explain: 'Cili a legalacsonyabb, mert Bori magasabb nála, Anna pedig még Borinál is magasabb.' },
  { prompt: 'Gondolkodj! A teknős lassabb, mint a nyúl. A csiga lassabb, mint a teknős. Ki a leggyorsabb?', choices: [['🐇', 'nyúl'], ['🐢', 'teknős'], ['🐌', 'csiga']], explain: 'A nyúl a leggyorsabb, a csiga a leglassabb.' },
  { prompt: 'Beugratós kérdés! Piros a lámpa, de egy autó sem jön. Átmehetsz az úton?', choices: [['🛑', 'nem, megvárom a zöldet'], ['✅', 'igen'], ['🏃', 'igen, ha futok']], explain: 'Pirosnál mindig meg kell várni a zöldet, akkor is, ha nem jön autó!' },
  { prompt: 'Gondolkodj! Egy kosárban 5 alma van. Kiveszel 2 almát. Hány almád van neked?', choices: [['2', 'kettő'], ['3', 'három'], ['5', 'öt']], explain: 'Neked annyi almád van, amennyit kivettél: kettő! A kosárban maradt három.' },
  { prompt: 'Gondolkodj! Egy kerítésnél 3 tyúk és 1 kutya áll. Hány lábat látsz összesen?', choices: [['10', 'tíz'], ['8', 'nyolc'], ['16', 'tizenhat']], explain: 'Három tyúknak hat lába van, a kutyának négy. Hat meg négy az tíz!' },
];

function riddleToQuestion(r: Riddle): Question {
  return {
    id: uid('rid'),
    prompt: r.prompt,
    choices: shuffle(
      r.choices.map(([e, label], i) =>
        /^\d+$/.test(e) ? { id: `r${i}`, label, number: Number(e), plain: true } : { id: `r${i}`, label, emoji: e },
      ),
    ),
    correctId: 'r0',
    explain: r.explain,
    stars: 2,
  };
}

export const LOGIC_COUNTS = { oddone: ODD_BANK.length, riddle: RIDDLES.length };

/** Kérdésforrás egy fejtörő-típushoz (vagy vegyesen). */
export function makeLogicSource(kind: LogicKind | 'mix'): () => Question {
  const nextOdd = cycleDeck(ODD_BANK);
  const nextRiddle = cycleDeck(RIDDLES);
  const one = (k: LogicKind): Question => {
    switch (k) {
      case 'pattern':
        return patternQ();
      case 'grid':
        return gridQ();
      case 'shadow':
        return shadowQ();
      case 'memory':
        return memoryQ();
      case 'oddone':
        return oddToQuestion(nextOdd());
      case 'riddle':
        return riddleToQuestion(nextRiddle());
    }
  };
  return () => one(kind === 'mix' ? pick(LOGIC_KINDS).kind : kind);
}
