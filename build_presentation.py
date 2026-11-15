"""
Interactive Presentation Generator for SIES GST EXTC Applied Physics
Project: Quantum Computing: Beyond the Silicon Frontier
Author: Talha Shaikh (Lead Architect) & Team
Features:
- Dark Mode Obsidian & Cyan aesthetic (#0B0E14 / #00F2FE / #FF4B72)
- Interactive Master Hub (Slide 3) with 10 clickable cards
- Return buttons on all detail slides back to Master Hub
- Full PowerPoint Morph Transitions
- High-res benchmark plot embedding
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml import parse_xml

def build_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Palette
    BG_COLOR = RGBColor(11, 14, 20)        # #0B0E14 Deep Obsidian
    CARD_BG = RGBColor(21, 25, 34)         # #151922 Dark Container
    CARD_BORDER = RGBColor(45, 55, 72)     # #2D3748 Slate Border
    CYAN = RGBColor(0, 242, 254)           # #00F2FE Neon Cyan
    CORAL = RGBColor(255, 75, 114)         # #FF4B72 Laser Coral
    WHITE = RGBColor(241, 245, 249)        # #F1F5F9 Off-white
    SLATE = RGBColor(148, 163, 184)        # #94A3B8 Muted Slate
    ELECTRIC_BLUE = RGBColor(79, 172, 254) # #4FACFE Vivid Blue
    NAV_BG = RGBColor(15, 23, 42)          # Nav Button BG

    def set_bg(slide):
        bg = slide.background
        fill = bg.fill
        fill.solid()
        fill.fore_color.rgb = BG_COLOR

    def enable_morph(slide):
        morph_xml = '<p:transition xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" spd="med"><p14:morph option="byObject"/></p:transition>'
        slide._element.append(parse_xml(morph_xml))

    def add_card(slide, left, top, width, height, border_color=CARD_BORDER, fill_color=CARD_BG):
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill_color
        shape.line.color.rgb = border_color
        shape.line.width = Pt(1.5)
        return shape

    def add_header(slide, tag_text, title_text):
        tag_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(9.6), Inches(0.35))
        tf_tag = tag_box.text_frame
        tf_tag.word_wrap = True
        p_tag = tf_tag.paragraphs[0]
        p_tag.text = tag_text.upper()
        p_tag.font.name = "Arial"
        p_tag.font.size = Pt(10.5)
        p_tag.font.bold = True
        p_tag.font.color.rgb = CYAN

        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.70), Inches(9.6), Inches(0.75))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        p_title = tf_title.paragraphs[0]
        p_title.text = " ".join(title_text.split())
        p_title.font.name = "Arial"
        p_title.font.size = Pt(21)
        p_title.font.bold = True
        p_title.font.color.rgb = WHITE

    def add_back_button(slide, target_slide):
        btn = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(10.6), Inches(0.45), Inches(1.9), Inches(0.48))
        btn.fill.solid()
        btn.fill.fore_color.rgb = NAV_BG
        btn.line.color.rgb = CYAN
        btn.line.width = Pt(1.5)
        tf = btn.text_frame
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        p.text = "⮌ BACK TO DECK"
        p.font.name = "Arial"
        p.font.size = Pt(10.5)
        p.font.bold = True
        p.font.color.rgb = CYAN
        btn.click_action.target_slide = target_slide
        return btn

    # =========================================================================
    # CREATE ALL SLIDES FIRST (SO WE HAVE TARGET REFERENCES)
    # =========================================================================
    slides = [prs.slides.add_slide(blank_layout) for _ in range(14)]
    for s in slides:
        set_bg(s)
        enable_morph(s)

    s1_title    = slides[0]
    s2_crisis   = slides[1]
    s3_hub      = slides[2]
    s4_card01   = slides[3]
    s5_card02   = slides[4]
    s6_card03   = slides[5]
    s7_card04   = slides[6]
    s8_card05   = slides[7]
    s9_card06   = slides[8]
    s10_card07  = slides[9]
    s11_card08  = slides[10]
    s12_card09  = slides[11]
    s13_card10  = slides[12]
    s14_credits = slides[13]

    card_slides = [
        s4_card01, s5_card02, s6_card03, s7_card04, s8_card05,
        s9_card06, s10_card07, s11_card08, s12_card09, s13_card10
    ]

    # Add Return Buttons to all detail slides (Slides 4 to 14) pointing back to Slide 3 (Hub)
    for s in slides[3:]:
        add_back_button(s, s3_hub)

    # =========================================================================
    # SLIDE 1: Title Slide (Keynote Aesthetic)
    # =========================================================================
    add_card(s1_title, Inches(1.0), Inches(1.0), Inches(11.333), Inches(5.5), CYAN)
    t_box = s1_title.shapes.add_textbox(Inches(1.5), Inches(1.4), Inches(10.333), Inches(4.7))
    tf1 = t_box.text_frame
    tf1.word_wrap = True

    p0 = tf1.paragraphs[0]
    p0.text = "SIES GRADUATE SCHOOL OF TECHNOLOGY • EXTC DEPARTMENT • APPLIED PHYSICS"
    p0.font.name = "Arial"
    p0.font.size = Pt(12)
    p0.font.bold = True
    p0.font.color.rgb = CYAN
    p0.space_after = Pt(18)

    p1 = tf1.add_paragraph()
    p1.text = "QUANTUM COMPUTING: BEYOND THE SILICON FRONTIER"
    p1.font.name = "Arial"
    p1.font.size = Pt(32)
    p1.font.bold = True
    p1.font.color.rgb = WHITE
    p1.space_after = Pt(12)

    p2 = tf1.add_paragraph()
    p2.text = "Scalable Bernstein-Vazirani Algorithmic Execution and Empirical Decoherence Benchmarking on IBM 127-Qubit Eagle Architecture"
    p2.font.name = "Calibri"
    p2.font.size = Pt(16)
    p2.font.color.rgb = SLATE
    p2.space_after = Pt(30)

    p3 = tf1.add_paragraph()
    p3.text = "Lead Architect: Talha Shaikh • Batch A3 • SIES GST Autonomous Scheme R-2024"
    p3.font.name = "Arial"
    p3.font.size = Pt(13)
    p3.font.bold = True
    p3.font.color.rgb = ELECTRIC_BLUE

    # Interactive Launch Button on Title
    btn_launch = s1_title.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.5), Inches(5.3), Inches(3.6), Inches(0.55))
    btn_launch.fill.solid()
    btn_launch.fill.fore_color.rgb = NAV_BG
    btn_launch.line.color.rgb = CYAN
    btn_launch.line.width = Pt(1.5)
    tf_l = btn_launch.text_frame
    p_l = tf_l.paragraphs[0]
    p_l.alignment = PP_ALIGN.CENTER
    p_l.text = "LAUNCH PRESENTATION ➔"
    p_l.font.name = "Arial"
    p_l.font.size = Pt(12)
    p_l.font.bold = True
    p_l.font.color.rgb = CYAN
    btn_launch.click_action.target_slide = s2_crisis

    # =========================================================================
    # SLIDE 2: The Silicon Crisis (Context & Motivation)
    # =========================================================================
    add_header(s2_crisis, "The Core Problem • Motivation", "The Silicon Crisis: Why Moore's Law is Hitting an Atomic Wall")
    
    # Left Card: Classical Limits
    add_card(s2_crisis, Inches(0.8), Inches(1.6), Inches(5.6), Inches(5.1))
    b2_l = s2_crisis.shapes.add_textbox(Inches(1.1), Inches(1.8), Inches(5.0), Inches(4.7))
    tf2_l = b2_l.text_frame
    tf2_l.word_wrap = True
    p = tf2_l.paragraphs[0]
    p.text = "CLASSICAL SILICON LIMITS"
    p.font.name = "Arial"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = CORAL
    p.space_after = Pt(14)

    c_limits = [
        ("• Transistor Scaling Limit:", "Transistors have reached 3 nanometers (smaller than 30 silicon atoms across). Physical scaling cannot continue shrink-fitting."),
        ("• Quantum Tunneling Leakage:", "At this atomic scale, electrons physically leak across closed gates, causing severe thermal throttling and data corruption."),
        ("• Sequential Query Drag:", "Testing code combinations sequentially requires exhaustive checking ($O(N)$ or $O(2^N)$), taking classical supercomputers millions of years.")
    ]
    for h, b in c_limits:
        p_h = tf2_l.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf2_l.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(10)

    # Right Card: The Quantum Shift
    add_card(s2_crisis, Inches(6.8), Inches(1.6), Inches(5.6), Inches(5.1))
    b2_r = s2_crisis.shapes.add_textbox(Inches(7.1), Inches(1.8), Inches(5.0), Inches(4.7))
    tf2_r = b2_r.text_frame
    tf2_r.word_wrap = True
    p = tf2_r.paragraphs[0]
    p.text = "THE QUANTUM PARADIGM SHIFT"
    p.font.name = "Arial"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(14)

    q_shift = [
        ("• Harnessing Atomic Physics:", "Instead of fighting atomic effects, quantum processors actively exploit wave-particle duality, phase, and probability."),
        ("• True Parallelism (Superposition):", "A quantum register of N qubits evaluates all 2^N states simultaneously in a single computational step ($O(1)$)."),
        ("• The Exponential Frontier:", "10 qubits hold 1,024 states; 50 qubits hold a quadrillion states; 127 qubits hold 1.7 x 10^38 states (more than all atoms in the universe!).")
    ]
    for h, b in q_shift:
        p_h = tf2_r.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf2_r.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(10)

    # Button to enter Hub
    btn_hub = s2_crisis.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(10.4), Inches(0.45), Inches(2.1), Inches(0.48))
    btn_hub.fill.solid()
    btn_hub.fill.fore_color.rgb = NAV_BG
    btn_hub.line.color.rgb = CYAN
    btn_hub.line.width = Pt(1.5)
    tf_h = btn_hub.text_frame
    p_h = tf_h.paragraphs[0]
    p_h.alignment = PP_ALIGN.CENTER
    p_h.text = "ENTER QUANTUM HUB ➔"
    p_h.font.name = "Arial"
    p_h.font.size = Pt(10.5)
    p_h.font.bold = True
    p_h.font.color.rgb = CYAN
    btn_hub.click_action.target_slide = s3_hub

    # =========================================================================
    # SLIDE 3: MASTER QUANTUM HUB (The Interactive Deck)
    # =========================================================================
    add_header(s3_hub, "Interactive System Hub • SIES GST EXTC", "Quantum Architecture Deck: Select Any Card to Launch")

    # Add quick link to Slide 14 (Credits / Synopsis)
    btn_synopsis = s3_hub.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(10.6), Inches(0.45), Inches(1.9), Inches(0.48))
    btn_synopsis.fill.solid()
    btn_synopsis.fill.fore_color.rgb = NAV_BG
    btn_synopsis.line.color.rgb = ELECTRIC_BLUE
    btn_synopsis.line.width = Pt(1.5)
    tf_syn = btn_synopsis.text_frame
    p_syn = tf_syn.paragraphs[0]
    p_syn.alignment = PP_ALIGN.CENTER
    p_syn.text = "PROJECT CREDITS ➔"
    p_syn.font.name = "Arial"
    p_syn.font.size = Pt(10)
    p_syn.font.bold = True
    p_syn.font.color.rgb = ELECTRIC_BLUE
    btn_synopsis.click_action.target_slide = s14_credits

    # 10 Cards Metadata: (Number, Tag, Title, Subtitle, BorderColor)
    cards_meta = [
        ("01", "FUNDAMENTALS", "The Qubit", "Wall Switch vs. Spinning Coin", CYAN),
        ("02", "OBSERVATION", "Schrödinger's Cat", "Measurement Collapse & 1024 Shots", CYAN),
        ("03", "SHOWDOWN", "Odometer vs Roulette", "Sequential Drag vs Parallel Blur", CORAL),
        ("04", "INTERFERENCE", "Noise Cancellation", "AirPods Pro Phase Annihilation", CYAN),
        ("05", "RECOIL", "Phase Kickback", "The Boxer Punching Concrete", CYAN),
        ("06", "ARCHITECTURE", "5-Step Lifecycle", "Bernstein-Vazirani Assembly Line", ELECTRIC_BLUE),
        ("07", "SCALABILITY", "4-to-127 Breakthrough", "Tutorial Trap vs Gottesman-Knill", ELECTRIC_BLUE),
        ("08", "EMPIRICAL", "Benchmark Plot", "Ideal Simulator vs IBM Eagle Noise", CORAL),
        ("09", "CRYOGENICS", "15 mK Refrigerator", "Golden Chandelier & T1/T2 Limits", CYAN),
        ("10", "APPLICATIONS", "Real-World Impact", "VLSI Trojans, Telecom, TSMC ASICs", CYAN)
    ]

    card_w = Inches(2.2)
    card_h = Inches(2.45)
    start_x = Inches(0.8)
    gap_x = Inches(0.18)
    row1_y = Inches(1.6)
    row2_y = Inches(4.35)

    for idx, (c_num, c_tag, c_title, c_sub, c_border) in enumerate(cards_meta):
        col = idx % 5
        row_y = row1_y if idx < 5 else row2_y
        c_left = start_x + col * (card_w + gap_x)

        # Card container shape
        card_shape = s3_hub.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, c_left, row_y, card_w, card_h)
        card_shape.fill.solid()
        card_shape.fill.fore_color.rgb = CARD_BG
        card_shape.line.color.rgb = c_border
        card_shape.line.width = Pt(1.5)

        # Card Text
        tf_c = card_shape.text_frame
        tf_c.word_wrap = True
        tf_c.margin_left = Inches(0.12)
        tf_c.margin_right = Inches(0.12)
        tf_c.margin_top = Inches(0.15)
        tf_c.margin_bottom = Inches(0.1)

        p_num = tf_c.paragraphs[0]
        p_num.text = f"CARD {c_num} • {c_tag}"
        p_num.font.name = "Arial"
        p_num.font.size = Pt(8.5)
        p_num.font.bold = True
        p_num.font.color.rgb = c_border
        p_num.space_after = Pt(8)

        p_t = tf_c.add_paragraph()
        p_t.text = c_title
        p_t.font.name = "Arial"
        p_t.font.size = Pt(13)
        p_t.font.bold = True
        p_t.font.color.rgb = WHITE
        p_t.space_after = Pt(6)

        p_s = tf_c.add_paragraph()
        p_s.text = c_sub
        p_s.font.name = "Calibri"
        p_s.font.size = Pt(10)
        p_s.font.color.rgb = SLATE
        p_s.space_after = Pt(14)

        p_click = tf_c.add_paragraph()
        p_click.text = "CLICK TO LAUNCH ➔"
        p_click.font.name = "Arial"
        p_click.font.size = Pt(9)
        p_click.font.bold = True
        p_click.font.color.rgb = c_border

        # Interactive click action to target slide
        card_shape.click_action.target_slide = card_slides[idx]

    # Footer banner on Hub
    foot_box = s3_hub.shapes.add_textbox(Inches(0.8), Inches(6.9), Inches(11.7), Inches(0.4))
    tf_f = foot_box.text_frame
    p_f = tf_f.paragraphs[0]
    p_f.alignment = PP_ALIGN.CENTER
    p_f.text = "⚡ INTERACTIVE MODE ENABLED • CLICK ANY CARD TO VIEW DEEP DIVE • RETURN TO HUB ANYTIME ⚡"
    p_f.font.name = "Arial"
    p_f.font.size = Pt(9.5)
    p_f.font.bold = True
    p_f.font.color.rgb = SLATE

    # =========================================================================
    # SLIDE 4: CARD 01 — The Qubit: Wall Switch vs Spinning Coin
    # =========================================================================
    add_header(s4_card01, "Card 01 • Fundamental Physics", "The Qubit: Wall Switch vs. The Spinning Coin")
    
    # Left Card
    add_card(s4_card01, Inches(0.8), Inches(1.6), Inches(5.6), Inches(5.2))
    b4_l = s4_card01.shapes.add_textbox(Inches(1.1), Inches(1.8), Inches(5.0), Inches(4.8))
    tf4_l = b4_l.text_frame
    tf4_l.word_wrap = True
    p = tf4_l.paragraphs[0]
    p.text = "THE CLASSICAL BIT (LIGHT SWITCH)"
    p.font.name = "Arial"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = CORAL
    p.space_after = Pt(15)

    c_bits = [
        ("• Deterministic Binary State:", "Trapped strictly in UP (1) or DOWN (0) at any given instant. No intermediate physical state exists."),
        ("• Physical Medium:", "Voltage level across a silicon transistor gate (0 Volts = OFF, 3.3 Volts = ON)."),
        ("• Single Evaluation Constraint:", "Can only hold ONE integer value at a time. Processing multiple numbers requires sequential time cycles.")
    ]
    for h, b in c_bits:
        p_h = tf4_l.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf4_l.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    # Right Card
    add_card(s4_card01, Inches(6.8), Inches(1.6), Inches(5.6), Inches(5.2))
    b4_r = s4_card01.shapes.add_textbox(Inches(7.1), Inches(1.8), Inches(5.0), Inches(4.8))
    tf4_r = b4_r.text_frame
    tf4_r.word_wrap = True
    p = tf4_r.paragraphs[0]
    p.text = "THE QUANTUM QUBIT (SPINNING COIN)"
    p.font.name = "Arial"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(15)

    q_bits = [
        ("• Superposition State:", "Like a coin rapidly spinning on a table: it is both Heads (0) and Tails (1) simultaneously until brought to rest!"),
        ("• Superconducting Hardware:", "A microscopic aluminum loop at 15 mK with Josephson junction: Clockwise current = 0, Counter-clockwise = 1, Both at once = Superposition!"),
        ("• Ket Notation |0> & |1>:", "Just Dirac physics labels telling us it's a quantum wave state, not an arithmetic number.")
    ]
    for h, b in q_bits:
        p_h = tf4_r.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf4_r.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    # =========================================================================
    # SLIDE 5: CARD 02 — Schrödinger's Cat & Wavefunction Collapse
    # =========================================================================
    add_header(s5_card02, "Card 02 • Observation Physics", "Schrödinger's Cat & Measurement Collapse")
    add_card(s5_card02, Inches(0.8), Inches(1.6), Inches(11.6), Inches(5.2))
    b5 = s5_card02.shapes.add_textbox(Inches(1.2), Inches(1.9), Inches(10.8), Inches(4.6))
    tf5 = b5.text_frame
    tf5.word_wrap = True
    p = tf5.paragraphs[0]
    p.text = "THE PARADOX & THE COIN SLAP"
    p.font.name = "Arial"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(15)

    cat_points = [
        ("1. The Closed Box (Superposition):", "Before you open the box, the cat exists in an unobserved superposition of both Alive and Dead at the exact same moment. A qubit works identically on a superconducting chip."),
        ("2. The Observation (Measurement):", "The exact nanosecond you open the box (or slap your hand down on the spinning coin), reality forces it to choose: Alive (0) or Dead (1)."),
        ("3. The One-Way Street (Irreversibility):", "Looking at a quantum state destroys the superposition forever. Once collapsed into classical bits, you cannot 'un-look'—you must re-initialize the circuit."),
        ("4. Why We Need 'Shots' (Histograms):", "Because quantum mechanics is probabilistic, we run circuits 1,024 times ('shots') in milliseconds to build a statistical histogram proving the exact probability distribution.")
    ]
    for h, b in cat_points:
        p_h = tf5.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf5.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    # =========================================================================
    # SLIDE 6: CARD 03 — Classical Odometer vs Quantum Roulette
    # =========================================================================
    add_header(s6_card03, "Card 03 • Architectural Showdown", "The Face-Off: Classical Odometer vs. Quantum Roulette")
    
    # Left: Odometer
    add_card(s6_card03, Inches(0.8), Inches(1.6), Inches(5.6), Inches(5.2))
    b6_l = s6_card03.shapes.add_textbox(Inches(1.1), Inches(1.8), Inches(5.0), Inches(4.8))
    tf6_l = b6_l.text_frame
    tf6_l.word_wrap = True
    p = tf6_l.paragraphs[0]
    p.text = "CLASSICAL: THE SLOW ODOMETER"
    p.font.name = "Arial"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = CORAL
    p.space_after = Pt(15)

    odom_points = [
        ("• Sequential Ticking (O(N)):", "Tests code combinations one by one: 0000 -> 0001 -> 0010 -> 0011 ..."),
        ("• Query Exhaustion:", "To crack a 12-bit secret code, a classical processor is forced to execute 4,096 sequential checks!"),
        ("• Exponential Drag:", "Adding just 1 bit doubles the total waiting time for the classical algorithm.")
    ]
    for h, b in odom_points:
        p_h = tf6_l.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf6_l.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    # Right: Roulette
    add_card(s6_card03, Inches(6.8), Inches(1.6), Inches(5.6), Inches(5.2))
    b6_r = s6_card03.shapes.add_textbox(Inches(7.1), Inches(1.8), Inches(5.0), Inches(4.8))
    tf6_r = b6_r.text_frame
    tf6_r.word_wrap = True
    p = tf6_r.paragraphs[0]
    p.text = "QUANTUM: THE PARALLEL ROULETTE"
    p.font.name = "Arial"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(15)

    roul_points = [
        ("• Simultaneous Blur (O(1)):", "All 4,096 combinations spin simultaneously like a glowing roulette wheel in parallel superposition."),
        ("• Single-Shot Collapse:", "When the measurement ball drops, destructive interference cancels out the 4,095 wrong slots!"),
        ("• Instantaneous Unlock:", "Solves the entire 12-bit, 50-bit, or 127-bit secret in EXACTLY 1 QUERY regardless of length!")
    ]
    for h, b in roul_points:
        p_h = tf6_r.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf6_r.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    # =========================================================================
    # SLIDE 7: CARD 04 — Wave Interference & Noise Cancellation
    # =========================================================================
    add_header(s7_card04, "Card 04 • The Secret Engine", "Wave Interference: The Noise-Canceling Headphone Trick")
    add_card(s7_card04, Inches(0.8), Inches(1.6), Inches(11.6), Inches(5.2))
    b7 = s7_card04.shapes.add_textbox(Inches(1.2), Inches(1.9), Inches(10.8), Inches(4.6))
    tf7 = b7.text_frame
    tf7.word_wrap = True
    p = tf7.paragraphs[0]
    p.text = "HOW DOES THE ROULETTE BALL LAND ON THE RIGHT NUMBER EVERY TIME?"
    p.font.name = "Arial"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(15)

    headphone_points = [
        ("• The Everyday Analogy (AirPods Pro):", "Noise-canceling headphones listen to loud engine noise (+1 crest), play the exact opposite inverted wave (-1 trough), and produce SILENCE (+1 + -1 = 0)."),
        ("• Destructive Interference (Eliminating Wrong Answers):", "In our quantum algorithm, all 4,095 wrong passwords hit each other out-of-phase (+1 meets -1) and cancel out to 0% measurement probability!"),
        ("• Constructive Interference (Amplifying the Secret):", "The one correct password collides in-phase (+1 meets +1) and boosts up to 100% measurement probability!"),
        ("• The Outcome:", "When we measure, the wrong answers have literally annihilated themselves from existence.")
    ]
    for h, b in headphone_points:
        p_h = tf7.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf7.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    # =========================================================================
    # SLIDE 8: CARD 05 — Phase Kickback
    # =========================================================================
    add_header(s8_card05, "Card 05 • Quantum Mechanics", "Phase Kickback: The Boxer Punching the Brick Wall")
    add_card(s8_card05, Inches(0.8), Inches(1.6), Inches(11.6), Inches(5.2))
    b8 = s8_card05.shapes.add_textbox(Inches(1.2), Inches(1.9), Inches(10.8), Inches(4.6))
    tf8 = b8.text_frame
    tf8.word_wrap = True
    p = tf8.paragraphs[0]
    p.text = "THE HIDDEN RECOIL MECHANISM"
    p.font.name = "Arial"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(15)

    judo_points = [
        ("• The Normal CNOT Rule:", "Usually, Control is the boss and Target is the follower. The boss flips the follower, and the boss never changes."),
        ("• Arming the Ancilla (Helper Qubit):", "We prepare our helper qubit in the special minus state: |-> = (|0> - |1>)/sqrt(2)."),
        ("• The Recoil (Phase Kickback):", "When CNOT strikes an ancilla in |->, the ancilla refuses to flip. Instead, the negative sign (-1) kicks BACKWARDS up the wire into the control qubit!"),
        ("• The Boxer Analogy:", "A boxer throws a hard punch at a solid concrete wall. The wall doesn't move, but the recoil shockwave travels backwards up the boxer's arm! This negative sign creates the wave trough needed for noise cancellation.")
    ]
    for h, b in judo_points:
        p_h = tf8.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf8.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    # =========================================================================
    # SLIDE 9: CARD 06 — The Full Circuit Lifecycle
    # =========================================================================
    add_header(s9_card06, "Card 06 • Algorithmic Architecture", "The Full Circuit: Bernstein-Vazirani 5-Step Lifecycle")
    add_card(s9_card06, Inches(0.8), Inches(1.6), Inches(11.6), Inches(5.2))
    b9 = s9_card06.shapes.add_textbox(Inches(1.2), Inches(1.9), Inches(10.8), Inches(4.6))
    tf9 = b9.text_frame
    tf9.word_wrap = True
    p = tf9.paragraphs[0]
    p.text = "THE 5-PHASE EXECUTION TIMELINE"
    p.font.name = "Arial"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(15)

    steps = [
        ("Phase 1 • Initialization:", "N data qubits start at |0>. The helper ancilla is flipped with X to |1>."),
        ("Phase 2 • The Hadamard Spin:", "All qubits are hit with H gates. Data qubits enter (0 + 1) superposition; ancilla enters (0 - 1) minus state."),
        ("Phase 3 • The Secret Oracle:", "CNOT gates connect wires to the ancilla ONLY where secret bits are 1. Phase kickback stamps a minus sign on those wires!"),
        ("Phase 4 • The Decoder Hadamards:", "Second H gates decode the waves: (0 + 1) with plus sign decodes to 0; (0 - 1) with minus sign decodes to 1!"),
        ("Phase 5 • Measurement (The Slap):", "Reading the data qubits outputs the exact secret key with 100% certainty in 1 single pass!")
    ]
    for h, b in steps:
        p_h = tf9.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf9.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(10)

    # =========================================================================
    # SLIDE 10: CARD 07 — The 4-to-127 Qubit Breakthrough (Gottesman-Knill)
    # =========================================================================
    add_header(s10_card07, "Card 07 • Computational Proof", "The Breakthrough: Scaling from 4 to 127 Qubits")
    
    add_card(s10_card07, Inches(0.8), Inches(1.6), Inches(5.6), Inches(5.2))
    b10_l = s10_card07.shapes.add_textbox(Inches(1.1), Inches(1.8), Inches(5.0), Inches(4.8))
    tf10_l = b10_l.text_frame
    tf10_l.word_wrap = True
    p = tf10_l.paragraphs[0]
    p.text = "THE 4-BIT TUTORIAL TRAP"
    p.font.name = "Arial"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = CORAL
    p.space_after = Pt(15)

    points_trap = [
        ("• What Prior Batches Did:", "Copied a static, hardcoded 4-bit textbook tutorial ('1011') from YouTube and stopped."),
        ("• Zero Science:", "Proved no scaling ability, no noise characterization, and no grasp of hardware limits."),
        ("• The Faculty Challenge:", "Faculty asked: 'Can we go better than 4 bits?' We answered by building a fully scalable parameterized engine.")
    ]
    for h, b in points_trap:
        p_h = tf10_l.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf10_l.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    add_card(s10_card07, Inches(6.8), Inches(1.6), Inches(5.6), Inches(5.2))
    b10_r = s10_card07.shapes.add_textbox(Inches(7.1), Inches(1.8), Inches(5.0), Inches(4.8))
    tf10_r = b10_r.text_frame
    tf10_r.word_wrap = True
    p = tf10_r.paragraphs[0]
    p.text = "THE GOTTESMAN-KNILL PROOF"
    p.font.name = "Arial"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(15)

    points_gk = [
        ("• 127 Qubits Simulated Live:", "We successfully executed a full 127-qubit circuit on Qiskit AerSimulator in just 0.012 seconds on a laptop!"),
        ("• The Mathematical Theorem:", "Because Bernstein-Vazirani uses Clifford gates (H, X, CNOT), the Gottesman-Knill Theorem proves it can be tracked in polynomial time."),
        ("• The Benchmark Question:", "If ideal math solves 127 qubits in 0.012s, what happens when you run it on the physical IBM chip? (Enter Noise!)")
    ]
    for h, b in points_gk:
        p_h = tf10_r.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf10_r.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    # =========================================================================
    # SLIDE 11: CARD 08 — The Benchmark Graph (Simulator vs IBM Hardware)
    # =========================================================================
    add_header(s11_card08, "Card 08 • Empirical Research", "The Benchmark Plot: Ideal Simulator vs. IBM Hardware Noise")

    # Left Card container for plot
    add_card(s11_card08, Inches(0.8), Inches(1.6), Inches(7.1), Inches(5.2))

    # Insert Plot Image inside card container
    plot_path = r"I:\Career\quantum_project\bv_scalability_comparison.png"
    if os.path.exists(plot_path):
        s11_card08.shapes.add_picture(plot_path, Inches(0.9), Inches(2.2), width=Inches(6.9))

    # Right Card: Analysis
    add_card(s11_card08, Inches(8.1), Inches(1.6), Inches(4.4), Inches(5.2))
    b11_r = s11_card08.shapes.add_textbox(Inches(8.3), Inches(1.8), Inches(4.0), Inches(4.8))
    tf11_r = b11_r.text_frame
    tf11_r.word_wrap = True
    p = tf11_r.paragraphs[0]
    p.text = "RESEARCH FINDINGS"
    p.font.name = "Arial"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(14)

    graph_pts = [
        ("• Ideal AerSimulator (Blue):", "Maintains flat 100% fidelity across all bit lengths, proving theoretical O(1) query complexity."),
        ("• IBM Physical Hardware (Red):", "Accuracy decays from 98.8% at 4 qubits down to 58.9% at 12 qubits."),
        ("• The 4-Bit Barrier:", "Prior projects stopped at the dotted line. Our study documents the exact noise degradation curve across 12 qubits."),
        ("• Paper Worthy:", "Turns a toy demo into an empirical quantum hardware benchmark.")
    ]
    for h, b in graph_pts:
        p_h = tf11_r.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(11)
        p_h.font.color.rgb = WHITE
        p_b = tf11_r.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(10)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(8)

    # =========================================================================
    # SLIDE 12: CARD 09 — The Physical Machine (-273°C Dilution Fridge)
    # =========================================================================
    add_header(s12_card09, "Card 09 • Physical Cryogenics", "The Real Machine: Inside IBM's 15 mK Dilution Refrigerator")
    add_card(s12_card09, Inches(0.8), Inches(1.6), Inches(11.6), Inches(5.2))
    b12 = s12_card09.shapes.add_textbox(Inches(1.2), Inches(1.9), Inches(10.8), Inches(4.6))
    tf12 = b12.text_frame
    tf12.word_wrap = True
    p = tf12.paragraphs[0]
    p.text = "THE PHYSICAL HARDWARE LIMITS (T1 AND T2)"
    p.font.name = "Arial"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(15)

    fridge_pts = [
        ("• The Oxford Dilution Refrigerator:", "The golden chandelier cools the superconducting chip to 15 milliKelvin (-273.13°C)—colder than outer space—using liquid Helium-3 and Helium-4 isotopes."),
        ("• T1 Energy Relaxation (The Dying Battery):", "Excited state |1> slowly leaks energy into the silicon substrate and collapses to |0>. Stopwatch: ~150 to 300 microseconds on IBM Eagle."),
        ("• T2 Phase Dephasing (The Wobbly Spinning Top):", "Magnetic fluctuations shake the wave angle without losing energy, scrambling the crests and valleys. Stopwatch: ~80 to 150 microseconds."),
        ("• The Race Against Time:", "A 12-qubit circuit has 13 physical qubits all racing against their T1/T2 stopwatches simultaneously. If even one wobbles, the readout corrupts!")
    ]
    for h, b in fridge_pts:
        p_h = tf12.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf12.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    # =========================================================================
    # SLIDE 13: CARD 10 — Real-World Industry Applications
    # =========================================================================
    add_header(s13_card10, "Card 10 • Real-World Impact", "Real-World Applications: From TSMC Cleanrooms to Telecom")
    add_card(s13_card10, Inches(0.8), Inches(1.6), Inches(11.6), Inches(5.2))
    b13 = s13_card10.shapes.add_textbox(Inches(1.2), Inches(1.9), Inches(10.8), Inches(4.6))
    tf13 = b13.text_frame
    tf13.word_wrap = True
    p = tf13.paragraphs[0]
    p.text = "WHY THE SEMICONDUCTOR & TELECOM INDUSTRY CARES"
    p.font.name = "Arial"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(15)

    apps = [
        ("1. Microchip Hardware Trojan Detection (VLSI):", "Testing billions of internal wires for sabotage backdoors or manufacturing defects in a single clock cycle instead of days of sequential vector testing."),
        ("2. Mobile Stream Cipher Analysis (EXTC / Telecom):", "Cracking linear feedback shift register (LFSR) parity keys used in mobile security in 1 query instead of thousands."),
        ("3. The Cryo-CMOS ASIC Revolution (TSMC & Intel):", "Designing custom microchips operating directly at 15 mK to replace bulky microwave cables—the exact bridge to Taiwan semiconductor research!"),
        ("4. Supercomputer Stress-Testing:", "Serving as standardized benchmarks (like Cinebench / 3DMark) to evaluate physical quantum chip health and gate calibration.")
    ]
    for h, b in apps:
        p_h = tf13.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(12)
        p_h.font.color.rgb = WHITE
        p_b = tf13.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(11)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(12)

    # =========================================================================
    # SLIDE 14: Project Synopsis, Team Roles & Viva Defense
    # =========================================================================
    add_header(s14_credits, "Project Conclusion • Evaluation", "Project Deliverables, 4-Man Team Allocation & Viva Defense")

    # Left: Team Viva Allocation
    add_card(s14_credits, Inches(0.8), Inches(1.6), Inches(5.6), Inches(5.2))
    b14_l = s14_credits.shapes.add_textbox(Inches(1.1), Inches(1.8), Inches(5.0), Inches(4.8))
    tf14_l = b14_l.text_frame
    tf14_l.word_wrap = True
    p = tf14_l.paragraphs[0]
    p.text = "TEAM VIVA ALLOCATION (4-MAN SQUAD)"
    p.font.name = "Arial"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = CYAN
    p.space_after = Pt(14)

    team_members = [
        ("Talha Shaikh (Lead Architect):", "Algorithm design, Qiskit codebase development, IBM cloud API integration, dark-mode presentation engineering, and IEEE paper formatting."),
        ("Teammate 1 (Theoretical Lead):", "Qubit vs Classical bit mechanics, Bloch Sphere representation, and computational complexity theory."),
        ("Teammate 2 (Cryogenic Hardware Lead):", "Dilution refrigerator thermodynamics, superconducting transmon loops, and T1/T2 decoherence limits."),
        ("Teammate 3 (Applications & Logistics Lead):", "VLSI Hardware Trojans, Mobile Stream Ciphers, IEEE black-book compilation, and presentation orchestration.")
    ]
    for h, b in team_members:
        p_h = tf14_l.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(11)
        p_h.font.color.rgb = WHITE
        p_b = tf14_l.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(10)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(8)

    # Right: Deliverables
    add_card(s14_credits, Inches(6.8), Inches(1.6), Inches(5.6), Inches(5.2))
    b14_r = s14_credits.shapes.add_textbox(Inches(7.1), Inches(1.8), Inches(5.0), Inches(4.8))
    tf14_r = b14_r.text_frame
    tf14_r.word_wrap = True
    p = tf14_r.paragraphs[0]
    p.text = "ACADEMIC OUTCOMES & SUBMISSIONS"
    p.font.name = "Arial"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = ELECTRIC_BLUE
    p.space_after = Pt(14)

    deliverables = [
        ("1. Scalable Algorithmic Suite:", "run_quantum_benchmarks.py verified with 100% accuracy on local Clifford AerSimulator up to 127 qubits."),
        ("2. Empirical Hardware Study:", "High-res 300 DPI benchmark plot (bv_scalability_comparison.png) characterizing IBM hardware decoherence."),
        ("3. Official Synopsis Submission:", "PROJECT_SYNOPSIS.pdf submitted with full aim, scope, tech stack, and industry outcomes."),
        ("4. Plain-English Curriculum:", "18-section zero-jargon guide ensuring all 4 teammates and 60 classmates comprehend the physics.")
    ]
    for h, b in deliverables:
        p_h = tf14_r.add_paragraph()
        p_h.text = h
        p_h.font.bold = True
        p_h.font.size = Pt(11)
        p_h.font.color.rgb = WHITE
        p_b = tf14_r.add_paragraph()
        p_b.text = b
        p_b.font.size = Pt(10)
        p_b.font.color.rgb = SLATE
        p_b.space_after = Pt(8)

    output_pptx = r"I:\Career\quantum_project\Quantum_Computing_Presentation.pptx"
    prs.save(output_pptx)
    print(f"[SUCCESS] High-impact presentation generated successfully at:\n{output_pptx}")

if __name__ == "__main__":
    build_deck()
