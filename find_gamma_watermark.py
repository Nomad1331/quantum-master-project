import zipfile
import xml.etree.ElementTree as ET

pptx_path = r'I:\Career\quantum_project\Quantum_animated.pptx'

with zipfile.ZipFile(pptx_path, 'r') as z:
    # 1. Check all slide layouts and masters for image1 or gamma
    print("=== CHECKING SLIDE LAYOUTS & MASTERS ===")
    for name in z.namelist():
        if 'slideLayout' in name or 'slideMaster' in name:
            data = z.read(name).decode('utf-8')
            if 'image1.png' in data or 'gamma' in data.lower():
                print(f"Found in {name}")

    # 2. Check all slide rels for slideLayout14
    print("\n=== CHECKING WHICH SLIDES USE SLIDELAYOUT14 ===")
    count = 0
    for name in z.namelist():
        if name.startswith('ppt/slides/_rels/'):
            data = z.read(name).decode('utf-8')
            if 'slideLayout14' in data:
                count += 1
                slide_num = name.replace('ppt/slides/_rels/slide', '').replace('.xml.rels', '')
                print(f"Slide {slide_num} uses slideLayout14")
    print(f"Total slides using slideLayout14: {count}")

    # 3. Check if any slide directly contains image1 or gamma or watermark
    print("\n=== CHECKING SLIDES DIRECTLY ===")
    for name in z.namelist():
        if name.startswith('ppt/slides/slide') and name.endswith('.xml'):
            data = z.read(name).decode('utf-8')
            if 'image1.png' in data or 'gamma' in data.lower():
                print(f"Slide directly references gamma: {name}")

    # 4. Check slideLayout14.xml in detail
    print("\n=== SLIDELAYOUT14 SHAPES ===")
    sl14 = z.read('ppt/slideLayouts/slideLayout14.xml').decode('utf-8')
    print(sl14)
