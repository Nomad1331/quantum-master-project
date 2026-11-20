import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE
import shutil
import os

pptx_path = r'I:\Career\quantum_project\Quantum_only_content.pptx'
bak_path = r'I:\Career\quantum_project\Quantum_only_content.pptx.bak'

# Restore from backup first so we start from clean 39 slides
if os.path.exists(bak_path):
    shutil.copyfile(bak_path, pptx_path)

print(f"Loading {pptx_path}...")
prs = pptx.Presentation(pptx_path)

orig_count = len(prs.slides)
print(f"Original slide count: {orig_count}")

# Slide dimensions
slide_width = prs.slide_width   # 12192000
slide_height = prs.slide_height # 6858000

# Add slide with master layout 1 (dark background)
slide = prs.slides.add_slide(prs.slide_layouts[1])

# Colors matching the Quantum deck design system
COLOR_BG = RGBColor(10, 10, 15)       # #0A0A0F dark obsidian
COLOR_CARD = RGBColor(18, 18, 26)     # #12121A card container
COLOR_BORDER = RGBColor(38, 42, 58)   # #262A3A subtle card border
COLOR_CYAN = RGBColor(61, 232, 255)   # #3DE8FF neon cyan accent
COLOR_PURPLE = RGBColor(183, 148, 246)# #B794F6 neon purple accent
COLOR_WHITE = RGBColor(237, 237, 242) # #EDEDF2 crisp near-white
COLOR_TITLE = RGBColor(255, 255, 255) # white paper title
COLOR_MUTED = RGBColor(148, 163, 184) # #94A3B8 venue / details
COLOR_FOOTER = RGBColor(95, 107, 130) # #5F6B82 institutional footer

FONT_HEADING = 'Sora'
FONT_BODY = 'Spline Sans'

# 1. Background fill shape
bg_shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, slide_width, slide_height)
bg_shape.fill.solid()
bg_shape.fill.fore_color.rgb = COLOR_BG
bg_shape.line.color.rgb = COLOR_BG

# 2. Header: Kicker Tracker
kicker_box = slide.shapes.add_textbox(609585, 340000, 10972830, 240000)
tf_k = kicker_box.text_frame
tf_k.word_wrap = True
tf_k.margin_left = tf_k.margin_top = tf_k.margin_right = tf_k.margin_bottom = 0
p_k = tf_k.paragraphs[0]
p_k.text = "RESEARCH CITATIONS & ACADEMIC BIBLIOGRAPHY"
p_k.font.name = FONT_BODY
p_k.font.size = Pt(10)
p_k.font.bold = True
p_k.font.color.rgb = COLOR_CYAN

# 3. Header: Main Slide Title
title_box = slide.shapes.add_textbox(609585, 580000, 10972830, 480000)
tf_t = title_box.text_frame
tf_t.word_wrap = True
tf_t.margin_left = tf_t.margin_top = tf_t.margin_right = tf_t.margin_bottom = 0
p_t = tf_t.paragraphs[0]
p_t.text = "References & Foundational Literature"
p_t.font.name = FONT_HEADING
p_t.font.size = Pt(25)
p_t.font.bold = True
p_t.font.color.rgb = COLOR_WHITE

# 4. Header: Subtitle / Context Bar
sub_box = slide.shapes.add_textbox(609585, 1080000, 10972830, 320000)
tf_s = sub_box.text_frame
tf_s.word_wrap = True
tf_s.margin_left = tf_s.margin_top = tf_s.margin_right = tf_s.margin_bottom = 0
p_s = tf_s.paragraphs[0]
p_s.text = "Peer-reviewed literature underpinning quantum algorithmic separation, physical NISQ decoherence benchmarking, hardware trojan detection, and cryo-CMOS control."
p_s.font.name = FONT_BODY
p_s.font.size = Pt(10.5)
p_s.font.color.rgb = RGBColor(160, 160, 185)

# 5. Cards & Columns layout
card_w = 5300000
card_h = 4920000
card_y = 1460000
col1_x = 609585
col2_x = 6282415

# Card 1 container
c1 = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, col1_x, card_y, card_w, card_h)
c1.fill.solid()
c1.fill.fore_color.rgb = COLOR_CARD
c1.line.color.rgb = COLOR_BORDER
c1.line.width = Pt(1)

# Card 2 container
c2 = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, col2_x, card_y, card_w, card_h)
c2.fill.solid()
c2.fill.fore_color.rgb = COLOR_CARD
c2.line.color.rgb = COLOR_BORDER
c2.line.width = Pt(1)

