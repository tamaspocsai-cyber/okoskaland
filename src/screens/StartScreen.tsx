import { Play } from 'lucide-react';
import { Mascot } from '../components/Mascot';
import { unlockAudio, sfx } from '../audio/sfx';
import { speak } from '../hooks/useHungarianSpeech';

/**
 * Indító képernyő: az első koppintás oldja fel a böngészőben a hangot
 * (Web Audio + beszédszintézis csak felhasználói mozdulat után indulhat).
 */
export function StartScreen({ nickname, onStart }: { nickname: string; onStart: () => void }) {
  const start = () => {
    unlockAudio();
    sfx.fanfare();
    speak([
      nickname ? `Szia, ${nickname}! Én Robi vagyok, a robot barátod.` : 'Szia! Én Robi vagyok, a robot barátod.',
      'Gyere, induljunk kalandra! Válassz egy szigetet!',
    ]);
    onStart();
  };

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-8 p-6">
      <div className="emoji anim-float text-5xl">☁️ 🌈 ☁️</div>
      <Mascot mood="idle" size={170} />
      <button
        type="button"
        aria-label="Indítás"
        onClick={start}
        className="anim-big-pulse flex h-44 w-44 items-center justify-center rounded-full border-[10px] border-white bg-gradient-to-br from-green-400 to-emerald-600 text-white shadow-[0_12px_0_rgba(0,0,0,0.15)] active:scale-95 sm:h-52 sm:w-52"
      >
        <Play className="ml-3 h-24 w-24 fill-white" strokeWidth={2} />
      </button>
    </div>
  );
}
