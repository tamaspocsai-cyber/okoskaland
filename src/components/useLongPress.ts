import { useRef, type MouseEvent } from 'react';

/**
 * Hosszú érintés (600 ms) felismerése. A hosszú nyomás utáni "click"-et elnyeli,
 * így a kép nevének meghallgatása nem számít válasznak.
 */
export function useLongPress(onLong: () => void, ms = 600) {
  const timer = useRef<number | undefined>(undefined);
  const fired = useRef(false);

  const clear = () => {
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    timer.current = undefined;
  };

  return {
    handlers: {
      onPointerDown: () => {
        fired.current = false;
        clear();
        timer.current = window.setTimeout(() => {
          fired.current = true;
          onLong();
        }, ms);
      },
      onPointerUp: clear,
      onPointerLeave: clear,
      onPointerCancel: clear,
      onContextMenu: (e: MouseEvent) => e.preventDefault(),
    },
    /** true, ha az épp érkező click egy hosszú nyomás vége – ilyenkor hagyjuk figyelmen kívül. */
    consumeLongPress: () => {
      const f = fired.current;
      fired.current = false;
      return f;
    },
  };
}
