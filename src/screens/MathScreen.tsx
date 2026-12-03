import { useEffect, useState } from 'react';
import { speak } from '../hooks/useHungarianSpeech';
import { useGame } from '../state/GameContext';
import { MATH_KINDS, makeMathQuestion, type MathKind } from '../data/mathGenerator';
import { BigTile } from '../components/BigTile';
import { BackButton } from '../components/BackButton';
import { QuizRunner } from '../components/QuizRunner';

const TILE_BG = [
  'from-rose-200 to-red-300',
  'from-emerald-200 to-green-300',
  'from-sky-200 to-blue-300',
  'from-lime-200 to-teal-300',
  'from-amber-200 to-orange-300',
];
const HARD_BG = 'from-orange-300 to-red-400';

type Mode = MathKind | 'mix' | 'hardmix';

/** 1. sziget: Számok Birodalma */
export function MathScreen() {
  const { state } = useGame();
  const [kind, setKind] = useState<Mode | null>(null);
  const max = state.settings.maxNumber;

  useEffect(() => {
    if (kind === null)
      speak('Számok Birodalma! Mit gyakoroljunk? A tüzes képek nehezebbek, de két csillagot érnek!');
  }, [kind]);

  if (kind === null) {
    const easy = MATH_KINDS.filter((k) => !k.hard);
    const hard = MATH_KINDS.filter((k) => k.hard);
    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
          {easy.map((k, i) => (
            <BigTile key={k.kind} emoji={k.emoji} label={k.label} bg={TILE_BG[i % TILE_BG.length]} onClick={() => setKind(k.kind)} />
          ))}
          <BigTile emoji="🎲" label="Vegyes feladatok" bg="from-violet-200 to-fuchsia-300" onClick={() => setKind('mix')} />
        </div>
        <div className="flex items-center justify-center gap-2" aria-hidden>
          <span className="h-1 flex-1 rounded-full bg-orange-300" />
          <span className="emoji text-4xl">🔥</span>
          <span className="h-1 flex-1 rounded-full bg-orange-300" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
          {hard.map((k) => (
            <BigTile key={k.kind} hard emoji={k.emoji} label={k.label} bg={HARD_BG} onClick={() => setKind(k.kind)} />
          ))}
          <BigTile hard emoji="🏆" label="Nagy kihívás: vegyes nehéz feladatok" bg="from-yellow-300 to-orange-500" onClick={() => setKind('hardmix')} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <BackButton onClick={() => setKind(null)} />
      <QuizRunner key={kind} next={() => makeMathQuestion(max, kind === 'mix' ? undefined : kind)} />
    </div>
  );
}
