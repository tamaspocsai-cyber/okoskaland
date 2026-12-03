import type { Question } from '../types';
import { shuffle } from '../lib/random';

/** Általános műveltség & környezetismeret feladatbank. */

export type KnowledgeTopic = 'animals' | 'weather' | 'space' | 'traffic' | 'everyday' | 'tricky';

export const TOPICS: { topic: KnowledgeTopic | 'all'; emoji: string; label: string; hard?: boolean }[] = [
  { topic: 'animals', emoji: '🦁', label: 'Állatvilág' },
  { topic: 'weather', emoji: '🌦️', label: 'Évszakok és időjárás' },
  { topic: 'space', emoji: '🪐', label: 'Égitestek és a Föld' },
  { topic: 'traffic', emoji: '🚦', label: 'Közlekedés' },
  { topic: 'everyday', emoji: '🧺', label: 'Mindennapok' },
  { topic: 'tricky', emoji: '🤨', label: 'Igaz vagy nem igaz? Beugratós kérdések', hard: true },
  { topic: 'all', emoji: '🎲', label: 'Mindenből egy kicsit' },
];

interface Item {
  topic: KnowledgeTopic;
  prompt: string;
  scene?: string;
  /** Az első válasz a helyes – a sorrendet a program keveri össze. */
  choices: [emoji: string, label: string][];
  explain?: string;
}

const TRUE: [string, string] = ['👍', 'igaz'];
const FALSE: [string, string] = ['👎', 'nem igaz'];
/** Igaz/hamis állítás: a helyes válasz kerül előre. */
function tf(prompt: string, scene: string, isTrue: boolean, explain: string): Item {
  return {
    topic: 'tricky',
    prompt: `Igaz vagy nem igaz? ${prompt}`,
    scene,
    choices: isTrue ? [TRUE, FALSE] : [FALSE, TRUE],
    explain,
  };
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

  // ── Beugratós: igaz vagy nem igaz? ──────────────────────
  tf('A pingvin tud repülni.', '🐧', false, 'A pingvin madár, de nem tud repülni. Viszont nagyon ügyesen úszik!'),
  tf('A bálna egy hal.', '🐳', false, 'A bálna nem hal, hanem emlős. Levegőt vesz a víz felszínén.'),
  tf('A pók rovar.', '🕷️', false, 'A póknak nyolc lába van, a rovaroknak csak hat. Ezért a pók nem rovar.'),
  tf('A Nap is egy csillag.', '☀️', true, 'Így van! A Nap egy hatalmas csillag, csak nagyon közel van hozzánk.'),
  tf('A Hold saját magától világít.', '🌙', false, 'A Hold nem világít magától, a Nap fényét veri vissza.'),
  tf('A denevér madár.', '🦇', false, 'A denevér emlős, pedig tud repülni!'),
  tf('A béka kicsi korában ebihal, és a vízben úszkál.', '🐸', true, 'Így van! A békák ebihalként kezdik az életüket.'),
  tf('A jég megfagyott víz.', '🧊', true, 'Így van! Ha a víz nagyon lehűl, jéggé fagy.'),
  tf('A hóember nyáron is megmarad a napsütésben.', '⛄☀️', false, 'A melegben a hóember elolvad.'),
  tf('A tehén tojást tojik.', '🐄', false, 'A tehén nem tojik tojást, hanem tejet ad. Tojást a tyúk tojik.'),
  tf('Egy hétben hét nap van.', '📅', true, 'Így van! Hétfő, kedd, szerda, csütörtök, péntek, szombat, vasárnap.'),
  tf('A Föld gömbölyű, mint egy labda.', '🌍', true, 'Így van! A Földünk gömb alakú.'),
  tf('A kígyónak négy lába van.', '🐍', false, 'A kígyónak egyáltalán nincs lába, a hasán csúszik.'),
  tf('Télen minden fa zöld.', '🌳❄️', false, 'A lombos fák ősszel elhullatják a leveleiket. Télen csak a fenyő marad zöld.'),
  tf('A zsiráf a legmagasabb állat.', '🦒', true, 'Így van! A zsiráf a hosszú nyakával a legmagasabb állat.'),
  tf('A pillangó először hernyó volt.', '🦋', true, 'Így van! A hernyóból báb lesz, a bábból pillangó.'),
  { topic: 'tricky', prompt: 'Figyelj! Melyik NEM gyümölcs?', choices: [['🥕', 'répa'], ['🍎', 'alma'], ['🍐', 'körte']], explain: 'A répa zöldség.' },
  { topic: 'tricky', prompt: 'Figyelj! Melyik NEM jármű?', choices: [['🏠', 'ház'], ['🚲', 'bicikli'], ['🛴', 'roller']], explain: 'A ház nem tud menni, abban lakunk.' },
  { topic: 'tricky', prompt: 'Figyelj! Melyik állat NEM a vízben él?', choices: [['🐫', 'teve'], ['🐟', 'hal'], ['🐙', 'polip']], explain: 'A teve a sivatagban él.' },
  { topic: 'tricky', prompt: 'Figyelj! Melyik állatnak NINCS szárnya?', choices: [['🐢', 'teknős'], ['🦋', 'pillangó'], ['🦆', 'kacsa']], explain: 'A teknősnek páncélja van, nem szárnya.' },
];

function toQuestion(item: Item, idx: number): Question {
  const mapped = item.choices.map(([emoji, label], i) => ({ id: `c${i}`, emoji, label }));
  // igaz/hamis kérdésnél mindig ugyanott legyen a 👍 és a 👎
  const isTrueFalse = item.choices.some(([e]) => e === '👍');
  const choices = isTrueFalse ? mapped.sort((a) => (a.emoji === '👍' ? -1 : 1)) : shuffle(mapped);
  return {
    id: `k${idx}`,
    prompt: item.prompt,
    visual: item.scene ? { kind: 'scene', emojis: item.scene } : undefined,
    choices,
    correctId: 'c0',
    explain: item.explain,
    stars: item.topic === 'tricky' ? 2 : 1,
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
