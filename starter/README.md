# MARKO JACK VS DIGITALCI

Top-down survival strelska igra, narejena za predmet **P16 Razvoj računalniških iger**.
Napisana je v čistem JavaScriptu (HTML5 Canvas, ES moduli), brez knjižnic.

Si Marko Jack in v ringu se boriš proti valom sovražnikov. Vsak val je težji od prejšnjega,
v 5., 10. in 15. valu pa te čaka boss. Preživi čim dlje in zberi čim več točk.

## Zagon

Igra uporablja ES module (`type="module"`), zato je ni mogoče odpreti z dvoklikom na `index.html` (`file://`).
Potrebuješ lokalni strežnik. Iz mape `starter/` zaženi enega od teh:

```bash
npx http-server -p 8080
# ali
npx serve .
```

Lahko pa uporabiš razširitev **Live Server** v VS Code.

Nato odpri naslov, ki ga izpiše strežnik (npr. http://localhost:8080), in pritisni **ENTER**.

## Kontrole

| Tipka | Akcija |
|---|---|
| **W A S D** / puščice | premikanje |
| **Shift** | sprint (1.6× hitreje) |
| **Levi klik** (drži) | streljanje proti miški |
| **Space** | skok čez zid (cooldown 3 s) |
| **P** | pavza |
| **R** | nova igra |
| **F11** | cel zaslon |
| **ENTER** | začetek igre na začetnem zaslonu |

## Kako poteka igra

- Igralec ima **3 HP**. Ob dotiku sovražnika ali njegovega izstrelka izgubi 1 HP in je za kratek čas nedotakljiv.
- Vsak val ima naključno postavljene **zidove**. Sovražniki se pojavijo ob robu ringa in poiščejo pot okoli zidov do tebe.
- Ko pobiješ vse sovražnike, se odpre **portal**. Ko stopiš vanj, se začne naslednji val.
- Vsak val ima več sovražnikov kot prejšnji.
- Ko izgubiš vse HP, je **GAME OVER**. Najboljših 5 rezultatov se shrani v brskalnik.

## Sovražniki

| Sovražnik | Opis | HP | Točke |
|---|---|---|---|
| **Walker** | počasen, a trpežen | 2 | 150 |
| **Runner** | hiter (od 2. vala) | 1 | 100 |
| **Jumper** | hiter in skoči čez zid (od 6. vala) | 1 | 200 |

## Bossi

V bossovih valih ni zidov in drugih sovražnikov, samo ti in boss.

| Val | Boss | Napad | HP | Točke |
|---|---|---|---|---|
| **5** | Boss 1 | stoji pri miru in meče **bankovce**: tri proti tebi, vsak četrti napad pa krog na vse strani | 50 | 2000 |
| **10** | Boss 2 | z rdečo črto pokaže smer, nato se **zaleti** čez ring | 60 | 4000 |
| **15** | Boss 3 | se zaletava kot Boss 2, po zaletu meče **matične plošče**; po ringu so **ognjene ovire** | 80 | 6000 |

Ko ima boss manj kot pol HP, postane hitrejši. Vsak boss ima svojo glasbo.

## Predmeti za pobrat

| Predmet | Kdaj se pojavi | Učinek |
|---|---|---|
| **Healing** | vsakih 15 s na naključnem mestu | +1 HP (pobereš ga samo, če nimaš polnega HP) |
| **Metek** | samo v bossovem valu, z majhno verjetnostjo ob zadetku bossa | 8 s **2× hitrejše streljanje**; ne prenese se v naslednji val |

## Zgradba projekta

```
starter/
├── index.html          stran s platnom
├── style.css           izgled strani
├── assets/
│   ├── slike/          slike likov, predmetov in ozadja
│   └── zvoki/          zvoki in glasba
└── js/
    ├── game.js         glavna zanka in ponastavitev igre
    ├── config.js       vse nastavitve (hitrosti, HP, vali, bossi …)
    ├── world.js        trenutno stanje igre
    ├── input.js        tipkovnica in miška
    ├── player.js       premikanje in skok igralca
    ├── bullets.js      streljanje igralca
    ├── enemies.js      vali in premikanje sovražnikov
    ├── boss.js         napadi bossov
    ├── pathfinding.js  iskanje poti okoli zidov (BFS)
    ├── walls.js        naključni zidovi
    ├── fires.js        ognjene ovire (Boss 3)
    ├── heals.js        healing
    ├── powerups.js     metek (hitrejše streljanje)
    ├── portal.js       portal do naslednjega vala
    ├── collision.js    trki (AABB)
    ├── render.js       risanje vsega na zaslon in HUD
    ├── images.js       nalaganje slik
    ├── sound.js        zvoki in glasba
    └── scores.js       lestvica najboljših rezultatov
```
