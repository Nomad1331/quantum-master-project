import os
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.oxml import parse_xml

print("Step 1: Loading base Quantum.pptx...")
prs = pptx.Presentation('quantum_project/Quantum.pptx')
print(f"Loaded base deck with {len(prs.slides)} slides.")

# Theme Colors
COLOR_CYAN = RGBColor(0, 240, 255)
COLOR_PURPLE = RGBColor(168, 85, 247)
COLOR_CRIMSON = RGBColor(239, 68, 68)
COLOR_AMBER = RGBColor(245, 158, 11)
COLOR_EMERALD = RGBColor(16, 185, 129)
COLOR_DARK_BG = RGBColor(7, 11, 20)
COLOR_TRACK_BG = RGBColor(11, 19, 38)
COLOR_BORDER = RGBColor(30, 41, 59)
COLOR_DIM_TEXT = RGBColor(100, 116, 139)

def apply_3d_card(pic):
    spPr = pic._element.spPr
    for child in list(spPr):
        if child.tag.endswith('prstGeom') or child.tag.endswith('effectLst') or child.tag.endswith('scene3d') or child.tag.endswith('sp3d'):
            spPr.remove(child)

    geom_xml = parse_xml('<a:prstGeom xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 16667"/></a:avLst></a:prstGeom>')
    effect_xml = parse_xml('<a:effectLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:reflection blurRad="6350" stA="52000" endA="300" endPos="35000" dir="5400000" sy="-100000" algn="bl" rotWithShape="0"/></a:effectLst>')
    scene_xml = parse_xml('<a:scene3d xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:camera prst="isometricOffAxis2Left"/><a:lightRig rig="contrasting" dir="t"><a:rot lat="0" lon="0" rev="4200000"/></a:lightRig></a:scene3d>')
    sp3d_xml = parse_xml('<a:sp3d xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" prstMaterial="plastic"><a:bevelT w="0" h="0" prst="relaxedInset"/><a:contourClr><a:srgbClr val="969696"/></a:contourClr></a:sp3d>')

    spPr.append(geom_xml)
    spPr.append(effect_xml)
    spPr.append(scene_xml)
    spPr.append(sp3d_xml)

def make_transparent_goback(slide, target_slide):
    sp = slide.shapes.add_shape(pptx.enum.shapes.MSO_SHAPE.RECTANGLE, 0, 0, 12192000, 6858000)
    sp.name = "Go Back"
    spPr = sp._element.spPr
    for child in list(spPr):
        if child.tag.endswith('solidFill') or child.tag.endswith('ln'):
            spPr.remove(child)
    fill_xml = parse_xml('<a:solidFill xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:srgbClr val="000000"><a:alpha val="0"/></a:srgbClr></a:solidFill>')
    ln_xml = parse_xml('<a:ln xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:noFill/></a:ln>')
    spPr.append(fill_xml)
    spPr.append(ln_xml)
    sp.click_action.target_slide = target_slide
    slide.shapes._spTree.remove(sp._element)
    slide.shapes._spTree.insert(2, sp._element)
    return sp

# Standard Card Geometry
CARD_W = 3841200
CARD_H = 2160000

# Deck Rest Coordinates (from Rising of The Moon)
DECK_COORDS = {
    5: (5583600, 1249200),
    4: (4878000, 1800000),
    3: (4172400, 2350800),
    2: (3466800, 2901600),
    1: (2761200, 3452400)
}

# Pulled Out Coordinates (from Rising of The Moon)
PULLED_COORDS = {
    1: (5348663, 3931200),
    2: (6533850, 3377850),
    3: (7239600, 2829600),
    4: (7945200, 2278800),
    5: (8650800, 1728000)
}

CARD_IMAGES = {
    1: os.path.abspath('quantum_project/assets/act_cards/act1_foundations.png'),
    2: os.path.abspath('quantum_project/assets/act_cards/act2_oracle.png'),
    3: os.path.abspath('quantum_project/assets/act_cards/act3_benchmark.png'),
    4: os.path.abspath('quantum_project/assets/act_cards/act4_topology.png'),
    5: os.path.abspath('quantum_project/assets/act_cards/act5_horizons.png'),
    'master': os.path.abspath('quantum_project/assets/act_cards/master_card.png')
}

