import os
import math
from PIL import Image, ImageDraw, ImageFont

out_dir = r'I:\Career\quantum_project\deck_visuals'
os.makedirs(out_dir, exist_ok=True)

W, H = 1280, 720

# Colors
BG_DARK = (7, 11, 20)           # #070B14
CARD_BG = (15, 23, 42)          # #0F172A
BORDER = (30, 41, 59)           # #1E293B
BORDER_BRIGHT = (51, 65, 85)    # #334155

CYAN = (0, 242, 254)            # #00F2FE
PURPLE = (168, 85, 247)         # #A855F7
CRIMSON = (239, 68, 68)         # #EF4444
AMBER = (245, 158, 11)          # #F59E0B
EMERALD = (16, 185, 129)        # #10B981
BLUE = (56, 189, 248)           # #38BDF8
WHITE = (255, 255, 255)
TEXT_DIM = (148, 163, 184)      # #94A3B8
TEXT_MUTED = (100, 116, 139)    # #64748B

def get_font(size, bold=False):
    font_file = "arialbd.ttf" if bold else "arial.ttf"
    path = os.path.join("C:/Windows/Fonts", font_file)
    if os.path.exists(path):
        return ImageFont.truetype(path, size)
    return ImageFont.load_default()

def create_base_canvas(badge_text, title_text, kicker_text, accent_color):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    
    # Outer container
    r = 24
    draw.rounded_rectangle([12, 12, W - 12, H - 12], radius=r, fill=BG_DARK, outline=accent_color, width=3)
    draw.rounded_rectangle([20, 20, W - 20, H - 20], radius=r - 6, outline=BORDER_BRIGHT, width=1)
    
    # Grid pattern subtle background
    for x in range(40, W - 40, 60):
        draw.line([(x, 30), (x, H - 30)], fill=(30, 41, 59, 40), width=1)
    for y in range(40, H - 40, 60):
        draw.line([(30, y), (W - 30, y)], fill=(30, 41, 59, 40), width=1)
        
    # Badge Pill
    f_badge = get_font(18, bold=True)
    f_kicker = get_font(16, bold=True)
    f_title = get_font(36, bold=True)
    
    badge_w = 200
    draw.rounded_rectangle([50, 45, 50 + badge_w, 85], radius=8, fill=(*accent_color, 35), outline=accent_color, width=2)
    draw.text((65, 55), badge_text, fill=accent_color, font=f_badge)
    draw.text((65 + badge_w + 20, 56), kicker_text, fill=TEXT_DIM, font=f_kicker)
    
    # Title
    draw.text((50, 105), title_text, fill=WHITE, font=f_title)
    
    # Top divider
    draw.line([(50, 160), (W - 50, 160)], fill=BORDER, width=2)
    
    return im, draw

# ==============================================================================
# VISUAL 01: Cyber Threat & Paradigm Shift (Slide 40 / 41)
# ==============================================================================
def make_visual_01():
    im, draw = create_base_canvas("CYBERSECURITY", "The Post-Quantum Threat: Sequential vs Wave Interference", "PARADIGM SHIFT · ACT II", CYAN)
    
    # Left Box: Classical
    bx1 = [60, 190, 600, 660]
    draw.rounded_rectangle(bx1, radius=16, fill=CARD_BG, outline=BORDER, width=2)
    draw.text((90, 220), "CLASSICAL COMPUTATIONAL HARDNESS", fill=CRIMSON, font=get_font(20, bold=True))
    draw.text((90, 260), "Sequential Guessing · O(N) or O(2^N)", fill=WHITE, font=get_font(24, bold=True))
    draw.text((90, 305), "Tests combinations one after another like an odometer.", fill=TEXT_DIM, font=get_font(18))
    
    # Draw sequential trial boxes
    for i in range(5):
        y = 360 + i * 50
        clr = (100, 116, 139) if i < 4 else CRIMSON
        draw.rounded_rectangle([90, y, 570, y + 40], radius=8, fill=(20, 28, 45), outline=clr, width=1)
        draw.text((110, y + 10), f"Query {i+1}: Testing bitstring {bin(i)[2:].zfill(4)}...", fill=TEXT_DIM, font=get_font(16))
        draw.text((500, y + 10), "WRONG" if i < 4 else "WRONG", fill=CRIMSON, font=get_font(16, bold=True))
        
    draw.text((90, 620), "Result: 4.3 Billion attempts needed for 32-bit keys", fill=CRIMSON, font=get_font(16, bold=True))
    
    # Right Box: Quantum
    bx2 = [680, 190, 1220, 660]
    draw.rounded_rectangle(bx2, radius=16, fill=CARD_BG, outline=CYAN, width=2)
    draw.text((710, 220), "QUANTUM WAVE INTERFERENCE", fill=CYAN, font=get_font(20, bold=True))
    draw.text((710, 260), "Parallel Superposition · Exact O(1) Pass", fill=WHITE, font=get_font(24, bold=True))
    draw.text((710, 305), "Hadamard transforms sample all states simultaneously.", fill=TEXT_DIM, font=get_font(18))
    
    # Draw interference wave graphic
    cy = 450
    for i in range(710, 1190, 4):
        wave1 = math.sin((i - 710) * 0.05) * 40
        wave2 = math.cos((i - 710) * 0.05) * 40
        draw.line([(i, cy + int(wave1)), (i+4, cy + int(wave1))], fill=CYAN, width=3)
        draw.line([(i, cy - int(wave2)), (i+4, cy - int(wave2))], fill=(*CYAN, 80), width=1)
        
    # Superposition badge
    draw.rounded_rectangle([710, 530, 1190, 590], radius=10, fill=(0, 242, 254, 30), outline=CYAN, width=2)
    draw.text((740, 545), "DESTRUCTIVE INTERFERENCE: Cancels 100% of wrong paths", fill=CYAN, font=get_font(17, bold=True))
    draw.text((710, 620), "Result: EXACT 1 QUERY (O(1)) regardless of key length", fill=CYAN, font=get_font(16, bold=True))
    
    path = os.path.join(out_dir, "visual_01_cyber_threat.png")
    im.save(path)
    print("Saved:", path)

