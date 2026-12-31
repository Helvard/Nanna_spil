# Kørespil

Top-down kørespil til Nanna. Hun kører rundt i en lille by og hjælper folk: en opgave dukker
op på skærmen, en pil viser vej til personen, og når hun holder stille i ringen, hopper personen
ind. Så viser pilen vej til målet, og når personen er afleveret, får hun et hjerte.
Spillet har ingen tekst; alt foregår med billeder.

Designdokument: https://claude.ai/artifact/SmSz2Yij9ZH97A1pDM9sMU

## Status

- En by med ringvej og kryds, huse og træer, og til højre et mudderområde med en bondegård og et bageri
- Bilen er en rund, blå familiebil, der kan males i fire farver og få terrænhjul
- Bilen kører, hvor hun peger: joystick eller piletast mod højre kører mod højre på skærmen. Bilen svinger selv blødt rundt,
  holder, når hun slipper, og behøver aldrig bakke. Lidt udslag på joysticket er langsom kørsel (`src/objects/Car.js`)
- På iPad, og kun dér, styrer hun med fingrene (`src/systems/touch.js`): en finger hvor som helst bliver til et joystick,
  et tryk på opgaven tager den, et tryk på garagens skærm køber, og nederst til højre er et horn
- Bilen kører langsommere på græs; huse og træer stopper den blødt
- 4 faste personer, hver med sit eget hus, og 20 opgaver, der kommer i fast rækkefølge og starter forfra
- Hver opgave har et formål. Bygningerne har skilte med det, man kan få dér (is i iskiosken, kage på caféen,
  bog på biblioteket, brød hos bageren, gulerødder på gården, fisk ved hytten, honning ved hulen, kasser i butikken),
  og husene har et skilt med ansigtet på den, der bor dér. Tankeboblen og opgaveskærmen viser samme skilt,
  så hun kan finde vej ved at matche billeder (`SIGNS` i `src/systems/town.js`)
- Personen hopper ind i bilen, og en boble med tingen popper op og bliver i passager-boblen hele turen.
  Ved målet går de ind, kommer ud med tingen og spiser den eller holder den stolt op. Bagefter går de selv hjem,
  så ingen opgave følger automatisk efter en anden
- Fragt-opgaver: store ting (køleskab, sofa, kasse, tønde) skal fragtes på en trailer
- Første gang vises piletasterne (joystick eller finger, hvis det er det, hun bruger) nederst på skærmen, indtil bilen har kørt et stykke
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
- Hjerter, opgave, hjul, trailer, lygter, pynt og farve gemmes i browseren (`localStorage`, nøgle `koerespil-v1`). Der er tre gemte spil, se `Games/faelles/gemte-spil.js`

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
| `src/systems/town.js` | Vejnet, mudder, steder, træer og buske |
| `src/systems/view.js` | Hvor skarpt spillet tegnes, og kameraets zoom |
| `src/art/` | Al grafik (se nedenfor) |

## Grafik

Al grafik tegnes i kode, når spillet starter, i samme bløde stil som Mudderdyr. Der er ingen billedfiler.

| Fil | Indhold |
| --- | --- |
| `src/art/pen.js` | Små tegnehjælpere. Der tegnes i "streger": 3 streger er 1 px i byen |
| `src/art/people.js` | Personerne, bjørneungen, høns og fugle |
| `src/art/things.js` | Bilen, traileren, tingene, planterne og det, der står på skærmen |
| `src/art/houses.js` | Bygningerne |
| `src/art/ground.js` | Græs, veje, mudder, sø, blomster og skygger, tegnet én gang i store stykker |
| `src/art/atlas.js` | Samler tegningerne i ét billede. Vis en tegning med `scene.add.image(x, y, 'art', 'ice')` |

Raspberry Pi'en får 960 x 528 pixels, og andre skærme får op til 1920 x 1056. Kører spillet under 40 billeder i
sekundet, skruer det selv ned for skarpheden et trin ad gangen. `?skala=1` (eller 1.5, 2, 3) låser skarpheden til test.

Musikken (`music.ogg`) er fra [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) af Pixel-boy (CC0), samme som i Regnespil.