# -------------------------------------------------------------
# STEP 2: CREATE THE 7 HUB SLIDES
# -------------------------------------------------------------
print("Step 2: Creating 7 Interactive Hub slides...")
hub_slides = []
for _ in range(7):
    s = prs.slides.add_slide(prs.slide_layouts[0])
    s.background.fill.solid()
    s.background.fill.fore_color.rgb = COLOR_DARK_BG
    hub_slides.append(s)

# Reorder sldIdLst so the 7 hub slides are at index 2 (Slide 3 to Slide 9)
sldIdLst = prs._element.sldIdLst
for _ in range(7):
    elem = sldIdLst[-1]
    sldIdLst.remove(elem)
    sldIdLst.insert(2, elem)

# Verify order in memory
s_master = prs.slides[2]    # Slide 3
s_deck   = prs.slides[3]    # Slide 4
s_pull1  = prs.slides[4]    # Slide 5
s_pull2  = prs.slides[5]    # Slide 6
s_pull3  = prs.slides[6]    # Slide 7
s_pull4  = prs.slides[7]    # Slide 8
s_pull5  = prs.slides[8]    # Slide 9

print("7 Hub slides successfully reordered at indices 2 through 8.")

# -------------------------------------------------------------
# SLIDE 3: MASTER CARD SLIDE
# -------------------------------------------------------------
print("Building Slide 3 (Master Card)...")
# Left side title
tb_k = s_master.shapes.add_textbox(800000, 1800000, 4800000, 350000)
tf_k = tb_k.text_frame
tf_k.margin_left = tf_k.margin_right = tf_k.margin_top = tf_k.margin_bottom = 0
p = tf_k.paragraphs[0]
p.text = "MISSION ARCHITECTURE · 5 CORE MODULES"
p.font.bold = True
p.font.size = Pt(13)
p.font.color.rgb = COLOR_CYAN

tb_t = s_master.shapes.add_textbox(800000, 2200000, 4800000, 1200000)
tf_t = tb_t.text_frame
tf_t.margin_left = tf_t.margin_right = tf_t.margin_top = tf_t.margin_bottom = 0
tf_t.word_wrap = True
p2 = tf_t.paragraphs[0]
p2.text = "Quantum Execution\nRoadmap"
p2.font.bold = True
p2.font.size = Pt(36)
p2.font.color.rgb = RGBColor(255, 255, 255)

tb_s = s_master.shapes.add_textbox(800000, 3600000, 4800000, 900000)
tf_s = tb_s.text_frame
tf_s.margin_left = tf_s.margin_right = tf_s.margin_top = tf_s.margin_bottom = 0
tf_s.word_wrap = True
p3 = tf_s.paragraphs[0]
p3.text = "Decoding Bernstein–Vazirani speedup from abstract mathematical advantage onto 127 physical cryogenic transmons."
p3.font.size = Pt(14)
p3.font.color.rgb = RGBColor(148, 163, 184)

tb_p = s_master.shapes.add_textbox(800000, 4800000, 4800000, 400000)
tf_p = tb_p.text_frame
tf_p.margin_left = tf_p.margin_right = tf_p.margin_top = tf_p.margin_bottom = 0
p4 = tf_p.paragraphs[0]
p4.text = "👉 Click the Master Card to expand the Mission Deck ➔"
p4.font.bold = True
p4.font.size = Pt(13)
p4.font.color.rgb = COLOR_CYAN

# Right side: 5 cards stacked at exact master coordinate
master_x = 6601296
master_y = 2121853
cards_master = {}
for k in [5, 4, 3, 2, 1]:
    img = CARD_IMAGES['master'] if k == 1 else CARD_IMAGES[k]
    pic = s_master.shapes.add_picture(img, master_x, master_y, CARD_W, CARD_H)
    pic.name = f"!!card_act{k}"
    apply_3d_card(pic)
    cards_master[k] = pic

# Click on top card advances to Slide 4 (Fanned Deck)
cards_master[1].click_action.target_slide = s_deck

# -------------------------------------------------------------
# SLIDE 4: FANNED DECK SLIDE
# -------------------------------------------------------------
print("Building Slide 4 (Fanned Deck)...")
# Left side title & roster
tb_d_k = s_deck.shapes.add_textbox(800000, 600000, 4200000, 300000)
tf = tb_d_k.text_frame
tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
p = tf.paragraphs[0]
p.text = "MISSION ARCHITECTURE · 5 CORE MODULES"
p.font.bold = True
p.font.size = Pt(12)
p.font.color.rgb = COLOR_CYAN

