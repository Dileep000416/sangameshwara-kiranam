#!/usr/bin/env python3
"""Generates original product / category illustrations as SVG.

The store has no licensed pack photography, so every product gets a
brand-neutral drawing instead: a generic pack shape (pouch, bottle, jar,
box, ...) carrying the product name, or a simple drawing for fresh produce.
Nothing here copies a manufacturer's packaging or logo.

Usage:
  generate.py <products.json> <categories.json> <out-dir>

The JSON files are raw `aws dynamodb scan` outputs. Writes
<out-dir>/products/<slug>.svg, <out-dir>/categories/<slug>.svg and a
manifest.json describing what was produced.
"""
import colorsys
import hashlib
import html
import json
import math
import os
import re
import sys

FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif"


def hsl(h, s, l):
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360, l / 100, s / 100)
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))


def wrap(text, width):
    lines, cur = [], ""
    for word in text.split():
        if cur and len(cur) + 1 + len(word) > width:
            lines.append(cur)
            cur = word
        else:
            cur = (cur + " " + word).strip()
    if cur:
        lines.append(cur)
    return lines


def label(cx, cy, w, h, name, unit, ink, bg="#ffffff", rx=14):
    """White label panel with the product name and pack size."""
    clean = re.sub(r"\s*\([^)]*\)", "", name).strip() or name
    lines = [clean]
    for width in range(8, 40):
        lines = wrap(clean, width)
        if len(lines) <= 3:
            break
    longest = max(len(line) for line in lines)
    fs = min(44, (h * 0.62) / (len(lines) * 1.15), (w * 0.9) / (longest * 0.6))
    ufs = max(13, min(20, fs * 0.6))
    block = len(lines) * fs * 1.15 + ufs * 1.7
    y = cy - block / 2 + fs * 0.85
    out = [
        f'<rect x="{cx - w / 2:.0f}" y="{cy - h / 2:.0f}" width="{w}" height="{h}" rx="{rx}" fill="{bg}"/>'
    ]
    for line in lines:
        out.append(
            f'<text x="{cx}" y="{y:.1f}" text-anchor="middle" font-family="{FONT}" '
            f'font-weight="800" font-size="{fs:.1f}" fill="{ink}">{html.escape(line)}</text>'
        )
        y += fs * 1.15
    out.append(
        f'<text x="{cx}" y="{y + ufs * 0.35:.1f}" text-anchor="middle" font-family="{FONT}" '
        f'font-weight="600" font-size="{ufs:.1f}" fill="{ink}" opacity=".7">{html.escape(unit)}</text>'
    )
    return "".join(out)


def solid(d, fill, extra=""):
    """A filled path plus a soft left-to-right sheen so shapes look rounded."""
    return f'<path d="{d}" fill="{fill}" {extra}/><path d="{d}" fill="url(#sheen)"/>'


# ---------------------------------------------------------------- packs --

def pouch(p):
    d = "M165 122 H435 L450 172 Q462 320 448 500 Q445 526 420 526 H180 Q155 526 152 500 Q138 320 150 172 Z"
    return (
        solid(d, p["c"])
        + f'<rect x="165" y="104" width="270" height="26" rx="5" fill="{p["d"]}"/>'
        + f'<path d="M150 172 Q300 196 450 172" stroke="{p["d"]}" stroke-width="3" fill="none" opacity=".45"/>'
        + label(300, 345, 232, 190, p["name"], p["unit"], p["d"])
    )


def oil_bottle(p):
    d = ("M210 252 Q210 216 245 201 L262 191 V150 H338 V191 L355 201 Q390 216 390 252 "
         "V505 Q390 530 365 530 H235 Q210 530 210 505 Z")
    return (
        solid(d, p.get("body", "#f4c542"))
        + f'<rect x="254" y="104" width="92" height="50" rx="9" fill="{p["d"]}"/>'
        + f'<rect x="210" y="300" width="180" height="170" fill="{p["c"]}"/>'
        + label(300, 385, 160, 140, p["name"], p["unit"], p["d"], rx=10)
    )


def pet_bottle(p):
    d = ("M215 222 Q215 194 250 180 V142 H350 V180 Q385 194 385 222 V335 Q376 350 385 365 "
         "V505 Q385 530 360 530 H240 Q215 530 215 505 V365 Q224 350 215 335 Z")
    return (
        solid(d, p.get("body", "#3b1e12"))
        + f'<rect x="246" y="106" width="108" height="40" rx="8" fill="{p["c"]}"/>'
        + f'<rect x="215" y="238" width="170" height="104" fill="{p["c"]}"/>'
        + label(300, 290, 156, 92, p["name"], p["unit"], p["d"], rx=8)
    )


