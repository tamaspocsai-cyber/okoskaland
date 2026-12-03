import { useEffect, useState } from 'react';
import { speak } from '../hooks/useHungarianSpeech';
import { sfx } from '../audio/sfx';
import { useGame } from '../state/GameContext';
import { STICKERS } from '../data/stickers';
import { STARS_PER_CHEST } from '../state/store';

/** Matricaalbum: a megszerzett matricák rákoppintva hangot adnak és kimondják a nevüket. */
export function AlbumScreen() {
  const { state } = useGame();
  const owned = new Set(state.progress.stickers);
  const [wiggle, setWiggle] = useState<string | null>(null);

  useEffect(() => {
    const n = owned.size;
    const toNext = STARS_PER_CHEST - (state.progress.stars % STARS_PER_CHEST);
    speak([
      n === 0 ? 'Ez a matricaalbumod. Még üres, de hamar megtelik!' : `Ez a matricaalbumod. Már ${n} matricád van!`,
      `Még ${toNext} csillag, és kinyílik a következő kincsesláda.`,
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-3 rounded-full border-4 border-white bg-white/85 px-6 py-2 shadow">
        <span className="emoji text-4xl">📒</span>
        <span className="text-3xl font-black text-amber-600">
          {owned.size} / {STICKERS.length}
        </span>
      </div>
      <div className="grid w-full grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-5 lg:grid-cols-6">
        {STICKERS.map((s) => {
          const has = owned.has(s.id);
          return (
            <button
              key={s.id}
              type="button"
              aria-label={has ? s.name : 'titkos matrica'}
              onClick={() => {
                if (has) {
                  sfx.sticker(s.sound);
                  speak(s.name, { remember: false });
                  setWiggle(s.id);
                  window.setTimeout(() => setWiggle(null), 900);
                } else {
                  sfx.pop();
                  speak('Ez még titok! Gyűjts csillagokat, és megkapod!', { remember: false });
                }
              }}
              className={`flex aspect-square items-center justify-center rounded-[1.75rem] border-[5px] shadow-[0_6px_0_rgba(0,0,0,0.1)] transition active:scale-95 ${
                has ? `${s.bg} border-white` : 'border-dashed border-slate-300 bg-white/50'
              }`}
            >
              <span
                className={`emoji text-5xl sm:text-6xl ${wiggle === s.id ? 'anim-happy' : ''}`}
                style={has ? undefined : { filter: 'brightness(0)', opacity: 0.12 }}
              >
                {s.emoji}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
