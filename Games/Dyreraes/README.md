# Dyreræs

Racerspil til Nanna. Hun kører om kap med tre dyr, får mønter efter sin placering og køber ting til bilen i garagen.
Spillet har ingen tekst, kun billeder og tal op til 10 i priserne. Tegnestilen er den samme som i Mudderdyr og Kørespil.

## Sådan spilles det

- Kortet har 8 baner: eng, strand, gård, skov, ørken, sne, slikland og rummet. En pokal (1., 2. eller 3. plads) åbner den næste bane
- Placeringen giver 5, 3, 2 eller 1 mønt, så selv sidstepladsen giver noget. Alle baner kan køres igen
- Garagen: motor (topfart), dæk (bedre fat i sving, græs og pytter) og turbo (flere raketter pr. løb), tre trin hver til 3, 5 og 8 mønter.
  Alt, hun køber, kan ses på bilen. En ny farve koster 2
- Orange pile på vejen giver fart. Pytter sænker farten
- Bilen kører, hvor hun peger, ligesom i Kørespil. Peger hun nogenlunde rigtigt, hjælper spillet hende med at blive på vejen.
  Hun kan ikke køre væk eller skyde genvej, og en pil viser vej, hvis hun står stille eller kører forkert
- Skjult hjælp: kommer hun sidst, bliver dyrene lidt langsommere i næste løb. Vinder hun, bliver de lidt hurtigere (`HELP` i `src/data.js`)

## Styring

| | Controller | Tastatur | iPad |
| --- | --- | --- | --- |
| Kør / vælg | joystick | piletaster | træk med en finger / tryk |
| Turbo / ja | knap 1 | mellemrum eller Enter | raketknappen / tryk |
| Tilbage | knap 2 | Escape | |
| Dyt | joystick-klik | H | |
| Lyd til og fra | | M | højttaleren på kortet |

## Kode

- `src/data.js`: baner, modstandere, priser og farver. En ny bane er et nyt punkt i `TRACKS`, men kortet har kun plads til 8
- `src/track.js`: gør banens punkter til en blød vej. `src/sim.js`: selve løbet uden grafik
- `src/art.js` og `src/ground.js`: tegningerne. `src/ui.js`: taster, joystick, finger, tal og partikler. `src/sfx.js`: lyd. `src/save.js`: det gemte
- `src/scenes/`: kortet, løbet (med skamlen) og garagen
- Lånt: penslen og fingerstyringen fra Kørespil, dyr, pynt og Phaser fra Mudderdyr og Nanna fra forsiden (`Games/Verden`)

## Når noget ændres

- Hæv `DYRERAES_VERSION` i `index.html`, ellers viser browseren den gamle version. Det gælder også, når de lånte filer ændres
- `node Games/Dyreraes/test/balance.mjs` måler vejene og lader en robot køre mange løb for at se, om sværhedsgraden passer
- `python3 -m http.server 8123` i roden og `node Games/Dyreraes/test/play.cjs` spiller spillet igennem i en rigtig browser (kræver Playwright).
  `?bane=3` hopper direkte til bane 3, og `?skala=1` giver samme skarphed som på Raspberry Pi'en
