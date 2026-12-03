import { Volume2 } from 'lucide-react';
import { speak, useHungarianSpeech } from '../hooks/useHungarianSpeech';

interface Props {
  text: string | string[];
  size?: 'md' | 'lg';
}

/** Nagy sárga hangszóró gomb – a feladat újrahallgatása. */
export function SpeakButton({ text, size = 'lg' }: Props) {
  const { speaking } = useHungarianSpeech();
  const dim = size === 'lg' ? 'h-20 w-20' : 'h-14 w-14';
  return (
    <button
      type="button"
      aria-label="Feladat meghallgatása"
      onClick={() => speak(text)}
      className={`${dim} flex shrink-0 items-center justify-center rounded-full border-4 border-white bg-yellow-400 text-amber-900 shadow-lg transition active:scale-90 ${
        speaking ? 'anim-talk' : ''
      }`}
    >
      <Volume2 className={size === 'lg' ? 'h-10 w-10' : 'h-7 w-7'} strokeWidth={2.5} />
    </button>
  );
}
