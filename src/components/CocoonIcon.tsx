/** Báb (gubó) illusztráció – erre nincs megfelelő emoji. */
export function CocoonIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-label="báb">
      <path d="M8 6 L56 6" stroke="#65a30d" strokeWidth="5" strokeLinecap="round" />
      <path d="M8 6 Q20 2 30 8" stroke="#4d7c0f" strokeWidth="2" fill="#84cc16" />
      <line x1="32" y1="6" x2="32" y2="14" stroke="#78716c" strokeWidth="2" />
      <ellipse cx="32" cy="36" rx="13" ry="23" fill="#a16207" />
      <path d="M21 26 Q32 30 43 26 M20 36 Q32 40 44 36 M21 46 Q32 50 43 46" stroke="#713f12" strokeWidth="2" fill="none" />
      <ellipse cx="27" cy="28" rx="3" ry="6" fill="#ca8a04" opacity="0.6" />
    </svg>
  );
}
