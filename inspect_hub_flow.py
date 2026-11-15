import pptx

prs = pptx.Presentation('quantum_project/Quantum_animated.pptx')
for idx in range(3, 14):
    s = prs.slides[idx]
    print(f"=== SLIDE {idx+1} ===")
    for sp in s.shapes:
        target = 'None'
        try:
            if sp.click_action and sp.click_action.target_slide:
                target = f"Slide {prs.slides.index(sp.click_action.target_slide)+1}"
        except:
            pass
        print(f"  {sp.name} ({sp.shape_type}) left={sp.left} top={sp.top} w={sp.width} h={sp.height} | link->{target}")
