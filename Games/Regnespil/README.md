# Regnespil – Plus-land (Zone 1)

Top-down regnespil til Nanna. Hun går rundt med piletasterne, plukker æbler med
mellemrum og giver dem til den sultne gris. Grisen viser i en tankeboble, hvor mange
æbler den vil have (fx 3 + 4). Spillet har ingen tekst; alt foregår med billeder og tal.

## Styring

| Tast | Hvad |
| --- | --- |
| Piletaster | Gå |
| Mellemrum / Enter | Pluk æble ved træet, eller giv æbler til grisen ved stubben |
| M | Lyd til/fra |
| F9 | Forældre: lås porten til næste zone op |
| Shift + F10 | Forældre: nulstil alt fremskridt |

## Sådan bliver det sværere

1. **Niveau 1:** tal + æbler i boblen, og træerne har præcis det rigtige antal æbler.
2. **Niveau 2:** kun tal i boblen; prikker kommer frem, hvis hun står stille et par sekunder. Træerne har ekstra æbler.
3. **Niveau 3:** kun tal.

To rigtige i første forsøg i træk giver næste niveau. På niveau 3 giver hvert rigtigt svar
uden hjælp en stjerne. Ved 5 stjerner ruller stammerne væk fra stien mod næste zone.

Forkerte svar koster ingenting: grisen ryster på hovedet, og æblerne ruller tilbage til
træerne. Efter to forkerte forsøg kommer æblerne frem i boblen som hjælp.

Fremskridt gemmes i browserens `localStorage` (nøgle `regnespil-v1`). Kører kiosk-Chromium
i incognito, forsvinder det ved genstart.

## Filer

- `game.js` – Phaser-opsætning (320 x 176 px, skaleret op)
- `src/scenes/` – indlæsning og verdenen
- `src/objects/` – figur, træ, gris, tankeboble
- `src/systems/` – opgaver, fremskridt, lydeffekter, pixel-tal
- `vendor/phaser.min.js` – Phaser 3.87 lagt lokalt (ikke `lib/`, den mappe ignoreres af repoets .gitignore), så spillet ikke afhænger af et CDN

## Grafik og musik

Fra [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) af Pixel-boy,
udgivet under CC0. Filerne her er taget fra
[pixel-boy/NinjaAdventure](https://github.com/pixel-boy/NinjaAdventure). Den fulde pakke
på itch.io har mange flere figurer, dyr og ting, hvis der skal bygges flere zoner.
Æbler, stjerner og tal er tegnet i kode (`src/systems/sprites.js`).