# ==============================================================================
# VISUAL 02: Fabless Dilemma & Silicon Supply Chain (Slide 43)
# ==============================================================================
def make_visual_02():
    im, draw = create_base_canvas("SUPPLY CHAIN", "The Global Fabless Dilemma: Where Silicon Custody is Lost", "MICROCHIP VULNERABILITY", AMBER)
    
    # Stage 1: Design HQ
    s1 = [60, 220, 390, 620]
    draw.rounded_rectangle(s1, radius=16, fill=CARD_BG, outline=BLUE, width=2)
    draw.text((90, 250), "STAGE 1: LOCAL DESIGN", fill=BLUE, font=get_font(20, bold=True))
    draw.text((90, 290), "Domestic Tech HQ", fill=WHITE, font=get_font(24, bold=True))
    draw.text((90, 340), "• Full zero-trust security\n• CAD lithography blueprints\n• Cryptographic core layout\n• 100% clean verified code", fill=TEXT_DIM, font=get_font(18), spacing=12)
    draw.rounded_rectangle([90, 530, 360, 580], radius=8, fill=(56, 189, 248, 30), outline=BLUE, width=1)
    draw.text((115, 545), "VERIFIED BLUEPRINTS", fill=BLUE, font=get_font(16, bold=True))
    
    # Arrow 1 -> 2
    draw.line([(400, 420), (460, 420)], fill=AMBER, width=4)
    draw.polygon([(460, 410), (480, 420), (460, 430)], fill=AMBER)
    draw.text((410, 380), "Sent Overseas", fill=TEXT_DIM, font=get_font(14))
    
    # Stage 2: Overseas Foundry (DANGER)
    s2 = [490, 220, 830, 620]
    draw.rounded_rectangle(s2, radius=16, fill=CARD_BG, outline=CRIMSON, width=3)
    draw.text((520, 250), "STAGE 2: OVERSEAS FOUNDRY", fill=CRIMSON, font=get_font(20, bold=True))
    draw.text((520, 290), "Untrusted Fabrication", fill=WHITE, font=get_font(24, bold=True))
    draw.text((520, 340), "• Zero-trust custody LOST\n• Rogue insider access\n• Lithography mask altered\n• Stealth gates inserted!", fill=TEXT_DIM, font=get_font(18), spacing=12)
    draw.rounded_rectangle([520, 530, 800, 580], radius=8, fill=(239, 68, 68, 40), outline=CRIMSON, width=2)
    draw.text((545, 545), "STEALTH GATES INSERTED", fill=CRIMSON, font=get_font(16, bold=True))
    
    # Arrow 2 -> 3
    draw.line([(840, 420), (900, 420)], fill=AMBER, width=4)
    draw.polygon([(900, 410), (920, 420), (900, 430)], fill=AMBER)
    draw.text((850, 380), "Packaged", fill=TEXT_DIM, font=get_font(14))
    
    # Stage 3: Deployed Systems
    s3 = [930, 220, 1220, 620]
    draw.rounded_rectangle(s3, radius=16, fill=CARD_BG, outline=AMBER, width=2)
    draw.text((960, 250), "STAGE 3: DEPLOYMENT", fill=AMBER, font=get_font(20, bold=True))
    draw.text((960, 290), "Mission-Critical Systems", fill=WHITE, font=get_font(24, bold=True))
    draw.text((960, 340), "• Servers, Satellites, Radios\n• Trojan sits 100% dormant\n• Bypasses factory QA tests\n• Awaits runtime trigger!", fill=TEXT_DIM, font=get_font(18), spacing=12)
    draw.rounded_rectangle([960, 530, 1190, 580], radius=8, fill=(245, 158, 11, 30), outline=AMBER, width=1)
    draw.text((980, 545), "DORMANT BACKDOOR", fill=AMBER, font=get_font(16, bold=True))

    path = os.path.join(out_dir, "visual_02_fabless_dilemma.png")
    im.save(path)
    print("Saved:", path)

