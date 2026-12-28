from PIL import Image, ImageDraw, ImageFont
import os

font_path = '/System/Library/Fonts/STHeiti Medium.ttc'
font = ImageFont.truetype(font_path, 22)

items = [
    {
        'id': 'step_01',
        'raw': '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/raw_batch1_care01_step1_1793613940677.jpg',
        'out': '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/rebuild-candidates/01_new_fish_acclimation_step_1_1x1__candidate_v2.jpg',
        'size': (412, 561),
        'frame': (28, 36, 384, 436),
        'caption': '1. 准备隔离缸并核对水温',
        'text_y': 486,
        'crop_box': (144, 144, 872, 872) # Crop strictly inside the generated border to eliminate double-framing
    },
    {
        'id': 'step_02',
        'raw': '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/raw_batch1_care01_step2_1793613978433.jpg',
        'out': '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/rebuild-candidates/01_new_fish_acclimation_step_2_1x1__candidate_v2.jpg',
        'size': (413, 561),
        'frame': (28, 36, 385, 436),
        'caption': '2. 按运输情况选择过水方式',
        'text_y': 486,
        'crop_box': (146, 144, 876, 874) # Crop strictly inside the generated border
    }
]

for item in items:
    tw, th = item['size']
    card = Image.new('RGB', (tw, th), (255, 255, 255))
    draw = ImageDraw.Draw(card)
    
    fx1, fy1, fx2, fy2 = item['frame']
    fw = fx2 - fx1
    fh = fy2 - fy1
    
    raw = Image.open(item['raw'])
    cropped = raw.crop(item['crop_box'])
    
    scale = min(fw / cropped.width, fh / cropped.height)
    new_w = int(cropped.width * scale)
    new_h = int(cropped.height * scale)
    resized = cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    frame_bg = Image.new('RGB', (fw, fh), (255, 255, 255))
    frame_bg.paste(resized, ((fw - new_w) // 2, (fh - new_h) // 2))
    card.paste(frame_bg, (fx1, fy1))
    
    # Draw standard black frame
    draw.rectangle([fx1, fy1, fx2, fy2], outline=(40, 44, 48), width=2)
    
    # Corner marks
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