def flip_bottle(p):
    d = "M212 218 Q212 182 248 182 H352 Q388 182 388 218 V500 Q388 530 358 530 H242 Q212 530 212 500 Z"
    return (
        solid(d, p["c"])
        + f'<rect x="254" y="118" width="92" height="66" rx="12" fill="{p["d"]}"/>'
        + label(300, 365, 156, 200, p["name"], p["unit"], p["d"], rx=12)
    )


def jar(p):
    d = "M180 217 Q180 196 200 196 H400 Q420 196 420 217 V495 Q420 530 385 530 H215 Q180 530 180 495 Z"
    return (
        solid(d, p.get("body", p["c"]))
        + f'<rect x="186" y="134" width="228" height="64" rx="13" fill="{p["d"]}"/>'
        + f'<rect x="186" y="170" width="228" height="8" fill="#000" opacity=".12"/>'
        + label(300, 370, 210, 170, p["name"], p["unit"], p["d"])
    )


def carton(p):
    return (
        solid("M190 215 H410 V530 H190 Z", p["c"])
        + f'<path d="M190 215 L225 152 H375 L410 215 Z" fill="{p["d"]}"/>'
        + f'<rect x="225" y="130" width="150" height="24" rx="3" fill="{p["l"]}" stroke="{p["d"]}" stroke-width="2"/>'
        + '<circle cx="345" cy="184" r="15" fill="#fff"/>'
        + label(300, 375, 190, 200, p["name"], p["unit"], p["d"], rx=10)
    )


def box(p):
    return (
        f'<path d="M435 165 L467 135 V500 L435 530 Z" fill="{p["d"]}"/>'
        f'<path d="M165 165 L197 135 H467 L435 165 Z" fill="{p["m"]}"/>'
        + solid("M165 165 H435 V530 H165 Z", p["c"])
        + label(300, 350, 232, 210, p["name"], p["unit"], p["d"])
    )


def can(p, spray=False):
    top = ""
    if spray:
        top = (
            f'<path d="M232 150 Q300 92 368 150 Z" fill="#d7dbde"/>'
            f'<rect x="278" y="78" width="44" height="42" rx="8" fill="{p["d"]}"/>'
            f'<circle cx="322" cy="96" r="5" fill="#fff"/>'
        )
    return (
        top
        + solid("M215 157 Q215 135 237 135 H363 Q385 135 385 157 V508 Q385 530 363 530 H237 Q215 530 215 508 Z", p["c"])
        + '<ellipse cx="300" cy="140" rx="85" ry="15" fill="#d7dbde"/>'
        + ("" if spray else '<ellipse cx="300" cy="140" rx="26" ry="6" fill="#9aa2a8"/>')
        + label(300, 345, 150, 230, p["name"], p["unit"], p["d"], rx=10)
    )


def tub(p):
    return (
        solid("M185 238 H415 L392 510 Q390 530 370 530 H230 Q210 530 208 510 Z", "#fdfdfb", f'stroke="{p["l"]}" stroke-width="3"')
        + f'<path d="M192 300 H408 L396 440 H204 Z" fill="{p["c"]}"/>'
        + f'<rect x="170" y="200" width="260" height="40" rx="11" fill="{p["d"]}"/>'
        + label(300, 370, 176, 120, p["name"], p["unit"], p["d"], rx=10)
    )


def bar(p):
    return (
        f'<rect x="78" y="226" width="26" height="178" rx="4" fill="{p["d"]}"/>'
        f'<rect x="496" y="226" width="26" height="178" rx="4" fill="{p["d"]}"/>'
        + solid("M110 215 H490 Q504 215 504 229 V401 Q504 415 490 415 H110 Q96 415 96 401 V229 Q96 215 110 215 Z", p["c"])
        + label(300, 315, 310, 150, p["name"], p["unit"], p["d"])
    )


def tube(p):
    return (
        f'<rect x="88" y="240" width="24" height="150" rx="4" fill="{p["d"]}"/>'
        + solid("M110 250 L440 232 V398 L110 380 Z", p["c"])
        + f'<path d="M440 232 L482 286 V344 L440 398 Z" fill="{p["m"]}"/>'
        + f'<rect x="480" y="278" width="52" height="74" rx="9" fill="{p["d"]}"/>'
        + label(275, 315, 280, 104, p["name"], p["unit"], p["d"], rx=10)
    )


