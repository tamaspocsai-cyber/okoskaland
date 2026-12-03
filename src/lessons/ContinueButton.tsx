import { ArrowRight } from 'lucide-react';

/** Nagy zöld "tovább" nyíl – a tanító fázis végén a gyakorláshoz visz. */
export function ContinueButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Tovább"
      onClick={onClick}
      className="anim-big-pulse flex h-24 w-24 items-center justify-center rounded-full border-[6px] border-white bg-green-500 text-white shadow-xl active:scale-90"
    >
      <ArrowRight className="h-14 w-14" strokeWidth={3} />
    </button>
  );
}
