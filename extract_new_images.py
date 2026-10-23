import os, sys
from pypdf import PdfReader
from PIL import Image
import io

UPLOAD_DIR = r"C:\Users\Jayant Tyagi\.gemini\antigravity-ide\brain\11080323-49a7-4387-af5c-95cea2c167bd\.user_uploaded"
NEW_IMAGES_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\new_extracted_images"
os.makedirs(NEW_IMAGES_DIR, exist_ok=True)

pdf_files = [
    "media_1790463099840.pdf",
    "media_1790463100402.pdf",
    "media_1790463101509.pdf"
]

total_count = 0

for pdf_name in pdf_files:
    pdf_path = os.path.join(UPLOAD_DIR, pdf_name)
    reader = PdfReader(pdf_path)
    print(f"\nPDF: {pdf_name} has {len(reader.pages)} pages")
    
    for page_idx, page in enumerate(reader.pages):
        print(f"  Page {page_idx + 1}: Found {len(page.images)} image(s)")
        for img_idx, img in enumerate(page.images):
            total_count += 1
            ext = img.name.split('.')[-1].lower() if '.' in img.name else 'png'
            out_filename = os.path.join(NEW_IMAGES_DIR, f"extracted_{total_count:02d}.{ext}")
            with open(out_filename, "wb") as f:
                f.write(img.data)
            print(f"    Saved {out_filename} (Name: {img.name}, Size: {len(img.data)} bytes)")

print(f"\nTotal images extracted: {total_count}")
