import type { ReactNode } from 'react';
import type { Visual } from '../types';
import { ClockFace } from './ClockFace';

/** Csoportosított emoji-halmaz ötös sorokban – könnyű leszámolni. */
function EmojiGroup({ emoji, n, crossedFrom }: { emoji: string; n: number; crossedFrom?: number }) {
  const size = n <= 5 ? 'text-5xl sm:text-6xl' : n <= 10 ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl';
  const rows: number[][] = [];
  for (let i = 0; i < n; i += 5) rows.push(Array.from({ length: Math.min(5, n - i) }, (_, k) => i + k));
  return (
    <div className="flex flex-col items-center gap-2">
      {rows.map((row, ri) => (
        <div key={ri} className="flex gap-1.5 sm:gap-2">
          {row.map((i) => {
            const crossed = crossedFrom !== undefined && i >= crossedFrom;
            return (
              <span key={i} className={`emoji relative ${size} ${crossed ? 'opacity-30' : ''}`}>
                {emoji}
                {crossed && (
                  <span className="absolute inset-0 flex items-center justify-center text-[0.9em] font-black text-rose-500">
                    ✕
                  </span>
                )}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[2rem] border-4 border-white bg-white/80 p-4 shadow-md sm:p-6 ${className}`}>{children}</div>
  );
}

function Equation({ parts }: { parts: (string | number)[] }) {
  return (
    <div className="flex items-center justify-center gap-3 text-5xl font-black text-indigo-700 sm:text-6xl">
      {parts.map((p, i) =>
        p === '?' ? (
          <span key={i} className="anim-glow flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-300 text-amber-800 sm:h-20 sm:w-20">
            ?
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  );
}

export function QuizVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'count':
      return (
        <Panel>
          <EmojiGroup emoji={visual.emoji} n={visual.n} />
        </Panel>
      );
    case 'add':
      return (
        <Panel className="flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <EmojiGroup emoji={visual.emoji} n={visual.a} />
            <span className="text-6xl font-black text-emerald-500">+</span>
            <EmojiGroup emoji={visual.emoji} n={visual.b} />
          </div>
          <Equation parts={[visual.a, '+', visual.b, '=', '?']} />
        </Panel>
      );
    case 'sub':
      return (
        <Panel className="flex flex-col items-center gap-4">
          <EmojiGroup emoji={visual.emoji} n={visual.a} crossedFrom={visual.a - visual.b} />
          <Equation parts={[visual.a, '−', visual.b, '=', '?']} />
        </Panel>
      );
    case 'compare': {
      const showItems = visual.left <= 10 && visual.right <= 10;
      return (
        <Panel className="flex items-center justify-center gap-3 sm:gap-6">
          <div className="flex flex-col items-center gap-2">
            <span className="text-6xl font-black text-indigo-700 sm:text-7xl">{visual.left}</span>
            {showItems && <EmojiGroup emoji={visual.emoji} n={visual.left} />}
          </div>
          <span className="anim-glow flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-yellow-300 text-5xl font-black text-amber-800">
            ?
          </span>
          <div className="flex flex-col items-center gap-2">
            <span className="text-6xl font-black text-indigo-700 sm:text-7xl">{visual.right}</span>
            {showItems && <EmojiGroup emoji={visual.emoji} n={visual.right} />}
          </div>
        </Panel>
      );
    }
    case 'sequence':
      return (
        <Panel className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {visual.items.map((n, i) =>
            n === null ? (
              <span
                key={i}
                className="anim-glow flex h-20 w-20 items-center justify-center rounded-2xl bg-yellow-300 text-5xl font-black text-amber-800 sm:h-24 sm:w-24"
              >
                ?
              </span>
            ) : (
              <span
                key={i}
                className="flex h-20 w-20 items-center justify-center rounded-2xl bg-sky-100 text-5xl font-black text-indigo-700 sm:h-24 sm:w-24"
              >
                {n}
              </span>
            ),
          )}
        </Panel>
      );
    case 'scene':
      return <div className="emoji anim-pop text-7xl drop-shadow-md sm:text-8xl">{visual.emojis}</div>;
    case 'clock':
      return (
        <Panel>
          <ClockFace hour={visual.hour} className="h-52 w-52 sm:h-64 sm:w-64" />
        </Panel>
      );
    case 'mix':
      return (
        <Panel className="flex items-center justify-center gap-3 sm:gap-5">
          <Blob color={visual.a} />
          <span className="text-5xl font-black text-emerald-500">+</span>
          <Blob color={visual.b} />
          <span className="text-5xl font-black text-emerald-500">=</span>
          <span className="anim-glow flex h-20 w-20 items-center justify-center rounded-full bg-yellow-300 text-5xl font-black text-amber-800">
            ?
          </span>
        </Panel>
      );
  }
}

export function Blob({ color, className = 'h-20 w-20' }: { color: string; className?: string }) {
  return (
    <span
      className={`inline-block rounded-full border-4 border-white ${className}`}
      style={{ background: color, boxShadow: 'inset 0 -8px 0 rgba(0,0,0,0.15), 0 4px 10px rgba(0,0,0,0.15)' }}
    />
  );
}
