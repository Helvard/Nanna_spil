# Kørespil

Top-down kørespil til Nanna. Hun kører rundt i en lille by og hjælper folk: en opgave dukker
op på skærmen, en pil viser vej til personen, og når hun holder stille i ringen, hopper personen
ind. Så viser pilen vej til målet, og når personen er afleveret, får hun et hjerte.
Spillet har ingen tekst; alt foregår med billeder.

Designdokument: https://claude.ai/artifact/SmSz2Yij9ZH97A1pDM9sMU

## Status

- En by med ringvej og kryds, huse og træer, og til højre et mudderområde med en bondegård og et bageri
- Bilen er en rund, blå familiebil tegnet pixel for pixel (`src/systems/carArt.js`), så den kan males i fire farver og få terrænhjul
- Almindelig bilstyring: op = gas, ned = bremse/bak, venstre/højre drejer (rattet retter selv op)
- Bilen kører langsommere på græs; huse og træer stopper den blødt
- 4 faste personer, hver med sit eget hus, og 20 opgaver, der kommer i fast rækkefølge og starter forfra
- Hver opgave har et formål. Bygningerne har skilte med det, man kan få dér (is i iskiosken, kage på caféen,
  bog på biblioteket, brød hos bageren, gulerødder på gården, fisk ved hytten, honning ved hulen, kasser i butikken),
  og husene har et skilt med ansigtet på den, der bor dér. Tankeboblen og opgaveskærmen viser samme skilt,
  så hun kan finde vej ved at matche billeder (`src/systems/purposeArt.js`)
- Personen hopper ind i bilen, og en boble med tingen popper op og bliver i passager-boblen hele turen.
  Ved målet går de ind, kommer ud med tingen og spiser den eller holder den stolt op. Bagefter går de selv hjem,
  så ingen opgave følger automatisk efter en anden
- Fragt-opgaver: store ting (køleskab, sofa, kasse, tønde) skal fragtes på en trailer
- Første gang vises piletasterne nederst på skærmen, indtil bilen har kørt et stykke
- Mellemrum (eller Enter) tager opgaven. H dytter med hornet, M slår musikken til og fra
- Lyde laves i browseren (`src/systems/sfx.js`): horn, motor, glade toner ved opgaver og hjerter, plask i mudder
- Mudderet spærrer, indtil bilen har terrænhjul. Hjulene købes i garagen for 3 hjerter: kør hen og hold
  stille i ringen, og tryk mellemrum. Bilen får synlige store hjul
- Traileren købes i garagen for 5 hjerter, når den første fragt-opgave dukker op. Den hænger bag bilen og svinger med i sving
- Liv i byen (`src/systems/effects.js`): støv bag bilen, mudderstænk, sommerfugle, konfetti ved hver aflevering og stor fest, når alle opgaver er klaret
- Malerværksted: når hjul og trailer er købt, kan bilen males rød, grøn, gul og blå igen for 2 hjerter (vises kun, når hun har råd)
- Parkerede biler ved butikkerne (samme bil som hendes, i lilla, hvid og orange)
- Mørk skov syd for byen med en træhytte og en stråhytte. Uden forlygter stopper bilen ved skovkanten (en lygte blinker over den). Forlygterne koster 6 hjerter; så lyser en kegle foran bilen op i mørket, og der er ildfluer og lys ved hytterne
- Levende by: den, der venter, vinker og har en tankeboble med billedet af stedet, de vil hen. Glade hjerter ved aflevering. Høns ved gården løber kaglende væk fra bilen, fugle på vejen letter, og træer rasler og taber blade, når bilen kører ind i dem. Fuglekvidder i byen og græshopper i skoven (`src/systems/critters.js`)
- Hendes eget hus (med et hjerte over taget) ved den øverste vej. Holder hun stille foran det og har 2 hjerter, kan hun købe næste pynt: solsikker, kirsebærtræ, hjerteblomster, orange træ, bærbuske, flag og margueritter
- Hjerter, opgave, hjul, trailer, lygter, pynt og farve gemmes i browseren (`localStorage`, nøgle `koerespil-v1`)

Ikke med endnu: navne på personerne, båd.

## Controller

Joysticket styrer bilen blødt, knap 1 er mellemrum, og joystick-klik dytter. Se `pico/controller/README.md`.

## Ny version

Serveren gemmer `.js` og billeder i et år. Derfor står der et versionsnummer i `index.html`
(`KORESPIL_VERSION`), som hænges på alle spillets filer. **Hæv det ved hver ændring**, ellers kan
Pi'en blive ved med at køre den gamle kode. En ny kodefil skal også skrives på listen `MODULES` i
`index.html`.

## Filer

| Fil | Indhold |
| --- | --- |
| `src/scenes/TownScene.js` | Byen, bilen, personerne, opgaverne og garagen |
| `src/scenes/HudScene.js` | Hjerte-tæller, opgaveskærm og garageskærm, uden zoom |
| `src/objects/Car.js` | Bilstyring, passager-boble, terrænhjul og trailer |
| `src/systems/town.js` | Vejnet, mudder, steder, træer og autotiling af jordvejen |

## Grafik

| Del | Kilde | Licens |
| --- | --- | --- |
| Fliser, huse, træer, figurer, ansigter, hjerte | [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) af Pixel-boy | CC0 |
| Bilen (hendes egen og de parkerede) | Tegnet pixel for pixel i koden (src/systems/carArt.js) | Egen |
| Musik (`music.ogg`) | Ninja Adventure af Pixel-boy (samme som Regnespil) | CC0 |
