# Nannas controller: et joystick og to knapper.
# Joysticket sendes både som mus og som gamepad, så hvert spil kan bruge det, der passer.
#
#   Knap 1          venstreklik  = ja / gør det
#   Knap 2          højreklik    = tilbage
#   Joystick-klik   tasten H     = noget sjovt
#
# Kræver biblioteket adafruit_hid i mappen lib/ og boot.py ved siden af denne fil.
import time

import analogio
import board
import digitalio
import usb_hid
from adafruit_hid.keyboard import Keyboard
from adafruit_hid.keycode import Keycode
from adafruit_hid.mouse import Mouse

# --- Ret her, hvis noget vender forkert -------------------------------------
KNAP1 = board.GP13  # ja / venstreklik. Byt de to om, hvis knapperne sidder omvendt
KNAP2 = board.GP14  # tilbage / højreklik
BYT_XY = False      # True, hvis op/ned og venstre/højre er byttet om
VEND_X = True       # begge er True, fordi controlleren er vendt på hovedet,
VEND_Y = True       # så joysticket sidder til venstre og knapperne til højre
MUSEFART = 700      # pixels i sekundet, når joysticket er helt ude
DOEDZONE = 0.12     # så meget må joysticket slingre i midten, før det tæller
# ----------------------------------------------------------------------------

PAUSE = 0.01        # 100 målinger i sekundet


class Knap:
    """En knap til GND. Et tryk tæller først, når to målinger i træk er ens."""

    def __init__(self, pin):
        self.io = digitalio.DigitalInOut(pin)
        self.io.switch_to_input(pull=digitalio.Pull.UP)
        self.nede = False
        self.sidst = False

    def skiftede(self):
        nu = not self.io.value
        skift = nu == self.sidst and nu != self.nede
        self.sidst = nu
        if skift:
            self.nede = nu
        return skift


def find_midte(akse):
    """Joystickets hvilestilling. Holdes det skævt ved start, bruges den midterste værdi."""
    m = sum(akse.value for _ in range(32)) / 32
    return m if 24000 < m < 41000 else 32768


def udslag(akse, midte):
    """-1 til 1, og præcis 0 i midten."""
    v = akse.value - midte
    v /= (65535 - midte) if v > 0 else midte
    if abs(v) < DOEDZONE:
        return 0.0
    # 0,95: de fleste joysticks når ikke helt ud til kanten af måleområdet
    ud = min(1.0, (abs(v) - DOEDZONE) / (0.95 - DOEDZONE))
    return ud if v > 0 else -ud


mus = Mouse(usb_hid.devices)
tastatur = Keyboard(usb_hid.devices)
gamepad = None                           # findes kun, når boot.py har kørt
for enhed in usb_hid.devices:
    if enhed.usage_page == 0x01 and enhed.usage == 0x05:
        gamepad = enhed

akse_x = analogio.AnalogIn(board.GP26)
akse_y = analogio.AnalogIn(board.GP27)
knap1 = Knap(KNAP1)
knap2 = Knap(KNAP2)
klik = Knap(board.GP15)

time.sleep(0.2)
midte_x = find_midte(akse_x)
midte_y = find_midte(akse_y)

rest_x = rest_y = 0.0
sendt = None
foer = time.monotonic_ns()

while True:
    nu = time.monotonic_ns()
    dt = min((nu - foer) / 1e9, 0.05)
    foer = nu

    x = udslag(akse_x, midte_x)
    y = udslag(akse_y, midte_y)
    if BYT_XY:
        x, y = y, x
    if VEND_X:
        x = -x
    if VEND_Y:
        y = -y

    try:
        if knap1.skiftede():
            (mus.press if knap1.nede else mus.release)(Mouse.LEFT_BUTTON)
        if knap2.skiftede():
            (mus.press if knap2.nede else mus.release)(Mouse.RIGHT_BUTTON)
        if klik.skiftede() and klik.nede:
            tastatur.send(Keycode.H)     # trykkes og slippes med det samme, så den ikke gentager

        # Mus: små udslag flytter markøren langsomt, så den er nem at ramme med.
        rest_x += x * abs(x) * MUSEFART * dt
        rest_y += y * abs(y) * MUSEFART * dt
        dx, dy = int(rest_x), int(rest_y)
        if dx or dy:
            rest_x -= dx
            rest_y -= dy
            mus.move(dx, dy)

        # Gamepad: kun når noget har ændret sig.
        rapport = bytes((
            knap1.nede | (knap2.nede << 1) | (klik.nede << 2),
            int(x * 127) & 0xFF,
            int(y * 127) & 0xFF,
        ))
        if gamepad and rapport != sendt:
            gamepad.send_report(rapport)
            sendt = rapport
    except OSError:
        sendt = None                     # computeren sover eller er ved at starte: prøv igen
        time.sleep(0.2)

    time.sleep(PAUSE)
