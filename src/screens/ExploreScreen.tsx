import { useEffect, useMemo, useState } from 'react';
import { speak } from '../hooks/useHungarianSpeech';
import { TOPICS, makeKnowledgeDeck, type KnowledgeTopic } from '../data/knowledgeBank';
import { BigTile } from '../components/BigTile';
import { BackButton } from '../components/BackButton';
import { QuizRunner } from '../components/QuizRunner';

const TILE_BG = [
  'from-amber-200 to-yellow-300',
  'from-sky-200 to-cyan-300',
  'from-indigo-200 to-violet-300',
  'from-red-200 to-orange-300',
  'from-pink-200 to-rose-300',
  'from-orange-300 to-red-400',
  'from-lime-200 to-emerald-300',
];

/** 2. sziget: Felfedezők Világa */
export function ExploreScreen() {
  const [topic, setTopic] = useState<KnowledgeTopic | 'all' | null>(null);
  const deck = useMemo(() => (topic ? makeKnowledgeDeck(topic) : null), [topic]);

  useEffect(() => {
    if (topic === null) speak('Felfedezők Világa! Miről szeretnél kérdéseket? Válassz egy képet!');
  }, [topic]);

  if (topic === null || !deck) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {TOPICS.map((t, i) => (
          <BigTile key={t.topic} hard={t.hard} emoji={t.emoji} label={t.label} bg={TILE_BG[i]} onClick={() => setTopic(t.topic)} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <BackButton onClick={() => setTopic(null)} />
      <QuizRunner key={topic} next={deck} />
    </div>
  );
}