tb_d_t = s_deck.shapes.add_textbox(800000, 950000, 4200000, 700000)
tf = tb_d_t.text_frame
tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
p = tf.paragraphs[0]
p.text = "Five Core Modules"
p.font.bold = True
p.font.size = Pt(32)
p.font.color.rgb = RGBColor(255, 255, 255)

tb_d_s = s_deck.shapes.add_textbox(800000, 1700000, 4200000, 600000)
tf = tb_d_s.text_frame
tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "Select any module below to pull it out and inspect its hardware scope:"
p.font.size = Pt(13)
p.font.color.rgb = RGBColor(148, 163, 184)

# Flight crew panel
panel = s_deck.shapes.add_shape(pptx.enum.shapes.MSO_SHAPE.ROUNDED_RECTANGLE, 800000, 2450000, 4100000, 3600000)
panel.fill.solid()
panel.fill.fore_color.rgb = RGBColor(15, 23, 42)
panel.line.color.rgb = COLOR_BORDER
panel.line.width = Pt(1.5)
tf_p = panel.text_frame
tf_p.word_wrap = True
tf_p.margin_left = Inches(0.25)
tf_p.margin_top = Inches(0.2)

p_r0 = tf_p.paragraphs[0]
p_r0.text = "ASSIGNED FLIGHT CREW (5 PRESENTERS)"
p_r0.font.bold = True
p_r0.font.size = Pt(11)
p_r0.font.color.rgb = COLOR_CYAN

roster_lines = [
    ("Nomad (Lead)", "The Hook, Oracle Kickback, Scorecard & Close"),
    ("Cryogenics Track (Co-Lead)", "CNOT, Decoherence Limits, Heavy-Hex & T1/T2"),
    ("Team (Implementation)", "Single-Qubit Gates, Line Chart, Qiskit & Trojans"),
    ("Samosa (Foundations)", "Superposition Coin & 4-Step Shot Lifecycle"),
    ("Hardware Track (Hardware)", "Eagle 127Q Setup & Golden Chandelier Reality")
]
for name, role in roster_lines:
    p_item = tf_p.add_paragraph()
    p_item.space_before = Pt(6)
    r1 = p_item.add_run()
    r1.text = f"• {name}: "
    r1.font.bold = True
    r1.font.size = Pt(10)
    r1.font.color.rgb = RGBColor(241, 245, 249)
    r2 = p_item.add_run()
    r2.text = role
    r2.font.size = Pt(9.5)
    r2.font.color.rgb = RGBColor(148, 163, 184)

# Right side: 5 Fanned Cards
cards_deck = {}
for k in [5, 4, 3, 2, 1]:
    x, y = DECK_COORDS[k]
    pic = s_deck.shapes.add_picture(CARD_IMAGES[k], x, y, CARD_W, CARD_H)
    pic.name = f"!!card_act{k}"
    apply_3d_card(pic)
    cards_deck[k] = pic

# -------------------------------------------------------------
# SLIDES 5 TO 9: PULLED-OUT CARD SLIDES
# -------------------------------------------------------------
pull_slides = {
    1: s_pull1,
    2: s_pull2,
    3: s_pull3,
    4: s_pull4,
    5: s_pull5
}

pull_details = {
    1: ("MODULE 01 SPOTLIGHT", "Act I: Quantum Foundations", "Transmon Qubits, Superposition & CNOT Coupling\nLead Speakers: Nomad · Samosa · Team · Cryogenics Track", COLOR_CYAN),
    2: ("MODULE 02 SPOTLIGHT", "Act II: The Quantum Oracle", "Bernstein–Vazirani Formulation & Phase Kickback\nLead Speaker: Nomad (Solo Carry)", COLOR_PURPLE),
    3: ("MODULE 03 SPOTLIGHT", "Act III: Hardware Benchmarking", "Physical Eagle 127Q vs Simulator & Decoherence Cliff\nLead Speakers: Hardware Track · Cryogenics Track · Team · Nomad · Sa", COLOR_CRIMSON),
    4: ("MODULE 04 SPOTLIGHT", "Act IV: Topology & SWAP Tax", "5 Lines of Qiskit, Heavy-Hex Routing & T1/T2 Noise\nLead Speakers: Team · Hardware Track · Cryogenics Track", COLOR_AMBER),
    5: ("MODULE 05 SPOTLIGHT", "Act V: Industrial Horizons", "Hardware Trojan Detection, Cryptanalysis & QEC\nLead Speakers: Team · Nomad", COLOR_EMERALD)
}

