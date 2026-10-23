import re
import os

pdf_path = r"C:\Users\Jayant Tyagi\.gemini\antigravity-ide\brain\11080323-49a7-4387-af5c-95cea2c167bd\.user_uploaded\media_1790458432271.pdf"
output_dir = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\extracted_images"
os.makedirs(output_dir, exist_ok=True)

with open(pdf_path, "rb") as f:
    content = f.read()

print("PDF size:", len(content))

# Look for JPEG markers \xff\xd8 ... \xff\xd9
start_marker = b"\xff\xd8"
end_marker = b"\xff\xd9"

count = 0
pos = 0
while True:
    start_pos = content.find(start_marker, pos)
    if start_pos == -1:
        break
    end_pos = content.find(end_marker, start_pos)
    if end_pos == -1:
        break
    end_pos += 2
    
    img_data = content[start_pos:end_pos]
    if len(img_data) > 10000: # filter out tiny thumbnails
        count += 1
        img_filename = os.path.join(output_dir, f"img_{count:02d}.jpg")
        with open(img_filename, "wb") as img_file:
            img_file.write(img_data)
        print(f"Extracted img_{count:02d}.jpg: {len(img_data)} bytes")
    
    pos = end_pos

print(f"Total extracted: {count} images")
