import os, sys, shutil, json
import cv2
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageDraw

sys.stdout.reconfigure(encoding='utf-8')

EXTRACTED_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\new_extracted_images"
PUBLIC_PHOTOS = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\public\photos\couple"
DIST_PHOTOS = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\dist\photos\couple"
PUBLIC_STICKERS = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\public\stickers\couple"
DIST_STICKERS = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\dist\stickers\couple"

# Ensure directories exist
for d in [PUBLIC_PHOTOS, DIST_PHOTOS, PUBLIC_STICKERS, DIST_STICKERS]:
    os.makedirs(d, exist_ok=True)
    # Remove all old files
    for fname in os.listdir(d):
        fpath = os.path.join(d, fname)
        if os.path.isfile(fpath):
            os.remove(fpath)

print("Cleared old photos and stickers directories.")

def add_sticker_shadow_and_glow(rgba_img, shadow_offset=6, shadow_blur=10):
    alpha = rgba_img.split()[3]
    pad = shadow_blur * 2 + shadow_offset + 12
    new_w = rgba_img.width + pad * 2
    new_h = rgba_img.height + pad * 2
    canvas = Image.new("RGBA", (new_w, new_h), (0, 0, 0, 0))

    mask = Image.new("L", (new_w, new_h), 0)
    mask.paste(alpha, (pad, pad))

    # 1. Pink romantic glow
    pink_glow = Image.new("RGBA", (new_w, new_h), (244, 63, 94, 75))
    pink_mask = mask.filter(ImageFilter.GaussianBlur(radius=shadow_blur + 4))
    pink_glow.putalpha(pink_mask)

    # 2. Depth drop shadow
    dark_shadow = Image.new("RGBA", (new_w, new_h), (30, 10, 20, 85))
    dark_mask = Image.new("L", (new_w, new_h), 0)
    dark_mask.paste(alpha, (pad + 1, pad + shadow_offset))
    dark_shadow.putalpha(dark_mask.filter(ImageFilter.GaussianBlur(radius=shadow_blur)))

    canvas = Image.alpha_composite(canvas, pink_glow)
    canvas = Image.alpha_composite(canvas, dark_shadow)
    canvas.paste(rgba_img, (pad, pad), mask=alpha)

    bbox = canvas.getbbox()
    if bbox:
        canvas = canvas.crop(bbox)
    return canvas

def make_diecut_from_alpha(cutout_img, border_size=12, shadow_offset=5, shadow_blur=8):
    alpha = cutout_img.split()[3]
    alpha_arr = np.array(alpha)
    binary_mask = Image.fromarray((alpha_arr > 30).astype(np.uint8) * 255)
    dilated = binary_mask.filter(ImageFilter.MaxFilter(border_size * 2 + 1))
    smooth_border_mask = dilated.filter(ImageFilter.GaussianBlur(radius=1.8))
    smooth_border_arr = np.array(smooth_border_mask)
    smooth_border_arr = np.clip((smooth_border_arr.astype(float) - 80) * (255.0 / 95.0), 0, 255).astype(np.uint8)
    final_border_mask = Image.fromarray(smooth_border_arr).filter(ImageFilter.GaussianBlur(radius=0.8))
    
    pad = border_size + shadow_blur * 2 + 15
    new_w = cutout_img.width + pad * 2
    new_h = cutout_img.height + pad * 2
    canvas = Image.new('RGBA', (new_w, new_h), (0, 0, 0, 0))
    
    pink_glow_mask = Image.new('L', (new_w, new_h), 0)
    pink_glow_mask.paste(final_border_mask, (pad, pad))
    pink_glow = Image.new('RGBA', (new_w, new_h), (244, 63, 94, 75))
    pink_glow.putalpha(pink_glow_mask.filter(ImageFilter.GaussianBlur(radius=shadow_blur + 2)))
    
    dark_shadow_mask = Image.new('L', (new_w, new_h), 0)
    dark_shadow_mask.paste(final_border_mask, (pad + 1, pad + shadow_offset))
    dark_shadow = Image.new('RGBA', (new_w, new_h), (35, 15, 22, 90))
    dark_shadow.putalpha(dark_shadow_mask.filter(ImageFilter.GaussianBlur(radius=shadow_blur)))
    
    canvas = Image.alpha_composite(canvas, pink_glow)
    canvas = Image.alpha_composite(canvas, dark_shadow)
    
    white_base = Image.new('RGBA', (new_w, new_h), (255, 255, 255, 0))
    white_fill = Image.new('RGBA', (new_w, new_h), (255, 255, 255, 255))
    border_positioned = Image.new('L', (new_w, new_h), 0)
    border_positioned.paste(final_border_mask, (pad, pad))
    white_base.paste(white_fill, (0, 0), mask=border_positioned)
    
    canvas = Image.alpha_composite(canvas, white_base)
    canvas.paste(cutout_img, (pad, pad), mask=cutout_img.split()[3])
    
    bbox = canvas.getbbox()
    if bbox:
        canvas = canvas.crop(bbox)
    return canvas

