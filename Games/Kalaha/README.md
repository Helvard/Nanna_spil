# Kalaha

Løbende kalaha til Nanna, mod computeren eller to spillere. Spillet har ingen tekst.

## Styring

- Musen (joysticket) peger, og venstreklik (knap 1) vælger. Hele søjlen omkring et hul tæller, så man ikke skal ramme præcist
- De små prikker viser, hvor stenene lander i første omgang. Stjernen er den sidste sten
- Klik, mens stenene flytter sig, spoler frem
- Esc (knap 2) åbner og lukker pausen, og går et skridt tilbage på de første billeder. H (joystick-klik) får figurerne til at hoppe
- Piletaster og mellemrum eller Enter virker også. M slår lyden til og fra

## Regler

Som i det gamle spil: 6 sten i hvert hul, mod uret. Lander den sidste sten i et hul med sten i, samles de op, og man
fortsætter. Lander den i ens egen skål, får man en tur til. Når en side er tom, er spillet slut.

Modstanderen har 5 niveauer (pyramiderne). To sejre i træk gør den dygtigere, to nederlag i træk nemmere.

## Kode

- `src/rules.js` er reglerne og `src/ai.js` modstanderen, begge uden grafik
- `src/art.js` tegner alt i kode, `src/view.js` bestemmer hvor alting ligger, og `game.js` er selve spillet
- Niveau, lyd og det bræt, hun er i gang med, gemmes i browseren under `kalaha-v2`. Åbner hun spillet igen, fortsætter hun på brættet
- Der er tre gemte spil, se `Games/faelles/gemte-spil.js`

## Når noget ændres

- Hæv `KALAHA_VERSION` i `index.html`, ellers viser browseren den gamle version. Nye kodefiler skal også i `MODULES`
- `node test/rules.mjs` tjekker reglerne mod det gamle spils og viser, hvor svært hvert niveau er
- `python3 -m http.server 8123` i roden og `node Games/Kalaha/test/play.cjs` spiller det i en rigtig browser (kræver Playwright)
