import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
draw = ImageDraw.Draw(im)

# Outer card container
r = 28
rect = [8, 8, W - 8, H - 8]
draw.rounded_rectangle(rect, radius=r, fill=(10, 16, 32), outline=(0, 240, 255), width=4)
draw.rounded_rectangle([16, 16, W - 16, H - 16], radius=r - 6, outline=(168, 85, 247, 80), width=2)

try:
    font_badge = ImageFont.truetype("arialbd.ttf", 22)
    font_kicker = ImageFont.truetype("arialbd.ttf", 18)
    font_title = ImageFont.truetype("arialbd.ttf", 46)
    font_sub = ImageFont.truetype("arial.ttf", 26)
    font_pill = ImageFont.truetype("arialbd.ttf", 20)
    font_footer = ImageFont.truetype("arialbd.ttf", 24)
except:
    font_badge = font_kicker = font_title = font_sub = font_pill = font_footer = ImageFont.load_default()

# Header badge
draw.rounded_rectangle([60, 55, 300, 105], radius=10, fill=(0, 240, 255, 40), outline=(0, 240, 255), width=2)
draw.text((80, 68), "MASTER BLUEPRINT", fill=(0, 240, 255), font=font_badge)
draw.text((330, 70), "APPLIED PHYSICS (Quantum Lab) · Nomad Labs", fill=(148, 163, 184), font=font_kicker)

# Title
draw.text((60, 155), "QUANTUM EXECUTION", fill=(255, 255, 255), font=font_title)
draw.text((60, 215), "ROADMAP", fill=(0, 240, 255), font=font_title)

# Subtitle
draw.text((60, 290), "Tracking Bernstein–Vazirani speedup from abstract\nunitary matrices directly onto IBM Eagle 127Q hardware.", fill=(203, 213, 225), font=font_sub, spacing=10)

# 5 Module Pill badges in a horizontal row
modules = [
    ("01 FND", (0, 240, 255)),
    ("02 ALG", (168, 85, 247)),
    ("03 BENCH", (239, 68, 68)),
    ("04 TOPO", (245, 158, 11)),
    ("05 HORIZ", (16, 185, 129))
]

bx = 60
by = 410
bw = 220
bh = 65
gap = 18

for name, col in modules:
    draw.rounded_rectangle([bx, by, bx + bw, by + bh], radius=12, fill=(*col, 30), outline=col, width=2)
    draw.text((bx + 35, by + 18), name, fill=(255, 255, 255), font=font_pill)
    bx += bw + gap

# Divider
draw.line([(60, 520), (W - 60, 520)], fill=(255, 255, 255, 40), width=2)

# Footer prompt
draw.text((60, 560), "5 PRESENTERS · 20 STAGES", fill=(148, 163, 184), font=font_kicker)
draw.text((W - 460, 555), "CLICK TO EXPAND DECK ➔", fill=(0, 240, 255), font=font_footer)

out_path = 'quantum_project/assets/act_cards/master_card.png'
im.save(out_path)
print(f"Generated {out_path}!")
