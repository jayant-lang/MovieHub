import os, shutil, json

EXTRACTED_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\extracted_images"
PUBLIC_PHOTOS_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\public\photos\couple"
DIST_PHOTOS_DIR = r"c:\Users\Jayant Tyagi\Desktop\MovieHub\client\dist\photos\couple"

os.makedirs(PUBLIC_PHOTOS_DIR, exist_ok=True)
os.makedirs(DIST_PHOTOS_DIR, exist_ok=True)

PHOTO_META = [
    { "index": 1, "filename": "img_01.jpg", "slug": "girlfriend_pink_gingham", "title": "Pretty in Pink Gingham", "category": "girlfriend", "caption": "Fixing her hair with that gorgeous smile 🌸" },
    { "index": 2, "filename": "img_02.jpg", "slug": "boyfriend_vintage_dreamer", "title": "Vintage Dreamer", "category": "boyfriend", "caption": "Lost in thoughts of you 📼" },
    { "index": 3, "filename": "img_03.jpg", "slug": "boyfriend_vintage_gaze", "title": "Golden Boy", "category": "boyfriend", "caption": "Timeless vintage memory ⏳" },
    { "index": 4, "filename": "img_04.jpg", "slug": "boyfriend_warm_profile", "title": "Sunlit Profile", "category": "boyfriend", "caption": "Golden hour glow ✨" },
    { "index": 5, "filename": "img_05.jpg", "slug": "boyfriend_handsome", "title": "My Handsome Man", "category": "boyfriend", "caption": "The one who stole my heart 💎" },
    { "index": 6, "filename": "img_06.jpg", "slug": "boyfriend_sleeping_hearts", "title": "Sleeping Prince", "category": "boyfriend", "caption": "The cutest sleepyhead with floating hearts 😴💤" },
    { "index": 7, "filename": "img_07.jpg", "slug": "couple_restaurant_gaze", "title": "Love in Bloom", "category": "couple", "caption": "Dinner date under the cherry blossom tree 💕" },
    { "index": 8, "filename": "img_08.jpg", "slug": "boyfriend_stylish_glasses", "title": "Cool in Glasses", "category": "boyfriend", "caption": "Looking sharp and handsome 👓" },
    { "index": 9, "filename": "img_09.jpg", "slug": "girlfriend_floral_chic", "title": "Floral Elegance", "category": "girlfriend", "caption": "Graceful beauty in floral black 💐" },
    { "index": 10, "filename": "img_10.jpg", "slug": "girlfriend_cheeky_smile", "title": "Cheeky Queen", "category": "girlfriend", "caption": "That infectious glowing smile ✨" },
    { "index": 11, "filename": "img_11.jpg", "slug": "girlfriend_blowing_kiss", "title": "Blowing Kisses", "category": "girlfriend", "caption": "A sweet kiss sent across the screen 💋" },
    { "index": 12, "filename": "img_12.jpg", "slug": "couple_facetime_memory", "title": "Late Night Calls", "category": "couple", "caption": "Hours feel like minutes when talking to you 📱" },
    { "index": 13, "filename": "img_13.jpg", "slug": "girlfriend_childhood_memory", "title": "Little Sweetheart", "category": "memories", "caption": "The adorable schoolgirl who grew up to be my everything 🎀" },
    { "index": 14, "filename": "img_14.jpg", "slug": "girlfriend_blue_pout", "title": "Cute Pout", "category": "girlfriend", "caption": "Can't ever say no to that adorable face 🥺" },
    { "index": 15, "filename": "img_15.jpg", "slug": "girlfriend_silly_cutie", "title": "Silly Moments", "category": "girlfriend", "caption": "Being goofy together is our favorite thing 😜" },
    { "index": 16, "filename": "img_16.jpg", "slug": "girlfriend_sweet_chin_rest", "title": "Pure Sweetness", "category": "girlfriend", "caption": "Soft and gentle eyes looking right at you 🌷" },
    { "index": 17, "filename": "img_17.jpg", "slug": "girlfriend_dreamy_queen", "title": "Dreamy Princess", "category": "girlfriend", "caption": "Looking like poetry in motion 💫" },
    { "index": 18, "filename": "img_18.jpg", "slug": "girlfriend_pink_angel", "title": "Lovely Angel", "category": "girlfriend", "caption": "Long flowing hair and angel energy 🎀" },
    { "index": 19, "filename": "img_19.jpg", "slug": "girlfriend_babygirl_pout", "title": "My Babygirl", "category": "girlfriend", "caption": "The absolute sweetest cheeks ever 🍓" },
    { "index": 20, "filename": "img_20.jpg", "slug": "couple_cherry_blossom_date", "title": "Forever & Always", "category": "couple", "caption": "Our favorite date night under pink cherry blossoms 🌸💕" },
    { "index": 21, "filename": "img_21.jpg", "slug": "girlfriend_sparkling_eyes", "title": "Heart Melter", "category": "girlfriend", "caption": "Those sparkling deep eyes 💖" },
    { "index": 22, "filename": "img_22.jpg", "slug": "girlfriend_royal_anarkali", "title": "Desi Queen", "category": "girlfriend", "caption": "Royal blue traditional elegance and jhumkas 👑✨" }
]

catalog = []

for item in PHOTO_META:
    src_file = os.path.join(EXTRACTED_DIR, item["filename"])
    target_name = f"{item['slug']}.jpg"
    pub_target = os.path.join(PUBLIC_PHOTOS_DIR, target_name)
    dist_target = os.path.join(DIST_PHOTOS_DIR, target_name)
    
    if os.path.exists(src_file):
        shutil.copy2(src_file, pub_target)
        shutil.copy2(src_file, dist_target)
        catalog.append({
            "id": f"photo-{item['slug']}",
            "title": item["title"],
            "caption": item["caption"],
            "category": item["category"],
            "url": f"/photos/couple/{target_name}",
            "rawUrl": f"/photos/couple/{target_name}"
        })

meta_path = os.path.join(PUBLIC_PHOTOS_DIR, "photos.json")
with open(meta_path, "w", encoding="utf-8") as f:
    json.dump(catalog, f, indent=2)

dist_meta_path = os.path.join(DIST_PHOTOS_DIR, "photos.json")
with open(dist_meta_path, "w", encoding="utf-8") as f:
    json.dump(catalog, f, indent=2)

print(f"Successfully copied all {len(catalog)} photos and generated photos.json!")
