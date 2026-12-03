import { useLayoutEffect, useRef, type RefObject } from 'react';

export interface Flight {
  id: number;
  x: number;
  y: number;
  delay?: number;
}

/** Repülő aranycsillag a megfogott kártyától a felső számlálóig. */
function FlyingStar({ flight, target, onDone }: { flight: Flight; target: RefObject<HTMLElement>; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const t = target.current?.getBoundingClientRect();
    if (!el || !t) {
      onDone();
      return;
    }
    const dx = t.left + t.width / 2 - flight.x;
    const dy = t.top + t.height / 2 - flight.y;
    const anim = el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.4) rotate(0deg)', opacity: 0 },
        { transform: 'translate(-50%, -50%) scale(1.8) rotate(90deg)', opacity: 1, offset: 0.25 },
        {
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.6) rotate(360deg)`,
          opacity: 1,
        },
      ],
      { duration: 1000, delay: flight.delay ?? 0, easing: 'cubic-bezier(0.5, 0, 0.3, 1)', fill: 'forwards' },
    );
    anim.onfinish = onDone;
    return () => anim.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      className="emoji pointer-events-none fixed z-50 text-6xl drop-shadow-lg"
      style={{ left: flight.x, top: flight.y, transform: 'translate(-50%, -50%)', opacity: 0 }}
    >
      ⭐
    </div>
  );
}

export function FlyingStars({
  flights,
  target,
  onLanded,
}: {
  flights: Flight[];
  target: RefObject<HTMLElement>;
  onLanded: (id: number) => void;
}) {
  return (
    <>
      {flights.map((f) => (
        <FlyingStar key={f.id} flight={f} target={target} onDone={() => onLanded(f.id)} />
      ))}
    </>
  );
}