def extract_diecut_from_black_bg(img_path):
    im = cv2.imread(img_path)
    h, w = im.shape[:2]
    gray = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    
    flood_mask = np.zeros((h + 2, w + 2), np.uint8)
    flags = 4 | (255 << 8) | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE
    
    for x in range(w):
        for y in [0, h - 1]:
            if gray[y, x] < 25 and flood_mask[y + 1, x + 1] == 0:
                cv2.floodFill(gray, flood_mask, (x, y), 255, loDiff=20, upDiff=20, flags=flags)
    for y in range(h):
        for x in [0, w - 1]:
            if gray[y, x] < 25 and flood_mask[y + 1, x + 1] == 0:
                cv2.floodFill(gray, flood_mask, (x, y), 255, loDiff=20, upDiff=20, flags=flags)
                
    bg_mask = (flood_mask[1:-1, 1:-1] == 255)
    fg_mask = (~bg_mask).astype(np.uint8) * 255
    fg_mask = cv2.GaussianBlur(fg_mask, (3, 3), 0)
    
    rgba = cv2.cvtColor(im, cv2.COLOR_BGR2RGBA)
    rgba[:, :, 3] = fg_mask
    
    pil_img = Image.fromarray(rgba)
    bbox = pil_img.getbbox()
    if bbox:
        pil_img = pil_img.crop(bbox)
    return pil_img

def create_romantic_card_bg(width, height, c1, c2):
    arr = np.zeros((height, width, 3), dtype=np.uint8)
    c1_arr = np.array(c1, dtype=float)
    c2_arr = np.array(c2, dtype=float)
    for y in range(height):
        factor = y / float(height - 1)
        col = (1.0 - factor) * c1_arr + factor * c2_arr
        arr[y, :] = col.astype(np.uint8)
    return Image.fromarray(arr)

def make_photo_card_from_sticker(sticker_rgba, bg_c1=(255, 241, 242), bg_c2=(254, 205, 211), pad_ratio=0.08):
    w, h = sticker_rgba.size
    card_w = int(w * (1.0 + pad_ratio * 2))
    card_h = int(h * (1.0 + pad_ratio * 2))
    card = create_romantic_card_bg(card_w, card_h, bg_c1, bg_c2)
    card_rgba = card.convert("RGBA")
    
    pos_x = (card_w - w) // 2
    pos_y = (card_h - h) // 2
    card_rgba.paste(sticker_rgba, (pos_x, pos_y), mask=sticker_rgba.split()[3])
    return card_rgba.convert("RGB")

