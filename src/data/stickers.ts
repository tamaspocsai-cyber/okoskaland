import type { StickerSound } from '../audio/sfx';

export interface Sticker {
  id: string;
  emoji: string;
  name: string;
  sound: StickerSound;
  bg: string; // tailwind háttérszín
}

export const STICKERS: Sticker[] = [
  { id: 'rocket', emoji: '🚀', name: 'Űrhajó', sound: 'zoom', bg: 'bg-indigo-200' },
  { id: 'trex', emoji: '🦖', name: 'Dínó', sound: 'roar', bg: 'bg-green-200' },
  { id: 'racecar', emoji: '🏎️', name: 'Versenyautó', sound: 'zoom', bg: 'bg-red-200' },
  { id: 'ninja', emoji: '🥷', name: 'Nindzsa', sound: 'whoosh', bg: 'bg-slate-300' },
  { id: 'hero', emoji: '🦸', name: 'Szuperhős', sound: 'whoosh', bg: 'bg-sky-200' },
  { id: 'dragon', emoji: '🐉', name: 'Sárkány', sound: 'roar', bg: 'bg-emerald-200' },
  { id: 'robot', emoji: '🤖', name: 'Robot', sound: 'beep', bg: 'bg-cyan-200' },
  { id: 'unicorn', emoji: '🦄', name: 'Egyszarvú', sound: 'magic', bg: 'bg-pink-200' },
  { id: 'lion', emoji: '🦁', name: 'Oroszlán', sound: 'roar', bg: 'bg-amber-200' },
  { id: 'octopus', emoji: '🐙', name: 'Polip', sound: 'splash', bg: 'bg-fuchsia-200' },
  { id: 'shark', emoji: '🦈', name: 'Cápa', sound: 'splash', bg: 'bg-blue-200' },
  { id: 'heli', emoji: '🚁', name: 'Helikopter', sound: 'whoosh', bg: 'bg-yellow-200' },
  { id: 'ufo', emoji: '🛸', name: 'Ufó', sound: 'beep', bg: 'bg-violet-200' },
  { id: 'castle', emoji: '🏰', name: 'Lovagvár', sound: 'toot', bg: 'bg-stone-200' },
  { id: 'bronto', emoji: '🦕', name: 'Hosszúnyakú dínó', sound: 'boing', bg: 'bg-lime-200' },
  { id: 'panda', emoji: '🐼', name: 'Panda', sound: 'boing', bg: 'bg-gray-200' },
  { id: 'train', emoji: '🚂', name: 'Gőzmozdony', sound: 'toot', bg: 'bg-orange-200' },
  { id: 'volcano', emoji: '🌋', name: 'Vulkán', sound: 'roar', bg: 'bg-rose-200' },
  { id: 'tiger', emoji: '🐯', name: 'Tigris', sound: 'roar', bg: 'bg-orange-100' },
  { id: 'owl', emoji: '🦉', name: 'Bagoly', sound: 'magic', bg: 'bg-amber-100' },
  { id: 'dolphin', emoji: '🐬', name: 'Delfin', sound: 'splash', bg: 'bg-teal-200' },
  { id: 'pirate', emoji: '🏴‍☠️', name: 'Kalózzászló', sound: 'toot', bg: 'bg-zinc-300' },
  { id: 'firetruck', emoji: '🚒', name: 'Tűzoltóautó', sound: 'toot', bg: 'bg-red-100' },
  { id: 'turtle', emoji: '🐢', name: 'Teknős', sound: 'boing', bg: 'bg-green-100' },
];

export function stickerById(id: string) {
  return STICKERS.find((s) => s.id === id);
}
