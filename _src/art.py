# -*- coding: utf-8 -*-
"""Flat SVG product illustrations (no ids/gradients, so they are safe to inline many times)."""
from html import escape

def svg(body, vb="0 0 200 200", label=""):
    return f'<svg viewBox="{vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{escape(label)}">{body}</svg>'

def shadow(cx=100, cy=172, rx=70, ry=8):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#000" opacity=".22"/>'

import json as _json, os as _os
_L = _json.load(open(_os.path.join(_os.path.dirname(__file__), "..", "assets", "lfr", "lfr.json")))
_K = 0.92; _T = _L["tex"]
def _pt(x, y, ox=100, oy=None, k=_K, mirror=True):
    oy = 100 - (_T["ymax"] - _T["ymin"]) * k / 2 if oy is None else oy
    return (round(ox - x * k, 1) if mirror else round(ox + x * k, 1), round(oy + (_T["ymax"] - y) * k, 1))
def _outline(fill, stroke="none", sw=0, **kw):
    return '<path d="M' + " L".join("%s %s" % _pt(x, y, **kw) for x, y in _L["outline"]) + f'Z" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>'

def array_art():
    """Component side of the v8 board, traced from the real board outline."""
    s = shadow(100, 176, 86, 6) + _outline("#1b6b2e")
    for (x, y) in _L["r330"]:
        cx, cy = _pt(x, y); s += f'<rect x="{cx-3}" y="{cy-1.1}" width="6" height="2.2" rx="1" fill="#d9c39b"/><rect x="{cx-1.6}" y="{cy-1.1}" width=".6" height="2.2" fill="#e8731f"/><rect x="{cx-.6}" y="{cy-1.1}" width=".6" height="2.2" fill="#e8731f"/>'
    for (x, y) in _L["sensors"]:
        cx, cy = _pt(x, y); s += f'<rect x="{cx-2.8}" y="{cy-4.8}" width="5.6" height="9.6" rx=".6" fill="#0b0b0c" stroke="#e9e9e9" stroke-width=".35"/><circle cx="{cx}" cy="{cy-2.3}" r="1.7" fill="#6fb6ff"/><circle cx="{cx}" cy="{cy+2.3}" r="1.7" fill="#1e1e22"/>'
    mx, my = _pt(*_L["module"]); s += f'<rect x="{mx-18.7}" y="{my-8.2}" width="37.4" height="16.4" rx="1" fill="#1d52b8"/><rect x="{mx-4}" y="{my-2.4}" width="8" height="4.8" fill="#151515"/>'
    qx, qy = _pt(0, 150); s += f'<rect x="{qx-6.5}" y="{qy-6.5}" width="13" height="13" fill="#f2f2f2"/><rect x="{qx-5}" y="{qy-5}" width="3" height="3" fill="#1b6b2e"/><rect x="{qx+2}" y="{qy-5}" width="3" height="3" fill="#1b6b2e"/><rect x="{qx-5}" y="{qy+2}" width="3" height="3" fill="#1b6b2e"/>'
    tx, ty = _pt(0, 107); s += f'<text x="{tx}" y="{ty}" text-anchor="middle" font-family="Space Grotesk,Arial" font-weight="700" font-size="6.5" fill="#fff">XENO MINDS</text>'
    lx, ly = _pt(*_L["led"]); s += f'<circle cx="{lx}" cy="{ly}" r="2.2" fill="#e0262b"/>'
    return s

def cover_art():
    s = shadow(100, 176, 86, 6) + _outline("#2c2c31", "#ffc400", 1.2, mirror=False)
    tx, ty = _pt(0, 197, mirror=False); s += f'<text x="{tx}" y="{ty+4}" text-anchor="middle" font-family="Space Grotesk,Arial Black,Arial" font-weight="700" font-size="15" fill="#ffc400">XENOMINDS</text>'
    sx, sy = _pt(0, 150, mirror=False); s += f'<text transform="translate({sx+2} {sy}) rotate(-90)" text-anchor="middle" font-family="Inter,Arial" font-weight="700" font-size="5" fill="#ffc400">16-CH IR ARRAY</text>'
    return s

def robot_art():
    k = .62; oy = 14
    s = shadow(100, 186, 70, 6) + _outline("#2c2c31", "#ffc400", .9, k=k, oy=oy, mirror=False)
    by = lambda y: oy + (_T["ymax"] - y) * k
    s += f'<rect x="{100-51*k*1.0}" y="{by(126)}" width="{102*k}" height="{(126+17)*k}" rx="4" fill="#3a3a40"/>'
    s += f'<rect x="{100-82*k}" y="{by(80)}" width="{164*k}" height="{97*k}" rx="5" fill="#33333a" stroke="#4a4a52" stroke-width=".8"/>'
    s += f'<rect x="{100-36*k}" y="{by(20)}" width="{73*k}" height="{35*k}" rx="3" fill="#2b5fd0"/><rect x="{100-13*k}" y="{by(55)}" width="{27*k}" height="{27*k}" rx="2" fill="#0a0a0a"/>'
    for sx in (-1, 1):
        s += f'<rect x="{100+sx*92*k-9*k}" y="{by(37.6)}" width="{18*k}" height="{75*k}" rx="4" fill="#0d0d0f" stroke="#5a5a62" stroke-width="1"/>'
    s += f'<text x="100" y="{by(197)+3}" text-anchor="middle" font-family="Space Grotesk,Arial Black,Arial" font-weight="700" font-size="9" fill="#ffc400">XENOMINDS</text>'
    s += f'<text x="100" y="{by(72)}" text-anchor="middle" font-family="Space Grotesk,Arial" font-weight="700" font-size="6" fill="#ffc400">XENOMINDS</text>'
    return s

def motor_art():
    s = shadow(100, 160, 74, 8)
    s += '<rect x="30" y="74" width="78" height="54" rx="8" fill="#b8bcc2"/><rect x="30" y="74" width="78" height="14" rx="7" fill="#d9dce0"/><rect x="30" y="116" width="78" height="12" rx="6" fill="#8e9298"/>'
    s += '<rect x="106" y="70" width="44" height="62" rx="5" fill="#c9a04a"/><rect x="106" y="70" width="44" height="12" rx="5" fill="#e0bd6a"/><rect x="118" y="70" width="3" height="62" fill="#a37f33"/><rect x="134" y="70" width="3" height="62" fill="#a37f33"/>'
    s += '<rect x="150" y="96" width="26" height="10" rx="2" fill="#9ea2a8"/><rect x="164" y="96" width="12" height="5" fill="#c4c7cc"/>'
    s += '<rect x="18" y="88" width="14" height="6" rx="2" fill="#c33"/><rect x="18" y="106" width="14" height="6" rx="2" fill="#222"/>'
    s += '<text x="69" y="106" text-anchor="middle" font-family="Inter,Arial" font-weight="700" font-size="9" fill="#555">12V 500RPM</text>'
    return s

def tcrt_art():
    s = shadow(100, 176, 50, 7)
    for k in range(4):
        x = 74 + (k % 2) * 40
        s += f'<rect x="{x}" y="112" width="5" height="58" fill="#cfd1d4"/>'
    s += '<rect x="54" y="58" width="92" height="58" rx="5" fill="#141416"/><rect x="54" y="58" width="92" height="8" rx="4" fill="#26262a"/>'
    s += '<circle cx="78" cy="62" r="18" fill="#0d0d0f"/><circle cx="122" cy="62" r="18" fill="#0d0d0f"/><rect x="96" y="44" width="8" height="30" fill="#141416"/>'
    s += '<circle cx="78" cy="58" r="13" fill="#6fb6ff"/><circle cx="74" cy="53" r="4" fill="#fff" opacity=".75"/><circle cx="78" cy="60" r="3" fill="#b06bff" opacity=".7"/>'
    s += '<circle cx="122" cy="58" r="13" fill="#050505"/><circle cx="118" cy="53" r="3.5" fill="#fff" opacity=".35"/>'
    s += '<text x="100" y="100" text-anchor="middle" font-family="Inter,Arial" font-weight="600" font-size="9" fill="#777">TCRT5000L</text>'
    return s

def pcb_board(x, y, w, h, color, pins_top=0, pins_bot=0):
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{color}"/>'
    for i in range(pins_top):
        s += f'<circle cx="{x+8+i*(w-16)/max(1,pins_top-1)}" cy="{y+8}" r="2.6" fill="#d9dbe0"/>'
    for i in range(pins_bot):
        s += f'<circle cx="{x+8+i*(w-16)/max(1,pins_bot-1)}" cy="{y+h-8}" r="2.6" fill="#d9dbe0"/>'
    return s

def mux_art():
    return shadow(100, 156, 80, 7) + pcb_board(22, 62, 156, 78, "#1d52b8", 16, 8) + '<rect x="78" y="84" width="44" height="30" rx="2" fill="#151515"/>' + ''.join(f'<rect x="{80+i*3.6}" y="80" width="1.8" height="4" fill="#bbb"/><rect x="{80+i*3.6}" y="114" width="1.8" height="4" fill="#bbb"/>' for i in range(12)) + '<text x="100" y="102" text-anchor="middle" font-family="Arial" font-size="5" fill="#888">CD74HC4067</text><text x="40" y="128" font-family="Inter,Arial" font-weight="700" font-size="8" fill="#fff">HW-178</text>'

