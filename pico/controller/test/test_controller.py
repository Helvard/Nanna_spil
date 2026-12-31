"""Kører boot.py og code.py med en efterlignet Pico. Kræver kun Python: python3 pico/controller/test/test_controller.py"""
import pathlib
import runpy
import sys
import time
import types

HER = pathlib.Path(__file__).resolve().parent.parent
pins = {n: 32768 for n in ("GP26", "GP27")} | {n: True for n in ("GP13", "GP14", "GP15")}
log = []
ur = [0]
plan = []


class Stop(Exception):
    pass


def sov(s):
    ur[0] += int(s * 1e9)
    if s < 0.05:
        if not plan:
            raise Stop
        plan.pop(0)()


def modul(navn, **ting):
    m = types.ModuleType(navn)
    m.__dict__.update(ting)
    sys.modules[navn] = m
    return m


class Device:
    def __init__(self, **k):
        self.__dict__.update(k)

    def send_report(self, r, report_id=None):
        assert len(r) == self.in_report_lengths[0]
        log.append(("pad", r[0], *(b - 256 if b > 127 else b for b in r[1:3])))


Device.KEYBOARD = Device(usage_page=1, usage=6, in_report_lengths=(8,))
Device.MOUSE = Device(usage_page=1, usage=2, in_report_lengths=(4,))


class Pin:
    def __init__(self, n):
        self.n = n

    value = property(lambda s: pins[s.n])

    def switch_to_input(self, pull):
        assert pull == "UP"


class Mouse:
    LEFT_BUTTON, RIGHT_BUTTON = 1, 2

    def __init__(self, d): pass
    def press(self, b): log.append(("ned", b))
    def release(self, b): log.append(("op", b))

    def move(self, x=0, y=0):
        log.append(("mus", x, y))


usb = modul("usb_hid", Device=Device, devices=())
usb.enable = lambda d: setattr(usb, "devices", d)
modul("analogio", AnalogIn=Pin)
modul("board", **{n: n for n in pins})
modul("digitalio", DigitalInOut=Pin, Pull=types.SimpleNamespace(UP="UP"))
modul("adafruit_hid")
modul("adafruit_hid.keyboard", Keyboard=lambda d: types.SimpleNamespace(send=lambda k: log.append(("tast", k))))
modul("adafruit_hid.keycode", Keycode=types.SimpleNamespace(H="H"))
modul("adafruit_hid.mouse", Mouse=Mouse)
time.sleep = sov
time.monotonic_ns = lambda: ur[0]


def koer(*trin):
    """Hvert trin er (pins der ændres, antal målinger). Giver alt, der blev sendt."""
    log.clear()
    pins.update(GP26=32768, GP27=32768, GP13=True, GP14=True, GP15=True)
    plan[:] = [f for aendr, n in trin for f in [lambda a=aendr: pins.update(a)] + [lambda: None] * (n - 1)]
    try:
        runpy.run_path(str(HER / "code.py"), {"next": lambda it: next(it)})   # next() har ingen standardværdi i CircuitPython
    except Stop:
        pass
    return list(log)


runpy.run_path(str(HER / "boot.py"))
assert len(usb.devices) == 3

assert koer(({}, 50)) == [("pad", 0, 0, 0)], "i hvile sendes kun nulstillingen"
assert koer(({"GP26": 33500}, 50)) == [("pad", 0, 0, 0)], "lidt slinger tæller ikke"

ud = koer(({}, 3), ({"GP13": False}, 5), ({"GP13": True}, 5), ({"GP14": False}, 5), ({"GP14": True}, 5))
assert [u for u in ud if u[0] in ("ned", "op")] == [("ned", 1), ("op", 1), ("ned", 2), ("op", 2)]
assert ("pad", 1, 0, 0) in ud and ("pad", 2, 0, 0) in ud

ud = koer(({}, 3), ({"GP15": False}, 200), ({"GP15": True}, 5))
assert [u for u in ud if u[0] == "tast"] == [("tast", "H")], "holdt nede giver kun ét H"

assert not [u for u in koer(({}, 3), ({"GP13": False}, 1), ({"GP13": True}, 5)) if u[0] == "ned"], "ét enkelt prel tæller ikke"

ud = koer(({}, 3), ({"GP26": 65535}, 100))
assert ("pad", 0, -127, 0) in ud   # controlleren er vendt på hovedet
dx = sum(u[1] for u in ud if u[0] == "mus")
assert -750 <= dx <= -650 and not any(u[2] for u in ud if u[0] == "mus"), dx
assert all(-127 <= u[1] <= 127 for u in ud if u[0] == "mus")
assert ("pad", 0, 0, 127) in koer(({}, 3), ({"GP27": 0}, 20))
print("ok")