ITEMS = [
    {
        "num": 1,
        "id": "photo-01-gf-kiss",
        "sticker_id": "sticker-01-gf-kiss",
        "slug": "sticker_01_gf_kiss",
        "photo_slug": "photo_01_gf_kiss",
        "title": "Blowing Kisses 💋",
        "name": "Blowing Kisses 💋",
        "caption": "A sweet kiss sent straight to my heart across the screen",
        "category": "girlfriend",
        "sticker_category": "partner",
        "date": "Sweetest Moment",
        "type": "card"
    },
    {
        "num": 2,
        "id": "photo-02-gf-ribbon",
        "sticker_id": "sticker-02-gf-ribbon",
        "slug": "sticker_02_gf_ribbon",
        "photo_slug": "photo_02_gf_ribbon",
        "title": "Dreamy Princess 🎀",
        "name": "Dreamy Princess 🎀",
        "caption": "Lost in daydreams, looking effortlessly elegant in soft ribbons",
        "category": "girlfriend",
        "sticker_category": "partner",
        "date": "Afternoon Glow",
        "type": "stickerbeam"
    },
    {
        "num": 3,
        "id": "photo-03-couple-date",
        "sticker_id": "sticker-03-couple-date",
        "slug": "sticker_03_couple_date",
        "photo_slug": "photo_03_couple_date",
        "title": "Cherry Blossom Date 💕",
        "name": "Love in Bloom 💕",
        "caption": "Dinner together under blooming pink cherry blossoms, gazing into forever",
        "category": "couple",
        "sticker_category": "couple",
        "date": "Our Romantic Date",
        "type": "photo_crop"
    },
    {
        "num": 4,
        "id": "photo-04-bf-glasses",
        "sticker_id": "sticker-04-bf-glasses",
        "slug": "sticker_04_bf_glasses",
        "photo_slug": "photo_04_bf_glasses",
        "title": "Handsome in Glasses 👓",
        "name": "Handsome Boyfriend 👓",
        "caption": "Lost in deep thoughts with golden sunlit warmth on his face",
        "category": "boyfriend",
        "sticker_category": "boyfriend",
        "date": "Golden Hour",
        "type": "stickerbeam"
    },
    {
        "num": 5,
        "id": "photo-05-gf-royal-blue",
        "sticker_id": "sticker-05-gf-royal-blue",
        "slug": "sticker_05_gf_royal_blue",
        "photo_slug": "photo_05_gf_royal_blue",
        "title": "Desi Queen 👑✨",
        "name": "Desi Queen 👑✨",
        "caption": "Stunning royal blue anarkali suit with sparkling jhumkas and timeless grace",
        "category": "girlfriend",
        "sticker_category": "partner",
        "date": "Festive Evening",
        "type": "stickerbeam"
    },
    {
        "num": 6,
        "id": "photo-06-gf-floral-smile",
        "sticker_id": "sticker-06-gf-floral-smile",
        "slug": "sticker_06_gf_floral_smile",
        "photo_slug": "photo_06_gf_floral_smile",
        "title": "Flower Beauty 💐",
        "name": "Flower Beauty 💐",
        "caption": "Gentle smile in blossom dress that makes every single day brighter",
        "category": "girlfriend",
        "sticker_category": "partner",
        "date": "Spring Romance",
        "type": "stickerbeam"
    },
    {
        "num": 7,
        "id": "photo-07-gf-childhood",
        "sticker_id": "sticker-07-gf-childhood",
        "slug": "sticker_07_gf_childhood",
        "photo_slug": "photo_07_gf_childhood",
        "title": "Little Sweetheart 🎀",
        "name": "Little Sweetheart 🎀",
        "caption": "The adorable schoolgirl who grew up to be the love of my whole life",
        "category": "memories",
        "sticker_category": "partner",
        "date": "Childhood Memory",
        "type": "childhood"
    },
    {
        "num": 8,
        "id": "photo-08-gf-pink-angel",
        "sticker_id": "sticker-08-gf-pink-angel",
        "slug": "sticker_08_gf_pink_angel",
        "photo_slug": "photo_08_gf_pink_angel",
        "title": "Lovely Angel in Pink 🌸",
        "name": "Lovely Angel in Pink 🌸",
        "caption": "Sweetest close-up selfie in soft pink with that cute nose pin",
        "category": "girlfriend",
        "sticker_category": "partner",
        "date": "Cozy Morning",
        "type": "stickerbeam"
    },
    {
        "num": 9,
        "id": "photo-09-gf-cheeks-pose",
        "sticker_id": "sticker-09-gf-cheeks-pose",
        "slug": "sticker_09_gf_cheeks_pose",
        "photo_slug": "photo_09_gf_cheeks_pose",
        "title": "Cutest Smile in Bloom 💖",
        "name": "Cutest Smile in Bloom 💖",
        "caption": "Framing her glowing cheeks with both hands, the most precious face on earth",
        "category": "girlfriend",
        "sticker_category": "partner",
        "date": "Pure Joy",
        "type": "card"
    },
    {
        "num": 10,
        "id": "photo-10-gf-gingham",
        "sticker_id": "sticker-10-gf-gingham",
        "slug": "sticker_10_gf_gingham",
        "photo_slug": "photo_10_gf_gingham",
        "title": "Pretty in Pink Gingham 🍓",
        "name": "Pretty in Pink 🍓",
        "caption": "Fixing her hair with that irresistible sunshine radiance",
        "category": "girlfriend",
        "sticker_category": "partner",
        "date": "Sunny Afternoon",
        "type": "stickerbeam"
    }
]

