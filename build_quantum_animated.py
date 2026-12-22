import os
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.oxml import parse_xml
import win32com.client

print("Step 1: Loading base Quantum.pptx...")
prs = pptx.Presentation('quantum_project/Quantum.pptx')
total_orig = len(prs.slides)
print(f"Loaded {total_orig} slides.")

# Define Act Colors
COLOR_CYAN = RGBColor(0, 240, 255)
COLOR_PURPLE = RGBColor(168, 85, 247)
COLOR_CRIMSON = RGBColor(239, 68, 68)
COLOR_AMBER = RGBColor(245, 158, 11)
COLOR_EMERALD = RGBColor(16, 185, 129)
COLOR_DARK_BG = RGBColor(7, 11, 20)
COLOR_TRACK_BG = RGBColor(11, 19, 38)
COLOR_BORDER = RGBColor(30, 41, 59)
COLOR_DIM_TEXT = RGBColor(100, 116, 139)

# -------------------------------------------------------------
# STEP 2: BUILD SLIDE 3 (THE 5-ACT MISSION HUB)
# -------------------------------------------------------------
print("Step 2: Creating Slide 3 (The 5-Act Mission Hub)...")
slide_hub = prs.slides.add_slide(prs.slide_layouts[0])
slide_hub.background.fill.solid()
slide_hub.background.fill.fore_color.rgb = COLOR_DARK_BG

# Left side content
# 1. Kicker
tb_kicker = slide_hub.shapes.add_textbox(800000, 750000, 4200000, 300000)
tf = tb_kicker.text_frame
tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "MISSION ARCHITECTURE · 5 CORE MODULES"
p.font.bold = True
p.font.size = Pt(13)
p.font.color.rgb = COLOR_CYAN

# 2. Title
tb_title = slide_hub.shapes.add_textbox(800000, 1080000, 4200000, 1100000)
tf2 = tb_title.text_frame
tf2.margin_left = tf2.margin_right = tf2.margin_top = tf2.margin_bottom = 0
tf2.word_wrap = True
p2 = tf2.paragraphs[0]
p2.text = "Quantum Execution\nRoadmap"
p2.font.bold = True
p2.font.size = Pt(36)
p2.font.color.rgb = RGBColor(255, 255, 255)

# 3. Subtitle
tb_sub = slide_hub.shapes.add_textbox(800000, 2280000, 4200000, 950000)
tf3 = tb_sub.text_frame
tf3.margin_left = tf3.margin_right = tf3.margin_top = tf3.margin_bottom = 0
tf3.word_wrap = True
p3 = tf3.paragraphs[0]
p3.text = "Tracking Bernstein–Vazirani speedup from abstract mathematical advantage directly onto the physical decoherence limits of IBM's 127-qubit Eagle processor."
p3.font.size = Pt(13.5)
p3.font.color.rgb = RGBColor(148, 163, 184)

# 4. Speaker Roster Card (Translucent panel)
shape_roster = slide_hub.shapes.add_shape(pptx.enum.shapes.MSO_SHAPE.ROUNDED_RECTANGLE, 800000, 3450000, 4100000, 2600000)
shape_roster.fill.solid()
shape_roster.fill.fore_color.rgb = RGBColor(15, 23, 42)
shape_roster.line.color.rgb = COLOR_BORDER
shape_roster.line.width = Pt(1.5)

tf_r = shape_roster.text_frame
tf_r.word_wrap = True
tf_r.margin_left = Inches(0.25)
tf_r.margin_top = Inches(0.2)

p_r0 = tf_r.paragraphs[0]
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
    p_item = tf_r.add_paragraph()
    p_item.space_before = Pt(5)
    r1 = p_item.add_run()
    r1.text = f"• {name}: "
    r1.font.bold = True
    r1.font.size = Pt(10)
    r1.font.color.rgb = RGBColor(241, 245, 249)
    r2 = p_item.add_run()
    r2.text = role
    r2.font.size = Pt(9.5)
    r2.font.color.rgb = RGBColor(148, 163, 184)

# Right Side: 5 3D Isometric Cards
cards_info = [
    ("act5_horizons.png", "!!card_act5", 7600000, 1300000),
    ("act4_topology.png", "!!card_act4", 6950000, 1850000),
    ("act3_benchmark.png", "!!card_act3", 6300000, 2400000),
    ("act2_oracle.png", "!!card_act2", 5650000, 2950000),
    ("act1_foundations.png", "!!card_act1", 5000000, 3500000)
]

