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

/** 1. sziget: Számok Birodalma */
export function MathScreen() {
  const { state } = useGame();
  const [kind, setKind] = useState<MathKind | 'mix' | null>(null);
  const max = state.settings.maxNumber;

  useEffect(() => {
    if (kind === null) speak('Számok Birodalma! Mit gyakoroljunk? Válassz egy képet!');
  }, [kind]);

  if (kind === null) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {MATH_KINDS.map((k, i) => (
          <BigTile key={k.kind} emoji={k.emoji} label={k.label} bg={TILE_BG[i]} onClick={() => setKind(k.kind)} />
        ))}
        <BigTile emoji="🎲" label="Vegyes feladatok" bg="from-violet-200 to-fuchsia-300" onClick={() => setKind('mix')} />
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
