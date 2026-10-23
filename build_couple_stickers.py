import os
import sys
import json
import cv2
import numpy as np
from PIL import Image, ImageOps, ImageDraw, ImageFont
from rembg import new_session, remove

sys.stdout.reconfigure(encoding='utf-8')

# Directories
PUBLIC_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\public\stickers\couple"
DIST_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\dist\stickers\couple"
EXTRACTED_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\extracted_images"

os.makedirs(PUBLIC_DIR, exist_ok=True)
os.makedirs(DIST_DIR, exist_ok=True)

# Initialize lightweight u2netp session
print("Initializing u2netp session...")
session = new_session("u2netp")
print("Session ready!")

def add_sticker_border(rgba_img, border_size=7, border_color=(255, 255, 255, 255), shadow_color=(244, 63, 94, 85)):
    """
    Adds a die-cut white border and a soft pink drop shadow to an RGBA cutout.
    """
    rgba = rgba_img.convert("RGBA")
    w, h = rgba.size
    pad = border_size + 16
    canvas_w = w + pad * 2
    canvas_h = h + pad * 2

    alpha = np.array(rgba.split()[-1])
    _, thresh = cv2.threshold(alpha, 35, 255, cv2.THRESH_BINARY)
    
    # Fill small holes
    kernel_close = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    thresh = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel_close)

    # Dilate for sticker border
    kernel_size = border_size * 2 + 1
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kernel_size, kernel_size))
    dilated = cv2.dilate(thresh, kernel, iterations=1)
    
    # Smooth edges
    dilated = cv2.GaussianBlur(dilated, (5, 5), 0)
    _, dilated = cv2.threshold(dilated, 127, 255, cv2.THRESH_BINARY)

    # Shadow
    shadow_mask = cv2.GaussianBlur(dilated, (17, 17), 6)
    
    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    
    # 1. Soft Shadow
    shadow_layer = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    s_alpha = (shadow_mask * (shadow_color[3] / 255.0)).astype(np.uint8)
    s_fill = Image.new("RGBA", (w, h), shadow_color[:3] + (255,))
    s_fill.putalpha(Image.fromarray(s_alpha))
    canvas.paste(s_fill, (pad, pad + 4), mask=s_fill)

    # 2. White Border
    border_img = Image.new("RGBA", (w, h), border_color)
    border_img.putalpha(Image.fromarray(dilated))
    canvas.paste(border_img, (pad, pad), mask=border_img)

    # 3. Photo
    canvas.paste(rgba, (pad, pad), mask=rgba)

    bbox = canvas.getbbox()
    if bbox:
        canvas = canvas.crop(bbox)
    return canvas

def make_polaroid_sticker(img_path, caption="", tape_color=(254, 205, 211, 230)):
    """
    Creates a polaroid photo sticker with washi tape and cute handwriting caption.
    """
    img = Image.open(img_path).convert("RGBA")
    
    # Crop to pleasant square/portrait ratio
    w, h = img.size
    target_w = min(w, 500)
    target_h = int(target_w * 1.15)
    
    # Resize with center crop
    scale = max(target_w / w, target_h / h)
    new_w, new_h = int(w * scale), int(h * scale)
    img = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    left = (new_w - target_w) // 2
    top = (new_h - target_h) // 2
    img = img.crop((left, top, left + target_w, top + target_h))
    
    # Polaroid dimensions
    border_side = 18
    border_top = 18
    border_bottom = 60
    card_w = target_w + border_side * 2
    card_h = target_h + border_top + border_bottom
    
    card = Image.new("RGBA", (card_w, card_h), (255, 255, 255, 255))
    card.paste(img, (border_side, border_top))
    
    draw = ImageDraw.Draw(card)
    
    # Caption
    if caption:
        try:
            font = ImageFont.truetype("arialbd.ttf", 18)
        except:
            font = ImageFont.load_default()
        bbox = draw.textbbox((0, 0), caption, font=font)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        tx = (card_w - tw) // 2
        ty = target_h + border_top + (border_bottom - th) // 2
        draw.text((tx, ty), caption, fill=(190, 18, 60, 255), font=font)
        
    # Add romantic washi tape at top center
    tape_w, tape_h = 90, 24
    tape_x = (card_w - tape_w) // 2
    tape_y = -4
    draw.rectangle([tape_x, 0, tape_x + tape_w, tape_h], fill=tape_color)
    draw.rectangle([tape_x, 0, tape_x + tape_w, tape_h], outline=(251, 113, 133, 200), width=1)
    
    # Convert polaroid into die-cut sticker with shadow
    return add_sticker_border(card, border_size=5, border_color=(255, 255, 255, 255))