# ==============================================================================
# VISUAL 03: Hardware Trojan Bus Trapdoor (Slide 44 / 45)
# ==============================================================================
def make_visual_03():
    im, draw = create_base_canvas("VLSI SECURITY", "The Hidden Bus Trapdoor: How Trojans Tap Microchip Interconnects", "HARDWARE BACKDOOR", CRIMSON)
    
    # Left: CPU Block
    draw.rounded_rectangle([70, 220, 290, 580], radius=16, fill=CARD_BG, outline=BLUE, width=2)
    draw.text((100, 250), "CPU CORE", fill=BLUE, font=get_font(22, bold=True))
    draw.text((100, 290), "Secure Registers\n(Master Keys)", fill=WHITE, font=get_font(18))
    draw.rectangle([100, 360, 260, 540], outline=BORDER_BRIGHT, fill=(10, 18, 35))
    draw.text((115, 430), "R0: [ 1 0 1 1 ]\nR1: [ 0 1 1 0 ]\nR2: [ 1 1 0 1 ]", fill=CYAN, font=get_font(18, bold=True), spacing=15)
    
    # Right: Cache Memory
    draw.rounded_rectangle([990, 220, 1210, 580], radius=16, fill=CARD_BG, outline=BLUE, width=2)
    draw.text((1020, 250), "L1 CACHE", fill=BLUE, font=get_font(22, bold=True))
    draw.text((1020, 290), "SRAM Arrays\n(Data Buffers)", fill=WHITE, font=get_font(18))
    draw.rectangle([1020, 360, 1180, 540], outline=BORDER_BRIGHT, fill=(10, 18, 35))
    draw.text((1035, 430), "ADDR 0x00\nADDR 0x04\nADDR 0x08", fill=TEXT_DIM, font=get_font(18), spacing=15)
    
    # Central 8-Line Data Bus
    bus_y_start = 320
    for i in range(8):
        y = bus_y_start + i * 30
        draw.line([(290, y), (990, y)], fill=(56, 189, 248, 120), width=3)
        draw.text((300, y - 10), f"D{i}", fill=TEXT_MUTED, font=get_font(12))
        
    draw.text((580, 260), "64-BIT INTERNAL DATA BUS", fill=WHITE, font=get_font(18, bold=True))
    
    # Parasitic Trojan Taps (Hidden Trapdoor)
    trojan_taps = [0, 1, 3] # Secret 1011
    tx_center = 640
    ty_trojan = 580
    
    for bit in trojan_taps:
        by = bus_y_start + bit * 30
        # Tap junction dot
        draw.ellipse([tx_center - 30 + bit*20 - 5, by - 5, tx_center - 30 + bit*20 + 5, by + 5], fill=CRIMSON)
        # Drop line down to Trojan
        draw.line([(tx_center - 30 + bit*20, by), (tx_center - 30 + bit*20, ty_trojan - 30)], fill=CRIMSON, width=2)
        
    # Trojan Box
    draw.rounded_rectangle([440, ty_trojan - 30, 840, ty_trojan + 70], radius=12, fill=(35, 10, 18), outline=CRIMSON, width=3)
    draw.text((465, ty_trojan - 18), "PARASITIC HARDWARE TROJAN (30 GATES)", fill=CRIMSON, font=get_font(16, bold=True))
    draw.text((465, ty_trojan + 8), "Secret Parity Taps: s = [ 1 0 1 1 ]", fill=WHITE, font=get_font(18, bold=True))
    draw.text((465, ty_trojan + 35), "Leaks parity via RF jitter · 0% delay penalty", fill=TEXT_DIM, font=get_font(14))

    path = os.path.join(out_dir, "visual_03_hardware_trojan_bus.png")
    im.save(path)
    print("Saved:", path)