pulled_card_pics = {}

for active_k in [1, 2, 3, 4, 5]:
    s_curr = pull_slides[active_k]
    print(f"Building Slide {4 + active_k} (Card {active_k} Pulled Out)...")
    
    # Transparent background Go Back shape (links to Slide 4 - Deck)
    make_transparent_goback(s_curr, s_deck)
    
    # Left side spotlight text
    kicker, title, desc, col = pull_details[active_k]
    tb = s_curr.shapes.add_textbox(800000, 1800000, 4400000, 300000)
    tf = tb.text_frame
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = kicker
    p.font.bold = True
    p.font.size = Pt(13)
    p.font.color.rgb = col
    
    tb2 = s_curr.shapes.add_textbox(800000, 2200000, 4400000, 1000000)
    tf2 = tb2.text_frame
    tf2.margin_left = tf2.margin_right = tf2.margin_top = tf2.margin_bottom = 0
    tf2.word_wrap = True
    p2 = tf2.paragraphs[0]
    p2.text = title
    p2.font.bold = True
    p2.font.size = Pt(32)
    p2.font.color.rgb = RGBColor(255, 255, 255)
    
    tb3 = s_curr.shapes.add_textbox(800000, 3350000, 4400000, 1000000)
    tf3 = tb3.text_frame
    tf3.margin_left = tf3.margin_right = tf3.margin_top = tf3.margin_bottom = 0
    tf3.word_wrap = True
    p3 = tf3.paragraphs[0]
    p3.text = desc
    p3.font.size = Pt(14)
    p3.font.color.rgb = RGBColor(203, 213, 225)
    
    tb4 = s_curr.shapes.add_textbox(800000, 4600000, 4400000, 400000)
    tf4 = tb4.text_frame
    tf4.margin_left = tf4.margin_right = tf4.margin_top = tf4.margin_bottom = 0
    p4 = tf4.paragraphs[0]
    p4.text = "👉 Click the pulled-out card to morph into the module! ➔"
    p4.font.bold = True
    p4.font.size = Pt(13)
    p4.font.color.rgb = col

    # Return to deck tip
    tb_tip = s_curr.shapes.add_textbox(800000, 5200000, 4400000, 300000)
    tf_tip = tb_tip.text_frame
    tf_tip.margin_left = tf_tip.margin_right = tf_tip.margin_top = tf_tip.margin_bottom = 0
    p_tip = tf_tip.paragraphs[0]
    p_tip.text = "💡 Click anywhere outside or other cards to return to deck."
    p_tip.font.size = Pt(11)
    p_tip.font.color.rgb = COLOR_DIM_TEXT
    
    # Right side: Render cards
    for k in [5, 4, 3, 2, 1]:
        if k == active_k:
            x, y = PULLED_COORDS[k]
        else:
            x, y = DECK_COORDS[k]
        pic = s_curr.shapes.add_picture(CARD_IMAGES[k], x, y, CARD_W, CARD_H)
        pic.name = f"!!card_act{k}"
        apply_3d_card(pic)
        
        if k == active_k:
            pulled_card_pics[active_k] = pic
        else:
            # Clicking other cards jumps to their pull-out slide!
            pic.click_action.target_slide = pull_slides[k]

# Set click actions on Slide 4 (Fanned Deck)
for k in [1, 2, 3, 4, 5]:
    cards_deck[k].click_action.target_slide = pull_slides[k]

# -------------------------------------------------------------
# STEP 3: CONFIGURE CONTENT TARGET HYPERLINKS ON PULLED-OUT CARDS
# -------------------------------------------------------------
print("Step 3: Linking pulled-out cards to Act content slides...")
# Content slide mapping in 27-slide presentation:
# Act 1 Start -> Slide 10 (index 9: Transmon)
# Act 2 Start -> Slide 13 (index 12: Oracle formulation)
# Act 3 Start -> Slide 15 (index 14: Benchmark methodology)
# Act 4 Start -> Slide 20 (index 19: Qiskit Code)
# Act 5 Start -> Slide 26 (index 25: Domains & Boundaries / Trojans)
pulled_card_pics[1].click_action.target_slide = prs.slides[9]
pulled_card_pics[2].click_action.target_slide = prs.slides[12]
pulled_card_pics[3].click_action.target_slide = prs.slides[14]
pulled_card_pics[4].click_action.target_slide = prs.slides[19]
pulled_card_pics[5].click_action.target_slide = prs.slides[25]