refs_col1 = [
    ("[1]", "H. S. Wong et al., ", '"A view on the future of semiconductor technology: Beyond Moore\'s Law," ', "IEEE Trans. Electron Devices, vol. 67, no. 10, pp. 4015–4024, Oct. 2020."),
    ("[2]", "J. Preskill, ", '"Quantum Computing in the NISQ era and beyond," ', "Quantum, vol. 2, p. 79, Aug. 2018."),
    ("[3]", "M. A. Nielsen & I. L. Chuang, ", 'Quantum Computation and Quantum Information, ', "10th anniversary ed. Cambridge, U.K.: Cambridge Univ. Press, 2010."),
    ("[4]", "E. Bernstein & U. Vazirani, ", '"Quantum complexity theory," ', "in Proc. 25th Annu. ACM Symp. Theory Comput. (STOC), 1993, pp. 11–20."),
    ("[5]", "H. Abraham et al., ", 'Qiskit: An Open-source Framework for Quantum Computing, ', "IBM Research, 2021. [Online]. Available: https://qiskit.org/"),
    ("[6]", "J. M. Gambetta, J. M. Chow, & M. Steffen, ", '"Building logical qubits in a superconducting quantum computing system," ', "npj Quantum Inf., vol. 3, no. 1, p. 2, Jan. 2017.")
]

refs_col2 = [
    ("[7]", "P. Jurcevic et al., ", '"Demonstration of quantum volume 64 on a superconducting quantum computing system," ', "Quantum Sci. Technol., vol. 6, no. 2, p. 025020, Mar. 2021."),
    ("[8]", "M. Kjaergaard et al., ", '"Superconducting qubits: Current state of play," ', "Annu. Rev. Condens. Matter Phys., vol. 11, pp. 369–395, Mar. 2020."),
    ("[9]", "K. Xiao et al., ", '"Hardware Trojans: Lessons learned after one decade of research," ', "ACM Trans. Des. Autom. Electron. Syst., vol. 22, no. 1, pp. 1–23, May 2016."),
    ("[10]", "E. Charbon et al., ", '"Cryo-CMOS for quantum computing," ', "in IEEE Int. Electron Devices Meet. (IEDM), San Francisco, CA, USA, 2016, pp. 13.5.1–13.5.4."),
    ("[11]", "S. Sheldon et al., ", '"Characterizing cross-resonance two-qubit gates on superconducting qubits," ', "Phys. Rev. A, vol. 93, no. 6, p. 060302, Jun. 2016."),
    ("[12]", "A. D. Córcoles et al., ", '"Challenges and opportunities of near-term quantum computing systems," ', "Proc. IEEE, vol. 108, no. 8, pp. 1338–1352, Aug. 2020.")
]

def populate_column(left, top, width, height, col_header, header_color, num_color, citations):
    box = slide.shapes.add_textbox(left + 160000, top + 140000, width - 320000, height - 260000)
    tf = box.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    
    p_head = tf.paragraphs[0]
    p_head.text = col_header
    p_head.font.name = FONT_BODY
    p_head.font.size = Pt(10)
    p_head.font.bold = True
    p_head.font.color.rgb = header_color
    p_head.space_after = Pt(14)
    
    for num, authors, title, venue in citations:
        p = tf.add_paragraph()
        p.space_after = Pt(13)
        p.line_spacing = 1.2
        
        # [N]
        r1 = p.add_run()
        r1.text = num + " "
        r1.font.name = FONT_BODY
        r1.font.size = Pt(9.0)
        r1.font.bold = True
        r1.font.color.rgb = num_color
        
        # Authors
        r2 = p.add_run()
        r2.text = authors
        r2.font.name = FONT_BODY
        r2.font.size = Pt(9.0)
        r2.font.bold = True
        r2.font.color.rgb = COLOR_WHITE
        
        # Title
        r3 = p.add_run()
        r3.text = title
        r3.font.name = FONT_BODY
        r3.font.size = Pt(9.0)
        r3.font.bold = False
        r3.font.color.rgb = COLOR_TITLE
        
        # Venue
        r4 = p.add_run()
        r4.text = venue
        r4.font.name = FONT_BODY
        r4.font.size = Pt(8.5)
        r4.font.italic = True
        r4.font.color.rgb = COLOR_MUTED

# Populate Left Column
populate_column(col1_x, card_y, card_w, card_h, 
                "I. QUANTUM THEORY, ALGORITHMIC COMPLEXITY & NISQ ARCHITECTURE",
                COLOR_CYAN, COLOR_CYAN, refs_col1)

# Populate Right Column
populate_column(col2_x, card_y, card_w, card_h, 
                "II. PULSE SYNTHESIS, HARDWARE TROJANS & CRYO-CMOS CONTROL",
                COLOR_PURPLE, COLOR_PURPLE, refs_col2)

# 6. Bottom Institutional Attribution Footer
foot_box = slide.shapes.add_textbox(609585, 6460000, 10972830, 220000)
tf_f = foot_box.text_frame
tf_f.word_wrap = True
tf_f.margin_left = tf_f.margin_top = tf_f.margin_right = tf_f.margin_bottom = 0
p_f = tf_f.paragraphs[0]
p_f.alignment = PP_ALIGN.CENTER
p_f.text = "SIES Graduate School of Technology  ·  Department of Electronics & Telecommunication Engineering  ·  Applied Physics (FEC1021)"
p_f.font.name = FONT_BODY
p_f.font.size = Pt(8.5)
p_f.font.color.rgb = COLOR_FOOTER

# Save presentation
prs.save(pptx_path)
print(f"Successfully added references slide! Total slides now: {len(prs.slides)}")