# -------------------------------------------------------------- produce --

def rg(gid, light, base):
    return (
        f'<radialGradient id="{gid}" cx=".36" cy=".3" r=".85">'
        f'<stop offset="0" stop-color="{light}"/><stop offset="1" stop-color="{base}"/></radialGradient>'
    )


def leaf(x, y, ang, w, h, fill, rib=False):
    out = (
        f'<g transform="translate({x:.1f} {y:.1f}) rotate({ang:.1f})">'
        f'<path d="M0 0 Q{w} {-h * 0.5:.1f} 0 {-h} Q{-w} {-h * 0.5:.1f} 0 0Z" fill="{fill}"/>'
    )
    if rib:
        out += f'<path d="M0 0 V{-h * 0.92:.1f}" stroke="#fff" stroke-opacity=".45" stroke-width="3"/>'
    return out + "</g>"


def tomato(p):
    star = "".join(leaf(300, 190, a, 16, 70, "#2e8b3a") for a in (-150, -110, -70, 110, 70, 150, 180))
    return rg("g", "#ff7b6b", "#d62d20") + '<ellipse cx="300" cy="335" rx="172" ry="158" fill="url(#g)"/>' + star + '<rect x="294" y="150" width="12" height="46" rx="5" fill="#2e7d32"/>'


def apple(p):
    d = ("M300 205 C230 140 118 200 142 335 C162 450 250 500 300 468 "
         "C350 500 438 450 458 335 C482 200 370 140 300 205 Z")
    return rg("g", "#ff6b5e", "#c62828") + f'<path d="{d}" fill="url(#g)"/>' + '<path d="M300 208 Q296 160 316 130" stroke="#6d4c2a" stroke-width="11" fill="none" stroke-linecap="round"/>' + leaf(316, 150, 62, 26, 92, "#43a047", True)


def onion(p):
    d = "M300 150 C312 215 452 250 452 372 C452 470 380 520 300 520 C220 520 148 470 148 372 C148 250 288 215 300 150 Z"
    ribs = "".join(
        f'<path d="M300 170 C{300 + dx} 260 {300 + dx * 1.5:.0f} 420 300 516" stroke="#fff" stroke-opacity=".28" stroke-width="5" fill="none"/>'
        for dx in (-90, -40, 40, 90)
    )
    roots = "".join(f'<path d="M{300 + dx} 516 l{dx / 3:.0f} 22" stroke="#b9895a" stroke-width="4"/>' for dx in (-24, -8, 8, 24))
    return rg("g", "#d97aa9", "#9c2f63") + f'<path d="{d}" fill="url(#g)"/>' + ribs + roots


def potato(p):
    d = "M165 330 C150 240 250 180 340 200 C440 222 480 300 450 390 C425 470 310 490 235 460 C190 440 170 395 165 330 Z"
    dots = "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5" fill="#8d6a3b" opacity=".55"/>' for x, y in ((230, 300), (310, 255), (380, 330), (290, 400), (350, 420), (410, 280)))
    return rg("g", "#e6c58a", "#bd9455") + f'<path d="{d}" fill="url(#g)"/>' + dots


def banana(p):
    one = '<path d="M130 235 Q255 520 485 300 Q470 262 455 268 Q285 420 168 222 Z" fill="url(#g)" stroke="#c99a12" stroke-width="3"/><path d="M130 235 L150 205 L172 220 Z" fill="#6d4c2a"/>'
    return rg("g", "#ffe873", "#f2c21a") + f'<g transform="rotate(-14 300 320)">{one}</g><g transform="rotate(6 300 320) translate(6 -34)">{one}</g>'


def papaya(p):
    seeds = "".join(
        f'<ellipse cx="{300 + 34 * math.cos(a) * (0.5 + (i % 3) * 0.25):.0f}" cy="{330 + 96 * math.sin(a) * (0.5 + (i % 3) * 0.25):.0f}" rx="7" ry="9" fill="#2b211d"/>'
        for i, a in enumerate(x * 0.5 for x in range(13))
    )
    return (
        '<ellipse cx="300" cy="330" rx="140" ry="200" fill="#5f9e3a"/>'
        '<ellipse cx="300" cy="330" rx="124" ry="184" fill="#ff9a3c"/>'
        '<ellipse cx="300" cy="330" rx="56" ry="124" fill="#e06a1a"/>' + seeds
    )


