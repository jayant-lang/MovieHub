import os, sys, json
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageDraw
import rembg

sys.stdout.reconfigure(encoding='utf-8')

EXTRACTED_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\extracted_images"
PUBLIC_STICKERS_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\public\stickers\couple"
DIST_STICKERS_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\dist\stickers\couple"

os.makedirs(PUBLIC_STICKERS_DIR, exist_ok=True)
os.makedirs(DIST_STICKERS_DIR, exist_ok=True)

print("Initializing rembg session with isnet-general-use...")
session = rembg.new_session("isnet-general-use")
print("Session initialized successfully!")

STICKER_DEFINITIONS = [
    { "index": 1, "filename": "img_01.jpg", "id": "sticker-01-gf-gingham", "slug": "sticker_01_gf_gingham", "name": "Pretty in Pink 🌸", "category": "partner", "width": 145, "height": 190 },
    { "index": 2, "filename": "img_02.jpg", "id": "sticker-02-bf-vintage", "slug": "sticker_02_bf_vintage", "name": "Vintage Dreamer 📼", "category": "boyfriend", "width": 145, "height": 185 },
    { "index": 3, "filename": "img_03.jpg", "id": "sticker-03-bf-golden", "slug": "sticker_03_bf_golden", "name": "Golden Boy ⏳", "category": "boyfriend", "width": 145, "height": 185 },
    { "index": 4, "filename": "img_04.jpg", "id": "sticker-04-bf-sunlit", "slug": "sticker_04_bf_sunlit", "name": "Sunlit Love ☀️", "category": "boyfriend", "width": 145, "height": 185 },
    { "index": 5, "filename": "img_05.jpg", "id": "sticker-05-bf-handsome", "slug": "sticker_05_bf_handsome", "name": "My Handsome 💎", "category": "boyfriend", "width": 140, "height": 175 },
    { "index": 6, "filename": "img_06.jpg", "id": "sticker-06-bf-sleeping", "slug": "sticker_06_bf_sleeping", "name": "Sleeping Prince 😴💤", "category": "boyfriend", "width": 155, "height": 165 },
    { "index": 7, "filename": "img_07.jpg", "id": "sticker-07-couple-date", "slug": "sticker_07_couple_date", "name": "Love in Bloom 💕", "category": "couple", "width": 165, "height": 195 },
    { "index": 8, "filename": "img_08.jpg", "id": "sticker-08-bf-glasses", "slug": "sticker_08_bf_glasses", "name": "Cool Boyfriend 👓", "category": "boyfriend", "width": 140, "height": 175 },
    { "index": 9, "filename": "img_09.jpg", "id": "sticker-09-gf-floral", "slug": "sticker_09_gf_floral", "name": "Flower Beauty 💐", "category": "partner", "width": 140, "height": 190 },
    { "index": 10, "filename": "img_10.jpg", "id": "sticker-10-gf-smile", "slug": "sticker_10_gf_smile", "name": "Cutest Smile ✨", "category": "partner", "width": 145, "height": 180 },
    { "index": 11, "filename": "img_11.jpg", "id": "sticker-11-gf-kiss", "slug": "sticker_11_gf_kiss", "name": "Blowing Kisses 💋", "category": "partner", "width": 140, "height": 185 },
    { "index": 12, "filename": "img_12.jpg", "id": "sticker-12-couple-call", "slug": "sticker_12_couple_call", "name": "FaceTime Talks 📱", "category": "couple", "width": 145, "height": 190 },
    { "index": 13, "filename": "img_13.jpg", "id": "sticker-13-gf-childhood", "slug": "sticker_13_gf_childhood", "name": "Little Sweetheart 🎀", "category": "partner", "width": 135, "height": 180 },
    { "index": 14, "filename": "img_14.jpg", "id": "sticker-14-gf-blue-pout", "slug": "sticker_14_gf_blue_pout", "name": "Pouting Queen 🥺", "category": "partner", "width": 140, "height": 180 },
    { "index": 15, "filename": "img_15.jpg", "id": "sticker-15-gf-silly", "slug": "sticker_15_gf_silly", "name": "Silly Cutie 😜", "category": "partner", "width": 140, "height": 180 },
    { "index": 16, "filename": "img_16.jpg", "id": "sticker-16-gf-sweet", "slug": "sticker_16_gf_sweet", "name": "Sweet Moments 🌷", "category": "partner", "width": 140, "height": 180 },
    { "index": 17, "filename": "img_17.jpg", "id": "sticker-17-gf-dreamy", "slug": "sticker_17_gf_dreamy", "name": "Dreamy Princess 💫", "category": "partner", "width": 140, "height": 180 },
    { "index": 18, "filename": "img_18.jpg", "id": "sticker-18-gf-pink", "slug": "sticker_18_gf_pink", "name": "Lovely Angel 🎀", "category": "partner", "width": 140, "height": 185 },
    { "index": 19, "filename": "img_19.jpg", "id": "sticker-19-gf-babygirl", "slug": "sticker_19_gf_babygirl", "name": "My Babygirl 🍓", "category": "partner", "width": 140, "height": 180 },
    { "index": 20, "filename": "img_20.jpg", "id": "sticker-20-couple-cherry", "slug": "sticker_20_couple_cherry", "name": "Forever & Always 🌸💕", "category": "couple", "width": 165, "height": 195 },
    { "index": 21, "filename": "img_21.jpg", "id": "sticker-21-gf-sparkle", "slug": "sticker_21_gf_sparkle", "name": "Heart Melter 💖", "category": "partner", "width": 140, "height": 180 },
    { "index": 22, "filename": "img_22.jpg", "id": "sticker-22-gf-royal", "slug": "sticker_22_gf_royal", "name": "Desi Queen 👑✨", "category": "partner", "width": 135, "height": 195 }
]

