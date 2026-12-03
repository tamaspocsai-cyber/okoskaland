import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { speak } from '../hooks/useHungarianSpeech';
import { sfx } from '../audio/sfx';
import type { Sticker } from '../data/stickers';

interface Props {
  nickname: string;
  /** Kinyitáskor hívódik: kiválasztja és elmenti az új matricát. */
  onOpen: () => Sticker;
  onClose: () => void;
}

type Phase = 'waiting' | 'closed' | 'open';

/** Kincsesláda: minden 5. csillag után új gyűjthető matricát ad. */
export function ChestModal({ nickname, onOpen, onClose }: Props) {
  const [phase, setPhase] = useState<Phase>('waiting');
  const [sticker, setSticker] = useState<Sticker | null>(null);
  const shakeTimer = useRef<number | undefined>(undefined);

  // Kis szünet, hogy a repülő csillag és a dicséret előbb lefusson
  useEffect(() => {
    const t = window.setTimeout(() => {
      setPhase('closed');
      sfx.chestShake();
      speak([
        nickname ? `Nézd, ${nickname}! Egy kincsesláda!` : 'Nézd! Egy kincsesláda!',
        'Koppints rá, és nyisd ki!',
      ]);
      shakeTimer.current = window.setInterval(() => sfx.chestShake(), 1800);
    }, 1300);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(shakeTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = () => {
    if (phase !== 'closed') return;
    window.clearInterval(shakeTimer.current);
    const s = onOpen();
    setSticker(s);
    setPhase('open');
    sfx.chestOpen();
    window.setTimeout(() => sfx.sticker(s.sound), 700);
    speak([`Hurrá! Új matricát kaptál: ${s.name}!`, 'Bekerült a matricaalbumodba.']);
  };

  if (phase === 'waiting') return <div className="fixed inset-0 z-40" />;

  return (
    <div className="anim-fade fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-indigo-950/70 p-6 backdrop-blur-sm">
      {phase === 'closed' && (
        <button type="button" aria-label="Kincsesláda kinyitása" onClick={open} className="anim-chest">
          <ChestSvg open={false} />
        </button>
      )}

      {phase === 'open' && sticker && (
        <>
          <div className="relative flex items-center justify-center">
            <div
              className="anim-rays absolute h-[22rem] w-[22rem] rounded-full opacity-70"
              style={{
                background:
                  'repeating-conic-gradient(rgba(253,224,71,0.55) 0deg 12deg, transparent 12deg 30deg)',
              }}
            />
            <div className={`anim-pop relative flex h-56 w-56 items-center justify-center rounded-[2.5rem] border-8 border-white shadow-2xl ${sticker.bg}`}>
              <span className="emoji text-[8rem]">{sticker.emoji}</span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tovább"
            onClick={onClose}
            className="anim-big-pulse flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-green-500 text-white shadow-xl active:scale-90"
          >
            <Check className="h-14 w-14" strokeWidth={3} />
          </button>
        </>
      )}
    </div>
  );
}

function ChestSvg({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 200 170" className="h-60 w-72 drop-shadow-2xl">
      {/* doboz */}
      <rect x="20" y="75" width="160" height="85" rx="12" fill="#b45309" stroke="#78350f" strokeWidth="6" />
      <rect x="20" y="100" width="160" height="12" fill="#facc15" />
      <rect x="40" y="75" width="14" height="85" fill="#facc15" />
      <rect x="146" y="75" width="14" height="85" fill="#facc15" />
      {/* fedél */}
      <g transform={open ? 'rotate(-35 20 75)' : undefined}>
        <path d="M20 80 Q20 25 100 25 Q180 25 180 80 Z" fill="#d97706" stroke="#78350f" strokeWidth="6" />
        <rect x="40" y="35" width="14" height="45" fill="#facc15" />
        <rect x="146" y="35" width="14" height="45" fill="#facc15" />
      </g>
      {/* zár */}
      <rect x="86" y="70" width="28" height="34" rx="6" fill="#fde047" stroke="#78350f" strokeWidth="4" />
      <circle cx="100" cy="84" r="5" fill="#78350f" />
      {/* csillogás */}
      <text x="160" y="30" fontSize="26">✨</text>
      <text x="15" y="45" fontSize="20">✨</text>
    </svg>
  );
}