def pomegranate(p):
    crown = '<path d="M262 178 L250 120 L282 150 L300 112 L318 150 L350 120 L338 178 Z" fill="#a31c2c"/>'
    return rg("g", "#f0586a", "#b01e30") + crown + '<circle cx="300" cy="340" r="168" fill="url(#g)"/>'


def watermelon(p):
    seeds = "".join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="11" fill="#2a1b1b" transform="rotate({r} {x} {y})"/>' for x, y, r in ((215, 300, -20), (270, 350, -8), (330, 350, 8), (385, 300, 20), (300, 290, 0), (245, 255, -14), (355, 255, 14)))
    return (
        '<path d="M100 235 A200 200 0 0 0 500 235 Z" fill="#2e7d32"/>'
        '<path d="M118 235 A182 182 0 0 0 482 235 Z" fill="#e8f5d6"/>'
        '<path d="M134 235 A166 166 0 0 0 466 235 Z" fill="#f0465a"/>' + seeds
    )


def avocado(p):
    d = "M300 130 C360 130 380 215 418 300 C470 420 400 520 300 520 C200 520 130 420 182 300 C220 215 240 130 300 130 Z"
    return (
        f'<path d="{d}" fill="#3d5a22"/>'
        f'<path d="{d}" fill="#c9dc74" transform="translate(300 330) scale(.88) translate(-300 -330)"/>'
        f'<path d="{d}" fill="#eef2a6" transform="translate(300 345) scale(.62) translate(-300 -330)"/>'
        + rg("g", "#b07a45", "#7a4a22") + '<circle cx="300" cy="392" r="62" fill="url(#g)"/>'
    )


def dragon_fruit(p):
    scales = "".join(leaf(300 + 150 * math.sin(math.radians(a)), 335 - 185 * math.cos(math.radians(a)), a, 26, 78, "#7cb342") for a in range(0, 360, 36))
    inner = "".join(leaf(300 + 86 * math.sin(math.radians(a)), 345 - 108 * math.cos(math.radians(a)), a, 20, 56, "#9ccc65") for a in (-50, 20, 95, 160, 235))
    return rg("g", "#f56fb0", "#d81b76") + scales + '<ellipse cx="300" cy="335" rx="150" ry="185" fill="url(#g)"/>' + inner


def kiwi(p):
    seeds = "".join(
        f'<ellipse cx="{330 + 62 * math.cos(math.radians(a)):.0f}" cy="{365 + 62 * math.sin(math.radians(a)):.0f}" rx="4" ry="9" fill="#1f1a14" transform="rotate({a + 90} {330 + 62 * math.cos(math.radians(a)):.0f} {365 + 62 * math.sin(math.radians(a)):.0f})"/>'
        for a in range(0, 360, 24)
    )
    return (
        rg("g", "#a98556", "#7b5a34") + '<ellipse cx="245" cy="290" rx="150" ry="125" fill="url(#g)" transform="rotate(-20 245 290)"/>'
        '<circle cx="330" cy="365" r="140" fill="#7b5a34"/><circle cx="330" cy="365" r="128" fill="#8bc34a"/>'
        '<circle cx="330" cy="365" r="96" fill="#aed581"/>' + seeds + '<circle cx="330" cy="365" r="34" fill="#f4f6d8"/>'
    )


def bell_pepper(p):
    lobes = "".join(f'<rect x="{x}" y="205" width="150" height="300" rx="72" fill="url(#g)"/>' for x in (140, 225, 310))
    return rg("g", "#ff6a55", "#d32f2f") + lobes + '<path d="M270 215 Q300 190 330 215 L318 232 H282 Z" fill="#2e7d32"/><path d="M300 205 Q292 160 320 128" stroke="#388e3c" stroke-width="20" fill="none" stroke-linecap="round"/>'


def broccoli(p):
    blobs = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' for x, y, r, c in (
        (205, 290, 78, "#2e7d32"), (395, 290, 78, "#2e7d32"), (300, 225, 92, "#388e3c"), (250, 320, 70, "#43a047"),
        (350, 320, 70, "#43a047"), (300, 300, 74, "#4caf50"), (230, 225, 56, "#43a047"), (372, 228, 56, "#43a047")))
    return '<path d="M262 350 H338 L352 520 Q300 540 248 520 Z" fill="#9ccc65"/><path d="M262 360 L205 320 M338 360 L395 320" stroke="#8bc34a" stroke-width="26" stroke-linecap="round"/>' + blobs


