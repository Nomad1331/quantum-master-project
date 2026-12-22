import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

print("Loading Quantum_animated.pptx...")
prs = pptx.Presentation(r'I:\Career\quantum_project\Quantum_animated.pptx')
print(f"Current slide count: {len(prs.slides)}")

# Theme Colors
BG_COLOR = RGBColor(7, 11, 20)       # #070B14
CARD_BG = RGBColor(15, 23, 42)       # #0F172A
CARD_BORDER = RGBColor(30, 41, 59)   # #1E293B
TEXT_WHITE = RGBColor(255, 255, 255)
TEXT_DIM = RGBColor(148, 163, 184)   # #94A3B8
TEXT_MUTED = RGBColor(100, 116, 139) # #64748B

COLOR_CYAN = RGBColor(0, 240, 255)
COLOR_AMBER = RGBColor(245, 158, 11)
COLOR_EMERALD = RGBColor(16, 185, 129)
COLOR_CRIMSON = RGBColor(239, 68, 68)
COLOR_PURPLE = RGBColor(168, 85, 247)

def create_styled_slide(prs, kicker, title, lead, accent_color=COLOR_CYAN):
    blank_layout = prs.slide_layouts[6] # Blank
    slide = prs.slides.add_slide(blank_layout)
    
    # Background
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
    bg.fill.solid()
    bg.fill.fore_color.rgb = BG_COLOR
    bg.line.fill.background()
    
    # Kicker
    tb_k = slide.shapes.add_textbox(Inches(0.8), Inches(0.55), Inches(11.5), Inches(0.4))
    tf_k = tb_k.text_frame
    tf_k.margin_left = tf_k.margin_right = tf_k.margin_top = tf_k.margin_bottom = 0
    p_k = tf_k.paragraphs[0]
    p_k.text = kicker.upper()
    p_k.font.bold = True
    p_k.font.size = Pt(12)
    p_k.font.color.rgb = accent_color
    
    # Title
    tb_t = slide.shapes.add_textbox(Inches(0.8), Inches(0.95), Inches(11.5), Inches(0.8))
    tf_t = tb_t.text_frame
    tf_t.margin_left = tf_t.margin_right = tf_t.margin_top = tf_t.margin_bottom = 0
    p_t = tf_t.paragraphs[0]
    p_t.text = title
    p_t.font.bold = True
    p_t.font.size = Pt(26)
    p_t.font.color.rgb = TEXT_WHITE
    
    # Lead subtitle
    if lead:
        tb_l = slide.shapes.add_textbox(Inches(0.8), Inches(1.75), Inches(11.5), Inches(0.6))
        tf_l = tb_l.text_frame
        tf_l.margin_left = tf_l.margin_right = tf_l.margin_top = tf_l.margin_bottom = 0
        tf_l.word_wrap = True
        p_l = tf_l.paragraphs[0]
        p_l.text = lead
        p_l.font.size = Pt(14)
        p_l.font.color.rgb = TEXT_DIM
        
    return slide

