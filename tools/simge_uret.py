#!/usr/bin/env python3
"""Uygulama simgesini çizer: iki kapı + pirinç dişli → icons/icon-180.png, 192, 512 (playwright + Chrome + Pillow ister)."""
import io
import math
import os

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = "#4a2417"


def disli(cx, cy, r, n, ic):
    p = []
    for i in range(n):
        for da, k in ((-.30, ic), (-.19, 1), (.19, 1), (.30, ic)):
            a = 2 * math.pi * (i + da) / n
            p.append(f"{cx + r * k * math.cos(a):.1f} {cy + r * k * math.sin(a):.1f}")
    return "M" + "L".join(p) + "Z"


def kapi(x, renk, amblem):
    """Kemerli kapı; x = sol kenar."""
    w, y0, y1 = 392, 150, 908
    r = w / 2
    dis = f"M{x} {y1}V{y0 + r}A{r} {r} 0 0 1 {x + w} {y0 + r}V{y1}Z"
    q = 34
    ri = r - q
    icy = f"M{x + q} {y1}V{y0 + r}A{ri} {ri} 0 0 1 {x + w - q} {y0 + r}V{y1}Z"
    cx, cy = x + r, y0 + r + 14
    tahta = "".join(f'<path d="M{x + q + (w - 2 * q) * i / 4:.0f} {y0}V{y1}" stroke="#000" stroke-opacity=".17" stroke-width="7"/>' for i in (1, 2, 3))
    return f"""
<path d="{dis}" fill="url(#pirinc)" stroke="{K}" stroke-width="16" stroke-linejoin="round"/>
<clipPath id="k{x}"><path d="{icy}"/></clipPath>
<g clip-path="url(#k{x})"><rect x="{x}" y="{y0}" width="{w}" height="700" fill="url(#{renk})"/>{tahta}
<path d="M{x} {y1 - 96}h{w}v44h-{w}z" fill="url(#pirinc)" stroke="{K}" stroke-width="9"/>
<ellipse cx="{x + 90}" cy="{y0 + 90}" rx="120" ry="52" transform="rotate(-42 {x + 90} {y0 + 90})" fill="#fff" fill-opacity=".20"/></g>
<path d="{icy}" fill="none" stroke="{K}" stroke-width="11" stroke-linejoin="round"/>
<circle cx="{cx}" cy="{cy}" r="126" fill="url(#pirinc)" stroke="{K}" stroke-width="12"/>
<circle cx="{cx}" cy="{cy}" r="98" fill="url(#cam)" stroke="{K}" stroke-width="9"/>
<g transform="translate({cx} {cy})">{amblem}</g>"""


ZIL = f"""<g stroke="{K}" stroke-width="10" stroke-linejoin="round"><circle cy="55" r="17" fill="#c9731a"/>
<path d="M0 -74a14 14 0 0 1 14 14C46 -50 48 -14 52 14Q56 34 74 44Q78 56 66 56H-66Q-78 56 -74 44Q-56 34 -52 14C-48 -14 -46 -50 -14 -60A14 14 0 0 1 0 -74Z" fill="url(#altin)"/></g>
<path d="M-30 -20Q-36 6 -42 24" fill="none" stroke="#fffbe0" stroke-width="12" stroke-linecap="round"/>"""
TOP = f"""<circle r="64" fill="url(#top)" stroke="{K}" stroke-width="10"/><ellipse cx="-22" cy="-28" rx="20" ry="13" transform="rotate(-38 -22 -28)" fill="#fff" fill-opacity=".9"/>"""

SVG = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><defs>
<radialGradient id="fon" cx=".5" cy=".42" r=".78"><stop offset="0" stop-color="#7be3d2"/><stop offset=".5" stop-color="#1c9a98"/><stop offset="1" stop-color="#074650"/></radialGradient>
<linearGradient id="pirinc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".45" stop-color="#f3ae34"/><stop offset="1" stop-color="#c06a16"/></linearGradient>
<linearGradient id="altin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset=".6" stop-color="#f7b024"/><stop offset="1" stop-color="#d07a12"/></linearGradient>
<linearGradient id="kirmizi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7d4c"/><stop offset="1" stop-color="#b92a22"/></linearGradient>
<linearGradient id="mavi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b9df0"/><stop offset="1" stop-color="#1f4a9e"/></linearGradient>
<radialGradient id="cam" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#fffdf0"/><stop offset="1" stop-color="#ffdf9a"/></radialGradient>
<radialGradient id="top" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ff8f73"/><stop offset=".5" stop-color="#e8352c"/><stop offset="1" stop-color="#94121c"/></radialGradient>
<linearGradient id="zemin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98a43"/><stop offset="1" stop-color="#8a4519"/></linearGradient>
<filter id="g" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#04262c" flood-opacity=".55"/></filter></defs>
<rect width="1024" height="1024" fill="url(#fon)"/>
<g fill="#fff" fill-opacity=".10">{''.join(f'<path d="M512 430L{512 + 1200 * math.cos(a):.0f} {430 + 1200 * math.sin(a):.0f}L{512 + 1200 * math.cos(a + .17):.0f} {430 + 1200 * math.sin(a + .17):.0f}Z"/>' for a in [i * math.pi / 9 for i in range(18)])}</g>
<path d="M-20 868H1044V1044H-20Z" fill="url(#zemin)" stroke="{K}" stroke-width="16"/>
<path d="M-20 952H1044" stroke="{K}" stroke-opacity=".35" stroke-width="8"/>
<g filter="url(#g)">{kapi(88, 'kirmizi', ZIL)}{kapi(544, 'mavi', TOP)}</g>
<g filter="url(#g)"><path d="{disli(512, 690, 204, 10, .78)}" fill="url(#pirinc)" stroke="{K}" stroke-width="16" stroke-linejoin="round"/>
<circle cx="512" cy="690" r="112" fill="none" stroke="#fff3b8" stroke-opacity=".7" stroke-width="9"/>
<circle cx="512" cy="690" r="82" fill="#147f82" stroke="{K}" stroke-width="13"/>
<path d="{'M' + 'L'.join(f'{512 + r * math.sin(i * math.pi / 5):.1f} {692 - r * math.cos(i * math.pi / 5):.1f}' for i in range(10) for r in [62 if i % 2 == 0 else 30]) + 'Z'}" fill="#ffd94f" stroke="{K}" stroke-width="9" stroke-linejoin="round"/></g>
</svg>"""


def main():
    with sync_playwright() as p:
        t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"])
        try:
            s = t.new_page(viewport={"width": 1024, "height": 1024})
            s.set_content("<style>body{margin:0}svg{display:block}</style>" + SVG)
            v = s.screenshot(type="png")
        finally:
            t.close()
    im = Image.open(io.BytesIO(v)).convert("RGB")
    for b in (180, 192, 512):
        im.resize((b, b), Image.LANCZOS).save(os.path.join(ROOT, "icons", f"icon-{b}.png"), optimize=True)


if __name__ == "__main__":
    main()
