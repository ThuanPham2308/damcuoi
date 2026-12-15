from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image, ImageOps
import json, re, hashlib

root = Path(__file__).resolve().parent.parent
records = json.loads((root / 'photo-review/drive-selection.json').read_text(encoding='utf-8'))
photos = root / 'assets/photos'
(photos / 'responsive').mkdir(exist_ok=True)

def prepare(record):
    source = photos / 'originals' / record['name']
    with Image.open(source) as im:
        im = ImageOps.exif_transpose(im).convert('RGB')
        width, height = im.size
        profile = im.info.get('icc_profile', b'')
        outputs = []
        for target_width in (640, 1280, 1920):
            target_height = round(height * target_width / width)
            target = (photos / (source.stem + '.webp')) if target_width == 1920 else (photos / 'responsive' / (source.stem + f'-{target_width}.webp'))
            im.resize((target_width, target_height), Image.Resampling.LANCZOS).save(target, 'WEBP', quality=90, method=4, icc_profile=profile)
            with Image.open(target) as check:
                check.verify()
            outputs.append({'path': target.relative_to(root).as_posix(), 'width': target_width, 'height': target_height, 'bytes': target.stat().st_size})
    return {**record, 'width': width, 'height': height, 'original_bytes': source.stat().st_size,
        'sha256': hashlib.sha256(source.read_bytes()).hexdigest(), 'outputs': outputs}

results = []
with ThreadPoolExecutor(max_workers=2) as pool:
    for future in as_completed([pool.submit(prepare, record) for record in records]):
        result = future.result()
        results.append(result)
        print(result['name'] + ': original verified, responsive images ready', flush=True)

lookup = {record['old_number']: record for record in results}
p = root / 'index.html'
s = p.read_text(encoding='utf-8')
(root / 'photo-review/index-before-drive.html').write_text(s, encoding='utf-8')

def replace_image(match):
    tag = match[0]
    old = re.search(r'src="assets/photos/photo-(\d+)\.webp"', tag)
    if not old:
        return tag
    record = lookup[int(old[1])]
    stem = Path(record['name']).stem
    for key in ('src', 'srcset', 'sizes', 'width', 'height'):
        tag = re.sub(r'\s' + key + r'="[^"]*"', '', tag)
    sizes = '(max-width: 800px) 100vw, 540px'
    if 'loading="lazy"' in tag and ('caption' not in tag):
        sizes = '(max-width: 800px) calc((100vw - 50px) / 2), (max-width: 1144px) calc((100vw - 108px) / 3), 325px'
    return tag[:-1] + f' src="assets/photos/{stem}.webp" srcset="assets/photos/responsive/{stem}-640.webp 640w, assets/photos/responsive/{stem}-1280.webp 1280w, assets/photos/{stem}.webp 1920w" sizes="{sizes}" width="1920" height="{round(record["height"]*1920/record["width"])}">'

s = re.sub(r'<img\b[^>]*>', replace_image, s)
def replace_href(match):
    record = lookup[int(match[1])]
    return 'href="assets/photos/originals/' + record['name'] + '"'
s = re.sub(r'href="assets/photos/photo-(\d+)\.webp"', replace_href, s)
# Image sizes must describe their actual place in the layout, not just their file.
for cls, sizes in [('portrait-wrap reveal', '(max-width: 800px) 420px, 500px'),
                   ('couple-person reveal', '(max-width: 600px) 45vw, 335px'),
                   ('quote-section', '(max-width: 700px) 100vw, 540px')]:
    pattern = r'(<(?:div|figure|section) class="' + re.escape(cls) + r'">\s*<img\b[^>]*sizes=")[^"]+'
    s = re.sub(pattern, lambda m: m[1] + sizes, s)
s = re.sub(r'(<img class="rsvp-photo"[^>]*sizes=")[^"]+', lambda m: m[1] + '(max-width: 800px) 230px, 330px', s)
assert not re.search(r'assets/photos/(?:thumbs/)?photo-\d+', s)
p.write_text(s, encoding='utf-8')
(photos / 'photo-sources.json').write_text(json.dumps({'source_folder': 'https://drive.google.com/drive/folders/146VqpLoHT2kZ150PVyHfw4o3RuKvLi5p', 'photos': sorted(results, key=lambda r:r['old_number'])}, indent=2), encoding='utf-8')
print('HTML updated: 15 original sources; gallery opens original JPG files.')
