import { Fragment, useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { speak } from '../hooks/useHungarianSpeech';
import { sfx } from '../audio/sfx';
import { useGame } from '../state/GameContext';
import type { SequenceStep } from '../data/lessons';
import { CocoonIcon } from '../components/CocoonIcon';
import { SpeakButton } from '../components/SpeakButton';
import { ContinueButton } from './ContinueButton';

interface Props {
  intro: string;
  outro: string;
  steps: SequenceStep[];
  onFinish: () => void;
}

/** Folyamat-tanítás: a gyerek sorban rákoppint a lépésekre, Robi elmeséli mindegyiket. */
export function SequenceLesson({ intro, outro, steps, onFinish }: Props) {
  const { setMood } = useGame();
  const [revealed, setRevealed] = useState(0);
  const done = revealed >= steps.length;

  useEffect(() => {
    speak(intro);
  }, [intro]);

  const tap = (i: number) => {
    if (i === revealed) {
      sfx.pop();
      const last = i === steps.length - 1;
      speak(last ? [steps[i].say, outro] : steps[i].say);
      setRevealed(i + 1);
      if (last) {
        sfx.correct();
        setMood('happy');
      }
    } else if (i < revealed) {
      speak(steps[i].say, { remember: false });
    } else {
      sfx.wrong();
      speak('Először a csillogó képre koppints!', { remember: false });
    }
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <SpeakButton text={intro} />
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        {steps.map((s, i) => {
          const isOpen = i < revealed;
          const isNext = i === revealed;
          return (
            <Fragment key={i}>
              {i > 0 && <ChevronRight className={`h-8 w-8 ${isOpen ? 'text-emerald-600' : 'text-slate-300'}`} strokeWidth={3} />}
              <button
                type="button"
                aria-label={isOpen ? s.label : 'következő lépés'}
                onClick={() => tap(i)}
                className={`relative flex h-28 w-28 items-center justify-center rounded-[1.75rem] border-[6px] bg-white shadow-[0_6px_0_rgba(0,0,0,0.12)] transition active:scale-95 sm:h-36 sm:w-36 ${
                  isNext ? 'anim-glow border-yellow-300' : isOpen ? 'anim-pop border-emerald-300' : 'border-white'
                }`}
              >
                <span className={isOpen ? '' : 'opacity-20 grayscale'}>
                  {s.icon === 'cocoon' ? (
                    <CocoonIcon className="h-20 w-20 sm:h-24 sm:w-24" />
                  ) : (
                    <span className="emoji text-6xl sm:text-7xl">{s.icon}</span>
                  )}
                </span>
                {!isOpen && (
                  <span className="absolute inset-0 flex items-center justify-center text-5xl font-black text-amber-500">?</span>
                )}
              </button>
            </Fragment>
          );
        })}
      </div>
      {done && <ContinueButton onClick={onFinish} />}
    </div>
  );
}
