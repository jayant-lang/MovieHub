import os
import sys
import json
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageDraw, ImageFont
import cv2

# Output directories
CLIENT_STICKERS_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\public\stickers\couple"
DIST_STICKERS_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\dist\stickers\couple"
EXTRACTED_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\extracted_images"

os.makedirs(CLIENT_STICKERS_DIR, exist_ok=True)
os.makedirs(DIST_STICKERS_DIR, exist_ok=True)

# Try importing rembg
try:
    from rembg import remove as rembg_remove
    HAS_REMBG = True
    print("rembg is available! Using neural network background removal.")
except Exception as e:
    HAS_REMBG = False
    print("rembg not yet available, will use OpenCV GrabCut + Salience segmentation.")

def remove_background_opencv(img_pil):
    """
    OpenCV GrabCut with face & center salience weighting for clean cutout
    """
    img = np.array(img_pil.convert("RGB"))
    h, w = img.shape[:2]
    
    mask = np.zeros((h, w), np.uint8)
    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)
    
    # Bounding rect (5% margin from edges)
    rect = (int(w * 0.04), int(h * 0.04), int(w * 0.92), int(h * 0.92))
    cv2.grabCut(img, mask, rect, bgdModel, fgdModel, 4, cv2.GC_INIT_WITH_RECT)
    
    mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
    alpha = (mask2 * 255).astype(np.uint8)
    
    # Smooth edges
    alpha = cv2.GaussianBlur(alpha, (5, 5), 0)
    
    # Reconstruct RGBA PIL
    img_rgba = img_pil.convert("RGBA")
    r, g, b, _ = img_rgba.split()
    return Image.merge("RGBA", (r, g, b, Image.fromarray(alpha)))

def process_cutout(img_path):
    orig = Image.open(img_path)
    
    # Resize if huge for speed & clean quality
    max_dim = 900
    if max(orig.size) > max_dim:
        orig.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    
    if HAS_REMBG:
        try:
            return rembg_remove(orig)
        except Exception as e:
            print("rembg failed on", img_path, e, "falling back to OpenCV")
            return remove_background_opencv(orig)
    else:
        return remove_background_opencv(orig)

def make_sticker(rgba_cutout, title_badge=None, border_width=10, border_color=(255, 255, 255, 255), shadow_color=(244, 63, 94, 95)):
    """
    Turns an RGBA cutout into a die-cut sticker with a solid white outline,
    soft romantic pink drop shadow, and optional cute romantic badge.
    """
    rgba = rgba_cutout.convert("RGBA")
    w, h = rgba.size
    
    pad = border_width + 24
    canvas_w = w + pad * 2
    canvas_h = h + pad * 2
    
    alpha = np.array(rgba.split()[-1])
    
    # Binary mask
    _, thresh = cv2.threshold(alpha, 35, 255, cv2.THRESH_BINARY)
    
    # Morphological closing to fill small holes inside person
    kernel_close = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    thresh = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel_close)
    
    # Dilate to create solid sticker outline
    kernel_size = border_width * 2 + 1
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kernel_size, kernel_size))
    dilated = cv2.dilate(thresh, kernel, iterations=1)
    
    # Smooth contour
    dilated = cv2.GaussianBlur(dilated, (7, 7), 0)
    _, dilated = cv2.threshold(dilated, 120, 255, cv2.THRESH_BINARY)
    
    # Border image
    border_img = Image.new("RGBA", (w, h), border_color)
    border_img.putalpha(Image.fromarray(dilated))
    
    # Shadow mask
    shadow_mask = cv2.GaussianBlur(dilated, (25, 25), 10)
    
    # Output canvas
    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    
    # 1. Soft romantic shadow
    shadow_layer = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    shadow_alpha = (shadow_mask * (shadow_color[3] / 255.0)).astype(np.uint8)
    shadow_color_fill = Image.new("RGBA", (w, h), shadow_color[:3] + (255,))
    shadow_color_fill.putalpha(Image.fromarray(shadow_alpha))
    canvas.paste(shadow_color_fill, (pad, pad + 6), mask=shadow_color_fill)
    
    # 2. White die-cut outline
    canvas.paste(border_img, (pad, pad), mask=border_img)
    
    # 3. Cutout photo
    canvas.paste(rgba, (pad, pad), mask=rgba)
    
    # 4. Optional cute romantic badge
    if title_badge:
        draw = ImageDraw.Draw(canvas)
        # Find bottom center of the sticker
        bbox = canvas.getbbox()
        if bbox:
            bx1, by1, bx2, by2 = bbox
            badge_text = title_badge
            
            # Simple font estimation
            font_size = 14
            try:
                font = ImageFont.truetype("arialbd.ttf", font_size)
            except:
                font = ImageFont.load_default()
            
            t_bbox = draw.textbbox((0, 0), badge_text, font=font)
            tw = t_bbox[2] - t_bbox[0]
            th = t_bbox[3] - t_bbox[1]
            
            badge_pad_x = 12
            badge_pad_y = 5
            badge_w = tw + badge_pad_x * 2
            badge_h = th + badge_pad_y * 2
            
            badge_x = (bx1 + bx2 - badge_w) // 2
            badge_y = by2 - badge_h + 2
            
            # Draw badge shadow
            draw.rounded_rectangle(
                [badge_x - 1, badge_y - 1, badge_x + badge_w + 1, badge_y + badge_h + 2],
                radius=12,
                fill=(255, 255, 255, 255)
            )
            # Draw badge gradient / pill
            draw.rounded_rectangle(
                [badge_x, badge_y, badge_x + badge_w, badge_y + badge_h],
                radius=11,
                fill=(225, 29, 72, 245)
            )
            draw.text(
                (badge_x + badge_pad_x, badge_y + badge_pad_y - 1),
                badge_text,
                font=font,
                fill=(255, 255, 255, 255)
            )
            
    # Crop to content
    final_bbox = canvas.getbbox()
    if final_bbox:
        canvas = canvas.crop(final_bbox)
        
    return canvas

