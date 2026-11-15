import pptx

prs = pptx.Presentation('quantum_project/Quantum_animated.pptx')
for idx in [14, 18, 21, 27, 34, 37, 38]: # 0-indexed for slides 15, 19, 22, 28, 35, 38, 39
    s = prs.slides[idx]
    print(f"=== SLIDE {idx+1} ===")
    for sp in s.shapes:
        txt = sp.text_frame.text.replace('\n', ' ') if sp.has_text_frame else ''
        print(f"  Shape: {sp.name} | type: {sp.shape_type} | text='{txt}'")
        for ch in sp._element.iter():
            if ch.tag.endswith('blip'):
                rId = ch.attrib.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed')
                print(f"    blip: {rId} -> {s.part.rels[rId].target_ref}")
