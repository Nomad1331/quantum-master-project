import os
import math
from PIL import Image, ImageDraw, ImageFont

out_dir_deck1 = r'I:\Career\quantum_project\deck_visuals\deck1_team1_modules'
out_dir_deck2 = r'I:\Career\quantum_project\deck_visuals\deck2_team2_sections'
os.makedirs(out_dir_deck1, exist_ok=True)
os.makedirs(out_dir_deck2, exist_ok=True)

W, H = 1280, 720

# Palette
BG_DARK = (7, 11, 20)           # #070B14
BORDER = (30, 41, 59)           # #1E293B
BORDER_BRIGHT = (51, 65, 85)    # #334155
WHITE = (255, 255, 255)
TEXT_DIM = (148, 163, 184)      # #94A3B8
TEXT_MUTED = (100, 116, 139)    # #64748B

CYAN = (0, 240, 255)
PURPLE = (168, 85, 247)
CRIMSON = (239, 68, 68)
AMBER = (245, 158, 11)
EMERALD = (16, 185, 129)
BLUE = (56, 189, 248)

def get_font(size, bold=False):
    font_file = "arialbd.ttf" if bold else "arial.ttf"
    path = os.path.join("C:/Windows/Fonts", font_file)
    if os.path.exists(path):
        return ImageFont.truetype(path, size)
    return ImageFont.load_default()

