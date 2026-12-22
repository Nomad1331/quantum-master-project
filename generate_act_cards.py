import os
from PIL import Image, ImageDraw, ImageFont

os.makedirs('quantum_project/assets/act_cards', exist_ok=True)

W, H = 1280, 720

cards_data = [
    {
        "act": "MODULE 01",
        "title": "QUANTUM FOUNDATIONS",
        "scope": "Classical Odometer vs. Superposition\nTransmon Qubit Physics · CNOT Coupling",
        "speakers": "Nomad · Samosa · Team · Cryogenics Track",
        "slides": "SLIDES 02 - 06",
        "color": (0, 240, 255),      # Cyan
        "bg_dark": (10, 18, 36),
        "filename": "act1_foundations.png"
    },
    {
        "act": "MODULE 02",
        "title": "THE QUANTUM ORACLE",
        "scope": "Bernstein-Vazirani Formulation\nPhase Kickback Mechanism · 5-Step Pipeline",
        "speakers": "Nomad (Solo)",
        "slides": "SLIDES 07 - 08",
        "color": (168, 85, 247),    # Violet / Purple
        "bg_dark": (20, 12, 38),
        "filename": "act2_oracle.png"
    },
    {
        "act": "MODULE 03",
        "title": "HARDWARE BENCHMARKING",
        "scope": "IBM Eagle 127Q vs. Ideal Simulator\nThe Decoherence Cliff · Scalability Limits",
        "speakers": "Hardware Track · Cryogenics Track · Team · Nomad · Sa",
        "slides": "SLIDES 09 - 13",
        "color": (239, 68, 68),      # Crimson / Red
        "bg_dark": (36, 12, 18),
        "filename": "act3_benchmark.png"
    },
    {
        "act": "MODULE 04",
        "title": "TOPOLOGY & SWAP TAX",
        "scope": "5 Lines of Qiskit · Little-Endian Trap\nHeavy-Hex Routing & T1/T2 Clocks",
        "speakers": "Team · Hardware Track · Cryogenics Track",
        "slides": "SLIDES 14 - 19",
        "color": (245, 158, 11),     # Amber / Gold
        "bg_dark": (36, 24, 10),
        "filename": "act4_topology.png"
    },
    {
        "act": "MODULE 05",
        "title": "INDUSTRIAL HORIZONS",
        "scope": "Hardware Trojan Detection · Cryptanalysis\nTransition from Pure Math to Silicon",
        "speakers": "Team · Nomad",
        "slides": "SLIDES 20 - 21",
        "color": (16, 185, 129),     # Emerald / Mint
        "bg_dark": (10, 32, 24),
        "filename": "act5_horizons.png"
    }
]

for card in cards_data:
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    # Outer rounded rectangle background
    r = 28
    rect = [8, 8, W - 8, H - 8]
    draw.rounded_rectangle(rect, radius=r, fill=card["bg_dark"], outline=card["color"], width=4)
    
    # Subtle inner border for glass effect
    draw.rounded_rectangle([16, 16, W - 16, H - 16], radius=r - 6, outline=(255, 255, 255, 30), width=1)
    
    # Header badge
    badge_rect = [60, 60, 240, 110]
    draw.rounded_rectangle(badge_rect, radius=12, fill=(*card["color"], 40), outline=card["color"], width=2)
    
    # Try loading default system fonts or standard sans
    try:
        font_badge = ImageFont.truetype("arialbd.ttf", 24)
        font_subhead = ImageFont.truetype("arial.ttf", 20)
        font_title = ImageFont.truetype("arialbd.ttf", 46)
        font_scope = ImageFont.truetype("arial.ttf", 28)
        font_footer = ImageFont.truetype("arialbd.ttf", 22)
    except:
        font_badge = font_subhead = font_title = font_scope = font_footer = ImageFont.load_default()
        
    draw.text((85, 73), card["act"], fill=card["color"], font=font_badge)
    draw.text((270, 75), "APPLIED PHYSICS BENCHMARK", fill=(148, 163, 184), font=font_subhead)
    
    # Title
    draw.text((60, 180), card["title"], fill=(255, 255, 255), font=font_title)
    
    # Scope / Description
    draw.text((60, 280), card["scope"], fill=(203, 213, 225), font=font_scope, spacing=14)
    
    # Decorative circuit line
    draw.line([(60, 480), (W - 60, 480)], fill=(255, 255, 255, 40), width=2)
    
    # Speaker pill
    draw.text((60, 520), "SPEAKERS:", fill=(148, 163, 184), font=font_subhead)
    draw.text((60, 560), card["speakers"], fill=card["color"], font=font_footer)
    
    # Slide badge on bottom right
    slide_rect = [W - 280, 530, W - 60, 600]
    draw.rounded_rectangle(slide_rect, radius=10, fill=(255, 255, 255, 20), outline=(255, 255, 255, 50), width=1)
    draw.text((W - 255, 550), card["slides"], fill=(255, 255, 255), font=font_footer)
    
    out_path = os.path.join('quantum_project/assets/act_cards', card["filename"])
    im.save(out_path)
    print(f"Generated {out_path}")
