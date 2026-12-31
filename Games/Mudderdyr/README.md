# Mudderdyr

Tower defense til Nanna. Mudrede dyr er på vej op ad stien for at hoppe i det rene vasketøj. Hun stiller
vaskedyr op langs stien, og de vasker mudderet af, så man kan se, hvem der gemte sig. Spillet har ingen tekst.

Designplan og research: https://claude.ai/artifact/8RTjfnXExwggGXjYJXMCcG

## Styring

- Piletaster flytter markøren, mellemrum (eller Enter) vælger. Musen kan det samme
- Esc lukker en menu eller spørger, om man vil tilbage til kortet. M slår lyden til og fra
- Controller: joysticket flytter markøren som en mus, knap 1 vælger, knap 2 er Esc, og joystick-klik (H) får alle til at hoppe
- Hånden snapper hen til den nærmeste plads eller knap, og et klik tæt på tæller med (`snapTo` i `src/ui.js`)
- Klik på et mudret dyr giver et lille plask

## Verdener

- En verden er seks baner med eget kort og egne dyr på engen. Den næste åbner, når alle seks er klaret, og hun kan gå frem og tilbage gennem porten
- Når verden 2 er klaret, åbner banen uden slutning. Den husker, hvor mange bølger hun er nået
- Ny verden: seks baner i `LEVELS` og en linje i `WORLDS` (`src/data.js`), et kort i `MAPS` (`src/scenes/MapScene.js`), et tema pr. bane i `THEMES` (`src/ground.js`) og nye dyr i `LOOK` (`src/art.js`)
- Den sidste opgradering er et valg mellem to retninger (`forks` i `src/data.js`)
- Taber hun den samme bølge flere gange i træk, kommer dyrene med lidt mindre mudder

## Kode

- `src/data.js`: priser, dyr, baner og bølger. Al balance ændres her
- `src/sim.js`: reglerne, helt uden grafik
- `src/art.js` og `src/ground.js`: al grafik tegnes i kode ved start (ingen billedfiler)
- `src/scenes/`: kortet og selve banen
- Fremskridt gemmes i browseren under `mudderdyr-v1`. Der er tre gemte spil, se `Games/faelles/gemte-spil.js`

## Når noget ændres

- Hæv `MUDDERDYR_VERSION` i `index.html`, ellers viser browseren den gamle version. Nye kodefiler skal også i `MODULES`
- `node test/balance.mjs` lader automatiske spillere gennemføre alle baner (`node test/balance.mjs 9` kun bane 9) og tjekker, at pladserne ligger rigtigt
- `python3 -m http.server 8123` i mappen `Games` og `node test/play.cjs` spiller det i en rigtig browser (kræver Playwright)
- `?bane=3` starter direkte på bane 3, og `?bane=endless` på den uden slutning. `?skala=1` tvinger den lave opløsning, som Raspberry Pi'en får
