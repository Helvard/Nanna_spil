# Regnespil

Top-down regnespil til Nanna. Hun går rundt på et **hovedkort** med indgange til zonerne.
Inde i en zone er der **5 destinationer**, hver med sit eget regnestykke. Når alle 5 er
klaret, åbner den næste zone på hovedkortet. Spillet har ingen tekst; alt foregår med
billeder og tal.

## Zoner

| Zone | Matematik | Status |
| --- | --- | --- |
| Plus-land | + med resultat 0–10 | Bygget |
| Minus-land | − inden for 0–10 (svaret er aldrig 0) | Bygget |
| Blandet land | + og − blandet inden for 0–10 | Bygget (snekort) |
| Store Plus-land | + over tieren, resultat 11–20 | Bygget (ørkenkort) |

## Plus-land: de 5 destinationer

Hjælpen falder fra destination til destination, så den sidste kun kan klares uden hjælp.

| # | Aktivitet | Sådan svarer hun | Hjælp i boblen |
| --- | --- | --- | --- |
| 1 | Sulten gris | Plukker æbler og lægger dem på stubben | Tal + æbler |
| 2 | Broen | Tager den stak planker, der passer, og bærer den til hullet | Tal + planker |
| 3 | Talsten | Stiller sig på stenen med svaret | Kun tal, prikker hvis hun står stille |
| 4 | Sulten gris nr. 2 | Som 1 | Kun tal, prikker hvis hun står stille |
| 5 | Broen til skatteøen | Som 2 | Kun tal |

En destination er klaret ved første rigtige svar og får et flag. Den kan spilles igen.
Forkerte svar koster intet; efter to forkerte forsøg kommer genstandene frem i boblen.
Broerne er også veje: bro 1 åbner højre halvdel af kortet, bro 2 fører ud til skattekisten.

Når alle 5 er klaret, åbner kisten, og der kommer en lysende dør frem ved siden af den.
Går hun ind i døren, kommer hun tilbage til hovedkortet, hvor stammerne foran den næste
zone ruller væk.

## Minus-land

Samme fem destinationer og samme faldende hjælp som Plus-land, men på et mørkere skovkort
med et vildsvin i stedet for grisen. I boblen vises de ting, der tages væk, med et rødt kryds.
Ved det første vildsvin har træet præcis så mange æbler som det første tal, så hun kan tage dem
der skal væk og fodre med resten. Senere er der lidt flere æbler, end der skal bruges.

## Styring

| Tast | Hvad |
| --- | --- |
| Piletaster | Gå (op mod en åben dør = gå ind) |
| Mellemrum / Enter | Gør noget, hvor hun står. En lille mellemrumstast vises over hovedet, når der er noget at gøre |
| Esc | Fra en zone tilbage til hovedkortet |
| H | Figuren hopper |
| M | Lyd til/fra |
| F9 | Forældre: klar alle destinationer i zonen (på hovedkortet: i den næste uklarede zone) |
| Shift + F10 | Forældre: nulstil alt fremskridt |

Fremskridt gemmes i browserens `localStorage` (nøgle `regnespil-v2`). Der er tre gemte spil, se `Games/faelles/gemte-spil.js`. Kører kiosk-Chromium
i incognito, forsvinder det ved genstart.

Controlleren virker også: joystick = gå, knap 1 = mellemrum, knap 2 = Esc, joystick-klik = H (se `pico/controller/README.md`).

Serveren gemmer `.js` i et år. **Hæv `REGNESPIL_VERSION` i `index.html` ved hver ændring**, og skriv nye kodefiler på listen `MODULES`.

## Filer

- `game.js` – Phaser-opsætning (640 x 352 px; zonerne er zoomet 1,5 gange)
- `src/scenes/` – indlæsning, hovedkort (`OverworldScene`) og zonekort (`ZoneScene`)
- `src/zones/*.js` – zonernes kort: stier, floder, destinationer, dør. En ny zone er en ny fil her plus en linje i `ZONES` i `src/systems/progress.js`
- `src/activities/` – de tre aktivitetstyper (sulten dyr, bro, talsten)
- `src/objects/` – figur, træ, gris, tankeboble
- `src/systems/` – opgaver, fremskridt, jord/vand, lydeffekter, pixel-tegninger
- `vendor/phaser.min.js` – Phaser 3.87 lagt lokalt (ikke `lib/`, den mappe ignoreres af repoets .gitignore)

## Grafik og musik

Fra [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) af Pixel-boy,
udgivet under CC0, via [pixel-boy/NinjaAdventure](https://github.com/pixel-boy/NinjaAdventure).
Æbler, planker, sten, flag, kister, vand og tal er tegnet i kode (`src/systems/sprites.js`).

## Blandet land og Store Plus-land

- **Blandet land** (sne): hver opgave er tilfældigt plus eller minus, så hun skal kigge på tegnet.
  Samme opbygning som Minus-land.
- **Store Plus-land** (ørken): a + b med resultat 11–20, hvor begge tal er højst 10.
  Talstenene går fra 10 til 20, og hun kan bære op til 20 æbler eller planker.

Zonens jord vælges med `ground` i zonefilen: `grass`, `forest`, `sand` eller `snow`.
Tal over 10 slås til med `max: 20`.

## Stave-land (`index.html?verden=stave`)

Samme spil og samme figur, men sit eget hovedkort (mørkt græs) og sit eget fremskridt
(nøgle `stavespil-v1`). Kun store bogstaver og billeder, ingen lyd endnu.

| Zone | Hvad hun øver | Jord |
| --- | --- | --- |
| Bogstav-land | Find det samme bogstav (sten og planker) og byg ord med bogstaverne svagt i felterne | Græs |
| Første-bogstav-land | Et billede, fx en sol; find S. Hjælpen er ordet under billedet med S markeret | Ørken |
| Ord-land | Stav hele ordet med klodser ud fra billedet; hjælpen falder fra svage bogstaver til tomme felter | Sne |

Aktiviteter:
- **Sten** og **planker** (`spell: 'letter'` eller `'first'`): de samme som i Regneland, men med bogstaver.
- **Ord** (`type: 'word'`): et skilt med et billede og et tomt felt pr. bogstav. Trækloder med
  bogstaver ligger rundt om; hun bærer dem hen én ad gangen fra venstre. Forkert klods hopper hjem.

Ordene og billederne står i `src/systems/pictures.js` (SOL, IS, HUS, BIL, MUS, KAT, KO, AND,
ÆG, TOG, BÅD). Et nyt ord er et nyt 16 x 16-billede der; opgaverne laves i `src/systems/words.js`.
