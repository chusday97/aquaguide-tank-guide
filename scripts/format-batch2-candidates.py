import os
import sys
from PIL import Image, ImageDraw, ImageFont

font_path = '/System/Library/Fonts/STHeiti Medium.ttc'
if not os.path.exists(font_path):
    # Fallback search
    font_path = '/System/Library/Fonts/PingFang.ttc'

font = ImageFont.truetype(font_path, 22)

# Configurations for Batch 2 (Steps 03 to 07)
batch2_items = [
    {
        'id': 'step_03',
        'raw': '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/raw_batch2_care02_step2.png',
        'out': '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/rebuild-candidates/02_plant_disinfection_step_2_1x1__candidate_v2.jpg',
        'size': (413, 561),
        'frame': (28, 36, 385, 436),
        'caption': '2. 单独隔离观察并复检夹带物',
        'text_y': 486
    },
    {
        'id': 'step_04',
        'raw': '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/raw_batch2_care02_step3.png',
        'out': '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/rebuild-candidates/02_plant_disinfection_step_3_1x1__candidate_v2.jpg',
        'size': (420, 561),
        'frame': (28, 36, 392, 436),
        'caption': '3. 复查叶背和根系后入缸',
        'text_y': 486
    },
    {
        'id': 'step_05',
        'raw': '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/raw_batch2_care03_step1_1793670104525.jpg',
        'out': '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/rebuild-candidates/03_new_tank_cycling_step_1_1x1__candidate_v2.jpg',
        'size': (412, 561),
        'frame': (28, 36, 384, 436),
        'caption': '1. 除氯并运行过滤供氧',
        'text_y': 486
    },
    {
        'id': 'step_06',
        'raw': '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/raw_batch2_care03_step2_1793670125201.jpg',
        'out': '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/rebuild-candidates/03_new_tank_cycling_step_2_1x1__candidate_v2.jpg',
        'size': (413, 561),
        'frame': (28, 36, 385, 436),
        'caption': '2. 记录无鱼氮源和水质变化',
        'text_y': 486
    },
    {
        'id': 'step_07',
        'raw': '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/raw_batch2_care03_step3_1793670146392.jpg',
        'out': '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/rebuild-candidates/03_new_tank_cycling_step_3_1x1__candidate_v2.jpg',
        'size': (420, 561),
        'frame': (28, 36, 392, 436),
        'caption': '3. 复测氨和亚硝酸盐',
        'text_y': 486
    }
]

def find_inner_box(img):
    # Detect inner content box if model generated a border
    # Default to 144, 144, 872, 872 for 1024x1024 or full image if borderless
    w, h = img.size
    # Check if there is a dark frame border near ~140-150px
    # If not sure, safely crop inside ~14% margin if border detected, or check aspect
    return (int(w * 0.14), int(h * 0.14), int(w * 0.86), int(h * 0.86))

def process_item(item):
    if not os.path.exists(item['raw']):
        # Check if jpg instead of png
        alt_raw = item['raw'].rsplit('.', 1)[0] + '.jpg'
        if os.path.exists(alt_raw):
            item['raw'] = alt_raw
        else:
            print(f"Skipping {item['id']}: raw file {item['raw']} does not exist yet.")
            return False

    tw, th = item['size']
    card = Image.new('RGB', (tw, th), (255, 255, 255))
    draw = ImageDraw.Draw(card)
    
    fx1, fy1, fx2, fy2 = item['frame']
    fw = fx2 - fx1
    fh = fy2 - fy1
    
    raw = Image.open(item['raw']).convert('RGB')
    crop_box = find_inner_box(raw)
    cropped = raw.crop(crop_box)
    
    scale = min(fw / cropped.width, fh / cropped.height)
    new_w = int(cropped.width * scale)
    new_h = int(cropped.height * scale)
    resized = cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    frame_bg = Image.new('RGB', (fw, fh), (255, 255, 255))
    frame_bg.paste(resized, ((fw - new_w) // 2, (fh - new_h) // 2))
    card.paste(frame_bg, (fx1, fy1))
    
    # Draw standard black frame
    draw.rectangle([fx1, fy1, fx2, fy2], outline=(40, 44, 48), width=2)
    
    # Corner marks (printer tick marks)
    mark_len = 12
    draw.line([(fx1 - mark_len, fy1), (fx1 - 3, fy1)], fill=(160, 165, 170), width=1)
    draw.line([(fx1, fy1 - mark_len), (fx1, fy1 - 3)], fill=(160, 165, 170), width=1)
    draw.line([(fx2 + 3, fy1), (fx2 + mark_len, fy1)], fill=(160, 165, 170), width=1)
    draw.line([(fx2, fy1 - mark_len), (fx2, fy1 - 3)], fill=(160, 165, 170), width=1)
    draw.line([(fx1 - mark_len, fy2), (fx1 - 3, fy2)], fill=(160, 165, 170), width=1)
    draw.line([(fx1, fy2 + 3), (fx1, fy2 + mark_len)], fill=(160, 165, 170), width=1)
    draw.line([(fx2 + 3, fy2), (fx2 + mark_len, fy2)], fill=(160, 165, 170), width=1)
    draw.line([(fx2, fy2 + 3), (fx2, fy2 + mark_len)], fill=(160, 165, 170), width=1)
    
    # Caption
    caption = item['caption']
    bbox = draw.textbbox((0, 0), caption, font=font)
    text_w = bbox[2] - bbox[0]
    text_x = (tw - text_w) // 2
    text_y = item['text_y']
    draw.text((text_x, text_y), caption, fill=(20, 24, 28), font=font)
    
    os.makedirs(os.path.dirname(item['out']), exist_ok=True)
    card.save(item['out'], quality=94)
    print(f"Successfully generated {item['id']} candidate: {item['out']} ({card.size})")
    return True

if __name__ == '__main__':
    for item in batch2_items:
        process_item(item)