# ==============================================================================
# VISUAL 04: Combinatorial 2^N vs Quantum 1-Query (Slide 47 / 48)
# ==============================================================================
def make_visual_04():
    im, draw = create_base_canvas("CIRCUIT TESTING", "The 2ᴺ Combinatorial Explosion vs. Quantum Single-Query Sweep", "COMPLEXITY SCORECARD", EMERALD)
    
    # Table Header
    y_h = 200
    draw.rounded_rectangle([60, y_h, 1220, y_h + 50], radius=10, fill=CARD_BG, outline=BORDER_BRIGHT, width=1)
    draw.text((90, y_h + 14), "BUS WIDTH", fill=TEXT_DIM, font=get_font(18, bold=True))
    draw.text((320, y_h + 14), "CLASSICAL TEST VECTORS (2ᴺ)", fill=CRIMSON, font=get_font(18, bold=True))
    draw.text((700, y_h + 14), "CLASSICAL RUNTIME", fill=AMBER, font=get_font(18, bold=True))
    draw.text((980, y_h + 14), "QUANTUM AUDIT", fill=CYAN, font=get_font(18, bold=True))
    
    tiers = [
        ("8-Bit Bus", "256 Vectors", "Microseconds (Fast)", "EXACTLY 1 QUERY (O(1))"),
        ("16-Bit Bus", "65,536 Vectors", "Seconds", "EXACTLY 1 QUERY (O(1))"),
        ("32-Bit Bus", "4,294,967,296 Vectors", "Days / Impractical", "EXACTLY 1 QUERY (O(1))"),
        ("64-Bit Bus", "18.4 Quintillion Vectors", "CENTURIES / IMPOSSIBLE", "EXACTLY 1 QUERY (O(1))")
    ]
    
    for i, (width, vectors, runtime, quantum) in enumerate(tiers):
        y = 270 + i * 85
        bg_row = (15, 23, 42) if i % 2 == 0 else (20, 30, 55)
        border_c = CRIMSON if i >= 2 else BORDER
        draw.rounded_rectangle([60, y, 1220, y + 70], radius=10, fill=bg_row, outline=border_c, width=1 if i < 2 else 2)
        
        draw.text((90, y + 20), width, fill=WHITE, font=get_font(20, bold=True))
        draw.text((320, y + 20), vectors, fill=CRIMSON if i >= 2 else WHITE, font=get_font(20, bold=True))
        draw.text((700, y + 20), runtime, fill=AMBER if i >= 2 else TEXT_DIM, font=get_font(18, bold=(i>=2)))
        
        # Quantum badge
        draw.rounded_rectangle([960, y + 12, 1200, y + 58], radius=8, fill=(0, 242, 254, 30), outline=CYAN, width=2)
        draw.text((980, y + 22), quantum, fill=CYAN, font=get_font(15, bold=True))
        
    # Bottom callout
    draw.rounded_rectangle([60, 620, 1220, 680], radius=10, fill=(16, 185, 129, 25), outline=EMERALD, width=2)
    draw.text((90, 635), "ENGINEERING VERDICT: Quantum Hadamard Superposition bypasses all 18.4 Quintillion states simultaneously.", fill=EMERALD, font=get_font(18, bold=True))

    path = os.path.join(out_dir, "visual_04_combinatorial_vs_quantum.png")
    im.save(path)
    print("Saved:", path)

