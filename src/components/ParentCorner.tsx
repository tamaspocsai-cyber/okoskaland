import { useState } from 'react';
import { X } from 'lucide-react';
import { useGame } from '../state/GameContext';
import { speak, useHungarianSpeech } from '../hooks/useHungarianSpeech';
import { KNOWLEDGE_COUNT } from '../data/knowledgeBank';
import { LOGIC_COUNTS } from '../data/logicGenerator';

/** Szülői sarok – felnőtteknek szóló, szöveges beállítások. */
export function ParentCorner({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const { supported, hasHungarianVoice } = useHungarianSpeech();
  const [confirmReset, setConfirmReset] = useState(false);
  const s = state.settings;

  return (
    <div className="anim-fade fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-slate-800 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-black">Szülői sarok</h2>
          <button
            type="button"
            aria-label="Bezárás"
            onClick={onClose}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 active:scale-90"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <section className="space-y-5">
          <label className="block">
            <span className="mb-1 block font-bold">Becenév</span>
            <input
              type="text"
              maxLength={20}
              value={s.nickname}
              placeholder="pl. Kis Felfedező"
              onChange={(e) => dispatch({ type: 'SET_SETTINGS', settings: { nickname: e.target.value } })}
              className="w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-lg focus:border-indigo-400 focus:outline-none"
            />
            <span className="mt-1 block text-sm text-slate-500">
              Csak ezen az eszközön, a böngésző helyi tárolójában marad. Sehova nem kerül feltöltésre.
            </span>
          </label>

          <div>
            <span className="mb-1 block font-bold">Számkör</span>
            <div className="flex gap-2">
              {([10, 20] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => dispatch({ type: 'SET_SETTINGS', settings: { maxNumber: n } })}
                  className={`flex-1 rounded-xl border-2 py-2 text-lg font-bold ${
                    s.maxNumber === n ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200'
                  }`}
                >
                  {n}-ig
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-1 block font-bold">Felolvasás sebessége: {s.rate.toFixed(2)}</span>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0.6}
                max={1.2}
                step={0.05}
                value={s.rate}
                onChange={(e) => dispatch({ type: 'SET_SETTINGS', settings: { rate: Number(e.target.value) } })}
                className="flex-1 accent-indigo-500"
              />
              <button
                type="button"
                onClick={() =>
                  speak(s.nickname ? `Szia, ${s.nickname}! Így beszélek.` : 'Szia! Így beszélek. Jól hallasz?', {
                    remember: false,
                  })
                }
                className="rounded-xl bg-indigo-500 px-4 py-2 font-bold text-white active:scale-95"
              >
                Teszt
              </button>
            </div>
            {!supported && (
              <p className="mt-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-800">
                Ez a böngésző nem támogatja a hangos felolvasást. Próbáld Chrome-ban, Edge-ben vagy Safariban.
              </p>
            )}
            {supported && !hasHungarianVoice && (
              <p className="mt-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-800">
                Nem található magyar hang ezen az eszközön. Androidon: Beállítások → Kisegítő lehetőségek /
                Szövegfelolvasás → Google beszédszolgáltatás → magyar hangadatok letöltése. iPaden: Beállítások →
                Kisegítő lehetőségek → Felolvasás → Hangok → Magyar.
              </p>
            )}
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
            <p>
              Csillagok: <b>{state.progress.stars}</b> · Kinyitott ládák: <b>{state.progress.chestsOpened}</b> · Matricák:{' '}
              <b>{state.progress.stickers.length}</b>
            </p>
            <p className="mt-1">
              Feladatbank: {KNOWLEDGE_COUNT} műveltségi kérdés, végtelen matekgenerátor (10 feladattípus), 5 tanító modul,
              Fejtörő Hegy ({LOGIC_COUNTS.oddone} kakukktojás, {LOGIC_COUNTS.riddle} találós/beugratós kérdés, végtelen
              mintázat-, sudoku-, árnyék- és memóriafeladat). A 🔥 feladatok első próbálkozásra 2 csillagot érnek.
            </p>
          </div>

          <div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full rounded-xl border-2 border-rose-200 py-2 font-bold text-rose-600"
              >
                Haladás nullázása
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'RESET_PROGRESS' });
                    setConfirmReset(false);
                  }}
                  className="flex-1 rounded-xl bg-rose-500 py-2 font-bold text-white"
                >
                  Igen, nullázom
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 rounded-xl border-2 border-slate-200 py-2 font-bold"
                >
                  Mégse
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