def make_stickerbeam_diecut(input_img, border_size=12, shadow_offset=5, shadow_blur=8):
    """
    Produces a true StickerBeam-grade die-cut vinyl sticker:
    - Clean AI background removal
    - Multi-pass smoothed white contour border
    - Soft double drop-shadow (subtle rose glow + ground shadow)
    """
    # 1. Background removal using IS-Net
    cutout = rembg.remove(input_img, session=session)
    
    # 2. Extract alpha channel
    alpha = cutout.split()[3]
    
    # Ensure minimum subject presence
    alpha_arr = np.array(alpha)
    if np.sum(alpha_arr > 30) < 500:
        # Fallback if whole image is subject (e.g. polaroid or close frame)
        alpha = Image.new('L', cutout.size, 255)
        cutout.putalpha(alpha)
        alpha_arr = np.array(alpha)

    # 3. Create smooth white sticker border (die-cut outline)
    # Binary mask of the foreground
    binary_mask = Image.fromarray((alpha_arr > 30).astype(np.uint8) * 255)
    
    # Dilate using MaxFilter
    dilated = binary_mask.filter(ImageFilter.MaxFilter(border_size * 2 + 1))
    # Smooth the outline so edges are continuous & organic like StickerBeam
    smooth_border_mask = dilated.filter(ImageFilter.GaussianBlur(radius=1.8))
    # Threshold slightly to harden the outline with anti-aliased edge
    smooth_border_arr = np.array(smooth_border_mask)
    smooth_border_arr = np.clip((smooth_border_arr.astype(float) - 80) * (255.0 / 95.0), 0, 255).astype(np.uint8)
    final_border_mask = Image.fromarray(smooth_border_arr).filter(ImageFilter.GaussianBlur(radius=0.8))

    # 4. Canvas sizing with padding for border + shadow
    pad = border_size + shadow_blur * 2 + 15
    new_w = cutout.width + pad * 2
    new_h = cutout.height + pad * 2
    
    canvas = Image.new("RGBA", (new_w, new_h), (0, 0, 0, 0))
    
    # 5. Build Drop Shadows
    # Rose-pink ambient glow
    pink_glow_mask = Image.new("L", (new_w, new_h), 0)
    pink_glow_mask.paste(final_border_mask, (pad, pad))
    pink_glow = Image.new("RGBA", (new_w, new_h), (244, 63, 94, 75)) # soft pink
    pink_glow.putalpha(pink_glow_mask.filter(ImageFilter.GaussianBlur(radius=shadow_blur + 2)))
    
    # Dark directional depth shadow
    dark_shadow_mask = Image.new("L", (new_w, new_h), 0)
    dark_shadow_mask.paste(final_border_mask, (pad + 1, pad + shadow_offset))
    dark_shadow = Image.new("RGBA", (new_w, new_h), (35, 15, 22, 90)) # subtle dark plum
    dark_shadow.putalpha(dark_shadow_mask.filter(ImageFilter.GaussianBlur(radius=shadow_blur)))
    
    # Paste shadows onto canvas
    canvas = Image.alpha_composite(canvas, pink_glow)
    canvas = Image.alpha_composite(canvas, dark_shadow)
    
    # 6. Build the White Die-cut Vinyl Border
    white_base = Image.new("RGBA", (new_w, new_h), (255, 255, 255, 0))
    white_fill = Image.new("RGBA", (new_w, new_h), (255, 255, 255, 255))
    border_positioned = Image.new("L", (new_w, new_h), 0)
    border_positioned.paste(final_border_mask, (pad, pad))
    white_base.paste(white_fill, (0, 0), mask=border_positioned)
    
    canvas = Image.alpha_composite(canvas, white_base)
    
    # 7. Composite the high-res subject cutout on top
    canvas.paste(cutout, (pad, pad), mask=cutout.split()[3])
    
    # 8. Autocrop transparent borders while keeping modest margin
    bbox = canvas.getbbox()
    if bbox:
        margin = 4
        crop_box = (
            max(0, bbox[0] - margin),
            max(0, bbox[1] - margin),
            min(canvas.width, bbox[2] + margin),
            min(canvas.height, bbox[3] + margin)
        )
        canvas = canvas.crop(crop_box)
        
    return canvas