def esp32_art():
    return shadow(100, 170, 50, 7) + pcb_board(56, 24, 88, 140, "#1b1b1e", 0, 0) + ''.join(f'<circle cx="62" cy="{40+i*8.4}" r="2.4" fill="#d9dbe0"/><circle cx="138" cy="{40+i*8.4}" r="2.4" fill="#d9dbe0"/>' for i in range(15)) + '<rect x="74" y="30" width="52" height="58" rx="3" fill="#c3c6cb"/><rect x="78" y="34" width="44" height="50" rx="2" fill="#d6d9dd"/><text x="100" y="62" text-anchor="middle" font-family="Inter,Arial" font-weight="700" font-size="9" fill="#666">ESP32</text><rect x="86" y="150" width="28" height="12" rx="2" fill="#9ea2a8"/><rect x="78" y="104" width="18" height="18" fill="#111"/>'

def nano_art():
    return shadow(100, 168, 40, 6) + pcb_board(66, 30, 68, 132, "#1659a8") + ''.join(f'<circle cx="72" cy="{44+i*7.8}" r="2.2" fill="#e0c060"/><circle cx="128" cy="{44+i*7.8}" r="2.2" fill="#e0c060"/>' for i in range(15)) + '<rect x="86" y="86" width="28" height="28" rx="1" fill="#111" transform="rotate(45 100 100)"/><rect x="88" y="148" width="24" height="12" rx="2" fill="#a8acb2"/><text x="100" y="140" text-anchor="middle" font-family="Inter,Arial" font-weight="700" font-size="8" fill="#fff">NANO</text>'

def driver_art():
    return shadow(100, 150, 56, 6) + pcb_board(46, 62, 108, 74, "#b52525", 8, 8) + '<rect x="84" y="84" width="32" height="30" rx="2" fill="#151515"/><text x="100" y="102" text-anchor="middle" font-family="Arial" font-size="5.2" fill="#999">TB6612FNG</text>'

def ultra_art():
    s = shadow(100, 156, 70, 7) + pcb_board(30, 66, 140, 70, "#1d52b8")
    for cx in (68, 132):
        s += f'<circle cx="{cx}" cy="100" r="28" fill="#c3c6cb"/><circle cx="{cx}" cy="100" r="22" fill="#2a2a2e"/>' + ''.join(f'<circle cx="{cx-12+a*6}" cy="{100-12+b*6}" r="1.4" fill="#555"/>' for a in range(5) for b in range(5))
    s += '<rect x="90" y="70" width="20" height="10" rx="1" fill="#e9c46a"/><text x="100" y="128" text-anchor="middle" font-family="Inter,Arial" font-weight="700" font-size="7" fill="#fff">HC-SR04</text>'
    return s

def wires_art():
    cols = ["#e63946","#f4a261","#e9c46a","#2a9d8f","#457b9d","#8338ec","#ff006e","#111","#ddd","#6a994e"]
    s = shadow(100, 170, 70, 7)
    for i, c in enumerate(cols):
        y = 52 + i * 9
        s += f'<path d="M28 {y} C 80 {y-30}, 120 {y+40}, 172 {y}" stroke="{c}" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="18" y="{y-4}" width="12" height="8" rx="1.5" fill="#111"/><rect x="170" y="{y-4}" width="12" height="8" rx="1.5" fill="#111"/>'
    return s

def printer_art():
    return shadow(100, 176, 70, 7) + '<rect x="38" y="24" width="10" height="146" rx="3" fill="#2b2b30"/><rect x="152" y="24" width="10" height="146" rx="3" fill="#2b2b30"/><rect x="38" y="24" width="124" height="10" rx="3" fill="#2b2b30"/><rect x="48" y="62" width="104" height="7" rx="3" fill="#3c3c42"/><rect x="90" y="54" width="22" height="26" rx="3" fill="#ffd400"/><path d="M98 80 h6 l-3 8z" fill="#c9a04a"/><rect x="48" y="150" width="104" height="8" rx="2" fill="#3c3c42"/><path d="M80 150 v-34 a21 21 0 0 1 42 0 v34z" fill="#ffd400" opacity=".95"/><path d="M80 120 h42 M80 128 h42 M80 136 h42 M80 144 h42" stroke="#e0b800" stroke-width="1.2"/>'

def keychain_art(color="#ff7aa8", text="Name"):
    dark = color in ("#26262a",)
    fg = "#fff" if dark else "#3b1f2b"
    return (shadow(100, 170, 64, 7) + f'<circle cx="100" cy="40" r="20" fill="none" stroke="#c9ccd1" stroke-width="5"/><rect x="96" y="56" width="8" height="16" rx="3" fill="#b4b7bc"/>'
            f'<rect x="30" y="68" width="140" height="74" rx="37" fill="{color}"/><rect x="30" y="68" width="140" height="74" rx="37" fill="#fff" opacity=".18" transform="translate(4 -4) scale(.96)"/>'
            f'<circle cx="100" cy="78" r="5" fill="#fff" opacity=".9"/><text x="100" y="118" text-anchor="middle" font-family="Space Grotesk,Arial Black,Arial" font-weight="700" font-size="30" fill="{fg}">{escape(text)}</text>')

def couple_art(color="#ff7aa8"):
    c2 = {"#ff7aa8": "#b9a3ff", "#ffd23f": "#7fe0c3", "#26262a": "#f4f4f2"}.get(color, "#b9a3ff")
    return (shadow(100, 172, 70, 7) + '<circle cx="62" cy="36" r="14" fill="none" stroke="#c9ccd1" stroke-width="4"/><circle cx="138" cy="36" r="14" fill="none" stroke="#c9ccd1" stroke-width="4"/>'
            f'<path d="M100 160 L40 98 a30 30 0 0 1 60 -40z" fill="{color}"/><path d="M100 160 L160 98 a30 30 0 0 0 -60 -40z" fill="{c2}"/>'
            '<path d="M100 58 l-6 18 8 10 -6 16 6 14" stroke="#fff" stroke-width="3" fill="none"/>')

def plate_art(color="#f4f4f2"):
    fg = "#fff" if color == "#26262a" else "#3b1f2b"
    return (shadow(100, 158, 84, 8) + f'<path d="M22 150 L40 70 H160 L178 150z" fill="{color}"/><path d="M22 150 L40 70 H160 L178 150z" fill="#000" opacity=".06"/><rect x="22" y="146" width="156" height="10" rx="2" fill="{color}"/>'
            f'<text x="100" y="114" text-anchor="middle" font-family="Space Grotesk,Arial" font-weight="700" font-size="26" fill="{fg}">Your Name</text><text x="100" y="134" text-anchor="middle" font-family="Inter,Arial" font-size="10" fill="{fg}" opacity=".7">Senior Teacher</text>')

def buddy_art(color="#ffd23f", kind="Cat"):
    ears = {"Cat": '<path d="M62 70 L70 34 L92 58z M138 70 L130 34 L108 58z" fill="C"/>',
            "Bunny": '<rect x="68" y="14" width="18" height="56" rx="9" fill="C"/><rect x="114" y="14" width="18" height="56" rx="9" fill="C"/><rect x="73" y="22" width="8" height="40" rx="4" fill="#fff" opacity=".5"/><rect x="119" y="22" width="8" height="40" rx="4" fill="#fff" opacity=".5"/>',
            "Bear": '<circle cx="66" cy="58" r="16" fill="C"/><circle cx="134" cy="58" r="16" fill="C"/>',
            "Dino": '<path d="M76 54 l8 -16 8 14 8 -16 8 16 8 -14 8 16z" fill="#5cc4a5"/>'}[kind].replace('"C"', f'"{color}"')
    return (shadow(100, 176, 52, 7) + ears + f'<ellipse cx="100" cy="146" rx="44" ry="30" fill="{color}"/><circle cx="100" cy="100" r="44" fill="{color}"/>'
            '<circle cx="84" cy="98" r="6" fill="#2a1a20"/><circle cx="116" cy="98" r="6" fill="#2a1a20"/><circle cx="86" cy="96" r="2" fill="#fff"/><circle cx="118" cy="96" r="2" fill="#fff"/>'
            '<ellipse cx="74" cy="112" rx="7" ry="4" fill="#ff5d8f" opacity=".45"/><ellipse cx="126" cy="112" rx="7" ry="4" fill="#ff5d8f" opacity=".45"/><path d="M94 112 q6 6 12 0" stroke="#2a1a20" stroke-width="3" fill="none" stroke-linecap="round"/>')

def keytag_art(color="#26262a"):
    fg = "#ffd23f" if color == "#26262a" else "#26262a"
    return (shadow(100, 172, 60, 7) + '<circle cx="100" cy="36" r="18" fill="none" stroke="#c9ccd1" stroke-width="5"/>'
            f'<rect x="44" y="56" width="112" height="104" rx="16" fill="{color}"/><circle cx="100" cy="70" r="5" fill="#fff" opacity=".8"/>'
            f'<circle cx="74" cy="118" r="13" fill="none" stroke="{fg}" stroke-width="5"/><circle cx="126" cy="118" r="13" fill="none" stroke="{fg}" stroke-width="5"/><path d="M74 118 L94 96 H112 L126 118 M94 96 L104 118" stroke="{fg}" stroke-width="5" fill="none" stroke-linejoin="round"/>'
            f'<text x="100" y="150" text-anchor="middle" font-family="Inter,Arial" font-weight="800" font-size="11" fill="{fg}">DHAKA-12</text>')

