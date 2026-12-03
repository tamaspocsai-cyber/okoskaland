import { useEffect } from 'react';
import { speak } from '../hooks/useHungarianSpeech';
import { sfx } from '../audio/sfx';
import type { Screen } from '../types';
import { useLongPress } from '../components/useLongPress';

const ISLANDS: { screen: Screen; name: string; emojis: string[]; color: string; shape: string; offset: string }[] = [
  {
    screen: 'math',
    name: 'Számok Birodalma',
    emojis: ['🔢', '🎲', '🍎'],
    color: 'from-orange-300 via-amber-300 to-yellow-300',
    shape: 'rounded-[48%_52%_45%_55%/55%_45%_55%_45%]',
    offset: 'md:translate-y-4',
  },
  {
    screen: 'explore',
    name: 'Felfedezők Világa',
    emojis: ['🌍', '🦁', '🪐'],
    color: 'from-lime-300 via-green-400 to-emerald-500',
    shape: 'rounded-[55%_45%_52%_48%/45%_55%_45%_55%]',
    offset: 'md:-translate-y-6',
  },
  {
    screen: 'academy',
    name: 'Okosító Akadémia',
    emojis: ['💡', '🧩', '🎨'],
    color: 'from-fuchsia-300 via-violet-400 to-purple-500',
    shape: 'rounded-[45%_55%_48%_52%/52%_48%_52%_48%]',
    offset: 'md:translate-y-4',
  },
  {
    screen: 'logic',
    name: 'Fejtörő Hegy',
    emojis: ['🧠', '🧩', '🔍'],
    color: 'from-rose-300 via-red-400 to-orange-500',
    shape: 'rounded-[50%_50%_46%_54%/58%_58%_42%_42%]',
    offset: 'md:-translate-y-4',
  },
];

function Island({ island, onGo }: { island: (typeof ISLANDS)[number]; onGo: () => void }) {
  const { handlers, consumeLongPress } = useLongPress(() => speak(island.name, { remember: false }));
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={island.name}
      {...handlers}
      onClick={() => {
        if (consumeLongPress()) return;
        sfx.pop();
        onGo();
      }}
      onKeyDown={(e) => e.key === 'Enter' && onGo()}
      className={`group relative flex cursor-pointer flex-col items-center transition active:scale-95 ${island.offset}`}
    >
      {/* homokpart + sziget */}
      <div className={`bg-amber-100 p-3 shadow-[0_14px_0_rgba(14,116,144,0.35)] ${island.shape}`}>
        <div
          className={`flex h-40 w-56 flex-col items-center justify-center bg-gradient-to-br sm:h-48 sm:w-64 ${island.color} ${island.shape}`}
        >
          <span className="emoji text-7xl drop-shadow-md transition group-hover:scale-110">{island.emojis[0]}</span>
          <span className="emoji mt-1 text-4xl">
            {island.emojis[1]} {island.emojis[2]}
          </span>
        </div>
      </div>
      <span className="mt-4 rounded-full bg-white/85 px-4 py-1 text-sm font-extrabold text-slate-700 shadow">
        {island.name}
      </span>
    </div>
  );
}

export function MapScreen({ go, greet }: { go: (s: Screen) => void; greet: boolean }) {
  useEffect(() => {
    if (greet) speak('Hová utazzunk most? Koppints egy szigetre!');
  }, [greet]);

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="relative w-full overflow-hidden rounded-[3rem] border-[6px] border-white bg-gradient-to-b from-cyan-300 to-sky-500 px-4 pb-14 pt-10 shadow-xl">
        {/* hullámok és díszek */}
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20px 20px, rgba(255,255,255,0.8) 3px, transparent 4px), radial-gradient(circle at 60px 50px, rgba(255,255,255,0.6) 2px, transparent 3px)',
            backgroundSize: '80px 70px',
          }}
        />
        <span className="emoji anim-float absolute left-4 top-3 text-4xl">⛵</span>
        <span className="emoji anim-float absolute bottom-3 right-6 text-4xl" style={{ animationDelay: '1s' }}>
          🐳
        </span>
        <div className="relative grid grid-cols-1 place-items-center gap-10 md:grid-cols-2 md:gap-x-6 md:gap-y-12">
          {ISLANDS.map((isl) => (
            <Island key={isl.screen} island={isl} onGo={() => go(isl.screen)} />
          ))}
        </div>
      </div>

      <button
        type="button"
        aria-label="Matricaalbum"
        onClick={() => {
          sfx.pop();
          go('album');
        }}
        className="flex items-center gap-3 rounded-[2rem] border-[6px] border-white bg-gradient-to-br from-yellow-300 to-amber-400 px-8 py-4 shadow-[0_8px_0_rgba(0,0,0,0.12)] active:scale-95"
      >
        <span className="emoji text-6xl">🧰</span>
        <span className="emoji text-5xl">📒</span>
      </button>
    </div>
  );
}
