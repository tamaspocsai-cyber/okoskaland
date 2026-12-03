import type { Question } from '../types';
import { shuffle } from '../lib/random';

/** Általános műveltség & környezetismeret feladatbank. */

export type KnowledgeTopic = 'animals' | 'weather' | 'space' | 'traffic' | 'everyday';

export const TOPICS: { topic: KnowledgeTopic | 'all'; emoji: string; label: string }[] = [
  { topic: 'animals', emoji: '🦁', label: 'Állatvilág' },
  { topic: 'weather', emoji: '🌦️', label: 'Évszakok és időjárás' },
  { topic: 'space', emoji: '🪐', label: 'Égitestek és a Föld' },
  { topic: 'traffic', emoji: '🚦', label: 'Közlekedés' },
  { topic: 'everyday', emoji: '🧺', label: 'Mindennapok' },
  { topic: 'all', emoji: '🎲', label: 'Mindenből egy kicsit' },
];

interface Item {
  topic: KnowledgeTopic;
  prompt: string;
  scene?: string;
  /** Az első válasz a helyes – a sorrendet a program keveri össze. */
  choices: [emoji: string, label: string][];
}

const BANK: Item[] = [
  // ── Állatvilág ──────────────────────────────────────────
  { topic: 'animals', prompt: 'Melyik állat él a vízben, és lélegzik kopoltyúval?', choices: [['🐟', 'hal'], ['🐕', 'kutya'], ['🐦', 'madár']] },
  { topic: 'animals', prompt: 'Melyik állat alszik téli álmot?', scene: '❄️💤', choices: [['🐻', 'medve'], ['🐄', 'tehén'], ['🐔', 'tyúk']] },
  { topic: 'animals', prompt: 'Melyik állat ad nekünk tejet?', scene: '🥛', choices: [['🐄', 'tehén'], ['🐷', 'malac'], ['🐟', 'hal']] },
  { topic: 'animals', prompt: 'Melyik állat tojik tojást a tanyán?', scene: '🥚', choices: [['🐔', 'tyúk'], ['🐈', 'macska'], ['🐴', 'ló']] },
  { topic: 'animals', prompt: 'Melyik állat ugat úgy, hogy vau-vau?', choices: [['🐕', 'kutya'], ['🐈', 'macska'], ['🐑', 'bárány']] },
  { topic: 'animals', prompt: 'Melyik állatnak van nagyon-nagyon hosszú nyaka?', choices: [['🦒', 'zsiráf'], ['🐘', 'elefánt'], ['🐊', 'krokodil']] },
  { topic: 'animals', prompt: 'Melyik kis állat készíti a mézet?', scene: '🍯', choices: [['🐝', 'méhecske'], ['🦋', 'pillangó'], ['🐜', 'hangya']] },
  { topic: 'animals', prompt: 'Melyik állatnak van hosszú ormánya?', choices: [['🐘', 'elefánt'], ['🦁', 'oroszlán'], ['🦓', 'zebra']] },
  { topic: 'animals', prompt: 'Melyik a tyúk kisbabája?', scene: '🐔', choices: [['🐥', 'kiscsibe'], ['🐱', 'kiscica'], ['🐰', 'nyuszi']] },
  { topic: 'animals', prompt: 'Melyik madár él a jeges, hideg tengerparton, és nem tud repülni?', scene: '🧊', choices: [['🐧', 'pingvin'], ['🐒', 'majom'], ['🐫', 'teve']] },
  { topic: 'animals', prompt: 'Melyik állat viszi a házát a hátán?', choices: [['🐌', 'csiga'], ['🐿️', 'mókus'], ['🦔', 'sündisznó']] },
  { topic: 'animals', prompt: 'Melyik állat szereti a répát, és nagyokat ugrik?', scene: '🥕', choices: [['🐰', 'nyuszi'], ['🐢', 'teknős'], ['🐌', 'csiga']] },

  // ── Évszakok és időjárás ────────────────────────────────
  { topic: 'weather', prompt: 'Melyik ruhát veszed fel, ha kint havazik?', scene: '🌨️❄️', choices: [['🧥', 'télikabát'], ['🩲', 'fürdőnadrág'], ['🩴', 'szandál']] },
  { topic: 'weather', prompt: 'Mit viszel magaddal, ha esik az eső?', scene: '🌧️', choices: [['☂️', 'esernyő'], ['🕶️', 'napszemüveg'], ['🛷', 'szánkó']] },
  { topic: 'weather', prompt: 'Melyik évszakban esik a hó?', scene: '❄️', choices: [['⛄', 'tél'], ['🏖️', 'nyár'], ['🌷', 'tavasz']] },
  { topic: 'weather', prompt: 'Melyik évszakban hullanak le a színes falevelek?', choices: [['🍂', 'ősz'], ['⛄', 'tél'], ['🌷', 'tavasz']] },
  { topic: 'weather', prompt: 'Mit építünk télen a hóból?', scene: '❄️', choices: [['⛄', 'hóember'], ['🏰', 'homokvár'], ['🪁', 'papírsárkány']] },
  { topic: 'weather', prompt: 'Mikor fürdünk a strandon?', scene: '🏊', choices: [['☀️', 'nyáron'], ['⛄', 'télen'], ['🍂', 'ősszel']] },
  { topic: 'weather', prompt: 'Mi jelenik meg az égen, ha eső után kisüt a nap?', scene: '🌦️', choices: [['🌈', 'szivárvány'], ['⭐', 'csillag'], ['🌙', 'Hold']] },

  // ── Égitestek és a Föld ─────────────────────────────────
  { topic: 'space', prompt: 'Melyik bolygón élünk mi?', choices: [['🌍', 'Föld'], ['🪐', 'Szaturnusz'], ['🔴', 'Mars']] },
  { topic: 'space', prompt: 'Mi adja nekünk nappal a fényt és a meleget?', choices: [['☀️', 'Nap'], ['🌙', 'Hold'], ['💡', 'lámpa']] },
  { topic: 'space', prompt: 'Mi világít éjszaka az égen?', scene: '🌃', choices: [['🌙', 'Hold'], ['🌈', 'szivárvány'], ['🌻', 'napraforgó']] },
  { topic: 'space', prompt: 'Melyik bolygó körül vannak szép gyűrűk?', choices: [['🪐', 'Szaturnusz'], ['🌍', 'Föld'], ['🌙', 'Hold']] },
  { topic: 'space', prompt: 'Mivel repülnek az űrhajósok a világűrbe?', scene: '👩‍🚀', choices: [['🚀', 'rakéta'], ['🚲', 'bicikli'], ['🚂', 'vonat']] },

  // ── Közlekedés és biztonság ─────────────────────────────
  { topic: 'traffic', prompt: 'Milyen színnél szabad átmenni a gyalogos lámpánál?', scene: '🚦', choices: [['🟢', 'zöld'], ['🔴', 'piros'], ['🟡', 'sárga']] },
  { topic: 'traffic', prompt: 'Milyen színnél kell megállni a lámpánál?', scene: '🚦', choices: [['🔴', 'piros'], ['🟢', 'zöld'], ['🔵', 'kék']] },
  { topic: 'traffic', prompt: 'Melyik jármű repül az égen?', scene: '☁️', choices: [['✈️', 'repülőgép'], ['🚗', 'autó'], ['🚢', 'hajó']] },
  { topic: 'traffic', prompt: 'Melyik jármű úszik a vízen?', scene: '🌊', choices: [['🚢', 'hajó'], ['🚌', 'busz'], ['🚁', 'helikopter']] },
  { topic: 'traffic', prompt: 'Melyik jármű megy a síneken?', choices: [['🚂', 'vonat'], ['🛵', 'robogó'], ['⛵', 'vitorlás']] },
  { topic: 'traffic', prompt: 'Melyik autó jön segíteni, ha tűz van?', scene: '🔥', choices: [['🚒', 'tűzoltóautó'], ['🚑', 'mentőautó'], ['🚓', 'rendőrautó']] },
  { topic: 'traffic', prompt: 'Melyik autó viszi a beteget a kórházba?', scene: '🏥', choices: [['🚑', 'mentőautó'], ['🚒', 'tűzoltóautó'], ['🚜', 'traktor']] },
  { topic: 'traffic', prompt: 'Melyik jármű dolgozik a szántóföldön?', scene: '🌾', choices: [['🚜', 'traktor'], ['🏎️', 'versenyautó'], ['🚀', 'rakéta']] },

  // ── Mindennapok ─────────────────────────────────────────
  { topic: 'everyday', prompt: 'Mivel mosunk fogat?', scene: '🦷', choices: [['🪥', 'fogkefe'], ['🍴', 'villa'], ['🖍️', 'zsírkréta']] },
  { topic: 'everyday', prompt: 'Melyik gyümölcs sárga és hosszúkás?', choices: [['🍌', 'banán'], ['🍎', 'alma'], ['🍇', 'szőlő']] },
  { topic: 'everyday', prompt: 'Mivel vágjuk a papírt?', scene: '📄', choices: [['✂️', 'olló'], ['🥄', 'kanál'], ['🧦', 'zokni']] },
  { topic: 'everyday', prompt: 'Mit csinálunk este, amikor fáradtak vagyunk?', scene: '🌙', choices: [['🛏️', 'alszunk'], ['🏊', 'úszunk'], ['⚽', 'focizunk']] },
];

function toQuestion(item: Item, idx: number): Question {
  const choices = shuffle(
    item.choices.map(([emoji, label], i) => ({ id: `c${i}`, emoji, label })),
  );
  return {
    id: `k${idx}`,
    prompt: item.prompt,
    visual: item.scene ? { kind: 'scene', emojis: item.scene } : undefined,
    choices,
    correctId: 'c0',
  };
}

/** Végtelenített kérdésforrás egy témából: összekevert pakli, ha elfogy, újrakeveri. */
export function makeKnowledgeDeck(topic: KnowledgeTopic | 'all') {
  const pool = BANK.map((item, idx) => ({ item, idx })).filter((x) => topic === 'all' || x.item.topic === topic);
  let deck = shuffle(pool);
  let lastIdx = -1;
  return function next(): Question {
    if (deck.length === 0) {
      deck = shuffle(pool);
      // ne ugyanaz jöjjön kétszer egymás után
      if (deck.length > 1 && deck[deck.length - 1].idx === lastIdx) deck.unshift(deck.pop()!);
    }
    const { item, idx } = deck.pop()!;
    lastIdx = idx;
    return toQuestion(item, idx);
  };
}

export const KNOWLEDGE_COUNT = BANK.length;
