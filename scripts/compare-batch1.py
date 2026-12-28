from PIL import Image, ImageDraw, ImageFont

items = [
    ('care_01 Step 1 (Candidate v2)', '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/rebuild-candidates/01_new_fish_acclimation_step_1_1x1__candidate_v2.jpg'),
    ('care_01 Step 2 (Candidate v2)', '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/rebuild-candidates/01_new_fish_acclimation_step_2_1x1__candidate_v2.jpg'),
    ('care_01 Step 3 (Original Reusable)', '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/01_new_fish_acclimation_step_3_1x1.jpg'),
    ('Guide 12 (Original Benchmark)', '/Users/chuchu/aquaguide-admin-content-v0/public/care-guides-handdrawn/12_swim_bladder_care_step_1_1x1.jpg'),
]

cols = 4
rows = 1
w, h = 412, 561
gap = 24
label_h = 44

sheet_w = cols * w + (cols + 1) * gap
sheet_h = rows * (h + label_h) + (rows + 1) * gap

sheet = Image.new('RGB', (sheet_w, sheet_h), (242, 245, 247))
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype('/System/Library/Fonts/STHeiti Medium.ttc', 16)

for idx, (title, path) in enumerate(items):
    x = gap + idx * (w + gap)
    y = gap
    draw.text((x + 8, y + 10), title, fill=(15, 23, 42), font=font)
    img = Image.open(path)
    if img.size != (w, h):
        img = img.resize((w, h), Image.Resampling.LANCZOS)
    sheet.paste(img, (x, y + label_h))

comp_path = '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/care_refs/batch1_candidates_vs_originals.jpg'
sheet.save(comp_path, quality=94)
print('Batch 1 comparison sheet saved to:', comp_path)
