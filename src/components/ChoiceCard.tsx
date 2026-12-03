import { useRef } from 'react';
import { Volume2 } from 'lucide-react';
import type { Choice } from '../types';
import { speak } from '../hooks/useHungarianSpeech';
import { Dots } from './Dots';
import { useLongPress } from './useLongPress';

export type CardStatus = 'idle' | 'wrong' | 'faded' | 'correct';

interface Props {
  choice: Choice;
  status: CardStatus;
  locked: boolean;
  onSelect: (rect: DOMRect) => void;
}

const statusClass: Record<CardStatus, string> = {
  idle: 'border-white bg-white hover:-translate-y-1',
  wrong: 'border-orange-400 bg-orange-50 anim-shake',
  faded: 'border-white bg-white opacity-25 grayscale scale-90 pointer-events-none',
  correct: 'border-green-500 bg-green-50 ring-8 ring-green-300 anim-pop',
};

export function ChoiceCard({ choice, status, locked, onSelect }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const sayName = () => speak(choice.label, { remember: false });
  const { handlers, consumeLongPress } = useLongPress(sayName);

  const select = () => {
    if (consumeLongPress()) return;
    if (locked || status === 'faded') return;
    onSelect(ref.current?.getBoundingClientRect() ?? new DOMRect());
  };

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={choice.label}
      onClick={select}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && select()}
      {...handlers}
      className={`relative flex aspect-square w-[30vw] min-w-[104px] max-w-[190px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[2rem] border-[6px] shadow-[0_8px_0_rgba(0,0,0,0.12)] transition-all duration-300 active:scale-95 ${statusClass[status]}`}
    >
      <CardFace choice={choice} />
      {/* kis hangszóró a sarokban: kimondja a kép nevét */}
      <button
        type="button"
        aria-label={`${choice.label} – meghallgatás`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          sayName();
        }}
        className="absolute right-1.5 top-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sky-700 shadow active:scale-90"
      >
        <Volume2 className="h-5 w-5" strokeWidth={2.5} />
      </button>
    </div>
  );
}

function CardFace({ choice }: { choice: Choice }) {
  if (choice.color) {
    return (
      <span
        className="h-3/5 w-3/5 rounded-full border-4 border-white shadow-inner"
        style={{ background: choice.color, boxShadow: 'inset 0 -8px 0 rgba(0,0,0,0.15)' }}
      />
    );
  }
  if (choice.symbol) {
    return (
      <>
        <span className="text-7xl font-black leading-none text-emerald-600 sm:text-8xl">{choice.symbol}</span>
        {choice.symbol !== '=' && <span className="emoji text-2xl">🐊</span>}
      </>
    );
  }
  if (choice.number !== undefined) {
    return (
      <>
        <span className="text-6xl font-black leading-none text-indigo-600 sm:text-7xl">{choice.number}</span>
        {!choice.plain && choice.number > 0 && <Dots n={choice.number} small />}
      </>
    );
  }
  return <span className="emoji text-6xl sm:text-7xl">{choice.emoji}</span>;
}
