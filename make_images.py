"""Membuat gambar ilustrasi produk (SVG) untuk dashboard Buana Kosmetik.

Hasil: assets/images/hero.svg, cat-K01.svg ... cat-K06.svg
Ingin pakai foto asli? Taruh file dengan nama yang sama tetapi berekstensi .jpg
(mis. assets/images/cat-K01.jpg). Dashboard otomatis memakai .jpg bila ada.
Jalankan: python scripts/make_images.py
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "images"
OUT.mkdir(parents=True, exist_ok=True)

# warna merek (sama dengan css/style.css)
BG, BAND, SAND, ROSE, DEEP, INK, CREAM = "#f7efea", "#efddd5", "#e3c7ba", "#c58f88", "#8f544d", "#1d1a19", "#fbf6f2"


def defs(uid, tint):
    """Gradien latar + gradien silinder (efek volume) untuk satu gambar."""
    return f"""<defs>
<linearGradient id="bg{uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{tint[0]}"/><stop offset="1" stop-color="{tint[1]}"/></linearGradient>
<linearGradient id="cyl" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".28" stop-color="#fff" stop-opacity=".38"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
<linearGradient id="glass" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".3" stop-color="#fff" stop-opacity=".75"/><stop offset=".7" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
<linearGradient id="gold" x1="0" x2="1"><stop offset="0" stop-color="#b78a5c"/><stop offset=".4" stop-color="#f0d9b0"/><stop offset="1" stop-color="#a97c52"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>"""


def shadow(cx, cy, rx):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{rx*0.13:.0f}" fill="#4a2a25" opacity=".22" filter="url(#soft)"/>'


def rr(x, y, w, h, r, fill, extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" {extra}/>'


def shade(x, y, w, h, r):
    return rr(x, y, w, h, r, "url(#cyl)")


def label(x, y, w, h, text, fill=CREAM, ink=DEEP, size=15):
    return (rr(x, y, w, h, 4, fill, 'opacity=".92"')
            + f'<text x="{x + w/2}" y="{y + h/2 + size*0.35:.1f}" text-anchor="middle" font-family="Georgia,serif" font-size="{size}" letter-spacing="2" fill="{ink}">{text}</text>')


# ---- objek produk (semua berdiri di garis dasar y=base) -----------------
def tube(x, base, w, h, color, cap=INK, text="FACE"):
    top = base - h
    return (rr(x, top + 14, w, h - 14, 10, color) + f'<path d="M{x} {top+14} h{w} l-6 -14 h-{w-12} z" fill="{color}"/>'
            + shade(x, top, w, h, 10) + rr(x + 4, top - 38, w - 8, 40, 8, cap) + shade(x + 4, top - 38, w - 8, 40, 8)
            + label(x + 8, top + h * 0.38, w - 16, 54, text, size=13))


def jar(x, base, w, h, color, lid=DEEP, text="CREAM"):
    top = base - h
    return (rr(x, top + 26, w, h - 26, 16, color, 'opacity=".95"') + shade(x, top + 26, w, h - 26, 16)
            + rr(x - 4, top, w + 8, 34, 9, lid) + shade(x - 4, top, w + 8, 34, 9)
            + label(x + 12, top + 52, w - 24, 34, text, size=12))


def pump(x, base, w, h, color, text="LOTION"):
    top = base - h
    return (rr(x + w/2 - 5, top - 62, 10, 40, 4, DEEP) + rr(x + w/2 - 26, top - 70, 46, 12, 6, DEEP)
            + rr(x + w/2 - 14, top - 24, 28, 28, 5, "url(#gold)")
            + rr(x, top + 4, w, h - 4, 18, color) + shade(x, top + 4, w, h - 4, 18)
            + label(x + 10, top + h * 0.4, w - 20, 60, text, size=13))


def lipstick(x, base, w, h, color, case=INK):
    top = base - h
    return (rr(x + 5, base - h * 0.5, w - 10, h * 0.5, 4, case) + rr(x, base - h * 0.5 - 4, w, 14, 3, "url(#gold)")
            + rr(x + 6, top + 34, w - 12, h * 0.5 - 30, 2, "url(#gold)")
            + f'<path d="M{x+8} {top+36} v-26 q{w/2-8} -26 {w-16} 0 v26 z" fill="{color}"/>'
            + shade(x + 5, top, w - 10, h, 4))


def compact(cx, base, r, color=ROSE):
    return (f'<ellipse cx="{cx}" cy="{base-14}" rx="{r}" ry="{r*0.3:.0f}" fill="{DEEP}"/>'
            + f'<ellipse cx="{cx}" cy="{base-24}" rx="{r}" ry="{r*0.3:.0f}" fill="url(#gold)"/>'
            + f'<ellipse cx="{cx}" cy="{base-26}" rx="{r-12}" ry="{r*0.3-5:.0f}" fill="{color}"/>'
            + f'<ellipse cx="{cx-r*0.25:.0f}" cy="{base-30}" rx="{r*0.4:.0f}" ry="{r*0.08:.0f}" fill="#fff" opacity=".4"/>')


def perfume(x, base, w, h, liquid=ROSE):
    top = base - h
    return (rr(x + w*0.35, top - 26, w*0.3, 30, 4, "url(#gold)") + rr(x + w*0.3, top - 70, w*0.4, 48, 10, INK)
            + rr(x, top, w, h, 14, liquid, 'opacity=".85"') + rr(x + 10, top + 12, w - 20, h - 24, 8, "#fff", 'opacity=".18"')
            + rr(x, top, w, h, 14, "url(#glass)") + label(x + w*0.2, top + h*0.38, w*0.6, 44, "BUANA", size=14))


def shampoo(x, base, w, h, color, text="HAIR"):
    top = base - h
    return (rr(x + w*0.3, top - 40, w*0.4, 44, 6, INK) + rr(x + w*0.22, top - 22, w*0.56, 12, 4, "url(#gold)")
            + f'<path d="M{x+w*0.2} {top} h{w*0.6} q{w*0.2} 20 {w*0.2} 70 v{h-84} q0 14 -14 14 h-{w-28} q-14 0 -14 -14 v-{h-84} q0 -50 {w*0.2} -70 z" fill="{color}"/>'
            + shade(x, top, w, h, 14) + label(x + 12, top + h * 0.45, w - 24, 56, text, size=13))


def leaf(x, y, rot, s=1, fill=ROSE, op=.55):
    return f'<path transform="translate({x} {y}) rotate({rot}) scale({s})" d="M0 0 C30 -40 70 -40 90 0 C70 40 30 40 0 0z" fill="{fill}" opacity="{op}"/>'


def scene(name, w, h, tint, body, caption=None):
    uid = name
    cap = ""
    if caption:
        cap = f'<text x="{w/2}" y="{h-34}" text-anchor="middle" font-family="Georgia,serif" font-size="22" letter-spacing="6" fill="{DEEP}" opacity=".8">{caption}</text>'
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{caption or name}">
{defs(uid, tint)}
<rect width="{w}" height="{h}" fill="url(#bg{uid})"/>
<circle cx="{w*0.5}" cy="{h*0.42}" r="{min(w,h)*0.42}" fill="url(#glow)"/>
<circle cx="{w*0.84}" cy="{h*0.16}" r="{min(w,h)*0.16}" fill="{SAND}" opacity=".5"/>
<circle cx="{w*0.12}" cy="{h*0.78}" r="{min(w,h)*0.22}" fill="{ROSE}" opacity=".18"/>
<rect y="{h*0.8}" width="{w}" height="{h*0.2}" fill="{BAND}" opacity=".7"/>
{body}
{cap}
</svg>"""
    (OUT / f"{name}.svg").write_text(svg, encoding="utf-8")


