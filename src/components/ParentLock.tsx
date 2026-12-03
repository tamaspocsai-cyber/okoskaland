import { useRef, useState, type PointerEvent } from 'react';
import { Lock } from 'lucide-react';

const HOLD_MS = 3000;

/** Kis lakat: 3 másodpercig nyomva kell tartani a Szülői sarok megnyitásához. */
export function ParentLock({ onUnlock }: { onUnlock: () => void }) {
  const [progress, setProgress] = useState(0);
  const raf = useRef<number | undefined>(undefined);
  const start = useRef(0);

  const stop = () => {
    if (raf.current !== undefined) cancelAnimationFrame(raf.current);
    raf.current = undefined;
    setProgress(0);
  };

  const tick = () => {
    const p = Math.min(1, (performance.now() - start.current) / HOLD_MS);
    setProgress(p);
    if (p >= 1) {
      stop();
      onUnlock();
      return;
    }
    raf.current = requestAnimationFrame(tick);
  };

  const begin = (e: PointerEvent) => {
    e.preventDefault();
    start.current = performance.now();
    raf.current = requestAnimationFrame(tick);
  };

  const r = 22;
  const circ = 2 * Math.PI * r;

  return (
    <button
      type="button"
      aria-label="Szülői sarok (tartsd nyomva 3 másodpercig)"
      title="Szülői sarok – tartsd nyomva 3 másodpercig"
      onPointerDown={begin}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/60 text-slate-500"
    >
      <svg viewBox="0 0 50 50" className="absolute inset-0 h-full w-full -rotate-90">
        <circle
          cx="25"
          cy="25"
          r={r}
          fill="none"
          stroke="#6366f1"
          strokeWidth="4"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - progress)}
          strokeLinecap="round"
        />
      </svg>
      <Lock className="h-5 w-5" />
    </button>
  );
}
