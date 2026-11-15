import zipfile
import re
from PIL import Image
import io
import shutil
import os

def eradicate_watermark(pptx_path):
    print(f"Eradicating Gamma watermark from {pptx_path}...")
    temp_path = pptx_path + '.temp.zip'
    
    # 1. Prepare 100% transparent PNG to replace image1.png
    trans_img = Image.new('RGBA', (921, 220), (0, 0, 0, 0))
    trans_bytes = io.BytesIO()
    trans_img.save(trans_bytes, format='PNG')
    trans_data = trans_bytes.getvalue()
    
    with zipfile.ZipFile(pptx_path, 'r') as zin:
        with zipfile.ZipFile(temp_path, 'w', compression=zipfile.ZIP_DEFLATED) as zout:
            for item in zin.infolist():
                if item.filename == 'ppt/slideLayouts/slideLayout14.xml':
                    content = zin.read(item.filename).decode('utf-8')
                    # Remove the <p:pic>...</p:pic> block
                    new_content = re.sub(r'<p:pic>.*?</p:pic>', '', content, flags=re.DOTALL)
                    zout.writestr(item.filename, new_content.encode('utf-8'))
                    print(f"  [STRIPPED] Removed <p:pic> watermark from {item.filename}")
                elif item.filename == 'ppt/slideLayouts/_rels/slideLayout14.xml.rels':
                    content = zin.read(item.filename).decode('utf-8')
                    # Remove rId3 (hyperlink) and rId4 (image1.png)
                    new_content = re.sub(r'<Relationship[^>]*?rId3[^>]*?/>', '', content)
                    new_content = re.sub(r'<Relationship[^>]*?rId4[^>]*?/>', '', new_content)
                    zout.writestr(item.filename, new_content.encode('utf-8'))
                    print(f"  [STRIPPED] Removed rId3 and rId4 from {item.filename}")
                elif item.filename == 'ppt/media/image1.png':
                    # Replace with 100% transparent PNG
                    zout.writestr(item.filename, trans_data)
                    print(f"  [TRANSPARENT] Replaced {item.filename} with transparent PNG")
                else:
                    zout.writestr(item, zin.read(item.filename))
                    
    # Safely replace original file
    shutil.copyfile(temp_path, pptx_path)
    os.remove(temp_path)
    print(f"Successfully eradicated Gamma watermark from {pptx_path}!\n")

if __name__ == '__main__':
    decks = [
        r'I:\Career\quantum_project\Quantum_animated.pptx',
        r'I:\Career\quantum_project\Quantum.pptx',
        r'C:\Users\Ahmed\OneDrive\Desktop\Quantum.pptx',
        r'C:\Users\Ahmed\OneDrive\Desktop\Quantum_39slides.pptx',
        r'C:\Users\Ahmed\OneDrive\Desktop\Quantum_updated.pptx'
    ]
    for d in decks:
        if os.path.exists(d):
            try:
                eradicate_watermark(d)
            except Exception as e:
                print(f"Error on {d}: {e}")
        else:
            print(f"File not found: {d}")