def add_two_column_cards(slide, col1_data, col2_data):
    # Left Card
    c1 = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(2.45), Inches(5.6), Inches(4.3))
    c1.fill.solid()
    c1.fill.fore_color.rgb = CARD_BG
    c1.line.color.rgb = CARD_BORDER
    c1.line.width = Pt(1)
    
    tb1 = slide.shapes.add_textbox(Inches(1.1), Inches(2.75), Inches(5.0), Inches(3.7))
    tf1 = tb1.text_frame
    tf1.word_wrap = True
    
    p_tag1 = tf1.paragraphs[0]
    p_tag1.text = col1_data['tag'].upper()
    p_tag1.font.bold = True
    p_tag1.font.size = Pt(11)
    p_tag1.font.color.rgb = col1_data.get('accent', COLOR_CYAN)
    
    p_title1 = tf1.add_paragraph()
    p_title1.text = col1_data['title']
    p_title1.font.bold = True
    p_title1.font.size = Pt(18)
    p_title1.font.color.rgb = TEXT_WHITE
    p_title1.space_before = Pt(8)
    p_title1.space_after = Pt(12)
    
    for pt in col1_data['points']:
        p_body1 = tf1.add_paragraph()
        p_body1.text = "• " + pt
        p_body1.font.size = Pt(13)
        p_body1.font.color.rgb = TEXT_DIM
        p_body1.space_after = Pt(6)

    # Right Card
    c2 = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(2.45), Inches(5.6), Inches(4.3))
    c2.fill.solid()
    c2.fill.fore_color.rgb = CARD_BG
    c2.line.color.rgb = CARD_BORDER
    c2.line.width = Pt(1)
    
    tb2 = slide.shapes.add_textbox(Inches(7.1), Inches(2.75), Inches(5.0), Inches(3.7))
    tf2 = tb2.text_frame
    tf2.word_wrap = True
    
    p_tag2 = tf2.paragraphs[0]
    p_tag2.text = col2_data['tag'].upper()
    p_tag2.font.bold = True
    p_tag2.font.size = Pt(11)
    p_tag2.font.color.rgb = col2_data.get('accent', COLOR_AMBER)
    
    p_title2 = tf2.add_paragraph()
    p_title2.text = col2_data['title']
    p_title2.font.bold = True
    p_title2.font.size = Pt(18)
    p_title2.font.color.rgb = TEXT_WHITE
    p_title2.space_before = Pt(8)
    p_title2.space_after = Pt(12)
    
    for pt in col2_data['points']:
        p_body2 = tf2.add_paragraph()
        p_body2.text = "• " + pt
        p_body2.font.size = Pt(13)
        p_body2.font.color.rgb = TEXT_DIM
        p_body2.space_after = Pt(6)

print("Adding Act II Slides for Team 2...")

# -------------------------------------------------------------
# SLIDE 40: ACT II CO-LEAD OVERVIEW (Security Co-Lead)
# -------------------------------------------------------------
s40 = create_styled_slide(
    prs,
    kicker="ACT II · POST-QUANTUM CYBERSECURITY & HARDWARE DEFENSE",
    title="The Security Equation: When Classical Codes Meet Quantum Interference",
    lead="Team 2 Investigation · Led by Security Co-Lead with VLSI Security Track, Telecom Track, Cryptanalysis Track, and QKD Defense Track",
    accent_color=COLOR_PURPLE
)
add_two_column_cards(
    s40,
    {
        'tag': 'THE CYBERSECURITY THREAT',
        'title': 'The Breakdown of Classical Assumptions',
        'accent': COLOR_CRIMSON,
        'points': [
            "Classical security relies on computational hardness: problems that take classical computers thousands of years to brute-force.",
            "Quantum interference fundamentally changes the rules: algorithms can evaluate hidden patterns in parallel in a single query.",
            "Everything from semiconductor microchips to cellular towers must adapt to the quantum era."
        ]
    },
    {
        'tag': 'OUR THREE DEFENSE DOMAINS',
        'title': 'Applied Engineering Pillars',
        'accent': COLOR_PURPLE,
        'points': [
            "Domain 1: Silicon Microchip Security — Auditing fabrication backdoors (Hardware Trojans) before chips enter defense networks.",
            "Domain 2: Telecom Radio Cryptanalysis — Demonstrating vulnerabilities in legacy mobile stream ciphers (GSM A5/1).",
            "Domain 3: Quantum Optical Defense — Building unhackable fiber communications via the No-Cloning Theorem."
        ]
    }
)

# -------------------------------------------------------------
# SLIDE 41: THE SILICON SUPPLY CHAIN TRAP (Security Co-Lead)
# -------------------------------------------------------------
s41 = create_styled_slide(
    prs,
    kicker="HARDWARE VULNERABILITY · FOUNDRY RISKS",
    title="The Global Microchip Supply Chain Problem",
    lead="Why modern tech giants cannot fully trust the silicon chips in their own devices",
    accent_color=COLOR_CRIMSON
)
add_two_column_cards(
    s41,
    {
        'tag': 'THE FABLESS DILEMMA',
        'title': 'Blueprints Sent Overseas',
        'accent': COLOR_AMBER,
        'points': [
            "Leading semiconductor companies design microchips locally, but outsource fabrication to overseas commercial foundries.",
            "Once design blueprints (GDSII mask files) leave the designer's hands, physical access to the silicon is lost during fabrication.",
            "A rogue insider at the foundry can modify lithography masks to etch unauthorized logic gates directly into the silicon."
        ]
    },
    {
        'tag': 'THE HARDWARE TROJAN',
        'title': 'The Stealth Silicon Trapdoor',
        'accent': COLOR_CRIMSON,
        'points': [
            "A Hardware Trojan is tiny: as few as 30 rogue transistors buried among billions of legitimate logic gates.",
            "It stays completely asleep during standard factory testing, avoiding detection by automated inspection.",
            "Trigger: Only wakes up after months of operation (e.g. after a rare 32-bit counter overflows) to leak encryption keys or disable defense circuits."
        ]
    }
)