# ==============================================================================
# VISUAL 05: Mobile Scrambler Wheel (LFSR) (Slide 50 / 51)
# ==============================================================================
def make_visual_05():
    im, draw = create_base_canvas("TELECOMMUNICATIONS", "The Digital Scrambler Wheel: LFSR Keystream Generation", "STREAM CIPHER ENCRYPTION", BLUE)
    
    # Left Box: Plain Voice
    draw.rounded_rectangle([60, 200, 340, 640], radius=16, fill=CARD_BG, outline=BORDER, width=2)
    draw.text((90, 230), "CLEAR VOICE AUDIO", fill=BLUE, font=get_font(20, bold=True))
    draw.text((90, 270), "Analog to Digital Stream", fill=WHITE, font=get_font(18))
    
    # Draw audio waveform
    cy1 = 380
    for x in range(90, 310, 3):
        v = math.sin((x - 90) * 0.1) * 35 + math.sin((x - 90) * 0.25) * 15
        draw.line([(x, cy1 + int(v)), (x+3, cy1 + int(v))], fill=BLUE, width=3)
    draw.text((90, 480), "Binary Audio Bits:\n[ 1 1 0 1 0 0 1 ... ]", fill=WHITE, font=get_font(18, bold=True), spacing=10)
    
    # Middle: Scrambler Wheel (LFSR)
    draw.rounded_rectangle([380, 200, 900, 640], radius=16, fill=CARD_BG, outline=CYAN, width=2)
    draw.text((410, 230), "SCRAMBLER WHEEL (LFSR REGISTERS)", fill=CYAN, font=get_font(20, bold=True))
    draw.text((410, 270), "Linear Feedback Shift Register with Secret Taps", fill=WHITE, font=get_font(18))
    
    # 4 Shift Register Flip-Flops
    for i in range(4):
        rx = 430 + i * 110
        draw.rounded_rectangle([rx, 350, rx + 80, 430], radius=8, fill=(10, 25, 45), outline=CYAN, width=2)
        draw.text((rx + 25, 375), f"Q{3-i}", fill=WHITE, font=get_font(22, bold=True))
        if i < 3:
            # Shift arrow
            draw.line([(rx + 80, 390), (rx + 110, 390)], fill=CYAN, width=3)
            draw.polygon([(rx + 105, 385), (rx + 115, 390), (rx + 105, 395)], fill=CYAN)
            
    # Feedback XOR Gate
    draw.ellipse([630, 490, 670, 530], fill=(20, 35, 65), outline=CYAN, width=2)
    draw.text((642, 498), "⊕", fill=CYAN, font=get_font(24, bold=True))
    draw.line([(470, 430), (470, 510), (630, 510)], fill=CYAN, width=2)
    draw.line([(800, 430), (800, 510), (670, 510)], fill=CYAN, width=2)
    draw.line([(650, 490), (650, 460), (400, 460), (400, 390), (430, 390)], fill=CYAN, width=2)
    draw.text((430, 570), "Linear Feedback Polynomial: P(x) = x⁴ + x + 1", fill=AMBER, font=get_font(16, bold=True))
    
    # Right: Encrypted White Noise
    draw.rounded_rectangle([940, 200, 1220, 640], radius=16, fill=CARD_BG, outline=CRIMSON, width=2)
    draw.text((970, 230), "TRANSMITTED STATIC", fill=CRIMSON, font=get_font(20, bold=True))
    draw.text((970, 270), "Audio ⊕ Keystream", fill=WHITE, font=get_font(18))
    
    # Noise wave
    cy2 = 380
    import random
    random.seed(42)
    for x in range(970, 1190, 4):
        n = random.randint(-40, 40)
        draw.line([(x, cy2 + n), (x+4, cy2 + n)], fill=CRIMSON, width=2)
    draw.text((970, 480), "Over-the-Air:\nPure Pseudorandom Static\n(Zero Voice Intelligible)", fill=TEXT_DIM, font=get_font(16), spacing=8)

    path = os.path.join(out_dir, "visual_05_mobile_scrambler_lfsr.png")
    im.save(path)
    print("Saved:", path)

