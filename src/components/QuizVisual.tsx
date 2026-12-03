import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Visual } from '../types';
import { speak } from '../hooks/useHungarianSpeech';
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

function QBox({ round = false, big = false }: { round?: boolean; big?: boolean }) {
  return (
    <span
      className={`anim-glow flex shrink-0 items-center justify-center bg-yellow-300 font-black text-amber-800 ${
        round ? 'rounded-full' : 'rounded-2xl'
      } ${big ? 'h-24 w-24 text-6xl' : 'h-16 w-16 text-4xl sm:h-20 sm:w-20 sm:text-5xl'}`}
    >
      ?
    </span>
  );
}

const Op = ({ children }: { children: ReactNode }) => (
  <span className="text-5xl font-black text-emerald-500">{children}</span>
);

/** Memóriajáték: a képek pár másodpercig látszanak, aztán egy eltűnik, a többi összekeveredik. */
function MemoryVisual({ shown, missingIdx, onReady }: { shown: string[]; missingIdx: number; onReady?: () => void }) {
  const [hidden, setHidden] = useState(false);
  const showMs = 1200 + shown.length * 1000;
  const rest = useMemo(() => {
    const r = shown.filter((_, i) => i !== missingIdx);
    // keverés, hogy ne a helyéből lehessen kitalálni
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  }, [shown, missingIdx]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setHidden(true);
      speak('Melyik kép tűnt el?', { interrupt: false, remember: false });
      onReady?.();
    }, showMs);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Panel className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {(hidden ? [...rest, null] : shown).map((e, i) =>
          e === null ? (
            <QBox key="q" />
          ) : (
            <span key={`${hidden}-${i}`} className="emoji anim-pop flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-5xl sm:h-20 sm:w-20 sm:text-6xl">
              {e}
            </span>
          ),
        )}
      </div>
      {!hidden && (
        <div className="h-3 w-56 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-orange-400"
            style={{ animation: `shrink ${showMs}ms linear forwards` }}
          />
        </div>
      )}
    </Panel>
  );
}

export function QuizVisual({ visual, onReady }: { visual: Visual; onReady?: () => void }) {
  switch (visual.kind) {
    case 'missing':
      return (
        <Panel className="flex flex-col items-center gap-4">
          {visual.op === '+' ? (
            <div className="flex flex-wrap items-center justify-center gap-4">
              <EmojiGroup emoji={visual.emoji} n={visual.a} />
              <Op>+</Op>
              <QBox />
            </div>
          ) : (
            <EmojiGroup emoji={visual.emoji} n={visual.total} />
          )}
          <Equation
            parts={visual.op === '+' ? [visual.a, '+', '?', '=', visual.total] : [visual.total, '−', '?', '=', visual.a]}
          />
        </Panel>
      );
    case 'twostep': {
      const second = visual.first === '+' ? '−' : '+';
      return (
        <Panel className="flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <EmojiGroup emoji={visual.emoji} n={visual.a} />
            <Op>{visual.first === '+' ? '+' : '−'}</Op>
            {visual.first === '+' ? (
              <EmojiGroup emoji={visual.emoji} n={visual.b} />
            ) : (
              <EmojiGroup emoji={visual.emoji} n={visual.b} crossedFrom={0} />
            )}
            <Op>{second}</Op>
            {second === '−' ? (
              <EmojiGroup emoji={visual.emoji} n={visual.c} crossedFrom={0} />
            ) : (
              <EmojiGroup emoji={visual.emoji} n={visual.c} />
            )}
          </div>
          <Equation parts={[visual.a, visual.first === '+' ? '+' : '−', visual.b, second, visual.c, '=', '?']} />
        </Panel>
      );
    }
    case 'balance':
      return (
        <Panel className="flex flex-col items-center gap-4">
          {visual.rows.map((row, ri) => (
            <div key={ri} className="flex items-center gap-2 sm:gap-3">
              {row.items.map((e, i) => (
                <span key={i} className="flex items-center gap-2 sm:gap-3">
                  {i > 0 && <Op>+</Op>}
                  <span className="emoji text-5xl sm:text-6xl">{e}</span>
                </span>
              ))}
              <Op>=</Op>
              {row.total === '?' ? (
                <QBox />
              ) : (
                <span className="min-w-[2ch] text-5xl font-black text-indigo-700 sm:text-6xl">{row.total}</span>
              )}
            </div>
          ))}
        </Panel>
      );
    case 'compareExpr':
      return (
        <Panel className="flex items-center justify-center gap-3 sm:gap-6">
          <span className="whitespace-nowrap text-4xl font-black text-indigo-700 sm:text-6xl">{visual.left}</span>
          <QBox />
          <span className="whitespace-nowrap text-4xl font-black text-indigo-700 sm:text-6xl">{visual.right}</span>
        </Panel>
      );
    case 'pattern':
      return (
        <Panel className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {visual.items.map((e, i) =>
            e === null ? (
              <QBox key={i} />
            ) : (
              <span key={i} className="emoji flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-4xl sm:h-20 sm:w-20 sm:text-5xl">
                {e}
              </span>
            ),
          )}
        </Panel>
      );
    case 'grid': {
      const n = visual.cells.length;
      const cell = n === 3 ? 'h-20 w-20 text-5xl sm:h-24 sm:w-24 sm:text-6xl' : 'h-16 w-16 text-4xl sm:h-20 sm:w-20 sm:text-5xl';
      return (
        <Panel>
          <div className="grid gap-1.5 rounded-2xl bg-indigo-300 p-1.5" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {visual.cells.flatMap((row, r) =>
              row.map((e, c) => {
                const isTarget = r === visual.target[0] && c === visual.target[1];
                return (
                  <span
                    key={`${r}-${c}`}
                    className={`emoji flex items-center justify-center rounded-xl ${cell} ${
                      isTarget ? 'anim-glow bg-yellow-300 font-black text-amber-800' : 'bg-white'
                    }`}
                  >
                    {isTarget ? '?' : e ?? ''}
                  </span>
                );
              }),
            )}
          </div>
        </Panel>
      );
    }
    case 'shadow':
      return (
        <Panel>
          <span className="emoji block text-[8rem] sm:text-[10rem]" style={{ filter: 'brightness(0)', opacity: 0.85 }}>
            {visual.emoji}
          </span>
        </Panel>
      );
    case 'memory':
      return <MemoryVisual shown={visual.shown} missingIdx={visual.missingIdx} onReady={onReady} />;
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
