import { useEffect, useState } from 'react';
import { FastForward } from 'lucide-react';
import { speak } from '../hooks/useHungarianSpeech';
import { sfx } from '../audio/sfx';
import { useGame } from '../state/GameContext';
import { ClockFace } from '../components/ClockFace';
import { SpeakButton } from '../components/SpeakButton';
import { ContinueButton } from './ContinueButton';

const TICKS_NEEDED = 3;

const LINES = {
  intro: ['Ez egy óra. Két mutatója van: egy rövid és egy hosszú.', 'Koppints a rövid, piros kismutatóra!'],
  hour: [
    'Ez a kismutató! Ő mutatja meg, hány óra van. Most a hármasra mutat.',
    'Most koppints a hosszú, fekete nagymutatóra!',
  ],
  minute: [
    'Ez a nagymutató! Ha egészen felfelé, a tizenkettesre mutat, akkor egész óra van.',
    'Most pontosan három óra van!',
    'Koppints a sárga gombra, és nézd, hogyan megy tovább a kismutató!',
  ],
  done: 'Ügyes vagy! Most már tudod: a kismutató mutatja meg, hány óra van!',
};

/** Óra-tanítás: kismutató, nagymutató, majd az idő "léptetése". */
export function ClockLesson({ onFinish }: { onFinish: () => void }) {
  const { setMood } = useGame();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [hour, setHour] = useState(3);
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    speak(LINES.intro);
  }, []);

  const current = step === 0 ? LINES.intro : step === 1 ? LINES.hour : step === 2 ? LINES.minute : [LINES.done];

  const onHand = (hand: 'hour' | 'minute') => {
    if (step === 0) {
      if (hand === 'hour') {
        sfx.pop();
        speak(LINES.hour);
        setStep(1);
      } else {
        sfx.wrong();
        speak('Ez a hosszú mutató. Keresd a rövid, piros mutatót!', { remember: false });
      }
    } else if (step === 1) {
      if (hand === 'minute') {
        sfx.pop();
        speak(LINES.minute);
        setStep(2);
      } else {
        sfx.wrong();
        speak('Ez a rövid kismutató. Most a hosszút keressük!', { remember: false });
      }
    }
  };

  const tick = () => {
    const h = (hour % 12) + 1;
    setHour(h);
    sfx.pop();
    const t = ticks + 1;
    setTicks(t);
    if (t >= TICKS_NEEDED) {
      setStep(3);
      sfx.correct();
      setMood('happy');
      speak([`${h} óra.`, LINES.done]);
    } else {
      speak(`${h} óra.`, { remember: false });
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <SpeakButton text={current} />
      <div className="rounded-[2rem] border-4 border-white bg-white/80 p-4 shadow-md">
        <ClockFace
          hour={hour}
          highlight={step === 0 ? 'hour' : step === 1 ? 'minute' : null}
          onHand={step < 2 ? onHand : undefined}
          className="h-64 w-64 sm:h-80 sm:w-80"
        />
      </div>
      {step === 2 && (
        <button
          type="button"
          aria-label="Egy órával később"
          onClick={tick}
          className="anim-glow flex h-24 w-24 items-center justify-center rounded-full border-[6px] border-white bg-yellow-400 text-amber-900 shadow-xl active:scale-90"
        >
          <FastForward className="h-12 w-12" strokeWidth={2.5} />
        </button>
      )}
      {step === 3 && <ContinueButton onClick={onFinish} />}
    </div>
  );
}
