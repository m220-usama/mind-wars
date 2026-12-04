"""Draw the وعي crown icon and write the icon files for the app builds.

Usage:
  python tools/make_icons.py android <res_dir>   # Android mipmap icons
  python tools/make_icons.py win <out_dir>       # icon.png (512x512) for the Windows exe
  python tools/make_icons.py maskable <out_dir>  # icon-maskable-512.png for the web app manifest
Needs Pillow (pip install pillow).
"""
import os
import sys
from PIL import Image, ImageDraw

BG = (27, 42, 73)
DISC = (36, 58, 102)
GOLD = (245, 197, 66)
WHITE = (255, 255, 255)
S = 1024


def draw_mark(d, scale, cx, cy):
    """Crown mark, drawn around (cx, cy). scale 1.0 = 1024 design."""
    scale *= 1.12

    def p(x, y):
        return (cx + (x - 512) * scale, cy + (y - 475) * scale)

    pts = [(300, 560), (280, 360), (410, 470), (512, 320), (614, 470), (744, 360), (724, 560)]
    d.polygon([p(*a) for a in pts], fill=GOLD)
    x0, y0 = p(300, 580)
    x1, y1 = p(724, 640)
    d.rounded_rectangle((x0, y0, x1, y1), 12 * scale, fill=GOLD)
    for x, y in [(280, 350), (512, 310), (744, 350)]:
        a, b = p(x, y)
        r = 26 * scale
        d.ellipse((a - r, b - r, a + r, b + r), fill=GOLD)


def full_icon():
    im = Image.new("RGB", (S, S), BG)
    d = ImageDraw.Draw(im)
    d.ellipse((152, 152, 872, 872), fill=DISC)
    draw_mark(d, 1.0, 512, 512)
    return im


def foreground():
    """Transparent layer for Android adaptive icons: mark inside the central safe zone."""
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    draw_mark(d, 0.62, 512, 512 - 10)
    return im


def round_icon():
    im = full_icon().convert("RGBA")
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, S - 1, S - 1), fill=255)
    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    out.paste(im, (0, 0), mask)
    return out


def maskable_icon():
    """Full-bleed icon for PWA maskable use: the mark stays inside the central 80% safe zone."""
    im = Image.new("RGB", (S, S), BG)
    d = ImageDraw.Draw(im)
    d.ellipse((152, 152, 872, 872), fill=DISC)
    draw_mark(d, 0.78, 512, 512)
    return im


def save(im, path, size):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.resize((size, size), Image.LANCZOS).save(path, "PNG")
    print("wrote", path, size)


def main():
    kind, out = sys.argv[1], sys.argv[2]
    if kind == "win":
        save(full_icon(), os.path.join(out, "icon.png"), 512)
    elif kind == "maskable":
        save(maskable_icon(), os.path.join(out, "icon-maskable-512.png"), 512)
    elif kind == "android":
        full, fg, rd = full_icon(), foreground(), round_icon()
        for name, legacy, adaptive in [("mdpi", 48, 108), ("hdpi", 72, 162), ("xhdpi", 96, 216),
                                       ("xxhdpi", 144, 324), ("xxxhdpi", 192, 432)]:
            d = os.path.join(out, "mipmap-" + name)
            save(full, os.path.join(d, "ic_launcher.png"), legacy)
            save(rd, os.path.join(d, "ic_launcher_round.png"), legacy)
            save(fg, os.path.join(d, "ic_launcher_foreground.png"), adaptive)
    else:
        sys.exit("unknown kind")


main()
