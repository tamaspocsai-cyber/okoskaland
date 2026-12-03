import { useSyncExternalStore } from 'react';

/**
 * Magyar hangos felolvasás a böngésző beépített Web Speech API-jával.
 * Modul-szintű (singleton) állapot, így a kabalafigura bárhol tudja,
 * hogy éppen beszél-e a rendszer.
 */

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

let speaking = false;
let rate = 0.9;
const pitch = 1.1;
let voice: SpeechSynthesisVoice | null = null;
let pollTimer: number | undefined;
let startedAt = 0;
let lastText: string[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function setSpeaking(v: boolean) {
  if (v !== speaking) {
    speaking = v;
    emit();
  }
}

function pickVoice() {
  if (!supported) return;
  const voices = window.speechSynthesis.getVoices();
  voice =
    voices.find((v) => v.lang === 'hu-HU') ??
    voices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith('hu')) ??
    null;
  emit();
}

if (supported) {
  pickVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

function startPolling() {
  startedAt = Date.now();
  setSpeaking(true);
  if (pollTimer !== undefined) return;
  pollTimer = window.setInterval(() => {
    const synth = window.speechSynthesis;
    const busy = synth.speaking || synth.pending;
    // kis türelmi idő: a beszéd nem mindig indul el azonnal
    if (!busy && Date.now() - startedAt > 500) {
      window.clearInterval(pollTimer);
      pollTimer = undefined;
      setSpeaking(false);
    }
  }, 150);
}

export function setSpeechRate(r: number) {
  rate = r;
}

/** Felolvas egy vagy több mondatot. Alapból megszakítja az előző beszédet. */
export function speak(text: string | string[], opts: { interrupt?: boolean; remember?: boolean } = {}) {
  const parts = (Array.isArray(text) ? text : [text]).filter((t) => t.trim().length > 0);
  if (opts.remember !== false) lastText = parts;
  if (!supported || parts.length === 0) return;
  const synth = window.speechSynthesis;
  if (opts.interrupt !== false) synth.cancel();
  // Chrome néha "beragad" szüneteltetett állapotban
  synth.resume();
  for (const p of parts) {
    const u = new SpeechSynthesisUtterance(p);
    u.lang = 'hu-HU';
    u.rate = rate;
    u.pitch = pitch;
    if (voice) u.voice = voice;
    synth.speak(u);
  }
  startPolling();
}

/** Az utolsó feladat-szöveg ismételt felolvasása (pl. a kabalafigura megérintésekor). */
export function repeatLast() {
  if (lastText.length) speak(lastText);
}

export function cancelSpeech() {
  if (!supported) return;
  window.speechSynthesis.cancel();
  setSpeaking(false);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useHungarianSpeech() {
  const isSpeaking = useSyncExternalStore(subscribe, () => speaking);
  const hasHungarianVoice = useSyncExternalStore(subscribe, () => voice !== null);
  return {
    speak,
    cancel: cancelSpeech,
    repeatLast,
    setRate: setSpeechRate,
    speaking: isSpeaking,
    supported,
    hasHungarianVoice,
  };
}