# -------------------------------------------------------------
# SLIDE 42: SILICON HARDWARE TROJAN DETECTION (VLSI Security Track)
# -------------------------------------------------------------
s42 = create_styled_slide(
    prs,
    kicker="VLSI SECURITY · HARDWARE TROJAN AUDITING",
    title="The Hidden Trapdoor in Microchip Data Buses",
    lead="Presenter: VLSI Security Track · Catching stealth foundry backdoors before microchips deploy",
    accent_color=COLOR_AMBER
)
add_two_column_cards(
    s42,
    {
        'tag': 'THE INFECTION MECHANISM',
        'title': 'How a Trojan Hijacks the Bus',
        'accent': COLOR_AMBER,
        'points': [
            "The Trojan secretly taps into internal chip bus lines (e.g. connecting CPU registers to cache memory).",
            "When dormant, it draws negligible leakage power and induces zero measurable clock delay.",
            "When activated, it flips specific bus lines or leaks cryptographic keys through power rail side-channels."
        ]
    },
    {
        'tag': 'THE FACTORY INSPECTION CHALLENGE',
        'title': 'Why Standard Tests Fail',
        'accent': COLOR_CRIMSON,
        'points': [
            "Optical microscope scans destroy the chip and cannot inspect millions of layers across an entire wafer.",
            "Functional testing cannot trigger the Trojan because the activation code is unknown to the testing engineers.",
            "Physical chips must be audited rapidly at line speed without destroying the silicon package."
        ]
    }
)

# -------------------------------------------------------------
# SLIDE 43: QUANTUM BIST: 1 QUERY VS 4.3 BILLION TESTS (VLSI Security Track)
# -------------------------------------------------------------
s43 = create_styled_slide(
    prs,
    kicker="CIRCUIT TESTING · 1-QUERY BUS AUDIT",
    title="Classical Combinatorial Explosion vs. Quantum Sweep",
    lead="Presenter: VLSI Security Track · Built-In Self-Test (BIST) accelerated by quantum parity checking",
    accent_color=COLOR_EMERALD
)
add_two_column_cards(
    s43,
    {
        'tag': 'CLASSICAL BRUTE-FORCE',
        'title': 'The 2^N Combinatorial Trap',
        'accent': COLOR_CRIMSON,
        'points': [
            "An 8-line internal bus requires 256 test vectors. A standard 32-line bus requires 4,294,967,296 test vectors!",
            "Testing all combinations sequentially would take weeks per chip on multimillion-dollar factory tester equipment.",
            "Automated Test Equipment (ATE) is forced to sample random vectors, leaving stealth backdoors completely undiscovered."
        ]
    },
    {
        'tag': 'THE QUANTUM 1-QUERY STRIKE',
        'title': 'Parallel Phase Wave Sensor',
        'accent': COLOR_EMERALD,
        'points': [
            "Because the Trojan creates an unauthorized linear perturbation on the bus, it maps directly to an oracle function.",
            "Quantum BIST injects a superposition wave across all bus lines simultaneously.",
            "In exactly ONE single query cycle, the infected bus line reflects with an inverted phase: pinpointing the Trojan instantly!",
            "⚡ Live Web Bench Action: VLSI Security Track runs the 8-beam parallel quantum scan on Beat 06."
        ]
    }
)