def cauliflower(p):
    leaves = "".join(leaf(300 + dx, 500, ang, 62, 250, c, True) for dx, ang, c in ((-70, -42, "#66bb6a"), (70, 42, "#66bb6a"), (-30, -18, "#81c784"), (30, 18, "#81c784")))
    blobs = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' for x, y, r, c in (
        (220, 330, 70, "#ece6d3"), (380, 330, 70, "#ece6d3"), (300, 270, 82, "#f4efdf"), (255, 360, 66, "#f7f3e6"),
        (345, 360, 66, "#f7f3e6"), (300, 345, 70, "#fbf8ee"), (240, 275, 50, "#f4efdf"), (360, 275, 50, "#f4efdf")))
    return leaves + blobs + '<path d="M150 470 Q300 560 450 470 Q300 500 150 470Z" fill="#4caf50"/>'


def zucchini(p):
    one = '<rect x="110" y="270" width="380" height="92" rx="46" fill="url(#g)"/><rect x="92" y="296" width="34" height="40" rx="8" fill="#8d6e3a"/>' + "".join(f'<ellipse cx="{x}" cy="{y}" rx="10" ry="4" fill="#c5e1a5" opacity=".6"/>' for x, y in ((190, 300), (260, 335), (330, 298), (400, 332), (440, 305)))
    return rg("g", "#5a9a3c", "#2f6b22") + f'<g transform="rotate(-28 300 316)">{one}</g><g transform="rotate(-8 300 316) translate(10 86)">{one}</g>'


def brinjal(p):
    d = "M300 190 C372 190 410 300 410 390 C410 470 362 525 300 525 C238 525 190 470 190 390 C190 300 228 190 300 190 Z"
    cap = "".join(leaf(300, 196, a, 30, 96, "#3f8a3a") for a in (150, 180, 210, 118, 242))
    return rg("g", "#8a4fb5", "#4a2470") + f'<g transform="rotate(18 300 340)"><path d="{d}" fill="url(#g)"/>{cap}<rect x="291" y="128" width="18" height="72" rx="8" fill="#2e7d32"/></g>'


def carrot(p):
    one = ('<path d="M300 520 C272 430 232 300 244 220 Q300 176 356 220 C368 300 328 430 300 520 Z" fill="url(#g)"/>'
           + "".join(f'<path d="M{262 + i * 5} {250 + i * 52} h{46 - i * 7}" stroke="#c75a12" stroke-width="4" stroke-linecap="round" opacity=".6"/>' for i in range(4))
           + "".join(leaf(300, 210, a, 18, 110, c) for a, c in ((-32, "#43a047"), (0, "#2e7d32"), (32, "#43a047"), (-16, "#66bb6a"), (16, "#66bb6a"))))
    return rg("g", "#ffa64d", "#ef6c00") + f'<g transform="rotate(-24 300 330) translate(-50 10)">{one}</g><g transform="rotate(22 300 330) translate(55 10)">{one}</g>'


def bunch(kind):
    cfg = {
        "coriander": (11, 330, "#43a047", "#66bb6a"),
        "curry": (5, 350, "#2e7d32", "#388e3c"),
        "methi": (9, 315, "#558b2f", "#7cb342"),
        "spinach": (5, 300, "#2e7d32", "#43a047"),
    }[kind]
    n, length, c1, c2 = cfg
    stems, leaves = [], []
    for i in range(n):
        ang = -38 + 76 * i / (n - 1)
        rad = math.radians(ang)
        fill = c1 if i % 2 else c2

        def pt(t):
            return 300 + length * t * math.sin(rad), 505 - length * t * math.cos(rad)

        tx, ty = pt(1)
        stems.append(f'<path d="M300 505 L{tx:.0f} {ty:.0f}" stroke="#7cb342" stroke-width="{9 if kind == "spinach" else 5}" stroke-linecap="round"/>')
        if kind == "coriander":
            for da in (-70, -35, 0, 35, 70):
                leaves.append(leaf(tx, ty + 6, ang + da, 22, 46, fill))
            mx, my = pt(0.66)
            leaves.append(leaf(mx, my, ang - 60, 16, 36, fill) + leaf(mx, my, ang + 60, 16, 36, fill))
        elif kind == "curry":
            for j in range(7):
                mx, my = pt(0.32 + j * 0.105)
                leaves.append(leaf(mx, my, ang - 58, 13, 64, fill, True) + leaf(mx, my, ang + 58, 13, 64, fill, True))
            leaves.append(leaf(tx, ty, ang, 13, 64, fill, True))
        elif kind == "methi":
            for t in (1, 0.72):
                mx, my = pt(t)
                for da in (-50, 0, 50):
                    leaves.append(leaf(mx, my, ang + da, 17, 44, fill))
        else:
            mx, my = pt(0.4)
            leaves.append(leaf(mx, my, ang, 58, 210, fill, True))
    return "".join(stems) + "".join(leaves) + '<rect x="262" y="446" width="76" height="24" rx="8" fill="#c8a15a"/>'


