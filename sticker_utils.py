import os
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageDraw
import cv2

def add_sticker_border(rgba_img, border_size=8, border_color=(255, 255, 255, 255), shadow_blur=10, shadow_color=(244, 63, 94, 90)):
    """
    Takes a PIL RGBA image with transparent background,
    extracts the alpha mask, dilates it to create a die-cut sticker white border,
    adds a soft pink romantic shadow, and composites the original on top.
    """
    # Ensure RGBA
    rgba_img = rgba_img.convert("RGBA")
    w, h = rgba_img.size

    # Pad image to leave room for border and shadow
    pad = border_size + shadow_blur * 2
    canvas_w = w + pad * 2
    canvas_h = h + pad * 2

    # Extract alpha channel
    alpha = np.array(rgba_img.split()[-1])

    # Clean alpha mask with slight thresholding
    _, thresh = cv2.threshold(alpha, 30, 255, cv2.THRESH_BINARY)

    # Dilate alpha to create the solid sticker border
    kernel_size = border_size * 2 + 1
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kernel_size, kernel_size))
    dilated_mask = cv2.dilate(thresh, kernel, iterations=1)
    
    # Smooth the border contour
    dilated_mask = cv2.GaussianBlur(dilated_mask, (5, 5), 0)
    _, dilated_mask = cv2.threshold(dilated_mask, 127, 255, cv2.THRESH_BINARY)

    # Create base sticker border image
    border_img = Image.new("RGBA", (w, h), border_color)
    border_img.putalpha(Image.fromarray(dilated_mask))

    # Create shadow
    shadow_mask = cv2.GaussianBlur(dilated_mask, (shadow_blur * 2 + 1, shadow_blur * 2 + 1), shadow_blur)
    shadow_img = Image.new("RGBA", (w, h), shadow_color[:3] + (0,))
    shadow_pil = Image.fromarray((shadow_mask * (shadow_color[3] / 255.0)).astype(np.uint8))

    # Composite on padded canvas
    final = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))

    # 1. Shadow
    shadow_layer = Image.new("RGBA", (canvas_w, canvas_h), (shadow_color[0], shadow_color[1], shadow_color[2], 0))
    shadow_layer.paste((shadow_color[0], shadow_color[1], shadow_color[2], shadow_color[3]), (pad, pad + 4), mask=Image.fromarray(shadow_mask))
    final.paste(shadow_layer, (0, 0), mask=shadow_layer)

    # 2. White sticker die-cut border
    final.paste(border_img, (pad, pad), mask=border_img)

    # 3. Inner original image
    final.paste(rgba_img, (pad, pad), mask=rgba_img)

    # Trim excess transparent bounding box
    bbox = final.getbbox()
    if bbox:
        final = final.crop(bbox)

    return final

print("Script template ready")
