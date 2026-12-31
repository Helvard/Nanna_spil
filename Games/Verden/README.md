# Nannas verden

Forsiden på nanna.pehs.dk. Nanna går rundt i en lille by og går ind i spillene. Der er ingen tekst, og alt er på én skærm.
Siden selv er `index.html` i roden. Den gamle forside med alle spil ligger på `/alle-spil.html`.

## Styring

- Joystick eller piletaster: gå. Knap 1, mellemrum eller Enter: gå ind, når ringen lyser. Ellers et hop
- Kan joysticket kun flytte musen, går hun efter musepilen. Et klik på et hus får hende til at gå derhen og ind
- H (joystick-klik) får alle til at hoppe. M slår lyden til og fra
- Når hun kommer tilbage fra et spil, står hun foran det. Næste gang computeren startes, begynder hun ved sit eget hus

## Kode

- `src/verden.js`: hvor alting er, hvor man kan gå, og vejen til musen. Ingen grafik
- `src/tegn.js`: al grafik tegnes i kode. Dyrene lånes fra Mudderdyr og katten og stenene fra Kalaha. Nannas farver står i `NANNA`
- `src/lyd.js`: lydene. `game.js`: styring, figurer og tegning

Et nyt spil kræver en linje i `STEDER`, et felt i `FAST` (verden.js), en tegning i `TING` med samme id (tegn.js) og en linje i `DOER` (game.js).

## Når noget ændres

- Hæv `VERDEN_VERSION` i `index.html`, ellers viser browseren den gamle version. Det gælder også, når Mudderdyrs eller Kalahas tegninger ændres
- `python3 -m http.server 8123` i roden og `node Games/Verden/test/play.cjs` går verdenen igennem i en rigtig browser (kræver Playwright)