# Process all items
STICKERS_LIST = [
    # 1. Romantic Couple Centerpieces
    {
        "id": "sticker-couple-cutout",
        "file": "img_20.jpg",
        "type": "cutout",
        "name": "Forever & Always 💕",
        "category": "couple",
        "filename": "couple_cutout.png",
        "defaultWidth": 165,
        "defaultHeight": 190
    },
    {
        "id": "sticker-couple-polaroid",
        "file": "img_20.jpg",
        "type": "polaroid",
        "caption": "Our Date Night 🌸💕",
        "name": "Date Night Memory 📸",
        "category": "couple",
        "filename": "couple_polaroid.png",
        "defaultWidth": 150,
        "defaultHeight": 195
    },
    {
        "id": "sticker-couple-gaze",
        "file": "img_07.jpg",
        "type": "polaroid",
        "caption": "Looking at You 💖",
        "name": "Sweet Moments 💖",
        "category": "couple",
        "filename": "couple_gaze.png",
        "defaultWidth": 150,
        "defaultHeight": 195
    },
    {
        "id": "sticker-couple-call",
        "file": "img_12.jpg",
        "type": "polaroid",
        "caption": "Late Night Talks 📱💕",
        "name": "FaceTime Talks 📱",
        "category": "couple",
        "filename": "couple_facetime.png",
        "defaultWidth": 145,
        "defaultHeight": 190
    },
    # 2. Boyfriend Cutouts & Stickers
    {
        "id": "sticker-bf-sleeping",
        "file": "img_06.jpg",
        "type": "cutout",
        "name": "Sleeping Prince 😴💤",
        "category": "boyfriend",
        "filename": "boyfriend_sleeping.png",
        "defaultWidth": 150,
        "defaultHeight": 160
    },
    {
        "id": "sticker-bf-handsome",
        "file": "img_05.jpg",
        "type": "cutout",
        "name": "My Handsome 💎",
        "category": "boyfriend",
        "filename": "boyfriend_handsome.png",
        "defaultWidth": 140,
        "defaultHeight": 170
    },
    {
        "id": "sticker-bf-glasses",
        "file": "img_08.jpg",
        "type": "cutout",
        "name": "Cool Boyfriend 👓💖",
        "category": "boyfriend",
        "filename": "boyfriend_glasses.png",
        "defaultWidth": 140,
        "defaultHeight": 170
    },
    {
        "id": "sticker-bf-vintage",
        "file": "img_03.jpg",
        "type": "polaroid",
        "caption": "Jan 01 1970 • Love 📼",
        "name": "Vintage Boyfriend 📼",
        "category": "boyfriend",
        "filename": "boyfriend_vintage.png",
        "defaultWidth": 145,
        "defaultHeight": 185
    },
    # 3. Girlfriend Cutouts & Stickers
    {
        "id": "sticker-gf-gingham",
        "file": "img_01.jpg",
        "type": "cutout",
        "name": "Pretty in Pink 🌸",
        "category": "partner",
        "filename": "girlfriend_gingham.png",
        "defaultWidth": 140,
        "defaultHeight": 185
    },
    {
        "id": "sticker-gf-cheeky",
        "file": "img_10.jpg",
        "type": "cutout",
        "name": "Cutest Smile ✨",
        "category": "partner",
        "filename": "girlfriend_cheeky.png",
        "defaultWidth": 145,
        "defaultHeight": 180
    },
    {
        "id": "sticker-gf-kiss",
        "file": "img_11.jpg",
        "type": "cutout",
        "name": "Blowing Kisses 💋",
        "category": "partner",
        "filename": "girlfriend_kiss.png",
        "defaultWidth": 140,
        "defaultHeight": 185
    },
    {
        "id": "sticker-gf-pout",
        "file": "img_14.jpg",
        "type": "cutout",
        "name": "Pouting Queen 🥺💖",
        "category": "partner",
        "filename": "girlfriend_pout.png",
        "defaultWidth": 140,
        "defaultHeight": 180
    },
    {
        "id": "sticker-gf-dreamy",
        "file": "img_16.jpg",
        "type": "cutout",
        "name": "Sweetheart 🌷",
        "category": "partner",
        "filename": "girlfriend_dreamy.png",
        "defaultWidth": 140,
        "defaultHeight": 180
    },
    {
        "id": "sticker-gf-pink",
        "file": "img_18.jpg",
        "type": "cutout",
        "name": "Lovely Angel 🎀",
        "category": "partner",
        "filename": "girlfriend_pink.png",
        "defaultWidth": 140,
        "defaultHeight": 185
    },
    {
        "id": "sticker-gf-royal",
        "file": "img_22.jpg",
        "type": "cutout",
        "name": "Desi Queen 👑✨",
        "category": "partner",
        "filename": "girlfriend_royal.png",
        "defaultWidth": 135,
        "defaultHeight": 195
    },
    {
        "id": "sticker-gf-playful",
        "file": "img_15.jpg",
        "type": "cutout",
        "name": "Silly Cutie 😜💕",
        "category": "partner",
        "filename": "girlfriend_playful.png",
        "defaultWidth": 140,
        "defaultHeight": 180
    },
    {
        "id": "sticker-gf-glow",
        "file": "img_21.jpg",
        "type": "cutout",
        "name": "Heart Melting 💖",
        "category": "partner",
        "filename": "girlfriend_glow.png",
        "defaultWidth": 140,
        "defaultHeight": 180
    },
    {
        "id": "sticker-gf-chic",
        "file": "img_17.jpg",
        "type": "cutout",
        "name": "Gorgeous Girl 💫",
        "category": "partner",
        "filename": "girlfriend_chic.png",
        "defaultWidth": 140,
        "defaultHeight": 190
    },
    {
        "id": "sticker-gf-chubby",
        "file": "img_19.jpg",
        "type": "cutout",
        "name": "My Babygirl 🍓",
        "category": "partner",
        "filename": "girlfriend_chubby.png",
        "defaultWidth": 140,
        "defaultHeight": 180
    }
]

