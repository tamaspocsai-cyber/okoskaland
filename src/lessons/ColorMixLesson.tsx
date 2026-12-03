import { useEffect, useState } from 'react';
import { speak } from '../hooks/useHungarianSpeech';
import { sfx } from '../audio/sfx';
import { useGame } from '../state/GameContext';
import { COLOR_INFO, COLOR_MIXES, type ColorKey } from '../data/lessons';
import { Blob } from '../components/QuizVisual';
import { SpeakButton } from '../components/SpeakButton';
import { ContinueButton } from './ContinueButton';

const INTRO = [
  'A piros, a sárga és a kék az alapszínek.',
  'Ha kettőt összekeverünk, új szín születik! Koppints a két festékre!',
];

/** Színkeverés: a gyerek rákoppint két festékre, azok összeolvadnak, és megszületik az új szín. */
export function ColorMixLesson({ onFinish }: { onFinish: () => void }) {
  const { setMood } = useGame();
  const [stage, setStage] = useState(0);
  const [tapped, setTapped] = useState<ColorKey[]>([]);
  const [merged, setMerged] = useState(false);
  const done = stage >= COLOR_MIXES.length;
  const mix = COLOR_MIXES[Math.min(stage, COLOR_MIXES.length - 1)];

  useEffect(() => {
    speak(INTRO);
  }, []);

  const tapPot = (key: ColorKey) => {
    if (merged || tapped.includes(key)) return;
    sfx.pop();
    const nextTapped = [...tapped, key];
    setTapped(nextTapped);
    if (nextTapped.length < 2) {
      speak(COLOR_INFO[key].name, { remember: false });
      return;
    }
    window.setTimeout(() => {
      setMerged(true);
      sfx.correct();
      setMood('happy');
      const a = COLOR_INFO[mix.a].name;
      const b = COLOR_INFO[mix.b].name;
      const r = COLOR_INFO[mix.result].name;
      const lines = [`A ${a} és a ${b} együtt ${r} lesz!`];
      if (stage === COLOR_MIXES.length - 1) lines.push('Szuper! Már tudod, hogyan születnek a kevert színek!');
      else lines.push('Koppints a zöld nyílra, és keverjünk még!');
      speak(lines);
    }, 300);
  };

  const nextStage = () => {
    setStage((s) => s + 1);
    setTapped([]);
    setMerged(false);
    if (stage < COLOR_MIXES.length - 1) speak('Koppints a két festékre!');
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-8">
        <div className="flex gap-4">
          {COLOR_MIXES.map((m) => (
            <Blob key={m.result} color={COLOR_INFO[m.result].css} className="anim-pop h-24 w-24" />
          ))}
        </div>
        <ContinueButton onClick={onFinish} />
      </div>
    );
  }

  const pot = (key: ColorKey, side: 'left' | 'right') => (
    <button
      type="button"
      aria-label={COLOR_INFO[key].name}
      onClick={() => tapPot(key)}
      className={`rounded-full p-2 transition ${
        tapped.includes(key) ? 'ring-8 ring-yellow-300' : 'anim-glow'
      } ${merged ? (side === 'left' ? 'anim-merge-left' : 'anim-merge-right') : ''}`}
    >
      <Blob color={COLOR_INFO[key].css} className="h-28 w-28 sm:h-36 sm:w-36" />
    </button>
  );

  return (
    <div className="flex flex-col items-center gap-8">
      <SpeakButton text={INTRO} />
      <div className="flex items-center gap-3 rounded-[2rem] border-4 border-white bg-white/80 p-6 shadow-md sm:gap-6">
        {pot(mix.a, 'left')}
        <span className="text-5xl font-black text-emerald-500">+</span>
        {pot(mix.b, 'right')}
        <span className="text-5xl font-black text-emerald-500">=</span>
        {merged ? (
          <Blob color={COLOR_INFO[mix.result].css} className="anim-pop h-28 w-28 sm:h-36 sm:w-36" />
        ) : (
          <span className="flex h-28 w-28 items-center justify-center rounded-full border-4 border-dashed border-slate-300 text-5xl font-black text-slate-300 sm:h-36 sm:w-36">
            ?
          </span>
        )}
      </div>
      <div className="flex gap-2">
        {COLOR_MIXES.map((_, i) => (
          <span key={i} className={`h-4 w-4 rounded-full ${i < stage || (i === stage && merged) ? 'bg-yellow-400' : 'bg-slate-200'}`} />
        ))}
      </div>
      {merged && <ContinueButton onClick={nextStage} />}
    </div>
  );
}