def draw_card_icon(draw, icon_type, color, cx, cy):
    if icon_type == "bloch":
        r = 95
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(*color, 90), width=2)
        draw.ellipse([cx - r, cy - r//3, cx + r, cy + r//3], outline=(*color, 60), width=1)
        draw.line([cx, cy - r, cx, cy + r], fill=(*color, 140), width=2)
        draw.line([cx - r, cy, cx + r, cy], fill=(*color, 70), width=1)
        vx = cx + int(r * 0.72 * math.cos(math.radians(-45)))
        vy = cy + int(r * 0.72 * math.sin(math.radians(-45)))
        draw.line([cx, cy, vx, vy], fill=color, width=4)
        draw.ellipse([vx - 6, vy - 6, vx + 6, vy + 6], fill=color)
        draw.text((cx + 10, cy - r - 6), "|0⟩", fill=color, font=get_font(20, bold=True))
        draw.text((cx + 10, cy + r - 22), "|1⟩", fill=color, font=get_font(20, bold=True))
    elif icon_type == "oracle":
        bw, bh = 130, 95
        draw.rectangle([cx - bw//2, cy - bh//2, cx + bw//2, cy + bh//2], outline=color, fill=(*color, 35), width=3)
        draw.text((cx - 22, cy - 22), "Uf", fill=color, font=get_font(40, bold=True))
        draw.line([cx - bw//2 - 50, cy - 20, cx - bw//2, cy - 20], fill=(*color, 160), width=3)
        draw.line([cx + bw//2, cy - 20, cx + bw//2 + 50, cy - 20], fill=(*color, 160), width=3)
        draw.line([cx - bw//2 - 50, cy + 20, cx - bw//2, cy + 20], fill=(*color, 160), width=3)
        draw.line([cx + bw//2, cy + 20, cx + bw//2 + 50, cy + 20], fill=(*color, 160), width=3)
    elif icon_type == "cliff":
        pw, ph = 145, 95
        ox, oy = cx - pw//2, cy + ph//2
        draw.line([ox, oy, ox + pw, oy], fill=(255, 255, 255, 100), width=2)
        draw.line([ox, oy, ox, oy - ph], fill=(255, 255, 255, 100), width=2)
        points = [(ox, oy - int(ph * 0.95)), (ox + int(pw * 0.25), oy - int(ph * 0.88)),
                  (ox + int(pw * 0.45), oy - int(ph * 0.68)), (ox + int(pw * 0.7), oy - int(ph * 0.20)),
                  (ox + pw, oy - int(ph * 0.08))]
        draw.line(points, fill=color, width=4)
        for p in points:
            draw.ellipse([p[0]-6, p[1]-6, p[0]+6, p[1]+6], fill=color)
    elif icon_type == "topology":
        coords = [
            (cx - 50, cy - 32), (cx, cy - 58), (cx + 50, cy - 32),
            (cx - 50, cy + 32), (cx, cy + 58), (cx + 50, cy + 32), (cx, cy)
        ]
        edges = [(0, 1), (1, 2), (0, 3), (2, 5), (3, 4), (4, 5), (1, 6), (6, 4)]
        for e1, e2 in edges:
            draw.line([coords[e1], coords[e2]], fill=(*color, 150), width=3)
        for pt in coords:
            draw.ellipse([pt[0] - 7, pt[1] - 7, pt[0] + 7, pt[1] + 7], fill=color)
    elif icon_type == "shield":
        sw, sh = 100, 115
        pts = [(cx, cy - sh//2), (cx + sw//2, cy - sh//4), (cx + sw//2, cy + sh//4),
               (cx, cy + sh//2), (cx - sw//2, cy + sh//4), (cx - sw//2, cy - sh//4)]
        draw.polygon(pts, outline=color, fill=(*color, 35))
        draw.ellipse([cx - 14, cy - 18, cx + 14, cy + 10], fill=color)
        draw.rectangle([cx - 16, cy + 2, cx + 16, cy + 26], fill=color)
    elif icon_type == "chip":
        cw, ch = 110, 110
        draw.rectangle([cx - cw//2, cy - ch//2, cx + cw//2, cy + ch//2], outline=color, fill=(*color, 35), width=3)
        draw.rectangle([cx - 24, cy - 24, cx + 24, cy + 24], outline=WHITE, fill=(*color, 60), width=2)
        # Pins
        for i in range(-2, 3):
            # Top/Bottom
            draw.line([(cx + i*16, cy - ch//2 - 14), (cx + i*16, cy - ch//2)], fill=color, width=2)
            draw.line([(cx + i*16, cy + ch//2), (cx + i*16, cy + ch//2 + 14)], fill=color, width=2)
            # Left/Right
            draw.line([(cx - cw//2 - 14, cy + i*16), (cx - cw//2, cy + i*16)], fill=color, width=2)
            draw.line([(cx + cw//2, cy + i*16), (cx + cw//2 + 14, cy + i*16)], fill=color, width=2)
    elif icon_type == "photon":
        r = 55
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=color, fill=(*color, 35), width=3)
        draw.ellipse([cx - r + 14, cy - r + 14, cx - r + 34, cy - r + 28], fill=(255, 255, 255, 160))
        draw.text((cx - 26, cy - 14), "|ψ⟩", fill=WHITE, font=get_font(26, bold=True))
        # Beam lines
        draw.line([(cx - r - 45, cy), (cx - r - 10, cy)], fill=(*color, 160), width=3)
        draw.line([(cx + r + 10, cy), (cx + r + 45, cy)], fill=(*color, 160), width=3)

def render_clean_card(data, out_path):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    r = 28
    rect = [10, 10, W - 10, H - 10]
    draw.rounded_rectangle(rect, radius=r, fill=data["bg_dark"], outline=data["color"], width=4)
    draw.rounded_rectangle([18, 18, W - 18, H - 18], radius=r - 6, outline=(255, 255, 255, 25), width=1)
    
    # Grid pattern subtle
    for x in range(40, W - 40, 60):
        draw.line([(x, 30), (x, H - 30)], fill=(30, 41, 59, 30), width=1)
    for y in range(40, H - 40, 60):
        draw.line([(30, y), (W - 30, y)], fill=(30, 41, 59, 30), width=1)
        
    font_badge = get_font(22, bold=True)
    font_kicker = get_font(18, bold=True)
    font_title = get_font(44, bold=True)
    font_scope = get_font(26)
    font_focus_tag = get_font(16, bold=True)
    font_focus_val = get_font(20, bold=True)
    
    # Badge Pill (Top Left)
    bw = 190 if "MODULE" in data["badge"] else 180
    draw.rounded_rectangle([60, 55, 60 + bw, 105], radius=10, fill=(*data["color"], 40), outline=data["color"], width=2)
    draw.text((75, 68), data["badge"], fill=data["color"], font=font_badge)
    draw.text((60 + bw + 25, 70), data["kicker"], fill=TEXT_DIM, font=font_kicker)
    
    # Title
    draw.text((60, 155), data["title"], fill=WHITE, font=font_title)
    
    # Scope (2 lines of scope description)
    draw.text((60, 260), data["scope"], fill=(203, 213, 225), font=font_scope, spacing=14)
    
    # Draw graphic icon on the right
    draw_card_icon(draw, data["icon"], data["color"], W - 175, 275)
    
    # Divider line
    draw.line([(60, 480), (W - 60, 480)], fill=(255, 255, 255, 40), width=2)
    
    # Clean bottom highlight (NO SPEAKERS, NO SLIDE NUMBERS!)
    draw.text((60, 515), "TECHNICAL ARCHITECTURE FOCUS", fill=TEXT_MUTED, font=font_focus_tag)
    draw.text((60, 550), data["focus"], fill=data["color"], font=font_focus_val)
    
    # Department watermark tag bottom-right
    draw.rounded_rectangle([W - 350, 530, W - 60, 585], radius=8, fill=(255, 255, 255, 15), outline=BORDER_BRIGHT, width=1)
    draw.text((W - 335, 547), "APPLIED PHYSICS · Nomad Labs", fill=TEXT_DIM, font=get_font(15, bold=True))
    
    im.save(out_path)
    print("Generated clean card:", out_path)

# ==============================================================================
# DECK 1: TEAM 1'S 5 MODULE CARDS (CLEAN)
# ==============================================================================
deck1_cards = [
    {
        "badge": "MODULE 01",
        "title": "QUANTUM FOUNDATIONS",
        "kicker": "APPLIED PHYSICS · QUBIT DYNAMICS",
        "scope": "Classical Odometer vs. Quantum Superposition\nSuperconducting Transmons & Two-Qubit CNOT Coupling",
        "focus": "Bloch Sphere State Rotation · Entanglement Dynamics",
        "color": CYAN,
        "bg_dark": (8, 14, 28),
        "icon": "bloch",
        "filename": "deck1_module01_foundations.png"
    },
    {
        "badge": "MODULE 02",
        "title": "THE QUANTUM ORACLE",
        "kicker": "APPLIED PHYSICS · ALGORITHMIC LOGIC",
        "scope": "Bernstein–Vazirani Problem Formulation\nPhase Kickback Interference & The 5-Step Pipeline",
        "focus": "Exact O(1) Query Advantage via Destructive Wave Cancellation",
        "color": PURPLE,
        "bg_dark": (18, 10, 32),
        "icon": "oracle",
        "filename": "deck1_module02_oracle.png"
    },
    {
        "badge": "MODULE 03",
        "title": "HARDWARE BENCHMARKING",
        "kicker": "APPLIED PHYSICS · DECOHERENCE LIMITS",
        "scope": "IBM Eagle 127Q Superconducting Hardware vs. Ideal Aer Simulator\nState Fidelity Decay from 4 Qubits (94.8%) to 12 Qubits (59.4%)",
        "focus": "Physical T1 Relaxation Limits · Empirical Scorecard Analysis",
        "color": CRIMSON,
        "bg_dark": (30, 10, 16),
        "icon": "cliff",
        "filename": "deck1_module03_benchmark.png"
    },
    {
        "badge": "MODULE 04",
        "title": "TOPOLOGY & SWAP TAX",
        "kicker": "APPLIED PHYSICS · QPU COMPILATION",
        "scope": "5 Lines of Qiskit Python & The Little-Endian Register Trap\nIBM Heavy-Hex Nearest-Neighbor Coupling & T1/T2 Noise Clocks",
        "focus": "SWAP Gate Decomposition Identity: 1 SWAP = 3 Alternating CNOTs",
        "color": AMBER,
        "bg_dark": (30, 20, 8),
        "icon": "topology",
        "filename": "deck1_module04_topology.png"
    },
    {
        "badge": "MODULE 05",
        "title": "INDUSTRIAL HORIZONS",
        "kicker": "APPLIED PHYSICS · HARDWARE DEFENSE",
        "scope": "Three Strategic Applications: VLSI Testing, Telecom & QPU Benchmarks\nTransitioning from Mathematical Advantage to Cryogenic Reality",
        "focus": "Single-Query Microchip BIST & Stream Cipher Parity Auditing",
        "color": EMERALD,
        "bg_dark": (8, 28, 20),
        "icon": "shield",
        "filename": "deck1_module05_horizons.png"
    }
]

# ==============================================================================
# DECK 2: Security Co-Lead'S TEAM 2 (2 SECTIONS)
# ==============================================================================
deck2_cards = [
    {
        "badge": "SECTION 01",
        "title": "HARDWARE TROJANS & VLSI SECURITY",
        "kicker": "ACT II · SILICON VERIFICATION",
        "scope": "The Global Fabless Dilemma: Outsourced Foundry Risks\nStealth Microchip Bus Backdoors & The 2ᴺ Combinatorial Explosion",
        "focus": "Quantum 1-Query BIST Bus Parity Extraction via Phase Kickback",
        "color": CRIMSON,
        "bg_dark": (28, 10, 16),
        "icon": "chip",
        "filename": "deck2_section01_hardware_trojans.png"
    },
    {
        "badge": "SECTION 02",
        "title": "TELECOM & OPTICAL DEFENSE",
        "kicker": "ACT II · NETWORK SECURITY",
        "scope": "Mobile Stream Ciphers & LFSR Scrambler Wheels (Over-the-Air)\nGlass Fiber Micro-Bend Taps & The Single-Photon No-Cloning Shield",
        "focus": "1-Query Seed Recovery · Fragile Soap Bubble QKD · 25% QBER Alert",
        "color": CYAN,
        "bg_dark": (8, 20, 32),
        "icon": "photon",
        "filename": "deck2_section02_telecom_optical.png"
    }
]

if __name__ == '__main__':
    print("Generating Deck 1 (Team 1 Clean Module Cards)...")
    for c in deck1_cards:
        out_p = os.path.join(out_dir_deck1, c["filename"])
        render_clean_card(c, out_p)
        
    print("\nGenerating Deck 2 (Team 2 Clean Section Cards)...")
    for c in deck2_cards:
        out_p = os.path.join(out_dir_deck2, c["filename"])
        render_clean_card(c, out_p)
        
    print("\nAll clean module cards generated successfully!")
