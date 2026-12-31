# Kører én gang, når Picoen får strøm: fortæller computeren, hvad controlleren er.
# Ændringer her virker først, når USB-stikket har været trukket ud og sat i igen.
import usb_hid

# Et gamepad med et joystick (X og Y, -127 til 127) og 8 knapper. Vi har kun to knapper,
# men Linux genkender ikke et gamepad med for få knapper.
GAMEPAD = bytes((
    0x05, 0x01,  # Usage Page (Generic Desktop)
    0x09, 0x05,  # Usage (Game Pad)
    0xA1, 0x01,  # Collection (Application)
    0x85, 0x04,  #   Report ID (4)
    0x05, 0x09,  #   Usage Page (Button)
    0x19, 0x01,  #   Usage Minimum (1)
    0x29, 0x08,  #   Usage Maximum (8)
    0x15, 0x00,  #   Logical Minimum (0)
    0x25, 0x01,  #   Logical Maximum (1)
    0x75, 0x01,  #   Report Size (1)
    0x95, 0x08,  #   Report Count (8)
    0x81, 0x02,  #   Input (Data, Variable, Absolute)
    0x05, 0x01,  #   Usage Page (Generic Desktop)
    0x09, 0x30,  #   Usage (X)
    0x09, 0x31,  #   Usage (Y)
    0x15, 0x81,  #   Logical Minimum (-127)
    0x25, 0x7F,  #   Logical Maximum (127)
    0x75, 0x08,  #   Report Size (8)
    0x95, 0x02,  #   Report Count (2)
    0x81, 0x02,  #   Input (Data, Variable, Absolute)
    0xC0,        # End Collection
))

gamepad = usb_hid.Device(
    report_descriptor=GAMEPAD,
    usage_page=0x01,
    usage=0x05,
    report_ids=(4,),
    in_report_lengths=(3,),
    out_report_lengths=(0,),
)

usb_hid.enable((usb_hid.Device.KEYBOARD, usb_hid.Device.MOUSE, gamepad))