W = H = 600
B = 470  # garis dasar

# K01 Perawatan Wajah
scene("cat-K01", W, H, (BG, SAND), shadow(300, B + 6, 230) + leaf(430, 380, -35, 1.1) + leaf(110, 410, 200, .9)
      + tube(150, B, 78, 250, CREAM, DEEP, "FACE") + jar(270, B, 130, 104, "#f3e4dc", DEEP, "CREAM") + pump(430, B, 82, 190, "#f2d4cb", "SERUM"), "PERAWATAN WAJAH")
# K02 Make Up
scene("cat-K02", W, H, (BG, BAND), shadow(300, B + 6, 230) + leaf(470, 400, -20, .9, DEEP, .3)
      + compact(190, B, 100, ROSE) + lipstick(330, B, 44, 210, "#b0463f") + lipstick(392, B, 44, 180, DEEP) + lipstick(454, B, 44, 150, "#d98a7f"), "MAKE UP")
# K03 Perawatan Rambut
scene("cat-K03", W, H, (BG, SAND), shadow(300, B + 6, 230) + leaf(100, 420, 190, 1, DEEP, .3)
      + shampoo(130, B, 120, 270, "#e9cfc4", "SHAMPOO") + shampoo(290, B, 120, 270, CREAM, "CONDITIONER") + tube(450, B, 70, 170, ROSE, INK, "MASK"), "PERAWATAN RAMBUT")