# -------------------------------------------------------------
# STEP 4: LIVING TOP HUD & RETURN-TO-DECK BUTTONS ON CONTENT SLIDES
# -------------------------------------------------------------
print("Step 4: Adding Living Top HUD and Return-to-Deck buttons...")

hud_act_configs = {
    1: ("01 FOUNDATIONS", COLOR_CYAN, 5200000),
    2: ("02 ALGORITHM", COLOR_PURPLE, 6500000),
    3: ("03 BENCHMARK", COLOR_CRIMSON, 7800000),
    4: ("04 TOPOLOGY", COLOR_AMBER, 9100000),
    5: ("05 HORIZONS", COLOR_EMERALD, 10400000)
}

hud_labels = [
    ("01 FND", 5220000),
    ("02 ALG", 6520000),
    ("03 BENCH", 7820000),
    ("04 TOPO", 9120000),
    ("05 HORIZ", 10420000)
]

# Slide Act assignment in 27-slide deck:
# Slide 2 (index 1): Act 1 preview (Query Advantage)
# Slides 10-12 (indices 9-11): Act 1
# Slides 13-14 (indices 12-13): Act 2
# Slides 15-19 (indices 14-18): Act 3
# Slides 20-25 (indices 19-24): Act 4
# Slides 26-27 (indices 25-26): Act 5

content_to_act = {
    1: 1,
    9: 1, 10: 1, 11: 1,
    12: 2, 13: 2,
    14: 3, 15: 3, 16: 3, 17: 3, 18: 3,
    19: 4, 20: 4, 21: 4, 22: 4, 23: 4, 24: 4,
    25: 5, 26: 5
}

for s_idx, act_num in content_to_act.items():
    s = prs.slides[s_idx]
    act_title, act_color, pill_left = hud_act_configs[act_num]
    
    # 1. Track background
    track = s.shapes.add_shape(pptx.enum.shapes.MSO_SHAPE.ROUNDED_RECTANGLE, 5150000, 80000, 6650000, 280000)
    track.name = "!!hud_track"
    track.fill.solid()
    track.fill.fore_color.rgb = COLOR_TRACK_BG
    track.line.color.rgb = COLOR_BORDER
    track.line.width = Pt(1)
    
    # 2. Inactive labels
    for lbl, lbl_left in hud_labels:
        tb = s.shapes.add_textbox(lbl_left, 85000, 1250000, 260000)
        tf = tb.text_frame
        tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        p.text = lbl
        p.font.bold = True
        p.font.size = Pt(8)
        p.font.color.rgb = COLOR_DIM_TEXT
        
    # 3. Active pill
    pill = s.shapes.add_shape(pptx.enum.shapes.MSO_SHAPE.ROUNDED_RECTANGLE, pill_left, 95000, 1280000, 250000)
    pill.name = "!!hud_active_pill"
    pill.fill.solid()
    pill.fill.fore_color.rgb = act_color
    pill.line.color.rgb = act_color
    tf_p = pill.text_frame
    tf_p.margin_left = tf_p.margin_right = tf_p.margin_top = tf_p.margin_bottom = 0
    p_p = tf_p.paragraphs[0]
    p_p.alignment = PP_ALIGN.CENTER
    p_p.text = act_title
    p_p.font.bold = True
    p_p.font.size = Pt(8)
    p_p.font.color.rgb = RGBColor(0, 0, 0) if act_num in [1, 4] else RGBColor(255, 255, 255)
    
    # 4. Return to Deck Button (Slides 10 to 27)
    if s_idx >= 9:
        btn_deck = s.shapes.add_shape(pptx.enum.shapes.MSO_SHAPE.ROUNDED_RECTANGLE, 4100000, 80000, 950000, 280000)
        btn_deck.name = "btn_return_deck"
        btn_deck.fill.solid()
        btn_deck.fill.fore_color.rgb = COLOR_TRACK_BG
        btn_deck.line.color.rgb = COLOR_BORDER
        btn_deck.line.width = Pt(1)
        tf_b = btn_deck.text_frame
        tf_b.margin_left = tf_b.margin_right = tf_b.margin_top = tf_b.margin_bottom = 0
        p_b = tf_b.paragraphs[0]
        p_b.alignment = PP_ALIGN.CENTER
        p_b.text = "⮌ DECK"
        p_b.font.bold = True
        p_b.font.size = Pt(8)
        p_b.font.color.rgb = COLOR_CYAN
        btn_deck.click_action.target_slide = s_deck

