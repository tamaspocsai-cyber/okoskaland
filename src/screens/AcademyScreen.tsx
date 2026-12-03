import { useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGrid, RotateCcw } from 'lucide-react';
import { speak } from '../hooks/useHungarianSpeech';
import { sfx } from '../audio/sfx';
import { useGame } from '../state/GameContext';
import { LESSONS, type Lesson } from '../data/lessons';
import { BigTile } from '../components/BigTile';
import { BackButton } from '../components/BackButton';
import { QuizRunner } from '../components/QuizRunner';
import { SequenceLesson } from '../lessons/SequenceLesson';
import { ColorMixLesson } from '../lessons/ColorMixLesson';
import { ClockLesson } from '../lessons/ClockLesson';

type Phase = 'learn' | 'practice' | 'done';

/** 3. sziget: Okosító Akadémia – tanítás, majd gyakorlás. */
export function AcademyScreen() {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [run, setRun] = useState(0); // újrakezdéshez

  useEffect(() => {
    if (!lesson) speak('Okosító Akadémia! Mit tanuljunk ma? Válassz egy képet!');
  }, [lesson]);

  if (!lesson) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {LESSONS.map((l) => (
          <BigTile key={l.id} emoji={l.emoji} label={l.title} bg={l.bg} onClick={() => setLesson(l)} />
        ))}
      </div>
    );
  }

  return (
    <LessonFlow
      key={`${lesson.id}-${run}`}
      lesson={lesson}
      onBack={() => setLesson(null)}
      onRepeat={() => setRun((r) => r + 1)}
    />
  );
}

function LessonFlow({ lesson, onBack, onRepeat }: { lesson: Lesson; onBack: () => void; onRepeat: () => void }) {
  const { setMood, state } = useGame();
  const [phase, setPhase] = useState<Phase>('learn');
  const questions = useMemo(() => lesson.practice(), [lesson]);
  const idx = useRef(0);

  useEffect(() => {
    // (a gyakorló fázis első kérdését a QuizRunner maga olvassa fel)
    if (phase === 'done') {
      sfx.fanfare();
      setMood('happy');
      const nick = state.settings.nickname;
      speak([nick ? `Hurrá, ${nick}! Ezt megtanultad!` : 'Hurrá! Ezt megtanultad!', 'Válassz: újra játszod, vagy jöhet egy másik?']);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <div className="flex flex-col gap-2">
      <BackButton onClick={onBack} />

      {phase === 'learn' && (
        <>
          {lesson.kind.type === 'sequence' && (
            <SequenceLesson
              intro={lesson.kind.intro}
              outro={lesson.kind.outro}
              steps={lesson.kind.steps}
              onFinish={() => setPhase('practice')}
            />
          )}
          {lesson.kind.type === 'colors' && <ColorMixLesson onFinish={() => setPhase('practice')} />}
          {lesson.kind.type === 'clock' && <ClockLesson onFinish={() => setPhase('practice')} />}
        </>
      )}

      {phase === 'practice' && (
        <QuizRunner
          next={() => {
            const q = questions[idx.current % questions.length];
            idx.current += 1;
            return q;
          }}
          limit={questions.length}
          onDone={() => setPhase('done')}
        />
      )}

      {phase === 'done' && (
        <div className="flex flex-col items-center gap-8 pt-4">
          <div className="anim-pop emoji text-[9rem] drop-shadow-xl">🏆</div>
          <div className="emoji text-5xl">🎉 {lesson.emoji} 🎉</div>
          <div className="flex gap-6">
            <button
              type="button"
              aria-label="Újra"
              onClick={onRepeat}
              className="flex h-24 w-24 items-center justify-center rounded-full border-[6px] border-white bg-sky-500 text-white shadow-xl active:scale-90"
            >
              <RotateCcw className="h-12 w-12" strokeWidth={3} />
            </button>
            <button
              type="button"
              aria-label="Másik lecke"
              onClick={onBack}
              className="anim-big-pulse flex h-24 w-24 items-center justify-center rounded-full border-[6px] border-white bg-green-500 text-white shadow-xl active:scale-90"
            >
              <LayoutGrid className="h-12 w-12" strokeWidth={3} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
