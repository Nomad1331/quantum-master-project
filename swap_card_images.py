import zipfile
import os
import shutil

src_pptx = r'I:\Career\quantum_project\Quantum_animated.pptx'
temp_pptx = r'I:\Career\quantum_project\Quantum_swapped_temp.pptx'

# Mapping of zip media name to updated image file
replacements = {
    'ppt/media/image7.png': 'quantum_project/assets/act_cards_v3/act1_foundations.png',
    'ppt/media/image6.png': 'quantum_project/assets/act_cards_v3/act2_oracle.png',
    'ppt/media/image5.png': 'quantum_project/assets/act_cards_v3/act3_benchmark.png',
    'ppt/media/image4.png': 'quantum_project/assets/act_cards_v3/act4_topology.png',
    'ppt/media/image3.png': 'quantum_project/assets/act_cards_v3/act5_horizons.png',
}

# Verify source images exist
for target, src_img in replacements.items():
    if not os.path.exists(src_img):
        raise FileNotFoundError(f"Missing source image: {src_img}")

print("Replacing images inside PPTX package...")
with zipfile.ZipFile(src_pptx, 'r') as zin:
    with zipfile.ZipFile(temp_pptx, 'w', compression=zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            if item.filename in replacements:
                new_img_path = replacements[item.filename]
                with open(new_img_path, 'rb') as f:
                    new_data = f.read()
                zout.writestr(item.filename, new_data)
                print(f"Replaced {item.filename} with {new_img_path} ({len(new_data)} bytes)")
            else:
                zout.writestr(item, zin.read(item.filename))

print("Replacement complete. Overwriting destination files...")

# Overwrite Quantum_animated.pptx and Quantum.pptx
shutil.copyfile(temp_pptx, src_pptx)
shutil.copyfile(temp_pptx, 'quantum_project/Quantum.pptx')
print(f"Updated {src_pptx} and quantum_project/Quantum.pptx!")

# Try Desktop copies
for desktop_file in [r'C:\Users\Ahmed\OneDrive\Desktop\Quantum.pptx',
                     r'C:\Users\Ahmed\OneDrive\Desktop\Quantum_39slides.pptx',
                     r'C:\Users\Ahmed\OneDrive\Desktop\Quantum_updated.pptx']:
    try:
        shutil.copyfile(temp_pptx, desktop_file)
        print(f"Updated Desktop {desktop_file}!")
    except Exception as e:
        print(f"Desktop sync skipped for {desktop_file}: {e}")

# Clean up temp
os.remove(temp_pptx)
print("Done!")
