export function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Végtelen pakli: összekevert sorrend, ismétlés csak ha minden elfogyott (és nem kétszer egymás után). */
export function cycleDeck<T>(items: readonly T[]): () => T {
  let deck: T[] = [];
  let last: T | undefined;
  return () => {
    if (deck.length === 0) {
      deck = shuffle(items);
      if (deck.length > 1 && deck[deck.length - 1] === last) deck.unshift(deck.pop()!);
    }
    last = deck.pop()!;
    return last;
  };
}

let counter = 0;
export function uid(prefix = 'q') {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}
