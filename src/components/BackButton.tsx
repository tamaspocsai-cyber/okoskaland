import { ArrowLeft } from 'lucide-react';

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Vissza"
      onClick={onClick}
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-white bg-violet-500 text-white shadow-lg active:scale-90"
    >
      <ArrowLeft className="h-8 w-8" strokeWidth={3} />
    </button>
  );
}
