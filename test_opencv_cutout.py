import cv2
import numpy as np
from PIL import Image, ImageOps, ImageDraw

def create_grabcut_cutout(img_path, output_path):
    img = cv2.imread(img_path)
    if img is None:
        print("Failed to read", img_path)
        return False
    
    h, w = img.shape[:2]
    mask = np.zeros((h, w), np.uint8)
    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)
    
    # Define a rectangle bounding the person (leaving a small margin)
    rect = (int(w * 0.05), int(h * 0.05), int(w * 0.90), int(h * 0.90))
    cv2.grabCut(img, mask, rect, bgdModel, fgdModel, 3, cv2.GC_INIT_WITH_RECT)
    
    # Where mask is 0 or 2, it's background. Where 1 or 3, it's foreground
    mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
    
    # Soften alpha mask edges
    alpha = (mask2 * 255).astype(np.uint8)
    alpha = cv2.GaussianBlur(alpha, (7, 7), 0)
    
    # Create RGBA
    b, g, r = cv2.split(img)
    rgba = cv2.merge([b, g, r, alpha])
    
    # Save test cutout
    cv2.imwrite(output_path, rgba)
    print(f"Saved {output_path}")
    return True

create_grabcut_cutout(r"c:\Users\Jayant Tyagi\Desktop\MovieHub\extracted_images\img_10.jpg", "test_cutout_10.png")
