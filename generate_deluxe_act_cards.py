import os
import math
from PIL import Image, ImageDraw, ImageFont

os.makedirs('quantum_project/assets/act_cards', exist_ok=True)

W, H = 1280, 720

cards_data = [
    {
        "act": "MODULE 01",
        "title": "QUANTUM FOUNDATIONS",
        "kicker": "APPLIED PHYSICS · QUBIT DYNAMICS",
        "scope": "Classical Odometer vs. Quantum Roulette\nSuperconducting Transmons · CNOT Coupling",
        "speakers": "Nomad · Samosa · Team · Cryogenics Track",
        "slides": "SLIDES 02 - 06",
        "color": (0, 240, 255),      # Cyan
        "bg_dark": (8, 14, 28),
        "icon": "bloch",
        "filename": "act1_foundations.png"
    },
    {
        "act": "MODULE 02",
        "title": "THE QUANTUM ORACLE",
        "kicker": "APPLIED PHYSICS · ALGORITHMIC LOGIC",
        "scope": "Bernstein-Vazirani Formulation\nPhase Kickback Interference · 5-Step Pipeline",
        "speakers": "Nomad (Lead)",
        "slides": "SLIDES 07 - 08",
        "color": (168, 85, 247),    # Purple
        "bg_dark": (18, 10, 32),
        "icon": "oracle",
        "filename": "act2_oracle.png"
    },
    {
        "act": "MODULE 03",
        "title": "HARDWARE BENCHMARKING",
        "kicker": "APPLIED PHYSICS · DECOHERENCE LIMITS",
        "scope": "IBM Eagle 127Q vs. Ideal Simulator\nThe Decoherence Cliff · Scalability Limits",
        "speakers": "Hardware Track · Cryogenics Track · Team · Nomad · Sa",
        "slides": "SLIDES 09 - 13",
        "color": (239, 68, 68),      # Crimson
        "bg_dark": (30, 10, 16),
        "icon": "cliff",
        "filename": "act3_benchmark.png"
    },
    {
        "act": "MODULE 04",
        "title": "TOPOLOGY & SWAP TAX",
        "kicker": "APPLIED PHYSICS · QPU COMPILATION",
        "scope": "5 Lines of Qiskit · Little-Endian Trap\nHeavy-Hex Routing & T1/T2 Clocks",
        "speakers": "Team · Hardware Track · Cryogenics Track",
        "slides": "SLIDES 14 - 19",
        "color": (245, 158, 11),     # Amber
        "bg_dark": (30, 20, 8),
        "icon": "topology",
        "filename": "act4_topology.png"
    },
    {
        "act": "MODULE 05",
        "title": "INDUSTRIAL HORIZONS",
        "kicker": "APPLIED PHYSICS · HARDWARE DEFENSE",
        "scope": "Hardware Trojan Detection · Cryptanalysis\nTransition from Pure Math to Silicon",
        "speakers": "Team · Nomad",
        "slides": "SLIDES 20 - 21",
        "color": (16, 185, 129),     # Emerald
        "bg_dark": (8, 28, 20),
        "icon": "shield",
        "filename": "act5_horizons.png"
    }
]