card_pics = {}
for img_name, card_name, left_val, top_val in cards_info:
    img_path = os.path.abspath(f'quantum_project/assets/act_cards/{img_name}')
    pic = slide_hub.shapes.add_picture(img_path, left_val, top_val, 4000000, 2250000)
    pic.name = card_name
    card_pics[card_name] = pic
    
    # 3D styling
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

# Reorder slides so slide_hub is at index 2 (Slide 3)
sldIdLst = prs._element.sldIdLst
hub_elem = sldIdLst[-1] # currently at end
sldIdLst.remove(hub_elem)
sldIdLst.insert(2, hub_elem)

print("Slide 3 successfully inserted at index 2 (position 3). Total slides now: 21")

# -------------------------------------------------------------
# STEP 3: SET UP CLICK ACTION HYPERLINKS ON SLIDE 3
# -------------------------------------------------------------
print("Step 3: Configuring action hyperlinks on 3D cards...")
# Target mapping in 21-slide deck:
# Act 1 -> Slide 4 (index 3)
# Act 2 -> Slide 7 (index 6)
# Act 3 -> Slide 9 (index 8)
# Act 4 -> Slide 14 (index 13)
# Act 5 -> Slide 20 (index 19)
card_pics["!!card_act1"].click_action.target_slide = prs.slides[3]
card_pics["!!card_act2"].click_action.target_slide = prs.slides[6]
card_pics["!!card_act3"].click_action.target_slide = prs.slides[8]
card_pics["!!card_act4"].click_action.target_slide = prs.slides[13]
card_pics["!!card_act5"].click_action.target_slide = prs.slides[19]

# -------------------------------------------------------------
# STEP 4: INJECT LIVING TOP HUD (PROGRESS TRACK)
# -------------------------------------------------------------
print("Step 4: Injecting Living Top HUD across content slides...")

# Mapping of slide index (0 to 20) to Act info:
# (Act Number, Act Title, Accent Color, Active Pill Left Position)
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

# Slide Act assignment in 21-slide deck:
# Slide 1 (idx 0): Hero Dilution Fridge (No HUD)
# Slide 2 (idx 1): The Query Advantage (Act 1)
# Slide 3 (idx 2): 5-Act Mission Hub (No HUD, has cards!)
# Slide 4 (idx 3): Physical Embodiment (Act 1)
# Slide 5 (idx 4): Single-Qubit Operations (Act 1)
# Slide 6 (idx 5): Two-Qubit Coupling (Act 1)
# Slide 7 (idx 6): Black-Box Problem Formulation (Act 2)
# Slide 8 (idx 7): Mechanism (5-Step Pipeline) (Act 2)
# Slide 9 (idx 8): Benchmark Methodology (Act 3)
# Slide 10 (idx 9): Physical Limits (Act 3)
# Slide 11 (idx 10): Experimental Results (Act 3)
# Slide 12 (idx 11): Empirical Scorecard (Act 3)
# Slide 13 (idx 12): Statistical Aggregation (Act 3)
# Slide 14 (idx 13): Programmatic Specification (Act 4)
# Slide 15 (idx 14): Register Conventions (Act 4)
# Slide 16 (idx 15): Hardware Architecture (Act 4)
# Slide 17 (idx 16): Coupling Topology (Act 4)
# Slide 18 (idx 17): Compilation Taxonomy (Act 4)
# Slide 19 (idx 18): Physical Noise Mechanisms (Act 4)
# Slide 20 (idx 19): Domains & Boundaries (Act 5)
# Slide 21 (idx 20): Conclusion & Synthesis (Act 5)

slide_to_act = {
    1: 1,
    3: 1, 4: 1, 5: 1,
    6: 2, 7: 2,
    8: 3, 9: 3, 10: 3, 11: 3, 12: 3,
    13: 4, 14: 4, 15: 4, 16: 4, 17: 4, 18: 4,
    19: 5, 20: 5
}

for s_idx, act_num in slide_to_act.items():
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

# -------------------------------------------------------------
# STEP 5: INJECT MORPH CONTINUITY SHAPE IDENTIFIERS (!!)
# -------------------------------------------------------------
print("Step 5: Injecting Morph continuity shape tags...")