stickers_catalog = []

for idx, item in enumerate(STICKER_DEFINITIONS):
    src_path = os.path.join(EXTRACTED_DIR, item["filename"])
    if not os.path.exists(src_path):
        print(f"Skipping missing {src_path}")
        continue
    
    print(f"[{idx+1}/{len(STICKER_DEFINITIONS)}] Processing {item['name']} ({item['filename']})...")
    with Image.open(src_path) as raw_img:
        raw_rgb = raw_img.convert("RGB")
        # Resize moderately if super large to ensure fast rendering & crisp fidelity
        max_dim = 1000
        if raw_rgb.width > max_dim or raw_rgb.height > max_dim:
            raw_rgb.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        
        # Make StickerBeam die-cut sticker
        sticker = make_stickerbeam_diecut(raw_rgb, border_size=11, shadow_offset=5, shadow_blur=7)
        
        # Save output in public and dist
        out_name = f"{item['slug']}.png"
        pub_out = os.path.join(PUBLIC_STICKERS_DIR, out_name)
        dist_out = os.path.join(DIST_STICKERS_DIR, out_name)
        
        sticker.save(pub_out, "PNG", optimize=True)
        sticker.save(dist_out, "PNG", optimize=True)
        
        aspect_ratio = sticker.width / sticker.height
        
        # Also copy legacy aliases so any existing room items don't break!
        legacy_aliases = {
            "img_01.jpg": "girlfriend_gingham.png",
            "img_02.jpg": "boyfriend_vintage.png",
            "img_05.jpg": "boyfriend_handsome.png",
            "img_06.jpg": "boyfriend_sleeping.png",
            "img_07.jpg": "couple_polaroid.png",
            "img_08.jpg": "boyfriend_glasses.png",
            "img_09.jpg": "girlfriend_chic.png",
            "img_10.jpg": "girlfriend_cheeky.png",
            "img_11.jpg": "girlfriend_kiss.png",
            "img_12.jpg": "couple_facetime.png",
            "img_14.jpg": "girlfriend_pout.png",
            "img_15.jpg": "girlfriend_playful.png",
            "img_16.jpg": "girlfriend_dreamy.png",
            "img_18.jpg": "girlfriend_pink.png",
            "img_19.jpg": "girlfriend_chubby.png",
            "img_20.jpg": "couple_cutout.png",
            "img_21.jpg": "girlfriend_glow.png",
            "img_22.jpg": "girlfriend_royal.png"
        }
        if item["filename"] in legacy_aliases:
            alias_pub = os.path.join(PUBLIC_STICKERS_DIR, legacy_aliases[item["filename"]])
            alias_dist = os.path.join(DIST_STICKERS_DIR, legacy_aliases[item["filename"]])
            sticker.save(alias_pub, "PNG", optimize=True)
            sticker.save(alias_dist, "PNG", optimize=True)
        
        stickers_catalog.append({
            "id": item["id"],
            "name": item["name"],
            "url": f"/stickers/couple/{out_name}",
            "category": item["category"],
            "defaultWidth": item["width"],
            "defaultHeight": item["height"],
            "aspectRatio": aspect_ratio
        })

# Save manifest in public and dist
manifest_pub = os.path.join(PUBLIC_STICKERS_DIR, "stickers.json")
manifest_dist = os.path.join(DIST_STICKERS_DIR, "stickers.json")

with open(manifest_pub, "w", encoding="utf-8") as f:
    json.dump(stickers_catalog, f, indent=2)

with open(manifest_dist, "w", encoding="utf-8") as f:
    json.dump(stickers_catalog, f, indent=2)

print(f"\n🎉 Successfully created all {len(stickers_catalog)} StickerBeam die-cut stickers and updated stickers.json!")
