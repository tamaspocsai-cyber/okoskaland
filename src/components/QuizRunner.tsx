import { useEffect, useRef, useState } from 'react';
import type { Choice, Question } from '../types';
import { speak } from '../hooks/useHungarianSpeech';
import { sfx } from '../audio/sfx';
import { useGame } from '../state/GameContext';
import { ChoiceCard, type CardStatus } from './ChoiceCard';
import { QuizVisual } from './QuizVisual';
import { SpeakButton } from './SpeakButton';

interface Props {
  /** A következő feladatot adja (végtelen generátor vagy fix lista). */
  next: () => Question;
  /** Ha meg van adva, ennyi feladat után lefut az onDone. */
  limit?: number;
  onDone?: () => void;
}

/**
 * Általános kvízmotor: felolvassa a feladatot, kezeli a jó/rossz választ,
 * csillagot ad, és vár, ha kincsesláda nyílik.
 */
export function QuizRunner({ next, limit, onDone }: Props) {
  const game = useGame();
  const nextRef = useRef(next);
  nextRef.current = next;
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const [q, setQ] = useState<Question>(() => next());
  const [shaking, setShaking] = useState<string[]>([]);
  const [faded, setFaded] = useState<string[]>([]);
  const [solvedId, setSolvedId] = useState<string | null>(null);
  const [waitChest, setWaitChest] = useState(false);
  const doneCount = useRef(0);
  const timers = useRef<number[]>([]);
  const sawChest = useRef(false);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    [],
  );

  // Feladat automatikus felolvasása betöltéskor
  useEffect(() => {
    speak(q.prompt);
  }, [q.id, q.prompt]);

  const advance = () => {
    doneCount.current += 1;
    if (limit && doneCount.current >= limit) {
      onDoneRef.current?.();
      return;
    }
    setQ(nextRef.current());
    setShaking([]);
    setFaded([]);
    setSolvedId(null);
  };
  const advanceRef = useRef(advance);
  advanceRef.current = advance;

  // Kincsesláda után folytatjuk
  useEffect(() => {
    if (!waitChest) return;
    if (game.chestOpen) {
      sawChest.current = true;
      return;
    }
    if (sawChest.current) {
      sawChest.current = false;
      setWaitChest(false);
      later(() => advanceRef.current(), 400);
    }
  }, [waitChest, game.chestOpen]);

  const onSelect = (choice: Choice, rect: DOMRect) => {
    if (solvedId) return;
    if (choice.id === q.correctId) {
      setSolvedId(choice.id);
      sfx.correct();
      game.setMood('happy');
      const chest = game.awardStar(rect);
      speak(game.praise(), { remember: false });
      if (chest) setWaitChest(true);
      else later(() => advanceRef.current(), 2000);
    } else {
      sfx.wrong();
      game.setMood('encourage');
      setShaking((s) => [...s, choice.id]);
      later(() => {
        setShaking((s) => s.filter((x) => x !== choice.id));
        setFaded((f) => [...f, choice.id]);
      }, 600);
      speak(['Hoppá, próbáld újra!', 'Hallgassuk meg még egyszer!', q.prompt], { remember: false });
    }
  };

  const statusOf = (c: Choice): CardStatus => {
    if (solvedId === c.id) return 'correct';
    if (shaking.includes(c.id)) return 'wrong';
    if (faded.includes(c.id)) return 'faded';
    return 'idle';
  };

  return (
    <div key={q.id} className="anim-fade flex flex-col items-center gap-5 sm:gap-7">
      <div className="flex items-center gap-4">
        <SpeakButton text={q.prompt} />
        {limit && (
          <div className="flex gap-2" aria-hidden>
            {Array.from({ length: limit }, (_, i) => (
              <span
                key={i}
                className={`h-5 w-5 rounded-full border-2 border-white shadow ${
                  i < doneCount.current + (solvedId ? 1 : 0) ? 'bg-yellow-400' : 'bg-sky-200'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {q.visual && <QuizVisual visual={q.visual} />}

      <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
        {q.choices.map((c) => (
          <ChoiceCard
            key={c.id}
            choice={c}
            status={statusOf(c)}
            locked={solvedId !== null}
            onSelect={(rect) => onSelect(c, rect)}
          />
        ))}
      </div>
    </div>
  );
}
