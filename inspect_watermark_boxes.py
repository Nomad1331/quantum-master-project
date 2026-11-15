import pptx
import zipfile

prs = pptx.Presentation(r'I:\Career\quantum_project\Quantum_animated.pptx')

print(f"Presentation width: {prs.slide_width}, height: {prs.slide_height}")

cover_shapes = []

for idx, slide in enumerate(prs.slides, 1):
    for sp in slide.shapes:
        # Check if shape is in bottom right corner (left > 10,000,000 and top > 6,000,000)
        # or width < 2,000,000 and height < 1,000,000 in bottom right
        if sp.left is not None and sp.top is not None:
            if sp.left > 10000000 and sp.top > 6000000:
                print(f"Slide {idx:02d}: Shape '{sp.name}', type={sp.shape_type}, left={sp.left}, top={sp.top}, w={sp.width}, h={sp.height}")
                cover_shapes.append((idx, sp.name))

print(f"\nTotal potential cover shapes found: {len(cover_shapes)}")