# ==============================================================================
# VISUAL 06: Quantum Cryptanalysis (Slide 52 / 53)
# ==============================================================================
def make_visual_06():
    im, draw = create_base_canvas("CRYPTANALYSIS", "Turning White Noise Back into Clear Voice in Exactly 1 Query", "QUANTUM DECRYPTION", PURPLE)
    
    # Step 1: Classical static
    draw.rounded_rectangle([60, 220, 390, 620], radius=16, fill=CARD_BG, outline=CRIMSON, width=2)
    draw.text((90, 250), "1. INTERCEPTED NOISE", fill=CRIMSON, font=get_font(20, bold=True))
    draw.text((90, 290), "Pseudorandom Static", fill=WHITE, font=get_font(22, bold=True))
    draw.text((90, 340), "• Sensed over open air\n• Linear recurrence hidden\n• Classical Berlekamp-Massey\n  takes thousands of frames!", fill=TEXT_DIM, font=get_font(18), spacing=12)
    draw.rounded_rectangle([90, 530, 360, 580], radius=8, fill=(239, 68, 68, 30), outline=CRIMSON, width=1)
    draw.text((115, 545), "CLASSICAL DELAY: HIGH", fill=CRIMSON, font=get_font(16, bold=True))
    
    # Arrow 1 -> 2
    draw.line([(400, 420), (460, 420)], fill=PURPLE, width=4)
    draw.polygon([(460, 410), (480, 420), (460, 430)], fill=PURPLE)
    
    # Step 2: Quantum Interference Engine
    draw.rounded_rectangle([490, 220, 830, 620], radius=16, fill=CARD_BG, outline=PURPLE, width=3)
    draw.text((520, 250), "2. QUANTUM ORACLE", fill=PURPLE, font=get_font(20, bold=True))
    draw.text((520, 290), "Phase Kickback Sweep", fill=WHITE, font=get_font(22, bold=True))
    draw.text((520, 340), "• Evaluates recurrence as:\n  f(x) = s · x (mod 2)\n• Destructive interference\n  cancels all false seeds!\n• 1 single quantum query!", fill=TEXT_DIM, font=get_font(18), spacing=12)
    draw.rounded_rectangle([520, 530, 800, 580], radius=8, fill=(168, 85, 247, 40), outline=PURPLE, width=2)
    draw.text((560, 545), "1-QUERY SPEEDUP", fill=PURPLE, font=get_font(16, bold=True))
    
    # Arrow 2 -> 3
    draw.line([(840, 420), (900, 420)], fill=PURPLE, width=4)
    draw.polygon([(900, 410), (920, 420), (900, 430)], fill=PURPLE)
    
    # Step 3: Clear voice recovered
    draw.rounded_rectangle([930, 220, 1220, 620], radius=16, fill=CARD_BG, outline=EMERALD, width=2)
    draw.text((960, 250), "3. RECOVERED VOICE", fill=EMERALD, font=get_font(20, bold=True))
    draw.text((960, 290), "Clear Audio Stream", fill=WHITE, font=get_font(22, bold=True))
    draw.text((960, 340), "• Secret seed recovered\n• Keystream unscrambled\n• Voice audio restored\n• 100% intelligible audio", fill=TEXT_DIM, font=get_font(18), spacing=12)
    draw.rounded_rectangle([960, 530, 1190, 580], radius=8, fill=(16, 185, 129, 30), outline=EMERALD, width=1)
    draw.text((990, 545), "AUDIO 100% RESTORED", fill=EMERALD, font=get_font(16, bold=True))

    path = os.path.join(out_dir, "visual_06_quantum_cryptanalysis.png")
    im.save(path)
    print("Saved:", path)

# ==============================================================================
# VISUAL 07: Fiber Cable Micro-bend Tap (Slide 54 / 55)
# ==============================================================================
def make_visual_07():
    im, draw = create_base_canvas("OPTICAL COMMUNICATIONS", "The Classical Glass Fiber Vulnerability: Undetectable Micro-Bending", "PHYSICAL WIRETAP", CRIMSON)
    
    # Fiber Glass Cable Graphic
    draw.rounded_rectangle([80, 240, 1200, 400], radius=20, fill=(10, 18, 30), outline=BLUE, width=3)
    draw.text((110, 260), "TERRESTRIAL & UNDERSEA GLASS OPTICAL FIBER (Carrying 99% of Global Internet Traffic)", fill=BLUE, font=get_font(18, bold=True))
    
    # Glass Core
    draw.line([(100, 330), (500, 330)], fill=CYAN, width=16)
    # Micro-bend curve
    draw.arc([480, 310, 720, 420], start=180, end=0, fill=CYAN, width=16)
    draw.line([(700, 330), (1180, 330)], fill=CYAN, width=16)
    
    # 99% Main Light
    draw.text((850, 360), "99% of Light Continues Untouched ➔", fill=CYAN, font=get_font(18, bold=True))
    draw.text((850, 390), "(Zero noticeable drop for classical detectors!)", fill=TEXT_DIM, font=get_font(14))
    
    # 1% Light Leak (The Tap)
    for i in range(5):
        lx = 600 + i * 8
        draw.line([(lx, 360), (lx + 80, 490)], fill=(239, 68, 68, 180), width=4)
        
    # Wiretap Sensor Clamp
    draw.rounded_rectangle([620, 490, 950, 630], radius=14, fill=(35, 12, 18), outline=CRIMSON, width=3)
    draw.text((645, 515), "EAVESDROPPER CLAMP SENSOR", fill=CRIMSON, font=get_font(18, bold=True))
    draw.text((645, 550), "• Siphons 1% of leaking photons\n• Copies petabytes of encrypted traffic\n• Classical network notices NOTHING!", fill=WHITE, font=get_font(16), spacing=6)
    
    # Left Callout: Store Now Decrypt Later
    draw.rounded_rectangle([80, 450, 550, 630], radius=14, fill=CARD_BG, outline=AMBER, width=2)
    draw.text((110, 475), "STORE NOW, DECRYPT LATER (SNDL)", fill=AMBER, font=get_font(18, bold=True))
    draw.text((110, 515), "Hostile intelligence agencies hoard encrypted diplomatic\nand banking fiber traffic today, waiting for future quantum\nprocessors to decrypt the master keys.", fill=TEXT_DIM, font=get_font(16), spacing=8)

    path = os.path.join(out_dir, "visual_07_fiber_microbend_wiretap.png")
    im.save(path)
    print("Saved:", path)

