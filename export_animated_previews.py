import win32com.client
import os
import time

out_dir = os.path.abspath('quantum_project/animated_previews')
os.makedirs(out_dir, exist_ok=True)

pptx_path = os.path.abspath('quantum_project/Quantum_animated.pptx')

print(f"Opening {pptx_path} in PowerPoint...")
t0 = time.time()
ppt = win32com.client.Dispatch("PowerPoint.Application")
pres = ppt.Presentations.Open(pptx_path, ReadOnly=True, Untitled=False, WithWindow=False)

slide_count = pres.Slides.Count
print(f"Opened successfully! Slide count: {slide_count}")

for i in range(1, slide_count + 1):
    img_name = f"slide_{i:02d}.png"
    img_path = os.path.join(out_dir, img_name)
    pres.Slides.Item(i).Export(img_path, "PNG")
    print(f"Exported Slide {i}/{slide_count} -> {img_name}")

pres.Close()
ppt.Quit()
print(f"Finished exporting all {slide_count} slides in {time.time() - t0:.2f}s!")
