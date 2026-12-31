# Nannas controller

Et joystick og to knapper på en Raspberry Pi Pico med CircuitPython. Computeren ser den som mus, tastatur og gamepad på én gang.

| Del | Pin | Sender | Betyder i alle spil |
| --- | --- | --- | --- |
| Knap 1 | GP13 | Venstreklik | Ja / gør det |
| Knap 2 | GP14 | Højreklik | Tilbage. Holdes den nede i godt et sekund, kommer hun til forsiden |
| Joystick-klik | GP15 | Tasten H | Noget sjovt, som aldrig ændrer noget i spillet |
| Joystick | GP26 (X), GP27 (Y) | Mus og gamepad | Flytter markøren, eller styrer bilen/figuren direkte |

## Læg den på Picoen

1. Sæt Picoen i computeren. Den dukker op som drevet `CIRCUITPY`.
2. **Kopiér det, der ligger der nu, over i en mappe på computeren**, så du kan gå tilbage.
3. Tjek, at hele mappen `adafruit_hid` ligger i `CIRCUITPY/lib/` (også `keyboard.mpy` og `keycode.mpy`).
   Mangler den, så hent den i [CircuitPythons bibliotekspakke](https://circuitpython.org/libraries) til samme version, som står i `boot_out.txt`.
4. Kopiér `boot.py` og `code.py` over på `CIRCUITPY`.
5. Træk stikket ud, og sæt det i igen uden at røre joysticket. `boot.py` virker først efter det.
6. Åbn `Games/faelles/test/index.html` på siden, og se, om prikken følger joysticket. Vender noget forkert,
   så ret `BYT_XY`, `VEND_X` eller `VEND_Y` øverst i `code.py`. Musens fart rettes samme sted.

Sæt den til sidst i Pi'en og prøv samme side dér.

## I spillene

Alle spil henter `Games/faelles/controller.js`. Den forklarer øverst, hvordan et nyt spil kommer med.
Den gør også musemarkøren til en stor hånd og skjuler den i de spil, joysticket styrer direkte.
Ændres den, så hæv tallet i `controller.js?v=` i alle `index.html`.

## Prøver

- `python3 pico/controller/test/test_controller.py` kører koden med en efterlignet Pico
- `python3 -m http.server 8124` i roden og `node Games/faelles/test/play.cjs` prøver alle spil i en browser (kræver Playwright)
