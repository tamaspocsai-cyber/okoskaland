import { forwardRef } from 'react';
import { Home, Star } from 'lucide-react';
import { speak } from '../hooks/useHungarianSpeech';
import { STARS_PER_CHEST } from '../state/store';
import { ParentLock } from './ParentLock';

interface Props {
  stars: number;
  bump: number;
  showHome: boolean;
  onHome: () => void;
  onParent: () => void;
}

/** Felső sáv: haza gomb, csillagszámláló (repülő csillag célpontja), láda-haladás, lakat. */
export const TopBar = forwardRef<HTMLDivElement, Props>(function TopBar(
  { stars, bump, showHome, onHome, onParent },
  starRef,
) {
  const towardChest = stars % STARS_PER_CHEST;
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 px-3 py-2 sm:px-6">
      <div className="w-16">
        {showHome && (
          <button
            type="button"
            aria-label="Vissza a térképre"
            onClick={onHome}
            className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-sky-500 text-white shadow-lg active:scale-90"
          >
            <Home className="h-8 w-8" strokeWidth={2.5} />
          </button>
        )}
      </div>

      <button
        type="button"
        aria-label={`${stars} csillag`}
        onClick={() =>
          speak(
            [`Már ${stars} csillagod van!`, `Még ${STARS_PER_CHEST - towardChest} csillag, és kinyílik a kincsesláda!`],
            { remember: false },
          )
        }
        className="flex items-center gap-3 rounded-full border-4 border-white bg-white/90 px-4 py-2 shadow-lg"
      >
        <div ref={starRef} key={bump} className={`flex items-center gap-1 ${bump ? 'anim-bump' : ''}`}>
          <Star className="h-9 w-9 fill-yellow-400 text-amber-500" />
          <span className="min-w-[2ch] text-3xl font-black text-amber-600">{stars}</span>
        </div>
        <div className="flex items-center gap-1" aria-hidden>
          {Array.from({ length: STARS_PER_CHEST }, (_, i) => (
            <span
              key={i}
              className={`h-3.5 w-3.5 rounded-full ${i < towardChest ? 'bg-yellow-400' : 'bg-slate-200'}`}
            />
          ))}
          <span className="emoji ml-1 text-2xl">🧰</span>
        </div>
      </button>

      <div className="flex w-16 justify-end">
        <ParentLock onUnlock={onParent} />
      </div>
    </header>
  );
});
