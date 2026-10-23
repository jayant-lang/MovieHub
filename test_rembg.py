from rembg import remove
from PIL import Image
import os

img = Image.open(r"c:\Users\Jayant Tyagi\Desktop\MovieHub\extracted_images\img_20.jpg")
img.thumbnail((800, 800), Image.Resampling.LANCZOS)
print("Removing background with rembg...")
out = remove(img)
out.save("test_rembg_20.png")
print("Saved test_rembg_20.png successfully!")