def giftbox_art():
    return (shadow(100, 178, 70, 8) + '<rect x="40" y="90" width="120" height="82" rx="6" fill="#ff5d8f"/><rect x="32" y="72" width="136" height="26" rx="6" fill="#ff7aa8"/><rect x="92" y="72" width="16" height="100" fill="#ffd23f"/>'
            '<path d="M100 72 C 70 40, 50 64, 100 72 C 150 64, 130 40, 100 72z" fill="#ffd23f"/><circle cx="64" cy="124" r="4" fill="#fff" opacity=".6"/><circle cx="136" cy="140" r="4" fill="#fff" opacity=".6"/><circle cx="128" cy="112" r="3" fill="#fff" opacity=".6"/>')

def eid_art():
    return (shadow(100, 178, 66, 8) + '<rect x="40" y="96" width="120" height="76" rx="6" fill="#1f7a5c"/><rect x="34" y="82" width="132" height="22" rx="6" fill="#28a07a"/>'
            '<circle cx="100" cy="46" r="30" fill="#ffd23f"/><circle cx="112" cy="40" r="26" fill="#fff3ea"/><path d="M140 40 l4 10 10 1 -8 7 3 10 -9 -6 -9 6 3 -10 -8 -7 10 -1z" fill="#ffd23f"/>'
            '<text x="100" y="146" text-anchor="middle" font-family="Space Grotesk,Arial" font-weight="700" font-size="20" fill="#ffd23f">EID</text>')