# ==============================================================================
# VISUAL 08: The Fragile Soap Bubble / No-Cloning (Slide 56)
# ==============================================================================
def make_visual_08():
    im, draw = create_base_canvas("QUANTUM DEFENSE", "The Fragile Soap Bubble: Single Photons & The No-Cloning Theorem", "PHYSICAL SECURITY", CYAN)
    
    # Left: Classical Light (Splittable)
    b1 = [60, 200, 600, 650]
    draw.rounded_rectangle(b1, radius=16, fill=CARD_BG, outline=BORDER, width=2)
    draw.text((90, 230), "CLASSICAL PULSE (SPLITTABLE)", fill=CRIMSON, font=get_font(20, bold=True))
    draw.text((90, 270), "Billions of Photons Per Bit", fill=WHITE, font=get_font(22, bold=True))
    draw.text((90, 320), "• Billions of identical photons travel together\n• Eavesdropper siphons off 1% of the stream\n• 99% continues safely to destination\n• Result: Secret wiretap with ZERO detection!", fill=TEXT_DIM, font=get_font(18), spacing=14)
    
    # Draw photon shower
    for i in range(12):
        px = 120 + (i % 4) * 110
        py = 490 + (i // 4) * 45
        draw.ellipse([px-10, py-10, px+10, py+10], fill=AMBER)
    draw.text((90, 610), "Status: VULNERABLE TO PASSIVE SPLITTING", fill=CRIMSON, font=get_font(16, bold=True))
    
    # Right: Quantum Single-Photon (The Soap Bubble)
    b2 = [680, 200, 1220, 650]
    draw.rounded_rectangle(b2, radius=16, fill=CARD_BG, outline=CYAN, width=3)
    draw.text((710, 230), "QUANTUM KEY DISTRIBUTION (QKD)", fill=CYAN, font=get_font(20, bold=True))
    draw.text((710, 270), "Single Photon = Fragile Soap Bubble", fill=WHITE, font=get_font(22, bold=True))
    draw.text((710, 320), "• By No-Cloning Theorem (Wootters & Zurek):\n  Unknown quantum states CANNOT be duplicated!\n• Measuring a single photon pops its quantum wave\n• An eavesdropper cannot tap without popping it!", fill=TEXT_DIM, font=get_font(18), spacing=14)
    
    # Draw soap bubble photon
    cx, cy = 950, 520
    r = 55
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=CYAN, fill=(0, 242, 254, 40), width=3)
    draw.ellipse([cx - r + 15, cy - r + 15, cx - r + 35, cy - r + 30], fill=(255, 255, 255, 160))
    draw.text((cx - 30, cy - 10), "|ψ⟩", fill=WHITE, font=get_font(24, bold=True))
    
    draw.text((710, 610), "Status: TOUCH IT AND IT POPS (COLLAPSES)", fill=CYAN, font=get_font(16, bold=True))

    path = os.path.join(out_dir, "visual_08_qkd_soap_bubble.png")
    im.save(path)
    print("Saved:", path)

