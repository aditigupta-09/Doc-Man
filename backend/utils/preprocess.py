import cv2
import numpy as np
import torch

def preprocess_image(image_path, target_size=(256, 256)):
    """Load, resize, and normalize a satellite image."""
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Could not load image at {image_path}")
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = cv2.resize(img, target_size)
    # Normalize to [0, 1]
    img = img.astype(np.float32) / 255.0
    return img

def get_image_tensor(img_array):
    """Convert numpy HWC array [0, 1] to PyTorch CHW tensor."""
    tensor = torch.from_numpy(img_array).permute(2, 0, 1).float()
    return tensor

def extract_building_crops(pre_image, post_image, mask, min_area=50):
    """
    Extract contours from segmentation mask and crop building regions.
    Returns:
      crops: List of dicts containing bbox and cropped image pairs.
    """
    # Ensure binary mask
    binary_mask = (mask * 255).astype(np.uint8)
    contours, _ = cv2.findContours(binary_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    crops = []
    h_img, w_img = mask.shape[:2]
    
    for idx, cnt in enumerate(contours):
        area = cv2.contourArea(cnt)
        if area < min_area:
            continue
            
        x, y, w, h = cv2.boundingRect(cnt)
        
        # Crop with some padding
        pad = 4
        x1 = max(0, x - pad)
        y1 = max(0, y - pad)
        x2 = min(w_img, x + w + pad)
        y2 = min(h_img, y + h + pad)
        
        pre_crop = pre_image[y1:y2, x1:x2]
        post_crop = post_image[y1:y2, x1:x2]
        
        crops.append({
            "id": idx,
            "bbox": [x1, y1, x2, y2],
            "pre_crop": pre_crop,
            "post_crop": post_crop
        })
        
    return crops