def bulk_art():
    cols = ["#ff7aa8", "#ffd23f", "#7fe0c3", "#b9a3ff", "#7cc4ff", "#ff7aa8", "#ffd23f", "#7fe0c3", "#b9a3ff"]
    s = shadow(100, 180, 76, 7)
    for i, c in enumerate(cols):
        x, y = 34 + (i % 3) * 46, 34 + (i // 3) * 46
        s += f'<rect x="{x}" y="{y+6}" width="40" height="34" rx="12" fill="{c}"/><circle cx="{x+20}" cy="{y+6}" r="5" fill="none" stroke="#c9ccd1" stroke-width="2"/><text x="{x+20}" y="{y+28}" text-anchor="middle" font-family="Arial Black,Arial" font-size="9" fill="#3b1f2b">LOGO</text>'
    return s

# ---- ready-made gift keychains (generic drawings; no characters) ----
def _strap(color="#26262a", x=118):
    return (f'<circle cx="92" cy="26" r="14" fill="none" stroke="#d8b04a" stroke-width="4"/>'
            f'<rect x="{x}" y="14" width="22" height="92" rx="9" fill="{color}" transform="rotate(14 {x+11} 60)"/><circle cx="{x+11}" cy="24" r="3.5" fill="#d8b04a" transform="rotate(14 {x+11} 60)"/>'
            '<path d="M92 40 v14" stroke="#d8b04a" stroke-width="3" stroke-dasharray="3 2"/>')

def figure_art(color="#ff8a2a"):
    return (shadow(100, 182, 46, 6) + _strap() +
            f'<rect x="76" y="108" width="48" height="44" rx="12" fill="{color}"/><rect x="80" y="148" width="16" height="26" rx="6" fill="#2b2b30"/><rect x="104" y="148" width="16" height="26" rx="6" fill="#2b2b30"/>'
            f'<rect x="62" y="112" width="16" height="30" rx="8" fill="{color}"/><rect x="122" y="112" width="16" height="30" rx="8" fill="{color}"/>'
            '<circle cx="100" cy="82" r="32" fill="#f6d2b4"/><path d="M68 78 a32 32 0 0 1 64 0 q-8 -6 -16 0 q-8 -8 -16 0 q-8 -8 -16 0 q-8 -6 -16 0z" fill="#3b2a24"/>'
            '<circle cx="89" cy="88" r="4" fill="#2a1a20"/><circle cx="111" cy="88" r="4" fill="#2a1a20"/><path d="M93 100 q7 5 14 0" stroke="#2a1a20" stroke-width="2.5" fill="none" stroke-linecap="round"/>')

def blockfig_art(color="#5cbf4a"):
    return (shadow(100, 182, 44, 6) + _strap("#5a5a60") +
            f'<rect x="72" y="52" width="56" height="56" rx="4" fill="{color}"/><rect x="72" y="52" width="56" height="56" rx="4" fill="#fff" opacity=".12"/>'
            '<rect x="82" y="70" width="12" height="12" fill="#2b2b30"/><rect x="106" y="70" width="12" height="12" fill="#2b2b30"/><rect x="94" y="88" width="12" height="10" fill="#2b2b30"/>'
            f'<rect x="80" y="108" width="40" height="40" fill="{color}" opacity=".85"/><rect x="80" y="148" width="18" height="24" fill="#3a5fb0"/><rect x="102" y="148" width="18" height="24" fill="#3a5fb0"/>')

def gamepad_art(color="#e63946"):
    dark = color in ("#26262a",)
    btn = "#fff" if dark else "#26262a"
    return (shadow(100, 170, 70, 7) + '<circle cx="100" cy="34" r="16" fill="none" stroke="#c9ccd1" stroke-width="4"/><path d="M100 50 v14" stroke="#c9ccd1" stroke-width="3" stroke-dasharray="3 2"/>'
            f'<path d="M58 72 h84 c18 0 26 16 30 40 c4 24 -2 40 -16 40 c-12 0 -18 -18 -30 -18 h-52 c-12 0 -18 18 -30 18 c-14 0 -20 -16 -16 -40 c4 -24 12 -40 30 -40z" fill="{color}"/>'
            '<rect x="84" y="80" width="32" height="20" rx="3" fill="#26262a"/>'
            f'<path d="M58 104 h20 M68 94 v20" stroke="{btn}" stroke-width="7" stroke-linecap="round"/>'
            '<circle cx="132" cy="96" r="5" fill="#4dd0c4"/><circle cx="144" cy="106" r="5" fill="#fff"/><circle cx="120" cy="106" r="5" fill="#fff"/><circle cx="132" cy="116" r="5" fill="#4dd0c4"/>'
            '<circle cx="86" cy="124" r="9" fill="#26262a"/><circle cx="114" cy="124" r="9" fill="#26262a"/>')

def bike_art(color="#e63946"):
    return (shadow(100, 166, 80, 6) + '<circle cx="168" cy="44" r="15" fill="none" stroke="#c9ccd1" stroke-width="4"/><path d="M160 56 l-8 12" stroke="#c9ccd1" stroke-width="3" stroke-dasharray="3 2"/>'
            '<circle cx="52" cy="134" r="26" fill="#26262a"/><circle cx="52" cy="134" r="12" fill="none" stroke="#bbb" stroke-width="3"/><circle cx="150" cy="134" r="26" fill="#26262a"/><circle cx="150" cy="134" r="12" fill="none" stroke="#bbb" stroke-width="3"/>'
            '<path d="M52 134 L84 100 H126 L150 134" stroke="#3c3c42" stroke-width="9" fill="none" stroke-linejoin="round"/>'
            f'<path d="M70 98 q18 -30 56 -24 l20 -10 l12 4 l-10 18 l-14 14 h-56z" fill="{color}"/><path d="M40 92 h34 l-6 10 h-30z" fill="{color}"/>'
            '<rect x="92" y="98" width="26" height="20" rx="3" fill="#55555c"/><path d="M146 66 l10 -14" stroke="#3c3c42" stroke-width="6" stroke-linecap="round"/>')

def jersey_art(color="#7cc4ff", num="10"):
    c2 = "#fff"
    return (shadow(100, 178, 56, 6) + _strap("#2a4ea3") +
            f'<path d="M66 62 l22 -10 q12 10 24 0 l22 10 l20 26 l-18 12 l-8 -10 v72 h-56 v-72 l-8 10 l-18 -12z" fill="{c2}"/>'
            f'<rect x="80" y="70" width="12" height="102" fill="{color}"/><rect x="108" y="70" width="12" height="102" fill="{color}"/>'
            f'<text x="100" y="126" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="26" fill="#1f3f8a">{escape(num)}</text>'
            '<circle cx="152" cy="150" r="18" fill="#fff" stroke="#26262a" stroke-width="2"/><path d="M152 141 l8 6 -3 9 h-10 l-3 -9z" fill="#26262a"/>')

def hero_art(color="#d62828"):
    return (shadow(100, 182, 46, 6) + '<circle cx="100" cy="24" r="14" fill="none" stroke="#c9ccd1" stroke-width="4"/><path d="M100 38 v12" stroke="#c9ccd1" stroke-width="3" stroke-dasharray="3 2"/>'
            f'<path d="M64 112 l-14 58 h100 l-14 -58z" fill="#26262a" opacity=".25"/>'
            f'<rect x="76" y="106" width="48" height="46" rx="12" fill="{color}"/><rect x="62" y="110" width="16" height="32" rx="8" fill="{color}"/><rect x="122" y="110" width="16" height="32" rx="8" fill="{color}"/>'
            f'<rect x="80" y="148" width="16" height="26" rx="6" fill="{color}"/><rect x="104" y="148" width="16" height="26" rx="6" fill="{color}"/>'
            '<path d="M100 118 l6 12 h-12z" fill="#ffd23f"/>'
            '<circle cx="100" cy="80" r="30" fill="#f6d2b4"/><path d="M70 74 a30 30 0 0 1 60 0 q-30 -14 -60 0z" fill="#3b2a24"/>'
            f'<rect x="72" y="74" width="56" height="14" rx="7" fill="{color}"/><circle cx="89" cy="81" r="3.5" fill="#fff"/><circle cx="111" cy="81" r="3.5" fill="#fff"/>'
            '<path d="M93 96 q7 5 14 0" stroke="#2a1a20" stroke-width="2.5" fill="none" stroke-linecap="round"/>')

def flyspin_art(color="#2a5bd7"):
    rings = "".join(f'<ellipse cx="100" cy="{y}" rx="{rx}" ry="{ry}" fill="none" stroke="{c}" stroke-width="3" opacity=".9"/>'
                    for y, rx, ry, c in [(62, 34, 6, "#4be37a"), (82, 46, 8, "#ff4d6d"), (104, 50, 9, "#5ee0ff"), (126, 44, 8, "#4be37a"), (144, 30, 5, "#ff4d6d")])
    cage = "".join(f'<path d="M100 44 C {100+k} 70, {100+k} 130, 100 156" stroke="{color}" stroke-width="3.5" fill="none"/>' for k in (-62, -34, 0, 34, 62))
    return (shadow(100, 180, 46, 6) + '<circle cx="100" cy="100" r="58" fill="#0f1230" opacity=".9"/>' + rings +
            f'<circle cx="100" cy="100" r="56" fill="none" stroke="{color}" stroke-width="5"/>' + cage +
            f'<ellipse cx="100" cy="100" rx="58" ry="10" fill="none" stroke="{color}" stroke-width="7"/>'
            '<circle cx="100" cy="46" r="9" fill="#d9dde6" stroke="#26262a" stroke-width="2"/>')

GIFT_ART = {"figure": figure_art, "blockfig": blockfig_art, "gamepad": gamepad_art, "bike": bike_art, "jersey": jersey_art, "hero": hero_art, "flyspin": flyspin_art}

ART = {"array": array_art, "cover": cover_art, "robot": robot_art, "motor": motor_art, "tcrt": tcrt_art, "mux": mux_art, "esp32": esp32_art,
       "nano": nano_art, "driver": driver_art, "ultra": ultra_art, "wires": wires_art, "printer": printer_art, "giftbox": giftbox_art,
       "eid": eid_art, "bulk": bulk_art}

def product_art(p, variant=None):
    a, label = p["art"], p["name"]
    v = variant or (p.get("variants") or [(None, None)])[0]
    col = v[1] if v and v[1] else None
    if a == "keychain": body = keychain_art(col or "#ff7aa8")
    elif a == "couple": body = couple_art(col or "#ff7aa8")
    elif a == "plate": body = plate_art(col or "#f4f4f2")
    elif a == "buddy": body = buddy_art(col or "#ffd23f", v[0] if v and v[0] in ("Cat", "Bunny", "Bear", "Dino") else "Cat")
    elif a == "keytag": body = keytag_art(col or "#26262a")
    elif a in GIFT_ART: body = GIFT_ART[a](col) if col else GIFT_ART[a]()
    elif ":" in a: fam, kind = a.split(":", 1); body = _CAT_ART[fam](kind)
    else: body = ART[a]()
    return svg(body, label=label + (f" — {v[0]}" if v and v[0] else ""))

LOGO = ('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 36 11v18L20 38 4 29V11z" fill="#ffd400"/><path d="M20 7 31.5 13.5v13L20 33 8.5 26.5v-13z" fill="#0b0b0c"/>'
        '<path d="M13 13l14 14M27 13 13 27" stroke="#ffd400" stroke-width="3.2" stroke-linecap="round"/><circle cx="20" cy="20" r="3" fill="#ff5d8f"/></svg>')

# ======================= catalog illustrations (generic electronics) =======================
def _pins(x, y, n, pitch=7, vertical=False, col="#d8b04a"):
    return "".join(f'<rect x="{x + (0 if vertical else i*pitch)}" y="{y + (i*pitch if vertical else 0)}" width="4" height="4" rx=".6" fill="{col}"/>' for i in range(n))
def _hdr(x, y, n, pitch=7, vertical=False):
    w, h = (6, n*pitch) if vertical else (n*pitch, 6)
    return f'<rect x="{x-1}" y="{y-1}" width="{w}" height="{h}" rx="1" fill="#111"/>' + _pins(x, y, n, pitch, vertical)
def _pcb(x, y, w, h, col, holes=True):
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="{col}"/><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="#fff" opacity=".06" transform="translate(0 -2)"/>'
    if holes: s += "".join(f'<circle cx="{cx}" cy="{cy}" r="3.2" fill="#1a1a1c" stroke="#c9ccd1" stroke-width="1.2"/>' for cx, cy in ((x+7, y+7), (x+w-7, y+7), (x+7, y+h-7), (x+w-7, y+h-7)))
    return s
def _chip(cx, cy, w=26, h=16, label="", legs=6):
    s = f'<rect x="{cx-w/2}" y="{cy-h/2}" width="{w}" height="{h}" rx="1.5" fill="#151517"/>'
    s += "".join(f'<rect x="{cx-w/2+3+i*(w-6)/max(1,legs-1)-1}" y="{cy-h/2-3}" width="2" height="3" fill="#bfc2c7"/><rect x="{cx-w/2+3+i*(w-6)/max(1,legs-1)-1}" y="{cy+h/2}" width="2" height="3" fill="#bfc2c7"/>' for i in range(legs))
    if label: s += f'<text x="{cx}" y="{cy+2}" text-anchor="middle" font-family="Arial" font-size="4.2" fill="#8a8a8a">{escape(label)}</text>'
    return s
def _label(x, y, t, size=8, col="#fff", anchor="middle"):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="Inter,Arial" font-weight="700" font-size="{size}" fill="{col}">{escape(t)}</text>'
def _pot(cx, cy, r=7):
    return f'<rect x="{cx-r}" y="{cy-r}" width="{2*r}" height="{2*r}" rx="1.5" fill="#2f63d6"/><circle cx="{cx}" cy="{cy}" r="{r*.6}" fill="#e8e8e8"/><rect x="{cx-r*.5}" y="{cy-.8}" width="{r}" height="1.6" fill="#888"/>'
def _led(cx, cy, col="#ff3b3b"):
    return f'<rect x="{cx-3}" y="{cy-2}" width="6" height="4" rx="1" fill="{col}"/>'

def board_art(kind):
    sh = shadow(100, 170, 74, 7)
    if kind == "uno":
        return sh + _pcb(28, 52, 144, 104, "#1a6fb5") + '<rect x="18" y="64" width="30" height="26" rx="2" fill="#bfc3c8"/><rect x="21" y="117" width="26" height="22" rx="3" fill="#151515"/>' + _hdr(66, 58, 14, 6.4) + _hdr(78, 146, 12, 6.4) + _chip(112, 112, 52, 14, "ATMEGA328P", 10) + _label(120, 88, "UNO", 13) + _led(150, 80, "#ffd400")
    if kind == "mega":
        return sh + _pcb(10, 58, 180, 92, "#1a6fb5") + '<rect x="2" y="70" width="26" height="22" rx="2" fill="#bfc3c8"/><rect x="4" y="116" width="22" height="20" rx="3" fill="#151515"/>' + _hdr(48, 63, 20, 6.3) + _hdr(48, 139, 20, 6.3) + _hdr(174, 70, 10, 6.3, True) + '<rect x="96" y="92" width="34" height="34" rx="2" fill="#151517" transform="rotate(45 113 109)"/>' + _label(70, 112, "MEGA 2560", 11)
    if kind == "promini":
        return shadow(100, 160, 44, 6) + _pcb(62, 46, 76, 104, "#1a6fb5", False) + _pins(66, 52, 12, 8.2, True) + _pins(130, 52, 12, 8.2, True) + '<rect x="86" y="86" width="28" height="28" rx="1" fill="#151517" transform="rotate(45 100 100)"/>' + _label(100, 140, "PRO MINI", 8)
    if kind == "nodemcu":
        return shadow(100, 168, 48, 6) + _pcb(58, 26, 84, 138, "#1b1b1e", False) + _pins(62, 34, 15, 8.6, True) + _pins(134, 34, 15, 8.6, True) + '<rect x="72" y="30" width="56" height="46" rx="2" fill="#2a2a2e"/><rect x="76" y="40" width="48" height="32" rx="1" fill="#c3c6cb"/><path d="M76 33 h48 v5 h-6 v-3 h-6 v3 h-6 v-3 h-6 v3 h-6 v-3 h-6 v3 h-6 v-3 h-6z" fill="#d8b04a"/>' + _label(100, 60, "ESP8266", 7, "#555") + _label(100, 110, "NodeMCU", 9) + '<rect x="88" y="152" width="24" height="12" rx="2" fill="#a8acb2"/>'
    if kind == "esp32cam":
        return shadow(100, 160, 44, 6) + _pcb(64, 40, 72, 112, "#1b1b1e", False) + _pins(68, 46, 8, 13, True) + _pins(128, 46, 8, 13, True) + '<rect x="78" y="48" width="44" height="40" rx="2" fill="#c3c6cb"/>' + _label(100, 72, "ESP32-S", 6, "#666") + '<circle cx="100" cy="118" r="17" fill="#151515"/><circle cx="100" cy="118" r="10" fill="#0a1a3a"/><circle cx="96" cy="114" r="3" fill="#6fb6ff" opacity=".7"/><path d="M100 101 v-8" stroke="#d8b04a" stroke-width="5"/>'
    if kind == "pico":
        return shadow(100, 168, 40, 6) + _pcb(70, 26, 60, 140, "#1f7a3a", False) + _pins(73, 34, 20, 6.5, True) + _pins(123, 34, 20, 6.5, True) + '<rect x="90" y="22" width="20" height="12" rx="2" fill="#bfc3c8"/>' + '<rect x="84" y="86" width="32" height="32" rx="1" fill="#151517"/>' + _label(100, 104, "RP2040", 6, "#8a8a8a") + _label(100, 148, "Pico", 10)
    if kind == "cp2102":
        return shadow(100, 150, 56, 6) + _pcb(52, 76, 96, 48, "#b52525", False) + '<rect x="18" y="82" width="40" height="36" rx="3" fill="#c3c6cb"/><rect x="22" y="92" width="30" height="16" rx="1" fill="#e9e9e9"/>' + _chip(96, 100, 18, 18, "CP2102", 5) + _hdr(124, 82, 6, 6.2, True) + _led(112, 84, "#3ddc84")
    return sh

def cable_art(kind):
    sh = shadow(100, 172, 74, 6)
    plug_b = '<rect x="140" y="124" width="26" height="30" rx="4" fill="#26262a"/><rect x="146" y="150" width="14" height="14" rx="2" fill="#c3c6cb"/>' if kind == "ab" else '<rect x="142" y="126" width="20" height="26" rx="4" fill="#26262a"/><rect x="146" y="150" width="12" height="8" rx="1.5" fill="#c3c6cb"/>'
    return sh + '<path d="M50 62 C 20 120, 120 40, 150 126" stroke="#1b1b1e" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="36" y="30" width="28" height="36" rx="4" fill="#26262a"/><rect x="40" y="16" width="20" height="16" rx="1" fill="#c3c6cb"/><rect x="44" y="20" width="12" height="4" fill="#888"/>' + plug_b + _label(100, 186, "USB A–B" if kind == "ab" else "USB A–Mini", 9, "#888")

def screen_art(kind):
    sh = shadow(100, 166, 70, 7)
    if kind in ("oled096", "oled13", "oled091"):
        big = kind == "oled13"; w, h = (110, 112) if big else (96, 98)
        if kind == "oled091": w, h = 130, 50
        x, y = 100 - w/2, 100 - h/2 + 4
        glass_h = h - 30 if kind != "oled091" else 30
        s = sh + _pcb(x, y, w, h, "#1d52b8" if kind != "oled091" else "#1b1b1e", kind != "oled091")
        s += _pins(x + w/2 - 14, y + 4, 4, 9.5) + f'<rect x="{x+6}" y="{y+16}" width="{w-12}" height="{glass_h}" rx="2" fill="#050507"/>'
        top = "#ffd400" if kind == "oled096" else "#e9f4ff"
        s += _label(100, y + 16 + glass_h*.42, "XENOMINDS", 10 if kind != "oled091" else 9, top) + (_label(100, y + 16 + glass_h*.72, "128 x 64", 7, "#7fd4ff") if kind != "oled091" else "")
        s += _label(100, y + h + 14, {"oled096": '0.96" I2C', "oled13": '1.3" I2C', "oled091": '0.91" 128x32'}[kind], 8, "#888")
        return s
    if kind in ("lcd1602", "lcd2004"):
        rows = 2 if kind == "lcd1602" else 4; h = 70 if rows == 2 else 92
        s = sh + _pcb(16, 100 - h/2, 168, h, "#1f7a3a") + f'<rect x="28" y="{100-h/2+10}" width="144" height="{h-20}" rx="2" fill="#0c0c0c"/><rect x="34" y="{100-h/2+15}" width="132" height="{h-30}" fill="#9fd23b"/>'
        lines = ["Hello, Xeno!", "Line: +0.0mm", "Batt 12.4V", "PID: RUN"]
        for i in range(rows): s += f'<text x="40" y="{100-h/2+28+i*14}" font-family="monospace" font-size="11" font-weight="700" fill="#1d3a0a">{lines[i]}</text>'
        return s + _pins(30, 100 - h/2 + 2, 16, 7.6) + _label(100, 100 + h/2 + 14, "16x2 + I2C" if rows == 2 else "20x4 + I2C", 8, "#888")
    if kind == "tft18":
        return sh + _pcb(46, 40, 108, 124, "#b52525") + '<rect x="54" y="56" width="92" height="86" rx="2" fill="#0a0a0c"/><rect x="58" y="60" width="84" height="78" fill="#1a2a6e"/><circle cx="84" cy="92" r="16" fill="#ffd400"/><rect x="96" y="100" width="38" height="28" fill="#ff5d8f"/><rect x="66" y="112" width="20" height="20" fill="#3ddc84"/>' + _pins(56, 44, 8, 11) + _label(100, 178, '1.8" TFT ST7735', 8, "#888")
    if kind == "tm1637":
        s = sh + _pcb(26, 66, 148, 66, "#1d52b8") + '<rect x="36" y="74" width="128" height="50" rx="2" fill="#111"/>'
        for i, d in enumerate("1234"):
            s += f'<text x="{52+i*30 + (8 if i > 1 else 0)}" y="112" font-family="Courier New,monospace" font-weight="700" font-size="34" fill="#ff3434">{d}</text>'
        return s + '<circle cx="104" cy="90" r="2.4" fill="#ff3434"/><circle cx="104" cy="104" r="2.4" fill="#ff3434"/>' + _hdr(172, 84, 4, 7, True)
    if kind == "max7219":
        s = sh + _pcb(40, 36, 120, 128, "#1d52b8", False) + '<rect x="50" y="42" width="100" height="100" rx="2" fill="#101010"/>'
        heart = {(2,1),(5,1),(1,2),(2,2),(3,2),(4,2),(5,2),(6,2),(1,3),(2,3),(3,3),(4,3),(5,3),(6,3),(2,4),(3,4),(4,4),(5,4),(3,5),(4,5)}
        for r in range(8):
            for c in range(8): s += f'<circle cx="{57+c*12.3}" cy="{49+r*12.3}" r="4.4" fill="{"#ff2a2a" if (c, r) in heart else "#3a1212"}"/>'
        return s + _pins(54, 150, 5, 8) + _pins(112, 150, 5, 8)
    return sh

def sensor_art(kind):
    sh = shadow(100, 164, 60, 6)
    if kind == "irobstacle":
        return sh + _pcb(44, 70, 112, 52, "#1d52b8", False) + '<rect x="14" y="80" width="34" height="9" rx="4" fill="#f4f4f4"/><rect x="14" y="98" width="34" height="9" rx="4" fill="#111"/><circle cx="14" cy="84.5" r="5" fill="#e8f2ff"/><circle cx="14" cy="102.5" r="5" fill="#111"/>' + _pot(76, 96) + _chip(110, 96, 16, 12, "", 4) + _hdr(146, 80, 3, 9, True) + _led(126, 78, "#3ddc84") + _led(126, 112)
    if kind == "dht11" or kind == "dht22":
        col = "#3a8ee6" if kind == "dht11" else "#f4f4f2"
        s = sh + f'<rect x="64" y="34" width="72" height="96" rx="4" fill="{col}"/>'
        s += "".join(f'<rect x="{72+c*10}" y="{42+r*10}" width="6" height="6" rx="1" fill="{"#1e5fb0" if kind == "dht11" else "#cfcfcf"}"/>' for r in range(6) for c in range(6))
        s += "".join(f'<rect x="{80+i*12}" y="130" width="3" height="30" fill="#c9ccd1"/>' for i in range(4))
        return s + _label(100, 122, kind.upper(), 9, "#fff" if kind == "dht11" else "#555")
    if kind == "mpu6050":
        return sh + _pcb(52, 52, 96, 76, "#1d52b8") + '<rect x="86" y="72" width="28" height="28" rx="1" fill="#151517"/>' + _label(100, 89, "MPU", 6, "#888") + _hdr(60, 118, 8, 10) + _label(100, 66, "GY-521", 8)
    if kind == "soil":
        return shadow(100, 176, 30, 4) + '<path d="M78 28 h44 v86 l-8 46 h-28 l-8 -46z" fill="#1b1b1e"/><rect x="82" y="34" width="36" height="26" rx="2" fill="#2a2a2e"/>' + _chip(100, 47, 18, 10, "", 4) + _label(100, 96, "Capacitive", 6, "#ffd400") + _label(100, 106, "v1.2", 6, "#ffd400") + '<rect x="90" y="20" width="20" height="10" fill="#fff"/>'
    if kind == "waterlevel":
        s = shadow(100, 176, 30, 4) + '<rect x="78" y="22" width="44" height="146" rx="4" fill="#b52525"/>'
        s += "".join(f'<rect x="{84 + (i%2)*20}" y="56" width="4" height="104" fill="#e0b85a"/>' for i in range(2)) + "".join(f'<rect x="{90+i*8}" y="60" width="3" height="96" fill="#e0b85a"/>' for i in range(3))
        return s + _pins(88, 26, 3, 9) + _led(100, 42)
    if kind == "pir":
        return sh + _pcb(52, 70, 96, 80, "#1f7a3a", False) + '<circle cx="100" cy="88" r="40" fill="#f4f4f2"/>' + "".join(f'<path d="M{70+i*12} 60 q6 28 0 56" stroke="#dcdcdc" stroke-width="2" fill="none"/>' for i in range(5)) + _pot(68, 140, 6) + _pot(132, 140, 6)
    if kind == "ldr":
        return sh + _pcb(44, 74, 112, 50, "#1d52b8", False) + '<circle cx="28" cy="99" r="12" fill="#f1e6c8"/><path d="M20 94 q4 -4 8 0 t8 0 M20 100 q4 -4 8 0 t8 0 M20 106 q4 -4 8 0 t8 0" stroke="#b5462d" stroke-width="2" fill="none"/>' + _pot(76, 99) + _chip(108, 99, 16, 12, "", 4) + _hdr(146, 82, 4, 7, True)
    if kind == "mq2":
        return sh + _pcb(46, 54, 108, 92, "#1d52b8", False) + '<circle cx="90" cy="100" r="32" fill="#c3c6cb"/><circle cx="90" cy="100" r="25" fill="#9da1a7"/>' + "".join(f'<circle cx="{80+(i%4)*7}" cy="{90+(i//4)*7}" r="1.8" fill="#555"/>' for i in range(16)) + _pot(138, 84) + _hdr(140, 110, 4, 7, True)
    if kind == "rain":
        s = sh + '<rect x="40" y="40" width="96" height="120" rx="4" fill="#1f7a3a"/>'
        s += "".join(f'<rect x="{50+i*14}" y="50" width="5" height="100" fill="#e0b85a"/>' for i in range(6)) + '<rect x="50" y="50" width="75" height="5" fill="#e0b85a"/><rect x="57" y="145" width="75" height="5" fill="#e0b85a"/>'
        return s + _pcb(144, 86, 44, 30, "#1d52b8", False) + _pot(160, 101, 6)
    if kind == "sound":
        return sh + _pcb(44, 74, 112, 50, "#b52525", False) + '<circle cx="28" cy="99" r="14" fill="#2b2b2f"/><circle cx="28" cy="99" r="10" fill="#151515"/>' + _pot(78, 99) + _chip(112, 99, 16, 12, "", 4) + _hdr(146, 82, 4, 7, True)
    if kind == "flame":
        return sh + _pcb(44, 74, 112, 50, "#1d52b8", False) + '<rect x="10" y="94" width="34" height="10" rx="4" fill="#111"/><circle cx="10" cy="99" r="6" fill="#151515"/>' + _pot(76, 99) + _chip(110, 99, 16, 12, "", 4) + _hdr(146, 82, 4, 7, True) + '<path d="M168 56 q-12 18 0 30 q12 -12 0 -30z" fill="#ff8a1f"/>'
    if kind == "ds18b20":
        return shadow(100, 176, 60, 5) + '<path d="M40 150 C 70 60, 130 160, 160 70" stroke="#111" stroke-width="7" fill="none"/><rect x="146" y="30" width="20" height="46" rx="9" fill="#c3c6cb"/><rect x="146" y="30" width="20" height="10" rx="5" fill="#e4e6ea"/>' + '<path d="M40 150 l-12 14 M40 150 l0 18 M40 150 l12 14" stroke-width="3" stroke="#e23"/><circle cx="28" cy="166" r="3" fill="#e23"/>' + _label(100, 186, "DS18B20", 9, "#888")
    if kind == "jsn":
        return sh + _pcb(110, 60, 70, 60, "#1f7a3a", False) + _chip(140, 86, 18, 14, "", 4) + '<path d="M110 92 C 80 92, 80 130, 50 130" stroke="#111" stroke-width="5" fill="none"/><circle cx="36" cy="130" r="22" fill="#111"/><circle cx="36" cy="130" r="14" fill="#2a2a2e"/>' + _hdr(160, 108, 4, 7)
    if kind == "vl53":
        return sh + _pcb(62, 62, 76, 76, "#7a3ab5") + '<rect x="88" y="88" width="24" height="16" rx="2" fill="#151517"/><circle cx="94" cy="96" r="3" fill="#2a2a2e"/><circle cx="106" cy="96" r="3" fill="#2a2a2e"/>' + _hdr(70, 124, 6, 10) + _label(100, 80, "VL53L0X", 7)
    if kind == "bmp280":
        return sh + _pcb(64, 64, 72, 64, "#7a3ab5") + '<rect x="92" y="84" width="16" height="16" rx="1" fill="#c3c6cb"/><circle cx="104" cy="88" r="1.8" fill="#333"/>' + _hdr(70, 118, 6, 10) + _label(100, 76, "BMP280", 7)
    if kind == "tcs3200":
        return sh + _pcb(52, 52, 96, 96, "#1b1b1e") + '<rect x="90" y="90" width="20" height="20" rx="1" fill="#e6e6e6"/>' + "".join(f'<circle cx="{cx}" cy="{cy}" r="7" fill="#fffde8"/>' for cx, cy in ((72, 72), (128, 72), (72, 128), (128, 128))) + _label(100, 140, "TCS3200", 7)
    if kind == "hx711":
        return shadow(100, 170, 80, 6) + '<rect x="18" y="56" width="128" height="26" rx="2" fill="#b8bcc2"/><rect x="58" y="62" width="36" height="14" rx="1" fill="#e8e8e8"/><circle cx="30" cy="69" r="4" fill="#555"/><circle cx="134" cy="69" r="4" fill="#555"/>' + '<path d="M94 76 C 110 120, 120 116, 130 120" stroke="#e23" stroke-width="2.5" fill="none"/><path d="M90 76 C 108 126, 120 124, 130 126" stroke="#111" stroke-width="2.5" fill="none"/>' + _pcb(128, 106, 62, 40, "#1f7a3a", False) + _chip(158, 126, 16, 10, "HX711", 4)
    if kind == "hall":
        return sh + _pcb(44, 74, 112, 50, "#1d52b8", False) + '<rect x="16" y="92" width="24" height="16" rx="2" fill="#151515"/><path d="M40 96 h8 M40 100 h8 M40 104 h8" stroke="#ccc" stroke-width="2"/>' + _chip(100, 99, 16, 12, "", 4) + _hdr(146, 82, 3, 9, True) + _led(76, 84)
    return sh

def motor_art2(kind):
    sh = shadow(100, 166, 66, 7)
    if kind == "n20":
        return sh + '<rect x="48" y="80" width="56" height="40" rx="14" fill="#c3c6cb"/><rect x="48" y="80" width="56" height="10" rx="5" fill="#e3e5e9"/><rect x="104" y="78" width="40" height="44" rx="3" fill="#cfa64a"/><rect x="104" y="78" width="40" height="10" rx="3" fill="#e5c475"/><rect x="144" y="96" width="24" height="8" rx="2" fill="#a8acb2"/><rect x="36" y="88" width="12" height="6" rx="1" fill="#c8744a"/><rect x="36" y="106" width="12" height="6" rx="1" fill="#c8744a"/>'
    if kind == "n20enc":
        return motor_art2("n20") + '<rect x="22" y="70" width="18" height="60" rx="3" fill="#1d52b8"/><circle cx="31" cy="100" r="10" fill="#151515"/><circle cx="31" cy="100" r="4" fill="#888"/>'
    if kind == "tt":
        return sh + '<rect x="44" y="70" width="98" height="56" rx="6" fill="#ffd23f"/><rect x="44" y="70" width="98" height="12" rx="6" fill="#ffe27a"/><circle cx="116" cy="98" r="10" fill="#f1f1f1"/><rect x="113" y="92" width="6" height="12" fill="#cfcfcf"/>' + '<rect x="8" y="80" width="40" height="36" rx="16" fill="#c3c6cb"/><rect x="2" y="90" width="8" height="5" fill="#c8744a"/><rect x="2" y="101" width="8" height="5" fill="#c8744a"/>' + '<rect x="142" y="86" width="16" height="24" rx="2" fill="#e8c23a"/>'
    if kind in ("sg90", "mg996r"):
        big = kind == "mg996r"; col = "#1b1b1e" if big else "#2f63d6"
        s = sh + f'<rect x="56" y="70" width="88" height="66" rx="4" fill="{col}"/><rect x="40" y="82" width="120" height="10" rx="2" fill="{col}"/><circle cx="48" cy="87" r="3" fill="#111"/><circle cx="152" cy="87" r="3" fill="#111"/>'
        s += f'<circle cx="80" cy="60" r="{14 if big else 11}" fill="{col}"/><rect x="62" y="52" width="66" height="12" rx="6" fill="#f4f4f4"/><circle cx="80" cy="58" r="4" fill="#d8d8d8"/>'
        return s + '<path d="M140 126 C 160 140, 170 150, 176 168" stroke="#e8731f" stroke-width="3" fill="none"/><path d="M136 128 C 156 142, 164 152, 170 170" stroke="#e23" stroke-width="3" fill="none"/><path d="M132 130 C 150 144, 158 154, 164 172" stroke="#6b3a1e" stroke-width="3" fill="none"/>' + _label(100, 116, "MG996R" if big else "SG90", 10)
    if kind == "28byj":
        return sh + '<circle cx="80" cy="100" r="42" fill="#c3c6cb"/><circle cx="80" cy="100" r="34" fill="#d5d8dc"/><rect x="38" y="60" width="84" height="12" rx="3" fill="#c3c6cb"/><circle cx="80" cy="84" r="8" fill="#b0b4b9"/><rect x="77" y="74" width="6" height="12" fill="#999"/><rect x="58" y="134" width="44" height="12" rx="2" fill="#2f63d6"/>' + _pcb(130, 74, 56, 56, "#1f7a3a", False) + _chip(158, 96, 20, 10, "ULN2003", 6) + "".join(_led(146 + i*8, 120, "#ff3b3b") for i in range(4))
    if kind == "nema17":
        return sh + '<rect x="52" y="52" width="96" height="96" rx="8" fill="#1b1b1e"/><rect x="52" y="74" width="96" height="52" fill="#c3c6cb"/><rect x="52" y="84" width="96" height="32" fill="#a9adb3"/><circle cx="100" cy="100" r="16" fill="#2a2a2e"/><circle cx="100" cy="100" r="5" fill="#d8d8d8"/>' + "".join(f'<circle cx="{cx}" cy="{cy}" r="4" fill="#111"/>' for cx, cy in ((64, 64), (136, 64), (64, 136), (136, 136)))
    if kind == "m130":
        return sh + '<rect x="56" y="76" width="70" height="48" rx="20" fill="#c3c6cb"/><rect x="56" y="76" width="70" height="12" rx="6" fill="#e3e5e9"/><rect x="126" y="96" width="34" height="6" rx="2" fill="#a8acb2"/><rect x="42" y="84" width="16" height="32" rx="4" fill="#ffffff" stroke="#ddd"/><rect x="36" y="90" width="8" height="5" fill="#c8744a"/><rect x="36" y="104" width="8" height="5" fill="#c8744a"/>'
    return sh

def driver_art(kind):
    sh = shadow(100, 164, 66, 7)
    if kind == "l298n":
        s = sh + _pcb(44, 50, 112, 112, "#b52525") + '<rect x="62" y="30" width="76" height="64" rx="2" fill="#151515"/>' + "".join(f'<rect x="{66+i*9}" y="30" width="5" height="60" fill="#2a2a2e"/>' for i in range(8))
        s += "".join(f'<rect x="{x}" y="{y}" width="22" height="16" rx="2" fill="#2f63d6"/>' for x, y in ((46, 104), (132, 104), (88, 140)))
        return s + _hdr(76, 124, 6, 8) + '<circle cx="100" cy="118" r="7" fill="#111"/>'
    if kind == "drv8833":
        return sh + _pcb(66, 56, 68, 88, "#7a3ab5") + _chip(100, 96, 20, 20, "8833", 4) + _pins(72, 64, 8, 9.5, True) + _pins(124, 64, 8, 9.5, True)
    if kind == "a4988":
        return sh + _pcb(66, 56, 68, 88, "#1f7a3a") + '<rect x="86" y="80" width="28" height="28" rx="2" fill="#4d5156"/>' + "".join(f'<rect x="{88+i*5}" y="80" width="2" height="28" fill="#6b6f74"/>' for i in range(5)) + _pins(72, 64, 8, 9.5, True) + _pins(124, 64, 8, 9.5, True) + _pot(100, 126, 5)
    if kind == "drv8825":
        return sh + _pcb(66, 56, 68, 88, "#7a3ab5") + '<rect x="86" y="80" width="28" height="28" rx="2" fill="#4d5156"/>' + "".join(f'<rect x="{88+i*5}" y="80" width="2" height="28" fill="#6b6f74"/>' for i in range(5)) + _pins(72, 64, 8, 9.5, True) + _pins(124, 64, 8, 9.5, True) + _pot(100, 126, 5)
    if kind == "bts7960":
        s = sh + _pcb(36, 60, 128, 96, "#1d52b8") + '<rect x="40" y="36" width="120" height="64" rx="2" fill="#a9adb3"/>' + "".join(f'<rect x="{44+i*12}" y="36" width="6" height="60" fill="#d0d3d7"/>' for i in range(10))
        return s + "".join(f'<rect x="{x}" y="112" width="24" height="18" rx="2" fill="#2f63d6"/>' for x in (46, 130)) + _hdr(84, 136, 8, 4.5)
    if kind == "mx1508":
        return sh + _pcb(66, 66, 68, 68, "#b52525", False) + _chip(100, 100, 16, 12, "1508", 4) + _pins(72, 72, 6, 10.5, True) + _pins(124, 72, 6, 10.5, True)
    if kind == "l293d":
        s = sh + _pcb(24, 50, 152, 104, "#1d52b8") + _chip(76, 104, 34, 16, "L293D", 8) + _chip(124, 104, 34, 16, "L293D", 8) + _chip(100, 78, 26, 12, "74HC595", 6)
        return s + "".join(f'<rect x="{x}" y="140" width="20" height="12" rx="2" fill="#2f63d6"/>' for x in (32, 56, 124, 148)) + _hdr(40, 54, 16, 7.6)
    return sh

def module_art(kind):
    sh = shadow(100, 164, 66, 7)
    if kind in ("relay1", "relay4"):
        n = 1 if kind == "relay1" else 4; w = 70 if n == 1 else 168
        s = sh + _pcb(100 - w/2, 58, w, 90, "#1d52b8")
        for i in range(n):
            x = 100 - w/2 + 10 + i*40; s += f'<rect x="{x}" y="66" width="30" height="40" rx="2" fill="#1e5fd8"/><rect x="{x}" y="66" width="30" height="10" rx="2" fill="#3a78ee"/>' + _label(x+15, 92, "5V", 6) + f'<rect x="{x}" y="112" width="30" height="14" rx="2" fill="#2f63d6"/>' + _led(x + 15, 136)
        return s
    if kind == "hc05":
        return sh + _pcb(56, 40, 88, 120, "#1d52b8", False) + '<rect x="64" y="48" width="72" height="88" rx="2" fill="#1f7a3a"/><path d="M70 54 h60 v6 h-50 v6 h50 v6 h-50" stroke="#d8b04a" stroke-width="2.5" fill="none"/>' + _chip(100, 108, 26, 20, "BT", 6) + _pins(70, 148, 6, 11.5)
    if kind == "nrf24":
        return sh + _pcb(50, 70, 100, 60, "#1f7a3a", False) + '<path d="M54 78 h20 v12 h-14 v10 h14 v10 h-14 v10 h20" stroke="#d8b04a" stroke-width="3" fill="none"/>' + _chip(102, 100, 20, 20, "nRF24", 5) + _hdr(128, 84, 4, 8, True) + _hdr(138, 84, 4, 8, True)
    if kind == "rc522":
        return shadow(100, 170, 80, 7) + _pcb(26, 46, 108, 120, "#1d52b8", False) + '<rect x="34" y="54" width="92" height="84" rx="6" fill="none" stroke="#d8b04a" stroke-width="4"/>' + _chip(80, 96, 20, 20, "RC522", 5) + _pins(36, 152, 8, 11) + '<rect x="126" y="40" width="64" height="40" rx="6" fill="#f4f4f2" transform="rotate(14 158 60)"/><circle cx="166" cy="86" r="16" fill="#2f63d6"/><circle cx="166" cy="86" r="5" fill="#fff"/>'
    if kind == "rtc":
        return sh + _pcb(46, 56, 108, 84, "#1d52b8") + '<circle cx="80" cy="98" r="24" fill="#c3c6cb"/><circle cx="80" cy="98" r="19" fill="#d8dbe0"/>' + _label(80, 101, "CR2032", 6, "#666") + _chip(128, 82, 20, 14, "DS3231", 5) + _hdr(146, 104, 6, 5.5, True)
    if kind == "sd":
        return sh + _pcb(56, 50, 88, 104, "#1d52b8", False) + '<rect x="66" y="58" width="68" height="62" rx="3" fill="#c3c6cb"/><rect x="74" y="64" width="52" height="40" rx="2" fill="#1b1b1e"/>' + _label(100, 88, "microSD", 7, "#ffd400") + _hdr(66, 136, 6, 11)
    if kind == "pca9685":
        return sh + _pcb(20, 52, 160, 96, "#1d52b8") + _chip(100, 112, 26, 18, "PCA9685", 7) + "".join(_hdr(32 + i*9, 60, 3, 9, True) for i in range(16)) + '<rect x="154" y="116" width="22" height="16" rx="2" fill="#2f63d6"/>'
    if kind == "lm2596":
        return sh + _pcb(36, 64, 128, 72, "#1d52b8") + '<circle cx="78" cy="100" r="18" fill="#1b1b1e"/><circle cx="78" cy="100" r="10" fill="#c8744a"/>' + '<rect x="104" y="84" width="22" height="30" rx="2" fill="#2a2a2e"/>' + _pot(140, 92, 8) + '<circle cx="52" cy="80" r="8" fill="#2b2b33"/><circle cx="150" cy="120" r="8" fill="#2b2b33"/>'
    if kind == "mt3608":
        return sh + _pcb(56, 76, 88, 48, "#1d52b8", False) + '<rect x="72" y="88" width="20" height="20" rx="2" fill="#2a2a2e"/>' + _pot(118, 98, 8) + _label(100, 140, "MT3608", 8, "#888")
    if kind == "tp4056":
        return sh + _pcb(66, 60, 68, 80, "#1d52b8", False) + '<rect x="86" y="54" width="28" height="16" rx="2" fill="#c3c6cb"/>' + _chip(100, 100, 16, 12, "4056", 4) + _led(86, 124) + _led(114, 124, "#3a78ee")
    if kind == "buzzer":
        return sh + _pcb(60, 80, 80, 44, "#1b1b1e", False) + '<circle cx="86" cy="80" r="20" fill="#111"/><circle cx="86" cy="80" r="4" fill="#333"/>' + _hdr(120, 92, 3, 8, True)
    return sh

def power_art(kind):
    sh = shadow(100, 168, 70, 6)
    if kind == "18650":
        return sh + '<rect x="30" y="78" width="140" height="44" rx="10" fill="#2b5fd0"/><rect x="30" y="78" width="140" height="12" rx="6" fill="#4b7fe8"/><rect x="170" y="90" width="8" height="20" rx="2" fill="#c3c6cb"/>' + _label(96, 106, "18650  3.7V", 12)
    if kind == "holder":
        return sh + '<rect x="24" y="56" width="152" height="90" rx="4" fill="#1b1b1e"/>' + "".join(f'<rect x="32" y="{64+i*40}" width="136" height="34" rx="8" fill="#2b2b30"/>' for i in range(2)) + '<path d="M176 80 C 190 90, 186 120, 196 130" stroke="#e23" stroke-width="3" fill="none"/><path d="M176 120 C 186 126, 186 140, 196 146" stroke="#111" stroke-width="3" fill="none"/>'
    if kind == "lipo":
        return sh + '<rect x="30" y="64" width="132" height="70" rx="8" fill="#2b5fd0"/>' + _label(96, 96, "3S LiPo", 15, "#ffd400") + _label(96, 116, "11.1V 1300mAh", 9) + '<path d="M162 84 C 176 84, 176 70, 188 66" stroke="#e23" stroke-width="4" fill="none"/><path d="M162 92 C 180 92, 182 76, 192 72" stroke="#111" stroke-width="4" fill="none"/><rect x="180" y="56" width="16" height="14" rx="2" fill="#ffd23f"/>'
    if kind == "xt60":
        return sh + '<path d="M40 70 h50 l12 12 v36 l-12 12 h-50z" fill="#ffd23f"/><path d="M160 70 h-50 l-12 12 v36 l12 12 h50z" fill="#e8c23a" transform="translate(8 0)"/>' + _label(64, 106, "XT60", 11, "#3b2f00")
    if kind == "switch":
        return sh + '<rect x="62" y="66" width="76" height="56" rx="6" fill="#111"/><path d="M70 74 h60 v40 h-60z" fill="#d22"/><path d="M70 74 l60 14 v26 h-60z" fill="#ff4040"/>' + _label(84, 104, "I", 14) + _label(116, 110, "O", 12) + "".join(f'<rect x="{88+i*12}" y="122" width="6" height="20" fill="#c3c6cb"/>' for i in range(2))
    return sh

def misc_art(kind):
    sh = shadow(100, 168, 70, 6)
    if kind == "wheel65":
        return sh + '<circle cx="100" cy="98" r="60" fill="#151515"/>' + "".join(f'<rect x="96" y="38" width="8" height="10" rx="2" fill="#262626" transform="rotate({a} 100 98)"/>' for a in range(0, 360, 20)) + '<circle cx="100" cy="98" r="40" fill="#ffd23f"/>' + "".join(f'<circle cx="{100+26*__import__("math").cos(a)}" cy="{98+26*__import__("math").sin(a)}" r="7" fill="#e8b820"/>' for a in [i*1.2566 for i in range(5)]) + '<rect x="94" y="92" width="12" height="12" rx="2" fill="#f4f4f4"/>'
    if kind == "n20wheel":
        return sh + '<circle cx="100" cy="98" r="48" fill="#1b1b1e"/><circle cx="100" cy="98" r="34" fill="#f4f4f4"/><circle cx="100" cy="98" r="9" fill="#cfcfcf"/>' + "".join(f'<rect x="97" y="64" width="6" height="24" fill="#dcdcdc" transform="rotate({a} 100 98)"/>' for a in range(0, 360, 60))
    if kind == "caster":
        return sh + '<rect x="50" y="64" width="100" height="24" rx="6" fill="#1b1b1e"/><circle cx="62" cy="76" r="5" fill="#555"/><circle cx="138" cy="76" r="5" fill="#555"/><path d="M76 88 h48 l-6 26 h-36z" fill="#2a2a2e"/><circle cx="100" cy="122" r="22" fill="#d0d3d8"/><circle cx="92" cy="114" r="8" fill="#fff" opacity=".7"/>'
    if kind == "chassis":
        return shadow(100, 176, 80, 7) + '<path d="M40 40 h120 l14 30 v70 l-14 26 h-120 l-14 -26 v-70z" fill="#cfe8ff" opacity=".6" stroke="#9cc7ef" stroke-width="2"/>' + "".join(f'<circle cx="{60+i*16}" cy="{60+j*16}" r="3" fill="#9cc7ef"/>' for i in range(6) for j in range(2)) + '<rect x="10" y="96" width="24" height="56" rx="4" fill="#111"/><rect x="166" y="96" width="24" height="56" rx="4" fill="#111"/><rect x="34" y="112" width="40" height="22" rx="3" fill="#ffd23f"/><rect x="126" y="112" width="40" height="22" rx="3" fill="#ffd23f"/><circle cx="100" cy="160" r="9" fill="#d0d3d8"/>'
    if kind == "breadboard":
        s = shadow(100, 170, 84, 6) + '<rect x="14" y="40" width="172" height="124" rx="6" fill="#f4f4f2"/><rect x="14" y="98" width="172" height="8" fill="#e2e2df"/><path d="M22 48 h156 M22 158 h156" stroke="#e23" stroke-width="2"/><path d="M22 54 h156 M22 152 h156" stroke="#2f63d6" stroke-width="2"/>'
        return s + "".join(f'<rect x="{24+c*7.5}" y="{62+r*7 + (16 if r > 4 else 0)}" width="3.2" height="3.2" fill="#555"/>' for c in range(21) for r in range(10))
    if kind == "headers":
        return sh + "".join(_hdr(30, 70 + i*22, 20, 7) + "".join(f'<rect x="{31+j*7}" y="{58 + i*22}" width="2" height="12" fill="#d8b04a"/>' for j in range(20)) for i in range(3))
    if kind == "perfboard":
        s = shadow(100, 170, 76, 6) + '<rect x="30" y="34" width="140" height="130" rx="3" fill="#2e8b4a"/>'
        return s + "".join(f'<circle cx="{38+c*8}" cy="{42+r*8}" r="2.2" fill="#e0b85a"/>' for c in range(17) for r in range(16))
    if kind == "iron":
        return shadow(100, 172, 80, 6) + '<path d="M30 150 L120 70" stroke="#c3c6cb" stroke-width="6" stroke-linecap="round"/><path d="M116 74 L150 44" stroke="#2b2b30" stroke-width="22" stroke-linecap="round"/><path d="M146 48 L176 22" stroke="#e23" stroke-width="16" stroke-linecap="round"/><rect x="112" y="60" width="22" height="10" rx="3" fill="#ffd23f" transform="rotate(-42 123 65)"/><path d="M176 22 C 190 8, 196 30, 186 40" stroke="#111" stroke-width="4" fill="none"/>' + _label(130, 156, "60W ADJ", 10, "#888")
    if kind == "solder":
        return sh + '<circle cx="100" cy="94" r="50" fill="#c3c6cb"/><circle cx="100" cy="94" r="42" fill="#b0b4b9"/>' + "".join(f'<circle cx="100" cy="94" r="{14+i*4}" fill="none" stroke="#d9dce1" stroke-width="1.5"/>' for i in range(7)) + '<circle cx="100" cy="94" r="12" fill="#e23"/><path d="M150 94 C 170 110, 160 140, 180 150" stroke="#c3c6cb" stroke-width="3" fill="none"/>' + _label(100, 98, "Sn63", 7)
    if kind == "multimeter":
        return shadow(100, 176, 50, 6) + '<rect x="54" y="20" width="92" height="150" rx="10" fill="#ffd23f"/><rect x="62" y="30" width="76" height="34" rx="3" fill="#2a2a2e"/><rect x="66" y="34" width="68" height="26" fill="#9fd23b"/><text x="100" y="54" text-anchor="middle" font-family="monospace" font-size="18" font-weight="700" fill="#1d3a0a">12.40</text>' + '<circle cx="100" cy="102" r="24" fill="#1b1b1e"/><rect x="97" y="80" width="6" height="24" rx="2" fill="#ddd"/>' + "".join(f'<circle cx="{76+i*24}" cy="150" r="6" fill="{c}"/>' for i, c in enumerate(("#111", "#e23", "#e23")))
    if kind == "heatshrink":
        cols = ["#e23", "#111", "#2f63d6", "#ffd23f", "#3ddc84", "#f4f4f4"]
        return sh + "".join(f'<rect x="{30+i*24}" y="{60+(i%2)*10}" width="14" height="{90-(i%3)*12}" rx="5" fill="{c}"/>' for i, c in enumerate(cols))
    return sh

_CAT_ART = {"board": board_art, "cable": cable_art, "screen": screen_art, "sensor": sensor_art, "motor2": motor_art2, "driver": driver_art, "module": module_art, "power": power_art, "misc": misc_art}
