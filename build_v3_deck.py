import zipfile
import os
import shutil

src_pptx = r'C:\Users\Ahmed\OneDrive\Desktop\Quantum.pptx'
dest_desktop_pptx = r'C:\Users\Ahmed\OneDrive\Desktop\Quantum_updated.pptx'

replacements = {
    'ppt/media/image7.png': 'quantum_project/assets/act_cards_v3/act1_foundations.png',
    'ppt/media/image6.png': 'quantum_project/assets/act_cards_v3/act2_oracle.png',
    'ppt/media/image5.png': 'quantum_project/assets/act_cards_v3/act3_benchmark.png',
    'ppt/media/image4.png': 'quantum_project/assets/act_cards_v3/act4_topology.png',
    'ppt/media/image3.png': 'quantum_project/assets/act_cards_v3/act5_horizons.png',
}

# Verify source images
for target, src_img in replacements.items():
    if not os.path.exists(src_img):
        raise FileNotFoundError(f"Missing source image: {src_img}")

print("Creating updated presentation with v3 card images...")
with zipfile.ZipFile(src_pptx, 'r') as zin:
    with zipfile.ZipFile(dest_desktop_pptx, 'w', compression=zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            if item.filename in replacements:
                new_img_path = replacements[item.filename]
                with open(new_img_path, 'rb') as f:
                    new_data = f.read()
                zout.writestr(item.filename, new_data)
                print(f"Replaced {item.filename} with {new_img_path} ({len(new_data)} bytes)")
            else:
                zout.writestr(item, zin.read(item.filename))

print(f"Saved {dest_desktop_pptx}!")

# Also update Career workspace files
shutil.copyfile(dest_desktop_pptx, 'quantum_project/Quantum.pptx')
shutil.copyfile(dest_desktop_pptx, 'quantum_project/Quantum_animated.pptx')
print("Updated quantum_project/Quantum.pptx and quantum_project/Quantum_animated.pptx!")
