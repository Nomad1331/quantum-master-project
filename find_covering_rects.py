import pptx

prs = pptx.Presentation(r'I:\Career\quantum_project\Quantum_animated.pptx')
found = []
for idx, slide in enumerate(prs.slides, 1):
    for sp in slide.shapes:
        if sp.left is not None and sp.top is not None and sp.width is not None and sp.height is not None:
            # Check if it overlaps with the watermark box: x: 11076875..12148718, y: 6558991..6815023
            x1, y1 = sp.left, sp.top
            x2, y2 = sp.left + sp.width, sp.top + sp.height
            if x1 <= 11200000 and x2 >= 11500000 and y1 <= 6600000 and y2 >= 6650000:
                # Is it full slide background or a local covering shape?
                is_full_slide = (sp.width >= 12000000 and sp.height >= 6800000)
                print(f"Slide {idx:02d}: '{sp.name}' ({sp.shape_type}) left={x1} top={y1} w={sp.width} h={sp.height} is_full_slide={is_full_slide}")
                if not is_full_slide:
                    found.append((idx, sp.name))

print(f"\nNon-full-slide covering shapes found: {len(found)}")
