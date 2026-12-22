import os
import math
from PIL import Image, ImageDraw, ImageFont

out_dir = 'quantum_project/assets/act_cards_v3'
os.makedirs(out_dir, exist_ok=True)

W, H = 1280, 720

cards_data = [
    {
        "act": "MODULE 01",
        "title": "QUANTUM FOUNDATIONS",
        "kicker": "APPLIED PHYSICS · QUBIT DYNAMICS",
        "scope": "Classical Odometer vs. Quantum Superposition\nSuperconducting Transmons · CNOT Coupling",
        "speakers": "Nomad1331 · Foundations Track · Benchmark Track · Cryogenics Track",
        "slides": "SLIDES 16 - 18",
        "color": (0, 240, 255),      # Neon Cyan
        "bg_dark": (8, 14, 28),
        "icon": "bloch",
        "filename": "act1_foundations.png",
        "media_target": "image7.png"
    },
    {
        "act": "MODULE 02",
        "title": "THE QUANTUM ORACLE",
        "kicker": "APPLIED PHYSICS · ALGORITHMIC LOGIC",
        "scope": "Bernstein-Vazirani Problem Formulation\nPhase Kickback Interference · 5-Step Pipeline",
        "speakers": "Nomad1331",
        "slides": "SLIDES 20 - 21",
        "color": (168, 85, 247),    # Electric Purple
        "bg_dark": (18, 10, 32),
        "icon": "oracle",
        "filename": "act2_oracle.png",
        "media_target": "image6.png"
    },
    {
        "act": "MODULE 03",
        "title": "HARDWARE BENCHMARKING",
        "kicker": "APPLIED PHYSICS · DECOHERENCE LIMITS",
        "scope": "IBM Eagle 127Q vs. Ideal Qiskit Simulator\nThe Decoherence Cliff · Scalability Limits",
        "speakers": "Hardware Track · Cryogenics Track · Benchmark Track · Nomad1331 · Foundations Track",
        "slides": "SLIDES 23 - 27",
        "color": (239, 68, 68),      # Crimson Red
        "bg_dark": (30, 10, 16),
        "icon": "cliff",
        "filename": "act3_benchmark.png",
        "media_target": "image5.png"
    },
    {
        "act": "MODULE 04",
        "title": "TOPOLOGY & SWAP TAX",
        "kicker": "APPLIED PHYSICS · QPU COMPILATION",
        "scope": "5 Lines of Qiskit Python · Little-Endian Trap\nHeavy-Hex Routing & T1/T2 Noise Clocks",
        "speakers": "Benchmark Track · Hardware Track · Cryogenics Track",
        "slides": "SLIDES 29 - 34",
        "color": (245, 158, 11),     # Amber Gold
        "bg_dark": (30, 20, 8),
        "icon": "topology",
        "filename": "act4_topology.png",
        "media_target": "image4.png"
    },
    {
        "act": "MODULE 05",
        "title": "INDUSTRIAL HORIZONS",
        "kicker": "APPLIED PHYSICS · HARDWARE DEFENSE",
        "scope": "Hardware Trojan Detection · Cryptanalysis Speedup\nTransition from Pure Math to Silicon & QEC",
        "speakers": "Benchmark Track · Nomad1331",
        "slides": "SLIDES 36 - 37",
        "color": (16, 185, 129),     # Emerald Green
        "bg_dark": (8, 28, 20),
        "icon": "shield",
        "filename": "act5_horizons.png",
        "media_target": "image3.png"
    }
]