# -------------------------------------------------------------
# SLIDE 44: TELECOM RADIO CIPHERS & SCRAMBLERS (Telecom Track)
# -------------------------------------------------------------
s44 = create_styled_slide(
    prs,
    kicker="TELECOMMUNICATIONS · MOBILE ENCRYPTION",
    title="The Digital Scrambler Wheel in Cellular Networks",
    lead="Presenter: Telecom Track · How mobile voice and radio communications encrypt data over the air",
    accent_color=COLOR_CYAN
)
add_two_column_cards(
    s44,
    {
        'tag': 'THE OVER-THE-AIR THREAT',
        'title': 'Protecting Broadcast Radio',
        'accent': COLOR_CYAN,
        'points': [
            "When you speak on a mobile phone or military radio, electromagnetic signals radiate in all directions through open air.",
            "Anyone nearby with a simple antenna or Software Defined Radio (SDR) can intercept the raw radio transmission.",
            "To prevent eavesdropping, legacy standards (like GSM 2G/3G A5/1 and Bluetooth E0) encrypt audio in real time using stream ciphers."
        ]
    },
    {
        'tag': 'THE SCRAMBLER WHEEL',
        'title': 'Linear Feedback Shift Registers (LFSR)',
        'accent': COLOR_AMBER,
        'points': [
            "A stream cipher uses an LFSR: a digital scrambling wheel that ticks forward with every clock cycle.",
            "It continuously generates a pseudo-random stream of 1s and 0s called the 'keystream'.",
            "Clear Voice Audio ⊕ Keystream = Scrambled Radio Ciphertext. To classical listeners, it sounds like pure white static noise."
        ]
    }
)

# -------------------------------------------------------------
# SLIDE 45: CRACKING TELECOM CIPHERS IN ONE SHOT (Cryptanalysis Track)
# -------------------------------------------------------------
s45 = create_styled_slide(
    prs,
    kicker="CRYPTANALYSIS · LINEAR RECURRENCE",
    title="Turning White Noise Back into Clear Voice",
    lead="Presenter: Cryptanalysis Track · Breaking the LFSR scrambling generator using quantum interference",
    accent_color=COLOR_EMERALD
)
add_two_column_cards(
    s45,
    {
        'tag': 'THE FALSE SENSE OF SECURITY',
        'title': 'Why Classical Hackers Struggle',
        'accent': COLOR_AMBER,
        'points': [
            "The generated keystream looks completely random to standard statistical tests.",
            "Classical cryptanalysis requires recording long audio samples and solving complex matrix equations over hundreds of hours.",
            "Telecom carriers assumed the mathematical recurrence was secure enough for real-time mobile calls."
        ]
    },
    {
        'tag': 'THE QUANTUM DECRYPTION STRIKE',
        'title': '1-Query Recurrence Recovery',
        'accent': COLOR_EMERALD,
        'points': [
            "The scrambling wheel is governed by fixed hardware feedback taps — a linear function over binary Galois fields GF(2).",
            "A quantum algorithm queries the keystream generator in superposition and recovers ALL feedback taps in ONE single query!",
            "Once the generator is cracked, the entire radio transmission decrypts in real time.",
            "⚡ Live Web Bench Action: Telecom Track & Cryptanalysis Track live-decrypt the intercepted GSM transmission on Beat 07."
        ]
    }
)

# -------------------------------------------------------------
# SLIDE 46: THE FIBER-OPTIC WIRETAP THREAT (QKD Defense Track)
# -------------------------------------------------------------
s46 = create_styled_slide(
    prs,
    kicker="OPTICAL COMMUNICATIONS · PHYSICAL WIRETAPPING",
    title="Why Classical Internet Cables Can Be Secretly Tapped",
    lead="Presenter: QKD Defense Track · The fundamental physical vulnerability of classical glass fiber cables",
    accent_color=COLOR_CRIMSON
)
add_two_column_cards(
    s46,
    {
        'tag': 'THE CLASSICAL WIRETAP',
        'title': 'Undetectable Fiber Bending',
        'accent': COLOR_CRIMSON,
        'points': [
            "Undersea and terrestrial internet backbones carry petabytes of encrypted data through glass optical fiber lines.",
            "An adversary can physically clamp onto a fiber optic cable, introduce a tiny micro-bend, and siphon off 1% of the light leakage.",
            "Because billions of photons travel together, this tiny light leak is completely invisible to classical network monitoring!"
        ]
    },
    {
        'tag': 'STORE NOW, DECRYPT LATER',
        'title': 'Harvesting Encrypted Data',
        'accent': COLOR_AMBER,
        'points': [
            "Adversaries currently intercept and store encrypted diplomatic, banking, and military fiber communications in giant data centers.",
            "They know that even if they cannot crack the math today, quantum algorithms will crack it in the future.",
            "Conclusion: Mathematical encryption alone is not enough; we need physical defense rooted in the laws of quantum physics."
        ]
    }
)

