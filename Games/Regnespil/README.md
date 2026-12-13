# Regnespil

Top-down regnespil til Nanna. Spillet har ingen tekst; alt foregår med billeder og tal.

**Hovedkortet** har et hus for hver zone med et skilt (+, -, ...). Hun går ind ad døren
til en åben zone. Låste zoner er spærret af stammer på stien, og zoner der ikke er bygget
endnu, har brædder for døren. Stjernerne over et hus viser, hvor mange destinationer der
er klaret.

**En zone** (lige nu Plus-land) er sit eget kort med 5 destinationer. Ved hver står et
sultent væsen (gris, grisling, frø, grøn og blå samurai) med en tankeboble, fx `4 + 2 = ?`.
Træet til venstre har æblerne til første tal, træet til højre til andet tal. Hun plukker
æbler med mellemrum og giver dem til væsenet ved stubben. Når alle 5 er mætte, er zonen
klaret, og næste zone åbner på hovedkortet. Den gule pil nederst fører tilbage dertil.

## Styring

| Tast | Hvad |
| --- | --- |
| Piletaster | Gå (op i en dør = gå ind) |
| Mellemrum / Enter | Pluk æble ved træet, giv æbler ved stubben, gå ind ad døren |
| M | Lyd til/fra |
| F9 | Forældre: klar zonen (på hovedkortet: klar næste zone) |
| Shift + F10 | Forældre: nulstil alt fremskridt |

## Sværhedsgrad

Destinationerne bliver sværere fra 1 (ved indgangen) til 5 (øverst):

1. og 2. **Æbler i boblen**, og træerne har præcis det rigtige antal æbler.
3. og 4. **Kun tal**; prikker kommer frem, hvis hun står stille et par sekunder. Træerne har ekstra æbler.
5. **Kun tal.**

Forkerte svar koster ingenting: væsenet ryster på hovedet, og æblerne ruller tilbage til
træerne. Efter to forkerte forsøg kommer æblerne frem i boblen som hjælp.

Går hun ind i en zone, hvor alle 5 er klaret, starter en ny runde med nye regnestykker.

Fremskridt gemmes i browserens `localStorage` (nøgle `regnespil-v2`). Kører kiosk-Chromium
i incognito, forsvinder det ved genstart.

## Ny zone

Zonerne står i `src/data/zones.js`. En ny zone kræver:

1. `built: true` og et regnetegn (`op`) / største tal (`max`) i `zones.js`.
2. Regnestykker for regnetegnet i `src/systems/tasks.js` (lige nu kun plus).
3. Evt. et eget kort (`LAYOUT`) i `src/scenes/ZoneScene.js`; ellers genbruges Plus-lands.

## Filer

- `game.js` – Phaser-opsætning (320 x 176 px, skaleret op)
- `src/scenes/` – indlæsning, hovedkortet (`OverworldScene`) og zonerne (`ZoneScene`)
- `src/objects/` – figur, træ, væsen, destination, tankeboble
- `src/systems/` – stier/pynt, opgaver, fremskridt, lydeffekter, pixel-tal
- `src/data/zones.js` – zonerne og sværhedsgraden pr. destination
- `lib/phaser.min.js` – Phaser 3.87 lagt lokalt, så spillet ikke afhænger af et CDN

## Grafik og musik

Fra [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) af Pixel-boy,
udgivet under CC0. Filerne her er taget fra
[pixel-boy/NinjaAdventure](https://github.com/pixel-boy/NinjaAdventure). Den fulde pakke
på itch.io har mange flere figurer, dyr og ting, hvis der skal bygges flere zoner.
Æbler, stjerner, skilte, pil og tal er tegnet i kode (`src/systems/sprites.js`).