# -------------------------------------------------------------
# STEP 5: INJECT MORPH CONTINUITY SHAPE TAGS (!!)
# -------------------------------------------------------------
print("Step 5: Injecting Morph continuity shape tags...")

# Slide 2: Right container card -> !!card_act1
s2 = prs.slides[1]
for sp in s2.shapes:
    if sp.name == "Shape 9":
        sp.name = "!!card_act1"
        break

# Slide 10 (Transmon): Name container !!card_act1
s10 = prs.slides[9]
for sp in s10.shapes:
    if sp.name == "Shape 7" or (sp.left is not None and sp.left > 7000000 and sp.width > 4000000):
        sp.name = "!!card_act1"
        break

# Slide 13 (Problem formulation): Name Oracle box !!card_act2
s13 = prs.slides[12]
for sp in s13.shapes:
    if sp.name == "Shape 2" or (sp.left is not None and sp.top is not None and sp.top > 1400000 and sp.height > 4000000):
        sp.name = "!!card_act2"
        break

# Slide 14 (Circuit pipeline): Name 5 step cards !!step1 to !!step5
s14 = prs.slides[13]
step_shapes = [
    ("Shape 5", "!!step1"),
    ("Shape 11", "!!step2"),
    ("Shape 17", "!!step3"),
    ("Shape 21", "!!step4"),
    ("Shape 25", "!!step5")
]
for orig_name, new_name in step_shapes:
    for sp in s14.shapes:
        if sp.name == orig_name:
            sp.name = new_name
            break

# Slide 15 (Simulator vs Hardware): Name Real Eagle container !!card_act3
s15 = prs.slides[14]
for sp in s15.shapes:
    if sp.name == "Shape 9" or (sp.left is not None and sp.left > 6000000 and sp.width > 5000000):
        sp.name = "!!card_act3"
        break

# Slide 16 (Decoherence cliff): Name cliff alert container !!card_act3
s16 = prs.slides[15]
for sp in s16.shapes:
    if sp.name == "Shape 2" or (sp.top is not None and sp.top > 1400000 and sp.height > 4000000):
        sp.name = "!!card_act3"
        break

# Slide 20 (Qiskit Code): Name code window !!card_act4
s20 = prs.slides[19]
for sp in s20.shapes:
    if sp.name == "Shape 2":
        sp.name = "!!card_act4"
        break

# Slide 21 (Little-Endian Trap): Name container !!card_act4
s21 = prs.slides[20]
for sp in s21.shapes:
    if sp.name == "Shape 2":
        sp.name = "!!card_act4"
        break

# Slide 26 (Domains & Boundaries): Name container !!card_act5
s26 = prs.slides[25]
for sp in s26.shapes:
    if sp.name == "Shape 2":
        sp.name = "!!card_act5"
        break

# -------------------------------------------------------------
# STEP 6: INJECT GLOBAL MORPH TRANSITION ACROSS ALL 27 SLIDES
# -------------------------------------------------------------
print("Step 6: Injecting Global Morph transition across all 27 slides...")

morph_xml = '''<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">
  <mc:Choice Requires="p159" xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main">
    <p:transition spd="slow" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
      <p159:morph option="byObject"/>
    </p:transition>
  </mc:Choice>
  <mc:Fallback>
    <p:transition spd="slow" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
      <p:fade/>
    </p:transition>
  </mc:Fallback>
</mc:AlternateContent>'''

for idx, slide in enumerate(prs.slides):
    trans = slide._element.find('{http://schemas.openxmlformats.org/presentationml/2006/main}transition')
    if trans is not None:
        slide._element.remove(trans)
    for ch in list(slide._element):
        if 'AlternateContent' in ch.tag:
            slide._element.remove(ch)
            
    slide._element.append(parse_xml(morph_xml))

# -------------------------------------------------------------
# STEP 7: SAVE QUANTUM_ANIMATED.PPTX
# -------------------------------------------------------------
out_pptx = os.path.abspath('quantum_project/Quantum_animated.pptx')
prs.save(out_pptx)
print(f"Step 7: Saved presentation to {out_pptx}!")
print(f"Total slides in generated file: {len(prs.slides)}")