def draw_card_icon(draw, icon_type, color, cx, cy):
    if icon_type == "bloch":
        # Bloch sphere representation
        r = 75
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(*color, 80), width=2)
        draw.ellipse([cx - r, cy - r//3, cx + r, cy + r//3], outline=(*color, 60), width=1)
        draw.line([cx, cy - r, cx, cy + r], fill=(*color, 120), width=2)
        draw.line([cx - r, cy, cx + r, cy], fill=(*color, 60), width=1)
        # State vector
        vx = cx + int(r * 0.7 * math.cos(math.radians(-45)))
        vy = cy + int(r * 0.7 * math.sin(math.radians(-45)))
        draw.line([cx, cy, vx, vy], fill=color, width=4)
        draw.ellipse([vx - 5, vy - 5, vx + 5, vy + 5], fill=color)
    elif icon_type == "oracle":
        # Oracle box and circuit wires
        bw, bh = 100, 70
        draw.rectangle([cx - bw//2, cy - bh//2, cx + bw//2, cy + bh//2], outline=color, fill=(*color, 30), width=3)
        draw.text((cx - 18, cy - 16), "Uf", fill=color, font=ImageFont.truetype("arialbd.ttf", 32) if os.path.exists("C:/Windows/Fonts/arialbd.ttf") else ImageFont.load_default())
        draw.line([cx - bw//2 - 40, cy - 15, cx - bw//2, cy - 15], fill=(*color, 150), width=2)
        draw.line([cx + bw//2, cy - 15, cx + bw//2 + 40, cy - 15], fill=(*color, 150), width=2)
        draw.line([cx - bw//2 - 40, cy + 15, cx - bw//2, cy + 15], fill=(*color, 150), width=2)
        draw.line([cx + bw//2, cy + 15, cx + bw//2 + 40, cy + 15], fill=(*color, 150), width=2)
    elif icon_type == "cliff":
        # Cliff drop plot
        pw, ph = 120, 80
        ox, oy = cx - pw//2, cy + ph//2
        draw.line([ox, oy, ox + pw, oy], fill=(255, 255, 255, 100), width=2)
        draw.line([ox, oy, ox, oy - ph], fill=(255, 255, 255, 100), width=2)
        points = [(ox, oy - int(ph * 0.95)), (ox + int(pw * 0.25), oy - int(ph * 0.85)),
                  (ox + int(pw * 0.45), oy - int(ph * 0.65)), (ox + int(pw * 0.7), oy - int(ph * 0.15)),
                  (ox + pw, oy - int(ph * 0.05))]
        draw.line(points, fill=color, width=4)
        for p in points:
            draw.ellipse([p[0]-4, p[1]-4, p[0]+4, p[1]+4], fill=color)
    elif icon_type == "topology":
        # Heavy-Hex lattice mini-mesh
        r = 20
        coords = [
            (cx - 40, cy - 25), (cx, cy - 45), (cx + 40, cy - 25),
            (cx - 40, cy + 25), (cx, cy + 45), (cx + 40, cy + 25), (cx, cy)
        ]
        edges = [(0, 1), (1, 2), (0, 3), (2, 5), (3, 4), (4, 5), (1, 6), (6, 4)]
        for e1, e2 in edges:
            draw.line([coords[e1], coords[e2]], fill=(*color, 120), width=2)
        for pt in coords:
            draw.ellipse([pt[0] - 6, pt[1] - 6, pt[0] + 6, pt[1] + 6], fill=color)
    elif icon_type == "shield":
        # Quantum Lock & Shield
        sw, sh = 80, 90
        pts = [(cx, cy - sh//2), (cx + sw//2, cy - sh//4), (cx + sw//2, cy + sh//4),
               (cx, cy + sh//2), (cx - sw//2, cy + sh//4), (cx - sw//2, cy - sh//4)]
        draw.polygon(pts, outline=color, fill=(*color, 35))
        draw.ellipse([cx - 10, cy - 15, cx + 10, cy + 5], fill=color)
        draw.rectangle([cx - 12, cy, cx + 12, cy + 20], fill=color)

for card in cards_data:
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    # Outer card container
    r = 28
    rect = [8, 8, W - 8, H - 8]
    draw.rounded_rectangle(rect, radius=r, fill=card["bg_dark"], outline=card["color"], width=4)
    draw.rounded_rectangle([16, 16, W - 16, H - 16], radius=r - 6, outline=(255, 255, 255, 25), width=1)
    
    # Try fonts
    try:
        font_badge = ImageFont.truetype("arialbd.ttf", 22)
        font_kicker = ImageFont.truetype("arialbd.ttf", 18)
        font_title = ImageFont.truetype("arialbd.ttf", 46)
        font_scope = ImageFont.truetype("arial.ttf", 28)
        font_sub = ImageFont.truetype("arial.ttf", 20)
        font_footer = ImageFont.truetype("arialbd.ttf", 24)
    except:
        font_badge = font_kicker = font_title = font_scope = font_sub = font_footer = ImageFont.load_default()
        
    # Badge
    draw.rounded_rectangle([60, 55, 235, 105], radius=10, fill=(*card["color"], 40), outline=card["color"], width=2)
    draw.text((82, 68), card["act"], fill=card["color"], font=font_badge)
    draw.text((260, 70), card["kicker"], fill=(148, 163, 184), font=font_kicker)
    
    # Title
    draw.text((60, 160), card["title"], fill=(255, 255, 255), font=font_title)
    
    # Scope
    draw.text((60, 260), card["scope"], fill=(203, 213, 225), font=font_scope, spacing=14)
    
    # Draw graphic icon on the right
    draw_card_icon(draw, card["icon"], card["color"], W - 160, 260)
    
    # Divider
    draw.line([(60, 480), (W - 60, 480)], fill=(255, 255, 255, 40), width=2)
    
    # Speaker footer
    draw.text((60, 520), "ASSIGNED SPEAKERS:", fill=(148, 163, 184), font=font_sub)
    draw.text((60, 555), card["speakers"], fill=card["color"], font=font_footer)
    
    # Slide tag
    slide_rect = [W - 270, 530, W - 60, 595]
    draw.rounded_rectangle(slide_rect, radius=8, fill=(255, 255, 255, 20), outline=(255, 255, 255, 50), width=1)
    draw.text((W - 245, 550), card["slides"], fill=(255, 255, 255), font=font_badge)
    
    out_path = os.path.join('quantum_project/assets/act_cards', card["filename"])
    im.save(out_path)
    print(f"Generated deluxe card: {out_path}")