def eggs(p):
    dozen = "12" in p["unit"]
    cols, rows = (4, 3) if dozen else (3, 2)
    w = 92 if dozen else 118
    x0 = 300 - cols * w / 2
    y0 = 330 - rows * w / 2
    cells = "".join(
        f'<ellipse cx="{x0 + w * (c + .5):.0f}" cy="{y0 + w * (r + .5):.0f}" rx="{w * .34:.0f}" ry="{w * .42:.0f}" fill="url(#g)"/>'
        for r in range(rows) for c in range(cols)
    )
    return rg("g", "#fff6e6", "#e9c9a0") + f'<rect x="{x0 - 22:.0f}" y="{y0 - 22:.0f}" width="{cols * w + 44:.0f}" height="{rows * w + 44:.0f}" rx="26" fill="#b9a58c"/><rect x="{x0 - 8:.0f}" y="{y0 - 8:.0f}" width="{cols * w + 16:.0f}" height="{rows * w + 16:.0f}" rx="18" fill="#cdbba3"/>' + cells


PRODUCE = [
    (r"tomato", tomato, 6), (r"apple", apple, 0), (r"onion", onion, 325), (r"potato", potato, 38),
    (r"banana", banana, 50), (r"papaya", papaya, 28), (r"pomegranate", pomegranate, 350),
    (r"watermelon", watermelon, 130), (r"avocado", avocado, 80), (r"dragon", dragon_fruit, 330),
    (r"kiwi", kiwi, 85), (r"pepper|capsicum", bell_pepper, 5), (r"broccoli", broccoli, 125),
    (r"cauliflower", cauliflower, 110), (r"zucchini", zucchini, 105), (r"brinjal|eggplant", brinjal, 275),
    (r"carrot", carrot, 28), (r"coriander leaves", lambda p: bunch("coriander"), 120),
    (r"curry leaves", lambda p: bunch("curry"), 130), (r"fenugreek|methi", lambda p: bunch("methi"), 95),
    (r"spinach|palak", lambda p: bunch("spinach"), 135), (r"\beggs?\b", eggs, 35),
]

