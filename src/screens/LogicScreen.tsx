import { useEffect, useMemo, useState } from 'react';
import { speak } from '../hooks/useHungarianSpeech';
import { LOGIC_KINDS, makeLogicSource, type LogicKind } from '../data/logicGenerator';
import { BigTile } from '../components/BigTile';
import { BackButton } from '../components/BackButton';
import { QuizRunner } from '../components/QuizRunner';

const TILE_BG = [
  'from-rose-200 to-pink-300',
  'from-indigo-200 to-violet-300',
  'from-slate-200 to-slate-400',
  'from-amber-200 to-yellow-300',
  'from-lime-200 to-green-300',
  'from-cyan-200 to-sky-300',
];

/** 4. sziget: Fejtörő Hegy – logikai feladatok, mind 2 csillagot ér. */
export function LogicScreen() {
  const [kind, setKind] = useState<LogicKind | 'mix' | null>(null);
  const source = useMemo(() => (kind ? makeLogicSource(kind) : null), [kind]);

  useEffect(() => {
    if (kind === null)
      speak('Fejtörő Hegy! Itt igazi agytorna vár rád. Minden feladat két csillagot ér. Melyiket választod?');
  }, [kind]);

  if (kind === null || !source) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {LOGIC_KINDS.map((k, i) => (
          <BigTile key={k.kind} hard emoji={k.emoji} label={k.label} bg={TILE_BG[i]} onClick={() => setKind(k.kind)} />
        ))}
        <BigTile hard emoji="🧠" label="Agytorna: mindenből egy kicsit" bg="from-orange-300 to-red-400" onClick={() => setKind('mix')} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <BackButton onClick={() => setKind(null)} />
      <QuizRunner key={kind} next={source} />
    </div>
  );
}