# ==============================================================================
# VISUAL 09: 25% Error Intrusion Spike (Slide 57)
# ==============================================================================
def make_visual_09():
    im, draw = create_base_canvas("TAMPER DETECTION", "The 25% Error Intrusion Alarm: Eavesdropping Physically Collapses Signal", "PHYSICAL INTRUSION ALERT", CRIMSON)
    
    # Left: Baseline (Clean Link)
    b1 = [60, 200, 550, 640]
    draw.rounded_rectangle(b1, radius=16, fill=CARD_BG, outline=EMERALD, width=2)
    draw.text((90, 230), "NORMAL OPERATION: CLEAN FIBER", fill=EMERALD, font=get_font(20, bold=True))
    draw.text((90, 270), "Alice & Bob in Unperturbed Basis", fill=WHITE, font=get_font(22, bold=True))
    draw.text((90, 320), "• Single photons arrive undisturbed\n• Quantum Bit Error Rate (QBER) ~ 1-2%\n• Secret key generated successfully\n• Cryptographic link 100% SECURE", fill=TEXT_DIM, font=get_font(18), spacing=14)
    
    # Green flat line
    draw.line([(90, 530), (510, 530)], fill=EMERALD, width=4)
    draw.text((90, 550), "QBER < 3% · LINK APPROVED", fill=EMERALD, font=get_font(18, bold=True))
    
    # Right: Eavesdropper Intrusion (Eve Clamp)
    b2 = [630, 200, 1220, 640]
    draw.rounded_rectangle(b2, radius=16, fill=CARD_BG, outline=CRIMSON, width=3)
    draw.text((660, 230), "INTRUSION DETECTED: EVE ATTEMPTS TAP", fill=CRIMSON, font=get_font(20, bold=True))
    draw.text((660, 270), "Mandatory 25% Error Rate Spike", fill=WHITE, font=get_font(22, bold=True))
    draw.text((660, 320), "• Eve cannot guess measurement basis\n• State collapses into random basis\n• Re-transmitted photon introduces 25% error\n• Alice & Bob detect the error instantly!", fill=TEXT_DIM, font=get_font(18), spacing=14)
    
    # Red Spike Line
    draw.line([(660, 530), (820, 530)], fill=EMERALD, width=4)
    draw.line([(820, 530), (860, 420), (1180, 420)], fill=CRIMSON, width=5)
    draw.text((880, 440), "25% QBER SPIKE! (INTRUSION ALERT)", fill=CRIMSON, font=get_font(18, bold=True))
    draw.text((660, 580), "IMMEDIATE REACTION: KEY DISCARDED · ZERO DATA LEAKED", fill=WHITE, font=get_font(16, bold=True))

    path = os.path.join(out_dir, "visual_09_qber_error_alarm.png")
    im.save(path)
    print("Saved:", path)

# ==============================================================================
# VISUAL 10: Real Boundaries of Quantum Advantage (Slide 58)
# ==============================================================================
def make_visual_10():
    im, draw = create_base_canvas("SYNTHESIS", "The Exact Boundaries of Quantum Power: Science vs Sci-Fi Myths", "REALISTIC ENGINEERING MATRIX", EMERALD)
    
    # Left: Where Quantum Wins
    b1 = [60, 200, 620, 640]
    draw.rounded_rectangle(b1, radius=16, fill=CARD_BG, outline=EMERALD, width=2)
    draw.text((90, 230), "WHERE QUANTUM WINS (O(1) SPEEDUP)", fill=EMERALD, font=get_font(20, bold=True))
    draw.text((90, 270), "Structured Linear & Periodic Problems", fill=WHITE, font=get_font(22, bold=True))
    draw.text((90, 325), "✓ Bernstein-Vazirani parity checking in 1 query\n✓ Instant microchip hardware Trojan bus auditing\n✓ Telecom linear stream-cipher cryptanalysis\n✓ Single-photon tamper defense via No-Cloning\n✓ Simon's and Shor's period-finding algorithms", fill=TEXT_DIM, font=get_font(18), spacing=14)
    draw.rounded_rectangle([90, 550, 590, 610], radius=8, fill=(16, 185, 129, 30), outline=EMERALD, width=1)
    draw.text((110, 570), "POWER: Precision wave interference on linear structures", fill=EMERALD, font=get_font(16, bold=True))
    
    # Right: What Quantum Does NOT Do
    b2 = [660, 200, 1220, 640]
    draw.rounded_rectangle(b2, radius=16, fill=CARD_BG, outline=AMBER, width=2)
    draw.text((690, 230), "WHAT QUANTUM DOES NOT SOLVE", fill=AMBER, font=get_font(20, bold=True))
    draw.text((690, 270), "Intractable Limits & Physical Realities", fill=WHITE, font=get_font(22, bold=True))
    draw.text((690, 325), "✗ Does NOT solve NP-complete problems in O(1)\n✗ Unstructured search (Grover) is only √N\n✗ Real silicon suffers T1 relaxation & T2 dephasing\n✗ Heavy-Hex chips incur 3x CNOT SWAP gate tax\n✗ Requires cryogenic cooling to 15 millikelvin", fill=TEXT_DIM, font=get_font(18), spacing=14)
    draw.rounded_rectangle([690, 550, 1190, 610], radius=8, fill=(245, 158, 11, 30), outline=AMBER, width=1)
    draw.text((710, 570), "REALITY: Not magic computing; bound by physical laws", fill=AMBER, font=get_font(16, bold=True))

    path = os.path.join(out_dir, "visual_10_quantum_boundaries.png")
    im.save(path)
    print("Saved:", path)

# Run all generators
if __name__ == '__main__':
    make_visual_01()
    make_visual_02()
    make_visual_03()
    make_visual_04()
    make_visual_05()
    make_visual_06()
    make_visual_07()
    make_visual_08()
    make_visual_09()
    make_visual_10()
    print("All 10 Act II visual assets generated successfully in:", out_dir)
