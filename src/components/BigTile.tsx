import { Volume2 } from 'lucide-react';
import { speak } from '../hooks/useHungarianSpeech';
import { sfx } from '../audio/sfx';
import { useLongPress } from './useLongPress';

interface Props {
  emoji: string;
  label: string;
  bg: string; // tailwind gradient osztályok, pl. "from-sky-200 to-blue-300"
  onClick: () => void;
  big?: boolean;
  /** Nehéz feladat – 🔥 jelvény, 2 csillagot ér. */
  hard?: boolean;
}

/** Nagy, képes menücsempe. A felirat csak a felnőtteknek segítség – a gyerek meghallgatja. */
export function BigTile({ emoji, label, bg, onClick, big = false, hard = false }: Props) {
  const { handlers, consumeLongPress } = useLongPress(() => speak(label, { remember: false }));
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      {...handlers}
      onClick={() => {
        if (consumeLongPress()) return;
        sfx.pop();
        onClick();
      }}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[2rem] border-[6px] border-white bg-gradient-to-br ${bg} p-4 shadow-[0_8px_0_rgba(0,0,0,0.12)] transition active:scale-95 ${
        big ? 'min-h-[180px]' : 'min-h-[140px]'
      }`}
    >
      {hard && (
        <span className="absolute left-2 top-2 flex items-center rounded-full border-2 border-white bg-orange-400 px-2 py-0.5 shadow">
          <span className="emoji text-lg">🔥⭐⭐</span>
        </span>
      )}
      <span className={`emoji ${big ? 'text-8xl' : 'text-6xl sm:text-7xl'}`}>{emoji}</span>
      <span className="text-center text-sm font-extrabold text-slate-700/80 sm:text-base">{label}</span>
      <button
        type="button"
        aria-label={`${label} – meghallgatás`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          speak(label, { remember: false });
        }}
        className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-sky-700 shadow active:scale-90"
      >
        <Volume2 className="h-5 w-5" strokeWidth={2.5} />
      </button>
    </div>
  );
}