# category -> (shape, hue, saturation)
CATEGORY = {
    "Air Fresheners": ("spray", 265, 45), "Atta & Flour": ("pouch", 38, 70), "Baby Care Products": ("flip", 340, 60),
    "Baby Food": ("box", 45, 80), "Baby Hygiene": ("bar", 185, 55), "Batter": ("pouch", 205, 45),
    "Biscuits": ("bar", 28, 75), "Body Care": ("flip", 215, 60), "Bread": ("bar", 32, 60),
    "Breakfast Items": ("box", 18, 75), "Butter": ("bar", 46, 85), "Cheese": ("box", 42, 85),
    "Chips": ("pouch", 50, 85), "Chocolates": ("bar", 275, 50), "Coffee": ("jar", 20, 55),
    "Conditioner": ("flip", 300, 50), "Curd": ("tub", 205, 65), "Dal & Pulses": ("pouch", 42, 75),
    "Detergents": ("pouch", 215, 75), "Diapers": ("pouch", 190, 60), "Dishwashers": ("flip", 95, 65),
    "Dry Fruits": ("pouch", 25, 55), "Edible Oil": ("oil", 110, 55), "Energy Drinks": ("can", 220, 70),
    "Floor Cleaners": ("flip", 200, 70), "Frozen Foods": ("box", 200, 70), "Ghee": ("jar", 44, 80),
    "Grooming": ("box", 225, 55), "Household Essentials": ("box", 160, 35), "Instant Noodles": ("pouch", 48, 90),
    "Jaggery": ("pouch", 26, 60), "Juices": ("carton", 30, 85), "Ketchup": ("flip", 4, 80),
    "Kitchen Essentials": ("bar", 210, 20), "Mayonnaise": ("jar", 52, 60), "Milk": ("pouch", 212, 70),
    "Mosquito Repellents": ("box", 140, 60), "Namkeens": ("pouch", 14, 80), "Nuts": ("pouch", 30, 50),
    "Paneer": ("bar", 200, 55), "Party Supplies": ("pouch", 320, 70), "Pasta": ("pouch", 40, 85),
    "Pooja Items": ("box", 18, 80), "Powdered Spices": ("box", 12, 80), "Ready-to-Cook": ("box", 28, 75),
    "Ready-to-Eat": ("box", 155, 55), "Rice": ("pouch", 150, 45), "Salt": ("pouch", 205, 70),
    "Sauces": ("flip", 8, 80), "Seeds": ("pouch", 90, 40), "Shampoo": ("flip", 190, 65),
    "Soaps": ("bar", 170, 55), "Soft Drinks": ("pet", 0, 80), "Stationery": ("box", 230, 60),
    "Sugar": ("pouch", 200, 35), "Surface Cleaners": ("flip", 175, 70), "Sweets": ("box", 330, 60),
    "Tea": ("box", 0, 70), "Toilet Cleaners": ("flip", 222, 80), "Toothbrush": ("box", 195, 70),
    "Toothpaste": ("tube", 0, 75), "Whole Spices": ("pouch", 22, 65),
}

# (name pattern, overrides) - first match wins
OVERRIDES = [
    (r"turmeric", {"hue": 44}), (r"chilli", {"hue": 2}), (r"coriander powder", {"hue": 95}),
    (r"besan", {"hue": 48}), (r"maida|rava \(", {"hue": 205, "sat": 30}), (r"sprite", {"hue": 130, "body": "#57b55a"}),
    (r"pepsi", {"hue": 220}), (r"mustard oil", {"body": "#d99a1c", "hue": 45}), (r"groundnut", {"body": "#f0b93a", "hue": 28}),
    (r"saffola", {"hue": 20}), (r"rice bran", {"hue": 60}), (r"ghee", {"body": "#f6cf52"}),
    (r"mayonnaise", {"body": "#fbf4dc"}), (r"petroleum jelly", {"shape": "jar", "body": "#f6e9a9", "hue": 215}),
    (r"baby powder", {"hue": 200}), (r"dishwash bar", {"shape": "bar"}), (r"milk", {"hue": 212}),
    (r"orange", {"hue": 30}), (r"mixed fruit", {"hue": 350}), (r"corn flakes", {"hue": 48}), (r"oats", {"hue": 205}),
    (r"moong", {"hue": 75}), (r"masoor", {"hue": 14}), (r"urad", {"hue": 220, "sat": 20}),
    (r"rajma", {"hue": 355, "sat": 55}), (r"kabuli", {"hue": 40, "sat": 45}),
    (r"good day", {"hue": 40}), (r"oreo", {"hue": 222}), (r"kitkat", {"hue": 2}), (r"dove", {"hue": 215, "sat": 35}),
    (r"lifebuoy", {"hue": 2}), (r"pears", {"hue": 36}), (r"tide", {"hue": 28}), (r"ariel", {"hue": 150}),
    (r"lite", {"hue": 150}), (r"rock salt", {"hue": 345, "sat": 40}), (r"bru", {"hue": 130, "sat": 40}),
    (r"society", {"hue": 30}), (r"tata tea", {"hue": 135, "sat": 55}), (r"pepsodent", {"hue": 215}),
    (r"head & shoulders", {"hue": 222}), (r"kurkure", {"hue": 22}), (r"bingo", {"hue": 320}),
    (r"moong dal", {"hue": 75}), (r"soan papdi", {"hue": 40}), (r"camphor", {"hue": 200, "sat": 35}),
    (r"jaggery block", {"shape": "box"}), (r"vermicelli", {"hue": 30}), (r"top ramen", {"hue": 0}),
    (r"heritage", {"hue": 140}), (r"gold", {"hue": 42}),
]

SHAPES = {
    "pouch": pouch, "oil": oil_bottle, "pet": pet_bottle, "flip": flip_bottle, "jar": jar, "carton": carton,
    "box": box, "can": can, "spray": lambda p: can(p, True), "tub": tub, "bar": bar, "tube": tube,
}


