# -*- coding: utf-8 -*-
"""Flat SVG product illustrations (no ids/gradients, so they are safe to inline many times)."""
from html import escape

def svg(body, vb="0 0 200 200", label=""):
    return f'<svg viewBox="{vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{escape(label)}">{body}</svg>'

def shadow(cx=100, cy=172, rx=70, ry=8):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#000" opacity=".22"/>'

def array_art():
    s = shadow(100, 150, 88, 7)
    s += '<g transform="rotate(-8 100 100)">'
    s += '<rect x="6" y="78" width="188" height="44" rx="5" fill="#111113"/><rect x="6" y="78" width="188" height="4" rx="2" fill="#2a2a2e"/>'
    for i in range(16):
        x = 12 + i * 11.4
        s += f'<rect x="{x}" y="104" width="10" height="13" rx="1.5" fill="#050506" stroke="#2c2c30" stroke-width=".6"/>'
        s += f'<circle cx="{x+2.8}" cy="110.5" r="2.3" fill="#7cc0ff"/><circle cx="{x+2.2}" cy="109.8" r=".8" fill="#fff" opacity=".8"/><circle cx="{x+7.2}" cy="110.5" r="2.3" fill="#0a0a0a" stroke="#333" stroke-width=".4"/>'
        s += f'<rect x="{x+1.5}" y="91" width="2.2" height="8" rx="1" fill="#d9c39b"/><rect x="{x+6.3}" y="91" width="2.2" height="8" rx="1" fill="#d9c39b"/>'
    s += '<rect x="78" y="62" width="44" height="18" rx="2" fill="#1d52b8"/><rect x="92" y="66" width="16" height="10" rx="1" fill="#151515"/>'
    s += '<text x="12" y="88.5" font-family="Space Grotesk,Arial" font-weight="700" font-size="5.6" fill="#ffd400">XENOMINDS · LFR v4 · 16CH</text></g>'
    return s

def cover_art():
    s = shadow(100, 150, 88, 7) + '<g transform="rotate(-8 100 100)"><rect x="6" y="74" width="188" height="52" rx="9" fill="#1a1a1d"/><rect x="6" y="74" width="188" height="6" rx="3" fill="#2c2c30"/>'
    for k in range(3):
        s += f'<path d="M{18+k*9} 88 l7 12 -7 12 h-4 l7 -12 -7 -12z" fill="#ffcc00"/><path d="M{182-k*9} 88 l-7 12 7 12 h4 l-7 -12 7 -12z" fill="#ffcc00"/>'
    s += '<text x="100" y="106" text-anchor="middle" font-family="Space Grotesk,Arial Black,Arial" font-weight="700" font-size="19" fill="#ffcc00">XENOMINDS</text>'
    s += '<text x="100" y="118" text-anchor="middle" font-family="Inter,Arial" font-size="5.5" fill="#aaa">LFR v4 · 16-CHANNEL IR ARRAY</text></g>'
    return s

def robot_art():
    s = shadow(100, 176, 64, 8)
    s += '<rect x="44" y="40" width="20" height="40" rx="6" fill="#222"/><rect x="136" y="40" width="20" height="40" rx="6" fill="#222"/>'
    s += '<rect x="48" y="44" width="12" height="32" rx="4" fill="#3a3a3e"/><rect x="140" y="44" width="12" height="32" rx="4" fill="#3a3a3e"/>'
    s += '<path d="M64 36 h72 l10 30 -4 82 h-84 l-4 -82z" fill="#ffd400"/><path d="M70 46 h60 l6 22 -3 70 h-66 l-3 -70z" fill="#141416"/>'
    s += '<rect x="22" y="142" width="156" height="18" rx="3" fill="#111"/>'
    for i in range(16):
        s += f'<circle cx="{29+i*9.5}" cy="151" r="2.2" fill="{"#7cc0ff" if i%2==0 else "#0a0a0a"}"/>'
    s += '<rect x="84" y="80" width="32" height="20" rx="2" fill="#1d52b8"/><text x="100" y="124" text-anchor="middle" font-family="Space Grotesk,Arial" font-weight="700" font-size="10" fill="#ffd400">XENO</text>'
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
    else: body = ART[a]()
    return svg(body, label=label + (f" — {v[0]}" if v and v[0] else ""))

LOGO = ('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 36 11v18L20 38 4 29V11z" fill="#ffd400"/><path d="M20 7 31.5 13.5v13L20 33 8.5 26.5v-13z" fill="#0b0b0c"/>'
        '<path d="M13 13l14 14M27 13 13 27" stroke="#ffd400" stroke-width="3.2" stroke-linecap="round"/><circle cx="20" cy="20" r="3" fill="#ff5d8f"/></svg>')