def draw_card_icon(draw, icon_type, color, cx, cy):
    if icon_type == "bloch":
        r = 85
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(*color, 80), width=2)
        draw.ellipse([cx - r, cy - r//3, cx + r, cy + r//3], outline=(*color, 60), width=1)
        draw.line([cx, cy - r, cx, cy + r], fill=(*color, 120), width=2)
        draw.line([cx - r, cy, cx + r, cy], fill=(*color, 60), width=1)
        # Vector
        vx = cx + int(r * 0.72 * math.cos(math.radians(-45)))
        vy = cy + int(r * 0.72 * math.sin(math.radians(-45)))
        draw.line([cx, cy, vx, vy], fill=color, width=4)
        draw.ellipse([vx - 5, vy - 5, vx + 5, vy + 5], fill=color)
        draw.text((cx + 8, cy - r - 2), "|0⟩", fill=color, font=ImageFont.truetype("arialbd.ttf", 20) if os.path.exists("C:/Windows/Fonts/arialbd.ttf") else ImageFont.load_default())
        draw.text((cx + 8, cy + r - 20), "|1⟩", fill=color, font=ImageFont.truetype("arialbd.ttf", 20) if os.path.exists("C:/Windows/Fonts/arialbd.ttf") else ImageFont.load_default())
    elif icon_type == "oracle":
        bw, bh = 110, 80
        draw.rectangle([cx - bw//2, cy - bh//2, cx + bw//2, cy + bh//2], outline=color, fill=(*color, 35), width=3)
        draw.text((cx - 20, cy - 20), "Uf", fill=color, font=ImageFont.truetype("arialbd.ttf", 36) if os.path.exists("C:/Windows/Fonts/arialbd.ttf") else ImageFont.load_default())
        draw.line([cx - bw//2 - 45, cy - 18, cx - bw//2, cy - 18], fill=(*color, 160), width=3)
        draw.line([cx + bw//2, cy - 18, cx + bw//2 + 45, cy - 18], fill=(*color, 160), width=3)
        draw.line([cx - bw//2 - 45, cy + 18, cx - bw//2, cy + 18], fill=(*color, 160), width=3)
        draw.line([cx + bw//2, cy + 18, cx + bw//2 + 45, cy + 18], fill=(*color, 160), width=3)
    elif icon_type == "cliff":
        pw, ph = 130, 85
        ox, oy = cx - pw//2, cy + ph//2
        draw.line([ox, oy, ox + pw, oy], fill=(255, 255, 255, 100), width=2)
        draw.line([ox, oy, ox, oy - ph], fill=(255, 255, 255, 100), width=2)
        points = [(ox, oy - int(ph * 0.95)), (ox + int(pw * 0.25), oy - int(ph * 0.88)),
                  (ox + int(pw * 0.45), oy - int(ph * 0.68)), (ox + int(pw * 0.7), oy - int(ph * 0.20)),
                  (ox + pw, oy - int(ph * 0.08))]
        draw.line(points, fill=color, width=4)
        for p in points:
            draw.ellipse([p[0]-5, p[1]-5, p[0]+5, p[1]+5], fill=color)
    elif icon_type == "topology":
        coords = [
            (cx - 45, cy - 28), (cx, cy - 50), (cx + 45, cy - 28),
            (cx - 45, cy + 28), (cx, cy + 50), (cx + 45, cy + 28), (cx, cy)
        ]
        edges = [(0, 1), (1, 2), (0, 3), (2, 5), (3, 4), (4, 5), (1, 6), (6, 4)]
        for e1, e2 in edges:
            draw.line([coords[e1], coords[e2]], fill=(*color, 140), width=3)
        for pt in coords:
            draw.ellipse([pt[0] - 7, pt[1] - 7, pt[0] + 7, pt[1] + 7], fill=color)
    elif icon_type == "shield":
        sw, sh = 90, 100
        pts = [(cx, cy - sh//2), (cx + sw//2, cy - sh//4), (cx + sw//2, cy + sh//4),
               (cx, cy + sh//2), (cx - sw//2, cy + sh//4), (cx - sw//2, cy - sh//4)]
        draw.polygon(pts, outline=color, fill=(*color, 35))
        draw.ellipse([cx - 12, cy - 16, cx + 12, cy + 8], fill=color)
        draw.rectangle([cx - 14, cy + 2, cx + 14, cy + 24], fill=color)

for card in cards_data:
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    # Outer card container
    r = 28
    rect = [8, 8, W - 8, H - 8]
    draw.rounded_rectangle(rect, radius=r, fill=card["bg_dark"], outline=card["color"], width=4)
    draw.rounded_rectangle([16, 16, W - 16, H - 16], radius=r - 6, outline=(255, 255, 255, 25), width=1)
    
    try:
        font_badge = ImageFont.truetype("arialbd.ttf", 22)
        font_kicker = ImageFont.truetype("arialbd.ttf", 18)
        font_title = ImageFont.truetype("arialbd.ttf", 44)
        font_scope = ImageFont.truetype("arial.ttf", 27)
        font_sub = ImageFont.truetype("arial.ttf", 19)
        font_footer = ImageFont.truetype("arialbd.ttf", 23)
    except:
        font_badge = font_kicker = font_title = font_scope = font_sub = font_footer = ImageFont.load_default()
        
    # Badge
    draw.rounded_rectangle([60, 55, 235, 105], radius=10, fill=(*card["color"], 40), outline=card["color"], width=2)
    draw.text((82, 68), card["act"], fill=card["color"], font=font_badge)
    draw.text((260, 70), card["kicker"], fill=(148, 163, 184), font=font_kicker)
    
    # Title
    draw.text((60, 155), card["title"], fill=(255, 255, 255), font=font_title)
    
    # Scope
    draw.text((60, 255), card["scope"], fill=(203, 213, 225), font=font_scope, spacing=14)
    
    # Draw graphic icon on the right
    draw_card_icon(draw, card["icon"], card["color"], W - 160, 260)
    
    # Divider
    draw.line([(60, 480), (W - 60, 480)], fill=(255, 255, 255, 40), width=2)
    
    # Speaker footer (Actual Names!)
    draw.text((60, 520), "ASSIGNED SPEAKERS:", fill=(148, 163, 184), font=font_sub)
    draw.text((60, 555), card["speakers"], fill=card["color"], font=font_footer)
    
    # Slide tag (Confirmed exact slide numbers from the 39-slide PPT!)
    slide_rect = [W - 280, 528, W - 60, 592]
    draw.rounded_rectangle(slide_rect, radius=10, fill=(255, 255, 255, 22), outline=(255, 255, 255, 55), width=1)
    cx = (slide_rect[0] + slide_rect[2]) / 2
    cy = (slide_rect[1] + slide_rect[3]) / 2
    draw.text((cx, cy), card["slides"], fill=(255, 255, 255), font=font_badge, anchor="mm")
    
    out_path = os.path.join(out_dir, card["filename"])
    im.save(out_path)
    print(f"Generated v3 card: {out_path} -> {card['slides']}")
