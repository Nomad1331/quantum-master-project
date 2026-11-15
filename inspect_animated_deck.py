import pptx

prs = pptx.Presentation('quantum_project/Quantum_animated.pptx')
print(f"Total slides: {len(prs.slides)}")

for idx, s in enumerate(prs.slides):
    title = "NO TEXT"
    for sp in s.shapes:
        if sp.has_text_frame and sp.text_frame.text.strip():
            title = sp.text_frame.text.strip().replace('\n', ' ')[:50]
            title = title.encode('ascii', 'replace').decode('ascii')
            break
    card_names = [sp.name for sp in s.shapes if 'card' in sp.name.lower()]
    print(f"Slide {idx+1:02d}: shapes={len(s.shapes):02d} | cards={len(card_names)} | title='{title}'")
