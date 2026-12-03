import { useHungarianSpeech } from '../hooks/useHungarianSpeech';
import type { Mood } from '../types';

interface Props {
  mood: Mood;
  size?: number;
  onClick?: () => void;
  className?: string;
}

/** Robi, a kis robot kabalafigura. Beszéd közben pulzál és mozog a szája. */
export function Mascot({ mood, size = 120, onClick, className = '' }: Props) {
  const { speaking } = useHungarianSpeech();
  const anim =
    mood === 'happy' ? 'anim-happy' : mood === 'encourage' ? 'anim-encourage' : speaking ? 'anim-talk' : 'anim-float';
  const happy = mood === 'happy';

  return (
    <button
      type="button"
      aria-label="Robi – koppints rá, és újra elmondja a feladatot"
      onClick={onClick}
      className={`select-none focus:outline-none ${className}`}
      style={{ width: size, height: size * 1.25 }}
    >
      <div key={mood} className={`h-full w-full ${anim}`}>
        <svg viewBox="0 0 120 150" className="h-full w-full drop-shadow-lg">
          {/* antenna */}
          <line x1="60" y1="10" x2="60" y2="26" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="9" r="7" fill={speaking ? '#f97316' : '#facc15'} />
          {/* fülek */}
          <rect x="5" y="46" width="13" height="26" rx="6" fill="#3b82f6" />
          <rect x="102" y="46" width="13" height="26" rx="6" fill="#3b82f6" />
          {/* fej */}
          <rect x="14" y="24" width="92" height="68" rx="24" fill="#60a5fa" stroke="#2563eb" strokeWidth="3" />
          <rect x="24" y="34" width="72" height="48" rx="16" fill="#1e293b" />
          {/* szemek */}
          {happy ? (
            <>
              <path d="M38 57 Q46 46 54 57" stroke="#67e8f9" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M66 57 Q74 46 82 57" stroke="#67e8f9" strokeWidth="5" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="46" cy="54" r="7.5" fill="#67e8f9" />
              <circle cx="74" cy="54" r="7.5" fill="#67e8f9" />
              <circle cx="48.5" cy="51.5" r="2.5" fill="#fff" />
              <circle cx="76.5" cy="51.5" r="2.5" fill="#fff" />
            </>
          )}
          {/* pirospozsgás arc */}
          <circle cx="33" cy="68" r="4.5" fill="#f9a8d4" opacity="0.7" />
          <circle cx="87" cy="68" r="4.5" fill="#f9a8d4" opacity="0.7" />
          {/* száj */}
          {speaking ? (
            <ellipse cx="60" cy="70" rx="8" ry="6" fill="#67e8f9" className="mouth-talk" />
          ) : (
            <path d="M49 67 Q60 78 71 67" stroke="#67e8f9" strokeWidth="4" fill="none" strokeLinecap="round" />
          )}
          {/* nyak + test */}
          <rect x="50" y="90" width="20" height="8" fill="#475569" />
          <rect x="30" y="96" width="60" height="44" rx="14" fill="#93c5fd" stroke="#2563eb" strokeWidth="3" />
          <path
            d="M60 126 l-9 -9 a6 6 0 0 1 9 -8 a6 6 0 0 1 9 8 z"
            fill={happy ? '#f43f5e' : '#fb7185'}
          />
          {/* karok */}
          {happy ? (
            <>
              <rect x="10" y="78" width="15" height="32" rx="7.5" fill="#60a5fa" transform="rotate(30 18 100)" />
              <rect x="95" y="78" width="15" height="32" rx="7.5" fill="#60a5fa" transform="rotate(-30 102 100)" />
            </>
          ) : (
            <>
              <rect x="14" y="100" width="15" height="32" rx="7.5" fill="#60a5fa" />
              <rect x="91" y="100" width="15" height="32" rx="7.5" fill="#60a5fa" />
            </>
          )}
        </svg>
      </div>
    </button>
  );
}