# -------------------------------------------------------------
# SLIDE 47: QUANTUM KEY DISTRIBUTION & TAMPER DETECTION (QKD Defense Track)
# -------------------------------------------------------------
s47 = create_styled_slide(
    prs,
    kicker="PHYSICAL DEFENSE · NO-CLONING THEOREM",
    title="The Fragile Soap Bubble of Quantum Physics",
    lead="Presenter: QKD Defense Track · Building unhackable networks where spying physically collapses the signal",
    accent_color=COLOR_CYAN
)
add_two_column_cards(
    s47,
    {
        'tag': 'THE NO-CLONING THEOREM',
        'title': 'You Cannot Touch Without Breaking',
        'accent': COLOR_CYAN,
        'points': [
            "Quantum Key Distribution (QKD) does not send classical light pulses; it sends INDIVIDUAL, single photons.",
            "By the No-Cloning Theorem (Wootters & Zurek), it is physically impossible to duplicate an unknown quantum state.",
            "A quantum particle is like a soap bubble: an eavesdropper cannot 'measure and re-transmit' without popping the wave."
        ]
    },
    {
        'tag': 'THE 25% ERROR ALARM',
        'title': 'Immediate Intrusion Detection',
        'accent': COLOR_CRIMSON,
        'points': [
            "When an eavesdropper ('Eve') clamps onto the fiber line, her measurement collapses the photon's quantum wave.",
            "Because she must guess the measurement basis, she introduces an unavoidable 25% Quantum Bit Error Rate (QBER).",
            "Alice and Bob instantly detect the error spike, sound the alarm, and drop the key before a single secret bit leaks!",
            "⚡ Live Web Bench Action: QKD Defense Track triggers the Eve clamp and 25% error spike on Beat 08."
        ]
    }
)

# -------------------------------------------------------------
# SLIDE 48: DOMAINS & BOUNDARIES (Security Co-Lead)
# -------------------------------------------------------------
s48 = create_styled_slide(
    prs,
    kicker="SYNTHESIS · WHAT QUANTUM DOES & DOES NOT DO",
    title="The Exact Boundaries of Quantum Advantage",
    lead="Presenter: Security Co-Lead · Demystifying real quantum capabilities vs. science-fiction myths",
    accent_color=COLOR_PURPLE
)
add_two_column_cards(
    s48,
    {
        'tag': 'WHERE QUANTUM WINS (O(1))',
        'title': 'Hidden Linear Structures',
        'accent': COLOR_EMERALD,
        'points': [
            "Exact single-query advantage applies specifically to linear parity functions and periodic hidden shifts (like Bernstein–Vazirani).",
            "Enables instant auditing of microchip data buses (VLSI Trojans) and rapid cryptanalysis of linear feedback stream ciphers.",
            "Provides physically provable communication security via single-photon quantum state collapse (QKD)."
        ]
    },
    {
        'tag': 'THE REALISTIC BOUNDARY',
        'title': 'What Quantum Does Not Solve',
        'accent': COLOR_AMBER,
        'points': [
            "Quantum computing does NOT make all difficult problems instant; it does not solve NP-complete problems in O(1).",
            "Unstructured search (Grover) only provides a quadratic speedup (√N), not an exponential one.",
            "Physical quantum computers face steep hardware noise, SWAP routing penalties, and millikelvin thermal constraints."
        ]
    }
)

# Save presentation
prs.save(r'I:\Career\quantum_project\Quantum_animated.pptx')
print(f"Successfully expanded Quantum_animated.pptx! New total slides: {len(prs.slides)}")
