# Game Design Document — predloga (P16)

Izpolni med tednom 1 in dopolnjuj skozi semester.  
Tedni 01–08 (skupna baza): **Top-down Zombie Survival** (alternativa: **Dungeon Escape**).  
Projektna faza: **lastna igra** — posodobi ta GDD (ali naredi novega), da se ujema s tem, kar res oddajaš.

---

## 1. Osnovni podatki

| Polje | Vsebina |
|-------|---------|
| Naslov igre | Stay Alive 1 |
| Avtor | Tin Mucik |
| Žanr | top-down survival |
| Platforma | brskalnik (HTML5 Canvas + JS) |
| Ciljna dolžina ene seje | npr. 3-5 min |
| Datum / verzija GDD | 5.12.2026 |

## 2. Elevator pitch (2–3 stavki)

> Kaj igraš, zakaj je zabavno, kako “umreš” ali zmagaš? Spletna igrica kjer te lovijo sovražniki in se trudiš preživeti čim dlje. Bežiš pred njimi, jih streljaš da se jih znebiš in se trudiš ostati čim dlje živ. Umreš, ko se te sovražnik dotakne 3x.

## 3. Fantazija / tema

- Svet in ton (npr. mesto ponoči, podzemlje …):
- Referenčne igre (2–3): Vampire Survivors, Crimsonland, klasične top-down arena survival / twin-stick igre.
- Zakaj Canvas / ta sklop mehanik ustreza temi: HTML5 Canvas omogoča takojšen izris entitet, preproste in predvidljive AABB trke

## 4. Jedrne mehanike

Za vsako mehaniko: **vhod → pravilo → feedback**.

| # | Mehanika | Vhod | Pravilo | Feedback |
|---|----------|------|---------|----------|
| 1 | Premikanje | WASD | Hitrost se pomnoži z dt, diagonalni vektor se normalizira, položaj pa se omeji na robove platna | Igralec se enakomerno premika po platnu in se ustavi na robu |
| 2 | Streljanje | LMB | Levi klik ustvari izstrelek v smeri kazalca, če je minil čas ohlajanja in so na voljo naboji | Viden izstrelek, kratek odsun/blesk in zmanjšan števec nabojev |
| 3 | Škoda / HP | — | Stik zombija z igralcem (ali zadetek izstrelka) zmanjša HP; pri HP <= 0 se igralec porazi ali zombi uniči | Utrip/padec HP vrstice ob udarcu; izginotje zombija ali Game Over zaslon |
| 4 | Valovi / napredek | — | Ko so vsi sovražniki uničeni, se pojavi nov val sovražnikov. | Izpis številke novega vala in prihod novih zombijev na polje |
| 5 | Power shot | LMB (+ premikanje za polnjenje) | Premikanje polni števec energije; ob 100 % in LMB se izstreli močan izstrelek, ki ob zadetku takoj uniči nasprotnika in porabi energijo | Vrstica/indikator polnjenja, ki raste med gibanjem, močnejši izstrelek in takojšnje izginotje nasprotnika |

## 5. Igralec

- Velikost / hitrost (začetne vrednosti): 32 × 32 px (w: 32, h: 32) začetna hitrost 320 px/s (PLAYER_SPEED), s sprintom (Shift) množitelj 1.6 (SPRINT_MULTIPLIER) -> 512 px/s.
- Zdravje: PLAYER_MAX_HP = 3
- Orožje / cooldown: BULLET_SIZE = 15, BULLET_SPEED = 400, BULLET_COOLDOWN = 0.40
- Omejitve: premik omejen z mejami platna in zidovi (moveWithWalls); ob hurtTimer > 0 ne prejema nove kontaktne škode; brez streljanja v stanjih PAUSED in GAME_OVER.

## 6. Sovražniki / ovire

| Tip | Vedenje | HP | Hitrost | Nagrada (score) |
|-----|---------|----|--------|-----------------|
| walker | sledi |2|95|150|
| runner | sledi hitro |1|175|100|
| zidovi | stojijo na mestu |neuničljivi|/|/|

## 7. Napredek in težavnost

- Score: ob uničenju sovražnika se odstrani iz world.enemies in prišteje enemy.points.
- Valovi / sobe: igra se začne pri valu 1. Ko so vsi sovražniki uničeni (world.enemies.length === 0), se samodejno sproži spawnWave(world.wave + 1). Sovražniki se postavijo ob rob platna (findEdgeSpawnPosition), kjer se ne prekrivajo z igralcem ali zidovi.
- Kako se otežuje: število sovražnikov raste z vsakim valom, od 2. vala naprej pa se vključijo še hitri runner sovražniki poleg walkerjev.
- Lose condition: ko ti zmanjka življenj (sovražnik se te 3x dotakne)

## 8. Stanja igre

- `MENU` → `PLAYING` → `GAME_OVER` (in morebiti `PAUSE`):
- Kaj vidi igralec v vsakem stanju: 
    PLAYING: aktivno dogajanje na platnu (igralec, sovražniki, mini HP palice za maxHp > 1, zidovi, izstrelki), debug izpis koordinat/stanja v levem zgornjem kotu ter HUD 
        v desnem zgornjem kotu (palica HP, SCORE in VAL).

    PAUSED: zamrznjeno dogajanje v ozadju z napisom PAVZA (posodabljanje sveta v update(dt) je ustavljeno, dokler se ponovno ne pritisne P).

    GAME_OVER: temnejši prosojen overlay (rgba(0, 0, 0, 0.65)), osredinjen napis GAME OVER, prikaz končnih točk (KONČNE TOČKE: ...) in poziv Pritisni R za ponovni zagon.

## 9. UI / HUD

- Med igro (HP, score, val …): v stanju PLAYING je v zgornjem desnem kotu na temnem ozadju izrisan HP , pod njim pa še SCORE in VAL. Nad sovražniki je majhen HP bar.
- Meni / game over: ob stanju GAME_OVER temen overlay z velikim rdečim napisom GAME OVER, rumenim izpisom končnih točk in navodilom za ponovni zagon s tipko R; ob PAUSED napis PAVZA.
- Dostopnost (kontrast, velikost besedila): svetli napisi in HP bar na temnem ozadju zagotavljajo dober kontrast, razločno ločevanje tipov sovražnikov pa pomaga hitri orientaciji med igro.

## 10. Asseti

| Asset | Opis | Vir / licenca | Status |
|-------|------|---------------|--------|
| sprite igralec | | | |
| sprite sovražnik | | | |
| SFX strel | | | |
| … | | | |

## 11. Tehnični okvir

- Datoteke: `index.html`, `style.css`, `game.js`, `assets/`
- Brez Phaser / Three.js (dogovor predmeta)
- Znane omejitve:

## 12. Lastna igra (projektna faza)

Po tednu 8: lastna igra, ne dodatni tedni polisha skupne baze kot glavni cilj. Glej `projekt/BRIEF.md`.

- Izhodišče: baza tedna 8 / nova Canvas igra:
- Ideja / pitch:
- Zakaj je doable v preostanku semestra:
- Merilo “končano” (vertical slice + demo):
- Asseti (sprite/zvok, vir, licenca):

## 13. Tveganja in plan B

- Kaj lahko odpade, če zmanjka časa:
- Minimalni igrivi rez (MVP):

## 14. Dnevnik sprememb GDD

| Datum | Spremeba |
|-------|----------|
| | Prva verzija |
| | |

---

*Oddaja: ta GDD + povezava do repozitorija. Posodobi pred demom lastne igre (`projekt/`).*
