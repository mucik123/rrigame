# Starter — teden 1

Minimalna igriva osnova za **P16 Razvoj računalniških iger**.

## Kaj že dela

- Temno platno (Canvas), centrirano na strani
- Modri pravokotnik = igralec
- Premikanje: **W A S D**
- Game loop z `requestAnimationFrame` in delta time
- Igralec ne gre čez rob platna

## Zagon

Iz mape `starter/`:

```bash
python3 -m http.server 8080
```

Odpri brskalnik: [http://localhost:8080](http://localhost:8080)

(Druge možnosti: VS Code Live Server, `npx serve .` …)

## Datoteke

| Datoteka | Namen |
|----------|--------|
| `index.html` | stran + canvas |
| `style.css` | centiranje, temno ozadje |
| `game.js` | logika igre |
| `assets/` | prazno v tednu 1; sprite/zvok v **projektni fazi** (glej `../projekt/`) |

Tedni 2–8 nadgrajujejo **tvojo kopijo** te mape, ne predmetni `starter/` na GitHubu. Pregled: [`../TEDENSKI-NACRT.md`](../TEDENSKI-NACRT.md), vaje: [`../lab02/`](../lab02/) … [`../lab08/`](../lab08/).

## Naloga tedna 1

1. Zaženi igro in preveri WASD.
2. Preberi komentarje v `game.js` (slovenščina).
3. Izpolni osnutek GDD: `../docs/GDD-predloga.md` (Zombie Survival ali Dungeon Escape).
4. (Opcijsko) spremeni barvo ali hitrost igralca — in v enem stavku razloži, *kaj* si spremenil.

## Priprava na teden 2

- Kje v kodi bi dodal sovražnika (`x, y, w, h`)?
- Uredi si Git: prvi commit “teden 1: starter teče”.

Več: `../TEDENSKI-NACRT.md`, `../DIDAKTIKA-AI.md`.

# Stay Alive 1 — P16 (teden 2)

Top-down survival igra za **P16 Razvoj računalniških iger** (HTML5 Canvas + vanilla JavaScript, brez knjižnic).

## Kaj že dela

- Temno platno (Canvas), centrirano na strani
- Igralec na platnu + osnovni debug izpis zaokroženih koordinat `(x, y)` in stanja `SPRINT`
- Premikanje: **W A S D** in **puščice**, z normalizirano diagonalo in omejitvijo na rob platna
- Sprint ob držanju **Shift** (`1.6×` hitrost glede na `PLAYER_SPEED`)
- Koda razdeljena v ES module v `js/` z game loopom (`requestAnimationFrame` in delta time)

## Zagon

Ker projekt uporablja ES module (`type="module"`), ga ni mogoče odpreti neposredno prek `file://`.

Iz mape `starter/` zaženi lokalni strežnik (npr. VS Code Live Server, `npx http-server -p 8080` ali `npx serve .`):
npx http-server -p 8080

Odpri brskalnik na naslovu, ki ga izpiše strežnik (npr. http://localhost:8080 ali Live Server URL).

Kontrole
W / A / S / D ali puščice — premikanje igralca (normalizirana diagonala, omejeno na rob platna)
Shift (med premikanjem) — sprint (1.6× hitrost)

Kaj je novega glede na teden 1
Kodo sem iz enega game.js razdelil v 6 ES modulov v mapi js/ (config.js, world.js, input.js, player.js, render.js, game.js).
Dodal sem podporo za arrow keys, sprint s tipko Shift in konstanti v js/config.js.
Na platno sem dodal debug izpis koordinat (x, y) in SPRINT.

Avtor
Tin Mucik
