# Kørespil

Top-down kørespil til Nanna. Hun kører rundt i en lille by og hjælper folk: en opgave dukker
op på skærmen, en pil viser vej til personen, og når hun holder stille i ringen, hopper personen
ind. Så viser pilen vej til målet, og når personen er afleveret, får hun et hjerte.
Spillet har ingen tekst; alt foregår med billeder.

Designdokument: https://claude.ai/artifact/SmSz2Yij9ZH97A1pDM9sMU

## Status: MVP

- Én by med ringvej og et kryds, huse og træer
- Almindelig bilstyring: op = gas, ned = bremse/bak, venstre/højre drejer
- Bilen kører langsommere på græs; huse og træer stopper den blødt
- Én opgave, der går frem og tilbage: vennen skal fra sit hus til butikken og hjem igen
- Mellemrum (eller Enter) tager opgaven
- Hjerter gemmes i browseren (`localStorage`, nøgle `koerespil-v1`)

Ikke med endnu: opgraderinger, garage, låste områder, flere personer og opgaver, lyd.

## Filer

| Fil | Indhold |
| --- | --- |
| `src/scenes/TownScene.js` | Byen, bilen og opgavens faser (offer, pickup, deliver) |
| `src/scenes/HudScene.js` | Hjerte-tæller og opgaveskærm, uden zoom |
| `src/objects/Car.js` | Bilstyring og valg af den nærmeste af 8 retninger |
| `src/systems/town.js` | Vejnet, huse, træer og autotiling af jordvejen |

## Grafik

| Del | Kilde | Licens |
| --- | --- | --- |
| Fliser, huse, træer, figur, hjerte | [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) af Pixel-boy | CC0 |
| Bilen | Mini Pixel Pack 2 af GrafxKid | CC0 |