photos_catalog = []
stickers_catalog = []

for item in ITEMS:
    idx = item["num"]
    src_raw = os.path.join(EXTRACTED_DIR, f"extracted_{idx:02d}.png")
    print(f"\nProcessing [{idx}/10] {item['title']}...")
    
    # 1. GENERATE STICKER
    if item["type"] == "stickerbeam":
        base_sticker = extract_diecut_from_black_bg(src_raw)
        final_sticker = add_sticker_shadow_and_glow(base_sticker, shadow_offset=5, shadow_blur=8)
    elif item["type"] == "card":
        # Diecut sticker from rembg test
        rembg_path = rf"c:\Users\Jayant Tyagi\Desktop\MovieHub\test_cutouts\diecut_{idx:02d}.png"
        final_sticker = Image.open(rembg_path).convert("RGBA")
    elif item["type"] == "photo_crop":
        rembg_path = rf"c:\Users\Jayant Tyagi\Desktop\MovieHub\test_cutouts\diecut_03.png"
        final_sticker = Image.open(rembg_path).convert("RGBA")
    elif item["type"] == "childhood":
        rembg_path = rf"c:\Users\Jayant Tyagi\Desktop\MovieHub\test_cutouts\diecut_07.png"
        final_sticker = Image.open(rembg_path).convert("RGBA")

    # Resize sticker moderately if needed for web performance (max dimension 600px)
    max_dim = 650
    if final_sticker.width > max_dim or final_sticker.height > max_dim:
        final_sticker.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)

    sticker_out_name = f"{item['slug']}.png"
    pub_stick = os.path.join(PUBLIC_STICKERS, sticker_out_name)
    dist_stick = os.path.join(DIST_STICKERS, sticker_out_name)
    final_sticker.save(pub_stick, "PNG", optimize=True)
    final_sticker.save(dist_stick, "PNG", optimize=True)
    print(f"  Saved sticker: {sticker_out_name} ({final_sticker.size})")

    # 2. GENERATE PHOTO
    photo_out_name = f"{item['photo_slug']}.jpg"
    pub_photo = os.path.join(PUBLIC_PHOTOS, photo_out_name)
    dist_photo = os.path.join(DIST_PHOTOS, photo_out_name)

    if idx == 1:
        # Crop outer 3px black margin
        raw_pil = Image.open(src_raw).convert("RGB")
        photo_img = raw_pil.crop((3, 3, raw_pil.width - 4, raw_pil.height - 4))
    elif idx == 3:
        # Couple date photo: crop black bars
        raw_pil = Image.open(src_raw).convert("RGB")
        photo_img = raw_pil.crop((0, 229, raw_pil.width, 1306))
    elif idx == 7:
        # Childhood photo: crop scan margins
        raw_pil = Image.open(src_raw).convert("RGB")
        photo_img = raw_pil.crop((20, 20, raw_pil.width - 20, raw_pil.height - 20))
    elif idx == 9:
        # Cheeks pose: crop outer black border
        raw_pil = Image.open(src_raw).convert("RGB")
        photo_img = raw_pil.crop((3, 3, raw_pil.width - 4, raw_pil.height - 4))
    else:
        # Sticker cutouts (02, 04, 05, 06, 08, 10): place on romantic pastel card
        clean_cutout = extract_diecut_from_black_bg(src_raw)
        if idx == 4: # Boyfriend: warm golden/sunset tones
            photo_img = make_photo_card_from_sticker(clean_cutout, bg_c1=(255, 247, 237), bg_c2=(254, 226, 226))
        elif idx == 5: # Royal blue: rose-lilac gradient
            photo_img = make_photo_card_from_sticker(clean_cutout, bg_c1=(250, 245, 255), bg_c2=(252, 231, 243))
        else: # Soft blossom pink
            photo_img = make_photo_card_from_sticker(clean_cutout, bg_c1=(255, 241, 242), bg_c2=(254, 205, 211))

    # Resize photo moderately if needed (max dimension 1200px)
    max_pdim = 1200
    if photo_img.width > max_pdim or photo_img.height > max_pdim:
        photo_img.thumbnail((max_pdim, max_pdim), Image.Resampling.LANCZOS)

    photo_img.save(pub_photo, "JPEG", quality=92, optimize=True)
    photo_img.save(dist_photo, "JPEG", quality=92, optimize=True)
    print(f"  Saved photo: {photo_out_name} ({photo_img.size})")

    # Add to catalogs
    photos_catalog.append({
        "id": item["id"],
        "title": item["title"],
        "caption": item["caption"],
        "category": item["category"],
        "url": f"/photos/couple/{photo_out_name}",
        "rawUrl": f"/photos/couple/{photo_out_name}",
        "stickerUrl": f"/stickers/couple/{sticker_out_name}",
        "date": item["date"]
    })

    aspect_ratio = final_sticker.width / final_sticker.height
    stick_w = 145
    stick_h = int(stick_w / aspect_ratio)
    stickers_catalog.append({
        "id": item["sticker_id"],
        "name": item["name"],
        "url": f"/stickers/couple/{sticker_out_name}",
        "category": item["sticker_category"],
        "defaultWidth": stick_w,
        "defaultHeight": stick_h,
        "caption": item["caption"],
        "aspectRatio": round(aspect_ratio, 3)
    })

# Save photos.json and stickers.json
with open(os.path.join(PUBLIC_PHOTOS, "photos.json"), "w", encoding="utf-8") as f:
    json.dump(photos_catalog, f, indent=2, ensure_ascii=False)
with open(os.path.join(DIST_PHOTOS, "photos.json"), "w", encoding="utf-8") as f:
    json.dump(photos_catalog, f, indent=2, ensure_ascii=False)

with open(os.path.join(PUBLIC_STICKERS, "stickers.json"), "w", encoding="utf-8") as f:
    json.dump(stickers_catalog, f, indent=2, ensure_ascii=False)
with open(os.path.join(DIST_STICKERS, "stickers.json"), "w", encoding="utf-8") as f:
    json.dump(stickers_catalog, f, indent=2, ensure_ascii=False)

print("\nSuccessfully generated all 10 photos and 10 stickers, and created photos.json & stickers.json!")
