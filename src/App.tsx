import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { Mood, Screen } from './types';
import { loadState, pendingChests, reducer, saveState } from './state/store';
import { GameContext, type GameCtx } from './state/GameContext';
import { cancelSpeech, repeatLast, setSpeechRate } from './hooks/useHungarianSpeech';
import { sfx } from './audio/sfx';
import { STICKERS, type Sticker } from './data/stickers';
import { pick } from './lib/random';
import { Mascot } from './components/Mascot';
import { TopBar } from './components/TopBar';
import { FlyingStars, type Flight } from './components/FlyingStars';
import { ChestModal } from './components/ChestModal';
import { ParentCorner } from './components/ParentCorner';
import { StartScreen } from './screens/StartScreen';
import { MapScreen } from './screens/MapScreen';
import { MathScreen } from './screens/MathScreen';
import { ExploreScreen } from './screens/ExploreScreen';
import { AcademyScreen } from './screens/AcademyScreen';
import { AlbumScreen } from './screens/AlbumScreen';
import { LogicScreen } from './screens/LogicScreen';

const PRAISE = ['Ügyes vagy!', 'Szuper!', 'Nagyon jó!', 'Hurrá, eltaláltad!', 'Fantasztikus!', 'Ez az!', 'Bravó!'];

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const [screen, setScreen] = useState<Screen>('start');
  const [greetMap, setGreetMap] = useState(false);
  const [mood, setMoodState] = useState<Mood>('idle');
  const [chestOpen, setChestOpen] = useState(false);
  const [parentOpen, setParentOpen] = useState(false);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [bump, setBump] = useState(0);
  const starTarget = useRef<HTMLDivElement>(null);
  const moodTimer = useRef<number | undefined>(undefined);
  const flightId = useRef(0);

  // Mentés a helyi tárolóba
  useEffect(() => saveState(state), [state]);
  useEffect(() => setSpeechRate(state.settings.rate), [state.settings.rate]);

  // Ha korábbról maradt kinyitatlan láda (pl. újratöltés), a térképen előkerül
  useEffect(() => {
    if (screen === 'map' && !chestOpen && pendingChests(state.progress) > 0) setChestOpen(true);
  }, [screen, chestOpen, state.progress]);

  const setMood = useCallback((m: Mood) => {
    window.clearTimeout(moodTimer.current);
    setMoodState(m);
    if (m !== 'idle') moodTimer.current = window.setTimeout(() => setMoodState('idle'), 1900);
  }, []);

  const awardStar = useCallback((from: DOMRect | null, amount = 1) => {
    const progress = { ...stateRef.current.progress, stars: stateRef.current.progress.stars + amount };
    stateRef.current = { ...stateRef.current, progress };
    dispatch({ type: 'ADD_STAR', amount });

    const x = from ? from.left + from.width / 2 : window.innerWidth / 2;
    const y = from ? from.top + from.height / 2 : window.innerHeight / 2;
    const newFlights: Flight[] = [];
    for (let i = 0; i < amount; i++) {
      flightId.current += 1;
      newFlights.push({ id: flightId.current, x: x + i * 30, y, delay: i * 250 });
    }
    setFlights((f) => [...f, ...newFlights]);

    const chest = pendingChests(progress) > 0;
    if (chest) setChestOpen(true);
    return chest;
  }, []);

  const onLanded = useCallback((id: number) => {
    setFlights((f) => f.filter((x) => x.id !== id));
    setBump((b) => b + 1);
    sfx.star();
  }, []);

  const praise = useCallback(() => {
    const p = pick(PRAISE);
    const nick = stateRef.current.settings.nickname.trim();
    return nick && Math.random() < 0.4 ? `${p.replace(/!$/, '')}, ${nick}!` : p;
  }, []);

  const openChest = useCallback((): Sticker => {
    const owned = new Set(stateRef.current.progress.stickers);
    const fresh = STICKERS.filter((s) => !owned.has(s.id));
    const sticker = fresh.length ? pick(fresh) : pick(STICKERS);
    dispatch({ type: 'OPEN_CHEST', stickerId: sticker.id });
    return sticker;
  }, []);

  const go = useCallback((s: Screen) => {
    cancelSpeech();
    setGreetMap(true);
    setScreen(s);
  }, []);

  const ctx: GameCtx = useMemo(
    () => ({ state, dispatch, awardStar, chestOpen, setMood, praise }),
    [state, awardStar, chestOpen, setMood, praise],
  );

  return (
    <GameContext.Provider value={ctx}>
      {screen === 'start' ? (
        <StartScreen
          nickname={state.settings.nickname.trim()}
          onStart={() => {
            setGreetMap(false); // a köszöntés már elhangzott
            setScreen('map');
          }}
        />
      ) : (
        <div className="min-h-full pb-44">
          <TopBar
            ref={starTarget}
            stars={state.progress.stars}
            bump={bump}
            showHome={screen !== 'map'}
            onHome={() => go('map')}
            onParent={() => setParentOpen(true)}
          />
          <main className="mx-auto max-w-5xl px-4 pt-2">
            {screen === 'map' && <MapScreen go={go} greet={greetMap} />}
            {screen === 'math' && <MathScreen />}
            {screen === 'explore' && <ExploreScreen />}
            {screen === 'academy' && <AcademyScreen />}
            {screen === 'logic' && <LogicScreen />}
            {screen === 'album' && <AlbumScreen />}
          </main>
          <Mascot
            mood={mood}
            size={110}
            onClick={() => {
              sfx.pop();
              repeatLast();
            }}
            className="fixed bottom-2 left-2 z-20 sm:bottom-4 sm:left-4"
          />
        </div>
      )}

      <FlyingStars flights={flights} target={starTarget} onLanded={onLanded} />

      {chestOpen && (
        <ChestModal
          nickname={state.settings.nickname.trim()}
          onOpen={openChest}
          onClose={() => {
            sfx.pop();
            setChestOpen(false);
          }}
        />
      )}

      {parentOpen && <ParentCorner onClose={() => setParentOpen(false)} />}
    </GameContext.Provider>
  );
}
