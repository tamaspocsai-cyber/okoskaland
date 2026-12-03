/** Pötty-ábra a mennyiség felismeréséhez (ötös csoportokban). */
export function Dots({ n, color = 'bg-rose-500', small = false }: { n: number; color?: string; small?: boolean }) {
  const size = small || n > 10 ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5';
  const groups: number[] = [];
  for (let left = n; left > 0; left -= 5) groups.push(Math.min(5, left));
  return (
    <div className="flex flex-wrap justify-center gap-x-2 gap-y-1">
      {groups.map((g, gi) => (
        <div key={gi} className="flex gap-0.5">
          {Array.from({ length: g }, (_, i) => (
            <span key={i} className={`${size} rounded-full ${color}`} />
          ))}
        </div>
      ))}
    </div>
  );
}