def art(name, category, unit):
    """Returns (svg body, hue) for a product."""
    lower = name.lower()
    # Only fresh items get a produce drawing; "Black Pepper" or "Tomato
    # Ketchup" are packaged goods and must fall through to a pack shape.
    fresh = re.search(r"fruit|vegetable|egg", category.lower()) is not None
    for pattern, fn, hue in PRODUCE:
        if fresh and re.search(pattern, lower):
            return fn({"name": name, "unit": unit}), hue
    shape, hue, sat = CATEGORY.get(category, ("box", 150, 50))
    jitter = int(hashlib.md5(name.encode()).hexdigest()[:2], 16) % 21 - 10
    opts = {}
    for pattern, override in OVERRIDES:
        if re.search(pattern, lower):
            opts = override
            jitter = 0
            break
    shape = opts.get("shape", shape)
    hue = opts.get("hue", hue + jitter)
    sat = opts.get("sat", sat)
    p = {
        "name": name, "unit": unit,
        "c": hsl(hue, sat, 44), "d": hsl(hue, min(100, sat + 5), 27),
        "m": hsl(hue, sat, 60), "l": hsl(hue, sat * 0.7, 90),
    }
    if "body" in opts:
        p["body"] = opts["body"]
    return SHAPES[shape](p), hue


DEFS = (
    '<defs><linearGradient id="sheen" x1="0" x2="1" y1="0" y2="0">'
    '<stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/>'
    '<stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs>'
)


def product_svg(name, category, unit):
    body, hue = art(name, category, unit)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">'
        f'{DEFS}<rect width="600" height="600" fill="#fff"/>'
        f'<circle cx="300" cy="320" r="262" fill="{hsl(hue, 55, 95)}"/>'
        '<ellipse cx="300" cy="548" rx="170" ry="14" fill="#000" opacity=".10"/>'
        f"{body}</svg>"
    )


def category_svg(name, sample):
    body, hue = art(sample["name"], name, sample["unit"])
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">'
        f'{DEFS}<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{hsl(hue, 60, 94)}"/>'
        f'<stop offset="1" stop-color="{hsl(hue + 25, 55, 84)}"/></linearGradient>'
        '<rect width="800" height="600" fill="url(#bg)"/>'
        f'<circle cx="400" cy="310" r="250" fill="#fff" opacity=".55"/>'
        f'<g transform="translate(118 18) scale(.94)"><ellipse cx="300" cy="548" rx="170" ry="14" fill="#000" opacity=".10"/>{body}</g></svg>'
    )


def s(item, key):
    return item.get(key, {}).get("S", "")


def main():
    products_path, categories_path, out = sys.argv[1:4]
    products = json.load(open(products_path))["Items"]
    categories = json.load(open(categories_path))["Items"]
    os.makedirs(f"{out}/products", exist_ok=True)
    os.makedirs(f"{out}/categories", exist_ok=True)
    manifest = {"products": [], "categories": []}

    by_category = {}
    for item in sorted(products, key=lambda i: s(i, "productName")):
        by_category.setdefault(s(item, "categoryId"), []).append(item)
        if s(item, "imageUrl"):
            continue  # never overwrite a photo the admin already uploaded
        slug = s(item, "slug")
        with open(f"{out}/products/{slug}.svg", "w") as fh:
            fh.write(product_svg(s(item, "productName"), s(item, "categoryName"), s(item, "unit")))
        manifest["products"].append({"id": s(item, "productId"), "slug": slug, "name": s(item, "productName")})

    for item in categories:
        if s(item, "imageUrl"):
            continue
        members = by_category.get(s(item, "categoryId"), [])
        sample = (
            {"name": s(members[0], "productName"), "unit": s(members[0], "unit")}
            if members else {"name": s(item, "name"), "unit": ""}
        )
        slug = s(item, "slug")
        with open(f"{out}/categories/{slug}.svg", "w") as fh:
            fh.write(category_svg(s(item, "name"), sample))
        manifest["categories"].append({"id": s(item, "categoryId"), "slug": slug, "name": s(item, "name")})

    json.dump(manifest, open(f"{out}/manifest.json", "w"), indent=1)
    print(f'{len(manifest["products"])} product images, {len(manifest["categories"])} category images -> {out}')


if __name__ == "__main__":
    main()
