from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import json, subprocess
from PIL import Image

root = Path(__file__).resolve().parent.parent
records = json.loads((root / 'photo-review/drive-selection.json').read_text(encoding='utf-8'))
def download(record):
    target = root / 'assets/photos/originals' / record['name']
    if not target.exists():
        result = subprocess.run(['curl.exe', '-fsSL', '--retry', '2', '--connect-timeout', '10', '--max-time', '120',
            'https://drive.usercontent.google.com/download?id=' + record['id'] + '&export=download', '-o', str(target)],
            capture_output=True, text=True)
        if result.returncode:
            raise RuntimeError(record['name'] + ': ' + result.stderr)
    with Image.open(target) as im:
        im.verify()
    with Image.open(target) as im:
        if min(im.size) < 2000:
            raise RuntimeError('Unexpectedly small source: ' + record['name'])
        return {'name': record['name'], 'size': im.size, 'bytes': target.stat().st_size}

results = []
with ThreadPoolExecutor(max_workers=4) as pool:
    for future in as_completed([pool.submit(download, record) for record in records]):
        result = future.result()
        results.append(result)
        print(json.dumps(result), flush=True)
(root / 'photo-review/drive-download-audit.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