# Definitions of all curated couple stickers
STICKERS_CONFIG = [
    {
        "id": "sticker-couple-blossom",
        "file": "img_20.jpg",
        "name": "Together Forever 🌸💕",
        "badge": "Forever & Always 💕",
        "category": "couple",
        "out": "couple_blossom.png"
    },
    {
        "id": "sticker-couple-romantic",
        "file": "img_07.jpg",
        "name": "You & Me 💖",
        "badge": "You & Me 💖",
        "category": "couple",
        "out": "couple_romantic.png"
    },
    {
        "id": "sticker-boyfriend-sleeping",
        "file": "img_06.jpg",
        "name": "Sleeping Prince 😴💤",
        "badge": "Sleeping Cutie 😴💖",
        "category": "boyfriend",
        "out": "boyfriend_sleeping.png"
    },
    {
        "id": "sticker-girlfriend-gingham",
        "file": "img_01.jpg",
        "name": "Pretty in Pink 🌸",
        "badge": "Pretty in Pink 🌸",
        "category": "partner",
        "out": "girlfriend_gingham.png"
    },
    {
        "id": "sticker-girlfriend-cheeky",
        "file": "img_10.jpg",
        "name": "Cutest Smile ✨",
        "badge": "Cutest Smile ✨",
        "category": "partner",
        "out": "girlfriend_cheeky.png"
    },
    {
        "id": "sticker-girlfriend-kiss",
        "file": "img_11.jpg",
        "name": "Blowing Kisses 💋",
        "badge": "Flying Kiss 💋💕",
        "category": "partner",
        "out": "girlfriend_kiss.png"
    },
    {
        "id": "sticker-couple-facetime",
        "file": "img_12.jpg",
        "name": "Late Night Talks 📱💖",
        "badge": "Late Night Call 📱",
        "category": "couple",
        "out": "couple_facetime.png"
    },
    {
        "id": "sticker-girlfriend-pout",
        "file": "img_14.jpg",
        "name": "Pouting Queen 🥺💖",
        "badge": "Pouting Queen 🥺",
        "category": "partner",
        "out": "girlfriend_pout.png"
    },
    {
        "id": "sticker-girlfriend-dreamy",
        "file": "img_16.jpg",
        "name": "Sweetheart 🌷",
        "badge": "Sweetheart 🌷",
        "category": "partner",
        "out": "girlfriend_dreamy.png"
    },
    {
        "id": "sticker-girlfriend-pink",
        "file": "img_18.jpg",
        "name": "Lovely Angel 🎀",
        "badge": "Lovely Angel 🎀",
        "category": "partner",
        "out": "girlfriend_pink.png"
    },
    {
        "id": "sticker-girlfriend-royal",
        "file": "img_22.jpg",
        "name": "Desi Queen 👑✨",
        "badge": "Desi Queen 👑",
        "category": "partner",
        "out": "girlfriend_royal.png"
    },
    {
        "id": "sticker-boyfriend-handsome",
        "file": "img_05.jpg",
        "name": "My Handsome 💎",
        "badge": "My Handsome 💎",
        "category": "boyfriend",
        "out": "boyfriend_handsome.png"
    },
    {
        "id": "sticker-boyfriend-glasses",
        "file": "img_08.jpg",
        "name": "Cool Boyfriend 👓💖",
        "badge": "My Guy 👓💖",
        "category": "boyfriend",
        "out": "boyfriend_glasses.png"
    },
    {
        "id": "sticker-boyfriend-vhs",
        "file": "img_03.jpg",
        "name": "Vintage Love 📼",
        "badge": "Vintage Vibe 📼",
        "category": "boyfriend",
        "out": "boyfriend_vhs.png"
    },
    {
        "id": "sticker-girlfriend-playful",
        "file": "img_15.jpg",
        "name": "Silly Cutie 😜💕",
        "badge": "My Mood 😜💕",
        "category": "partner",
        "out": "girlfriend_playful.png"
    },
    {
        "id": "sticker-girlfriend-glow",
        "file": "img_21.jpg",
        "name": "Heart Melting 💖",
        "badge": "Heart Melter 💖",
        "category": "partner",
        "out": "girlfriend_glow.png"
    },
    {
        "id": "sticker-girlfriend-chic",
        "file": "img_17.jpg",
        "name": "Gorgeous Girl 💫",
        "badge": "Gorgeous 💫",
        "category": "partner",
        "out": "girlfriend_chic.png"
    },
    {
        "id": "sticker-girlfriend-chubby",
        "file": "img_19.jpg",
        "name": "My Babygirl 🍓",
        "badge": "My Babygirl 🍓",
        "category": "partner",
        "out": "girlfriend_chubby.png"
    }
]

print(f"Configured {len(STICKERS_CONFIG)} stickers.")
