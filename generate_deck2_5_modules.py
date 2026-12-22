import os
import math
from PIL import Image, ImageDraw, ImageFont

out_dir = r'I:\Career\quantum_project\deck_visuals\deck2_team2_modules'
os.makedirs(out_dir, exist_ok=True)

W, H = 1280, 720

# Palette
BG_DARK = (7, 11, 20)           # #070B14
BORDER_BRIGHT = (51, 65, 85)    # #334155
WHITE = (255, 255, 255)
TEXT_DIM = (148, 163, 184)      # #94A3B8
TEXT_MUTED = (100, 116, 139)    # #64748B

CYAN = (0, 240, 255)
PURPLE = (168, 85, 247)
CRIMSON = (239, 68, 68)
AMBER = (245, 158, 11)
BLUE = (56, 189, 248)

def get_font(size, bold=False):
    font_file = "arialbd.ttf" if bold else "arial.ttf"
    path = os.path.join("C:/Windows/Fonts", font_file)
    if os.path.exists(path):
        return ImageFont.truetype(path, size)
    return ImageFont.load_default()

def draw_icon(draw, icon_type, color, cx, cy):
    if icon_type == "wafer":
        # Silicon wafer with circuit grid & warning badge
        r = 50
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=color, fill=(*color, 30), width=3)
        # Flat edge of wafer
        draw.line([(cx - r + 15, cy + r - 10), (cx + r - 15, cy + r - 10)], fill=color, width=3)
        # Grid lines inside wafer
        for i in range(-2, 3):
            draw.line([(cx + i*16, cy - 35), (cx + i*16, cy + 30)], fill=(*color, 80), width=1)
            draw.line([(cx - 35, cy + i*16), (cx + 35, cy + i*16)], fill=(*color, 80), width=1)
        # Warning badge
        draw.polygon([(cx, cy - 16), (cx + 14, cy + 12), (cx - 14, cy + 12)], fill=color)
        draw.ellipse([cx - 2, cy - 8, cx + 2, cy - 2], fill=BG_DARK)
        draw.ellipse([cx - 2, cy + 3, cx + 2, cy + 7], fill=BG_DARK)
    elif icon_type == "bus_tap":
        # Microchip IC with bus lines & parasitic tap
        bw, bh = 100, 80
        draw.rectangle([cx - bw//2, cy - bh//2, cx + bw//2, cy + bh//2], outline=color, fill=(*color, 30), width=3)
        draw.text((cx - 30, cy - 12), "BUS BIST", fill=WHITE, font=get_font(14, bold=True))
        # 4 bus lines
        for i in range(4):
            y = cy - 24 + i * 16
            draw.line([(cx - bw//2 - 35, y), (cx - bw//2, y)], fill=(*color, 140), width=2)
            draw.line([(cx + bw//2, y), (cx + bw//2 + 35, y)], fill=(*color, 140), width=2)
        # Parasitic Trojan tap drop
        draw.line([(cx, cy + bh//2), (cx, cy + bh//2 + 25)], fill=CRIMSON, width=3)
        draw.ellipse([cx - 14, cy + bh//2 + 25, cx + 14, cy + bh//2 + 53], fill=(239, 68, 68, 40), outline=CRIMSON, width=2)
        draw.text((cx - 6, cy + bh//2 + 30), "T", fill=CRIMSON, font=get_font(18, bold=True))
    elif icon_type == "lfsr":
        # Scrambler Wheel / Shift register with XOR feedback
        r = 50
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(*color, 90), width=2)
        draw.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], outline=color, fill=(*color, 40), width=2)
        draw.text((cx - 8, cy - 12), "⊕", fill=color, font=get_font(22, bold=True))
        # 4 Spokes
        for ang in [0, 90, 180, 270]:
            rad = math.radians(ang)
            x1 = cx + int(18 * math.cos(rad))
            y1 = cy + int(18 * math.sin(rad))
            x2 = cx + int(r * math.cos(rad))
            y2 = cy + int(r * math.sin(rad))
            draw.line([(x1, y1), (x2, y2)], fill=color, width=3)
            draw.ellipse([x2 - 5, y2 - 5, x2 + 5, y2 + 5], fill=WHITE)
    elif icon_type == "fiber_tap":
        # Glass fiber core with micro-bend
        draw.arc([cx - 50, cy - 40, cx + 50, cy + 40], start=180, end=0, fill=color, width=8)
        draw.line([(cx - 75, cy), (cx - 50, cy)], fill=color, width=8)
        draw.line([(cx + 50, cy), (cx + 75, cy)], fill=color, width=8)
        # 1% light leak rays
        for i in range(4):
            lx = cx - 15 + i * 10
            draw.line([(lx, cy + 5), (lx + 20, cy + 45)], fill=(239, 68, 68, 180), width=3)
        # Tap clamp
        draw.rectangle([cx - 15, cy + 45, cx + 45, cy + 70], outline=CRIMSON, fill=(35, 12, 18), width=2)
        draw.text((cx - 5, cy + 50), "TAP", fill=CRIMSON, font=get_font(12, bold=True))
    elif icon_type == "soap_bubble":
        # Soap bubble with single photon |psi> and shield
        r = 52
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=color, fill=(*color, 35), width=3)
        draw.ellipse([cx - r + 12, cy - r + 12, cx - r + 30, cy - r + 26], fill=(255, 255, 255, 160))
        draw.text((cx - 24, cy - 14), "|ψ⟩", fill=WHITE, font=get_font(26, bold=True))
        # Beam lines
        draw.line([(cx - r - 40, cy), (cx - r - 10, cy)], fill=(*color, 150), width=3)
        draw.line([(cx + r + 10, cy), (cx + r + 40, cy)], fill=(*color, 150), width=3)

def render_card(data, out_path):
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
    bw = 190
    draw.rounded_rectangle([60, 55, 60 + bw, 105], radius=10, fill=(*data["color"], 40), outline=data["color"], width=2)
    draw.text((75, 68), data["badge"], fill=data["color"], font=font_badge)
    draw.text((60 + bw + 25, 70), data["kicker"], fill=TEXT_DIM, font=font_kicker)
    
    # Title
    draw.text((60, 155), data["title"], fill=WHITE, font=font_title)
    
    # Scope
    draw.text((60, 260), data["scope"], fill=(203, 213, 225), font=font_scope, spacing=14)
    
    # Draw graphic icon on the right
    draw_icon(draw, data["icon"], data["color"], W - 175, 275)
    
    # Divider line
    draw.line([(60, 480), (W - 60, 480)], fill=(255, 255, 255, 40), width=2)
    
    # Clean bottom highlight (NO SPEAKERS, NO SLIDE NUMBERS!)
    draw.text((60, 515), "TECHNICAL ARCHITECTURE FOCUS", fill=TEXT_MUTED, font=font_focus_tag)
    draw.text((60, 550), data["focus"], fill=data["color"], font=font_focus_val)
    
    # Department tag bottom-right
    draw.rounded_rectangle([W - 350, 530, W - 60, 585], radius=8, fill=(255, 255, 255, 15), outline=BORDER_BRIGHT, width=1)
    draw.text((W - 335, 547), "APPLIED PHYSICS · Nomad Labs", fill=TEXT_DIM, font=get_font(15, bold=True))
    
    im.save(out_path)
    print("Generated Team 2 Module Card:", out_path)

cards = [
    {
        "badge": "MODULE 06",
        "title": "GLOBAL FOUNDRY & SUPPLY CHAIN RISKS",
        "kicker": "ACT II · HARDWARE VULNERABILITY",
        "scope": "The Global Fabless Dilemma: Outsourced Commercial Foundries\nLithography Mask Tampering & Microscopic 30-Gate Hardware Trojans",
        "focus": "Loss of Zero-Trust Physical Custody During Overseas Fabrication",
        "color": AMBER,
        "bg_dark": (30, 20, 8),
        "icon": "wafer",
        "filename": "deck2_module06_foundry_risks.png"
    },
    {
        "badge": "MODULE 07",
        "title": "VLSI BUS SECURITY & 1-QUERY AUDIT",
        "kicker": "ACT II · SILICON VERIFICATION",
        "scope": "Parasitic Bus Taps on CPU-to-Cache Interconnects\nBypassing the 2ᴺ Combinatorial Explosion via Phase Kickback",
        "focus": "Exact O(1) Single-Pass Built-In Self-Test (BIST) vs. 4.3 Billion Vectors",
        "color": CRIMSON,
        "bg_dark": (30, 10, 16),
        "icon": "bus_tap",
        "filename": "deck2_module07_vlsi_trojans.png"
    },
    {
        "badge": "MODULE 08",
        "title": "TELECOM CIPHERS & CRYPTANALYSIS",
        "kicker": "ACT II · WIRELESS ENCRYPTION",
        "scope": "Cellular Radio Transmissions over Open Airwaves (SDR Interception)\nLFSR Digital Scrambler Wheels & Linear Recurrence Oracles",
        "focus": "Destructive Wave Interference: Turning White Noise to Clear Voice in 1 Query",
        "color": PURPLE,
        "bg_dark": (18, 10, 32),
        "icon": "lfsr",
        "filename": "deck2_module08_telecom_ciphers.png"
    },
    {
        "badge": "MODULE 09",
        "title": "OPTICAL FIBER WIRETAPS & SNDL",
        "kicker": "ACT II · PHYSICAL NETWORK THREAT",
        "scope": "Global Undersea & Terrestrial Glass Fiber Backbones (99% of Internet)\n1% Optical Micro-Bending Leakage & 'Store Now, Decrypt Later'",
        "focus": "Classical Monitoring Blindspot: Passive Light Siphoning With Zero Disruption",
        "color": BLUE,
        "bg_dark": (10, 20, 35),
        "icon": "fiber_tap",
        "filename": "deck2_module09_optical_wiretaps.png"
    },
    {
        "badge": "MODULE 10",
        "title": "QKD & NO-CLONING TAMPER SHIELD",
        "kicker": "ACT II · QUANTUM PHYSICAL DEFENSE",
        "scope": "The No-Cloning Theorem: Single Photons as Fragile Soap Bubbles\nMandatory 25% Error Spike (QBER) Triggering Instant Link Abort",
        "focus": "Unconditional Physical Security: Spying Automatically Collapses the Quantum State",
        "color": CYAN,
        "bg_dark": (8, 14, 28),
        "icon": "soap_bubble",
        "filename": "deck2_module10_qkd_defense.png"
    }
]

if __name__ == '__main__':
    for c in cards:
        p = os.path.join(out_dir, c["filename"])
        render_card(c, p)
    print("\nAll 5 Team 2 Module Cards successfully generated in:", out_dir)