generated_meta = []

for idx, item in enumerate(STICKERS_LIST):
    src_file = os.path.join(EXTRACTED_DIR, item["file"])
    if not os.path.exists(src_file):
        print("Missing file:", src_file)
        continue
    
    print(f"[{idx+1}/{len(STICKERS_LIST)}] Processing {item['name']} from {item['file']}...")
    
    if item["type"] == "polaroid":
        sticker = make_polaroid_sticker(src_file, caption=item.get("caption", ""))
    else:
        # Cutout using rembg u2netp
        pil_img = Image.open(src_file).convert("RGBA")
        # Resize to max 650 for crisp sticker look
        pil_img.thumbnail((650, 650), Image.Resampling.LANCZOS)
        cutout = remove(pil_img, session=session)
        sticker = add_sticker_border(cutout, border_size=7)
        
    out_public = os.path.join(PUBLIC_DIR, item["filename"])
    out_dist = os.path.join(DIST_DIR, item["filename"])
    
    sticker.save(out_public, "PNG", optimize=True)
    sticker.save(out_dist, "PNG", optimize=True)
    
    generated_meta.append({
        "id": item["id"],
        "name": item["name"],
        "url": f"/stickers/couple/{item['filename']}",
        "category": item["category"],
        "defaultWidth": item["defaultWidth"],
        "defaultHeight": item["defaultHeight"],
        "aspectRatio": sticker.width / sticker.height
    })
    print(f"  -> Saved {item['filename']} ({sticker.size[0]}x{sticker.size[1]})")

# Write metadata JSON
meta_path_public = os.path.join(PUBLIC_DIR, "stickers.json")
meta_path_dist = os.path.join(DIST_DIR, "stickers.json")

with open(meta_path_public, "w", encoding="utf-8") as f:
    json.dump(generated_meta, f, indent=2)

with open(meta_path_dist, "w", encoding="utf-8") as f:
    json.dump(generated_meta, f, indent=2)

print(f"\n✨ Successfully created {len(generated_meta)} lovely couple stickers & metadata!")
