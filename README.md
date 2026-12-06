# Okos Kaland 🤖🏝️

Játékos, **olvasás nélkül is használható** oktató webalkalmazás 1. osztályosoknak.
Minden feladatot Robi, a kis robot hangosan felolvas (magyar beszédszintézis), a navigáció képekkel és ikonokkal történik.

- **Számok Birodalma** – számlálás, összeadás, kivonás, kisebb/nagyobb/egyenlő (krokodilos), hiányzó szám, és 🔥 nehezebb feladatok: hiányzó tag (3 + ? = 7), kétlépéses történetek, képes egyenletek (🍎 + 🍎 = 6 → 🍎 = ?), krokodil fejszámolással (3 + 4 ? 6), ugráló számsorok (kettesével, ötösével, visszafelé). Végtelenített generátor, 10-es vagy 20-as számkör.
- **Felfedezők Világa** – 56 kérdés: állatvilág, évszakok és időjárás, égitestek, közlekedés, mindennapok, 🔥 beugratós igaz/hamis és „Melyik NEM…?” kérdések magyarázattal.
- **Okosító Akadémia** – 5 interaktív tanító modul (pillangó fejlődése, színkeverés, óra, kenyér, évszakok), mindegyik után gyakorló kérdésekkel.
- **Fejtörő Hegy** 🔥 – mintázat folytatása, képes sudoku (3×3 és 4×4), árnyékkereső, memóriajáték („Mi tűnt el?”), 17 kakukktojás és 18 találós/beugratós/logikai kérdés, megoldás utáni magyarázattal.
- **Jutalmak** – minden jó válasz 1 csillag; a 🔥 feladatok első próbálkozásra 2 csillagot érnek (hiba után 1-et, igaz/hamis kérdésnél 0-t, hogy ne érje meg találgatni). Minden 5 csillag után kincsesláda és új matrica a matricaalbumba.
- **Szülői sarok** – a jobb felső lakatot **3 másodpercig nyomva tartva** nyílik meg: becenév, számkör, felolvasási sebesség, haladás nullázása.

## Adatvédelem

- Nincs szerver, nincs adatbázis, nincs API-kulcs, nincs követőkód, nincs külső betűtípus.
- A becenév és a haladás **csak az adott eszköz böngészőjének `localStorage`-ában** tárolódik, a forráskódban semmilyen személyes adat nem szerepel.
- A hang a böngésző beépített Web Speech API-jával és Web Audio API-jával készül.

## Helyi futtatás

Kell hozzá [Node.js](https://nodejs.org/) 20 vagy újabb.

```bash
npm install      # első alkalommal; létrehozza a package-lock.json-t is (ezt érdemes commitolni)
npm run dev      # fejlesztői szerver: http://localhost:5173
npm run build    # éles build a dist/ mappába
npm run preview  # a build kipróbálása
```

## Közzététel GitHub Pages-en

1. Hozz létre egy **publikus** GitHub repót (pl. `okos-kaland`), és töltsd fel ide a projektet a `main` ágra:
   ```bash
   git init
   git add .
   git commit -m "Okos Kaland"
   git branch -M main
   git remote add origin https://github.com/<felhasznalonev>/okos-kaland.git
   git push -u origin main
   ```
2. A repóban: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. A `main` ágra történő minden push után a `.github/workflows/deploy.yml` automatikusan buildel és publikál
   (az **Actions** fülön követhető).
4. Az alkalmazás címe: `https://<felhasznalonev>.github.io/okos-kaland/`

A `vite.config.ts`-ben a `base: './'` beállítás miatt bármilyen repónévvel működik.

### Nethely (fő cím)

Az app a **https://tudastar.digitalirattar.hu/okoskaland/** címen fut, a Tudástár választó oldaláról is elérhető.
A `main` ágra küldött minden push után a `.github/workflows/nethely.yml` buildel, és SFTP-vel feltölti a Nethely
`/tudastar/okoskaland` mappájába. Ehhez a repóban kell egy **`NETHELY_SFTP_PASSWORD`** titok
(Settings → Secrets and variables → Actions). A feltöltő csak a saját almappájába ír.

## Tipp tablethez

- Androidon ellenőrizd, hogy telepítve van-e a magyar hang: *Beállítások → Szövegfelolvasás → Google beszédszolgáltatás → magyar hangadatok*.
- Chrome-ban a menü **„Hozzáadás a kezdőképernyőhöz”** pontjával teljes képernyős, appszerű ikont kapsz.

## Projektstruktúra

```
src/
  App.tsx                 nézetváltás, csillag/láda logika, globális állapot
  hooks/useHungarianSpeech.ts   magyar TTS (rate 0.9, pitch 1.1)
  audio/sfx.ts            szintetizált hangeffektek (Web Audio)
  state/                  reducer + localStorage mentés, GameContext
  data/                   matekgenerátor, kérdésbank, tanító modulok, matricák
  components/             Robi, kártyák, kvízmotor, óra, láda, szülői sarok…
  lessons/                interaktív tanító fázisok
  screens/                Start, Térkép, 3 sziget, Album
```
