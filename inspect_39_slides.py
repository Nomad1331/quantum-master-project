import pptx

prs = pptx.Presentation('quantum_project/Quantum_animated.pptx')
print(f"Total slides: {len(prs.slides)}\n")

for idx, s in enumerate(prs.slides):
    texts = []
    for sp in s.shapes:
        if sp.has_text_frame:
            for p in sp.text_frame.paragraphs:
                t = p.text.strip().replace('\n', ' ')
                if t:
                    texts.append(t[:40])
    card_names = [sp.name for sp in s.shapes if 'card' in sp.name.lower()]
    pic_names = [sp.name for sp in s.shapes if sp.shape_type == pptx.enum.shapes.MSO_SHAPE_TYPE.PICTURE]
    
    t_str = " | ".join(texts[:2]).encode('ascii', 'replace').decode('ascii')
    print(f"Slide {idx+1:02d}: shapes={len(s.shapes):02d} | cards={card_names} | pics={pic_names[:2]} | text='{t_str}'")