# Slide 2: Name right card container !!card_act1
s2 = prs.slides[1]
for sp in s2.shapes:
    if sp.name == "Shape 9":
        sp.name = "!!card_act1"
        break

# Slide 4 (Transmon): Name container !!card_act1
s4 = prs.slides[3]
for sp in s4.shapes:
    if sp.name == "Shape 7" or (sp.left is not None and sp.left > 7000000 and sp.width > 4000000):
        sp.name = "!!card_act1"
        break

# Slide 7 (Problem formulation): Name Oracle box !!step3
s7 = prs.slides[6]
for sp in s7.shapes:
    if sp.name == "Shape 2" or (sp.left is not None and sp.top is not None and sp.top > 1400000 and sp.height > 4000000):
        sp.name = "!!step3"
        break

# Slide 8 (Circuit pipeline): Name 5 step cards !!step1 to !!step5
s8 = prs.slides[7]
step_shapes = [
    ("Shape 5", "!!step1"),
    ("Shape 11", "!!step2"),
    ("Shape 17", "!!step3"),
    ("Shape 21", "!!step4"),
    ("Shape 25", "!!step5")
]
for orig_name, new_name in step_shapes:
    for sp in s8.shapes:
        if sp.name == orig_name:
            sp.name = new_name
            break

# Slide 9 (Simulator vs Hardware): Name Real Eagle container !!hardware_focus
s9 = prs.slides[8]
for sp in s9.shapes:
    if sp.name == "Shape 9" or (sp.left is not None and sp.left > 6000000 and sp.width > 5000000):
        sp.name = "!!hardware_focus"
        break

# Slide 10 (Decoherence cliff): Name cliff alert container !!hardware_focus
s10 = prs.slides[9]
for sp in s10.shapes:
    if sp.name == "Shape 2" or (sp.top is not None and sp.top > 1400000 and sp.height > 4000000):
        sp.name = "!!hardware_focus"
        break

# Slide 11 (Line chart): Name plot container !!metric_hub
s11 = prs.slides[10]
for sp in s11.shapes:
    if sp.name == "Shape 2":
        sp.name = "!!metric_hub"
        break

# Slide 12 (Empirical Scorecard): Name scorecard container !!metric_hub
s12 = prs.slides[11]
for sp in s12.shapes:
    if sp.name == "Shape 2":
        sp.name = "!!metric_hub"
        break

# Slide 14 (Qiskit Code): Name code window !!code_terminal
s14 = prs.slides[13]
for sp in s14.shapes:
    if sp.name == "Shape 2":
        sp.name = "!!code_terminal"
        break

# Slide 15 (Little-Endian Trap): Name container !!code_terminal
s15 = prs.slides[14]
for sp in s15.shapes:
    if sp.name == "Shape 2":
        sp.name = "!!code_terminal"
        break

# Slide 17 (Heavy-Hex Topology): Name lattice container !!topology_core
s17 = prs.slides[16]
for sp in s17.shapes:
    if sp.name == "Shape 2":
        sp.name = "!!topology_core"
        break

# Slide 18 (SWAP Compilation Tax): Name routing container !!topology_core
s18 = prs.slides[17]
for sp in s18.shapes:
    if sp.name == "Shape 2":
        sp.name = "!!topology_core"
        break

# Slide 18: Name runtime bar !!noise_clock
for sp in s18.shapes:
    if sp.name == "Shape 16" or sp.name == "Shape 20":
        sp.name = "!!noise_clock"
        break

# Slide 19 (T1/T2 Stopwatches): Name gauge container !!noise_clock
s19 = prs.slides[18]
for sp in s19.shapes:
    if sp.name == "Shape 2":
        sp.name = "!!noise_clock"
        break

# -------------------------------------------------------------
# STEP 6: INJECT GLOBAL MORPH TRANSITION ACROSS ALL 21 SLIDES
# -------------------------------------------------------------
print("Step 6: Injecting Global Morph transition across all 21 slides...")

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
    # Check if transition already exists, if so remove it
    trans = slide._element.find('{http://schemas.openxmlformats.org/presentationml/2006/main}transition')
    if trans is not None:
        slide._element.remove(trans)
    # Check for existing alternate content transition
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