# K04 Perawatan Tubuh
scene("cat-K04", W, H, (BG, BAND), shadow(300, B + 6, 230) + leaf(460, 420, -30, 1.2, ROSE, .45)
      + pump(130, B, 120, 250, CREAM, "LOTION") + jar(300, B, 150, 110, "#efd2c8", DEEP, "BODY BUTTER")
      + '<ellipse cx="500" cy="452" rx="46" ry="18" fill="#e3b8ac"/><ellipse cx="500" cy="440" rx="46" ry="18" fill="#f0cfc4"/>', "PERAWATAN TUBUH")
# K05 Parfum
scene("cat-K05", W, H, (BG, SAND), shadow(300, B + 6, 230)
      + perfume(120, B, 130, 190, ROSE) + perfume(270, B, 110, 250, "#d9a29a") + perfume(410, B, 90, 150, DEEP)
      + leaf(520, 300, -60, .8, ROSE, .4), "PARFUM")
# K06 Perawatan Bibir
scene("cat-K06", W, H, (BG, BAND), shadow(300, B + 6, 230) + leaf(80, 400, 200, .9, ROSE, .4)
      + tube(140, B, 56, 190, "#e8bfb4", DEEP, "LIP") + tube(240, B, 56, 160, CREAM, ROSE, "BALM")
      + jar(340, B, 96, 70, "#f0d3ca", DEEP, "LIP") + lipstick(470, B, 46, 200, "#c0554c"), "PERAWATAN BIBIR")

# Hero: komposisi besar semua kategori
hero = (shadow(600, 690, 520) + leaf(120, 560, 200, 1.6, ROSE, .35) + leaf(1030, 520, -20, 1.8, DEEP, .22)
        + shampoo(110, 690, 140, 330, "#e9cfc4", "SHAMPOO")
        + tube(290, 690, 96, 300, CREAM, DEEP, "FACE")
        + perfume(430, 690, 150, 230, ROSE)
        + pump(630, 690, 116, 310, "#f2d4cb", "SERUM")
        + jar(800, 690, 150, 120, "#f3e4dc", DEEP, "CREAM")
        + lipstick(980, 690, 50, 220, "#b0463f") + lipstick(1044, 690, 50, 180, DEEP))
scene("hero", 1200, 900, (BG, SAND), hero)

for p in sorted(OUT.glob("*.svg")):
    print("dibuat", p.relative_to(OUT.parent.parent))
