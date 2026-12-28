import json
import re
import hashlib
import os

prompt_path = '/Users/chuchu/aquaguide-admin-content-v0/evaluation/product/ANTIGRAVITY_CARE_IMAGE_REBUILD_ONE_BATCH_PROMPT.md'
registry_path = '/Users/chuchu/aquaguide-admin-content-v0/evaluation/product/care-illustration-remediation-registry.v1.json'
output_qa_path = '/Users/chuchu/aquaguide-admin-content-v0/evaluation/product/care-antigravity-candidate-qa.v1.json'

with open(prompt_path, 'r', encoding='utf-8') as f:
    prompt_text = f.read()

# Extract sections
# 79 steps + 2 covers
step_blocks = re.findall(r'###\s+(\d+)\s+·\s+([^\n]+)\n(.*?)(?=\n###|\n##|\Z)', prompt_text, re.DOTALL)
cover_blocks = re.findall(r'###\s+(封面\s+\d+)\s+·\s+([^\n]+)\n(.*?)(?=\n###|\n##|\Z)', prompt_text, re.DOTALL)

print(f'Found {len(step_blocks)} step blocks, {len(cover_blocks)} cover blocks')

qa_records = []

def get_field(block, pattern):
    m = re.search(pattern, block)
    return m.group(1).strip() if m else None

# Parse steps
for num_str, title_info, block in step_blocks:
    cand_path = get_field(block, r'- \*\*唯一允许写入的新路径：\*\*\s*`([^`]+)`')
    caption = get_field(block, r'- \*\*须完全照写的画面下方中文图注：\*\*\s*`([^`]+)`')
    orig_path_m = re.search(r'- \*\*旧文件仅供对照，绝对不覆盖：\*\*\s*`([^`]+)`\s*·\s*SHA256\s*`([a-f0-9]+)`', block)
    orig_path = orig_path_m.group(1) if orig_path_m else None
    orig_sha256 = orig_path_m.group(2) if orig_path_m else None
    
    # Check if candidate currently exists
    cand_full = os.path.join('/Users/chuchu/aquaguide-admin-content-v0', cand_path) if cand_path else None
    exists = os.path.exists(cand_full) if cand_full else False
    
    qa_records.append({
        'id': f'step_{int(num_str):02d}',
        'title': title_info.strip(),
        'candidatePath': cand_path,
        'originalPath': orig_path,
        'originalSha256': orig_sha256,
        'expectedCaption': caption,
        'actualWidth': None,
        'actualHeight': None,
        'captionTextChecked': False,
        'sceneChecked': False,
        'styleReferenceCompared': False,
        'status': 'hold',
        'issues': ['candidate_not_yet_generated'] if not exists else []
    })

# Parse covers
for cover_id, cover_guide, block in cover_blocks:
    cand_path = get_field(block, r'- \*\*唯一允许写入的新路径：\*\*\s*`([^`]+)`')
    title = get_field(block, r'- \*\*封面标题：\*\*\s*`([^`]+)`')
    orig_path_m = re.search(r'- \*\*原封面保留：\*\*\s*`([^`]+)`\s*·\s*SHA256\s*`([a-f0-9]+)`', block)
    orig_path = orig_path_m.group(1) if orig_path_m else None
    orig_sha256 = orig_path_m.group(2) if orig_path_m else None
    
    cand_full = os.path.join('/Users/chuchu/aquaguide-admin-content-v0', cand_path) if cand_path else None
    exists = os.path.exists(cand_full) if cand_full else False
    
    qa_records.append({
        'id': f'cover_{cover_guide.strip()}',
        'title': f'{cover_id}: {title}',
        'candidatePath': cand_path,
        'originalPath': orig_path,
        'originalSha256': orig_sha256,
        'expectedCaption': title,
        'actualWidth': None,
        'actualHeight': None,
        'captionTextChecked': False,
        'sceneChecked': False,
        'styleReferenceCompared': False,
        'status': 'hold',
        'issues': ['candidate_not_yet_generated'] if not exists else []
    })

print(f'Total QA records: {len(qa_records)}')

with open(output_qa_path, 'w', encoding='utf-8') as f:
    json.dump({
        'version': 1,
        'description': 'QA audit record for 81 Antigravity care illustration rebuild candidates',
        'totalItems': len(qa_records),
        'passedCount': 0,
        'holdCount': len(qa_records),
        'records': qa_records
    }, f, ensure_ascii=False, indent=2)

print('Saved initial QA registry to:', output_qa_path)
