"""Build a strictly allowlisted static-site package; never publish the repo root."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import shutil, re, argparse

parser = argparse.ArgumentParser()
parser.add_argument('--surge', action='store_true', help='Build a compact package using WebP downloads instead of original JPGs')
args = parser.parse_args()

ROOT = Path(__file__).resolve().parent.parent
output = ROOT / ('dist-surge' if args.surge else 'dist')
DIST = output.resolve()
if output.is_symlink() or DIST != output or DIST.parent != ROOT:
    raise RuntimeError('Unsafe output directory')
DIST.mkdir(exist_ok=True)
if any(path.is_symlink() for path in DIST.rglob('*')):
    raise RuntimeError('Symlinks are not permitted in the output directory')
allowed = {Path('index.html'), Path('Ordinary.mp3')}
extensions = {'.css','.js','.webp','.jpg','.jpeg','.png','.svg','.woff','.woff2','.ico'}
for source in (ROOT/'assets').rglob('*'):
    if source.is_symlink():
        raise RuntimeError('Symlinks are not permitted in the public package')
    if source.is_file() and (source.suffix.lower() in extensions or source.name.startswith('LICENSE-')):
        if args.surge and 'originals' in source.relative_to(ROOT/'assets').parts:
            continue
        allowed.add(source.relative_to(ROOT))
for relative in allowed:
    target = DIST / relative
    if not target.resolve().is_relative_to(DIST):
        raise RuntimeError('Output path escapes the package')
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(ROOT/relative, target)
if args.surge:
    page = DIST / 'index.html'
    page.write_text(re.sub(r'assets/photos/originals/([^"/]+)\.[Jj][Pp][Gg]',
                           r'assets/photos/viewer/\1.webp', page.read_text(encoding='utf-8')), encoding='utf-8')
    for script in DIST.glob('assets/*.js'):
        content = script.read_text(encoding='utf-8')
        script.write_text(content.replace('Tải ảnh gốc', 'Tải ảnh').replace('tải ảnh gốc', 'tải ảnh'), encoding='utf-8')
shutil.copy2(ROOT/'deployment/_headers', DIST/'_headers')
allowed.add(Path('_headers'))
# Remove stale individual files only; no recursive deletion or directory moves.
for target in DIST.rglob('*'):
    if target.is_file() and target.relative_to(DIST) not in allowed:
        if not target.resolve().is_relative_to(DIST):
            raise RuntimeError('Refusing to remove a file outside the package')
        target.unlink()

class References(HTMLParser):
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        refs = [attrs.get(key, '') for key in ('src','href','data-original')]
        refs += [x.strip().split()[0] for x in attrs.get('srcset','').split(',') if x.strip()]
        for ref in refs:
            if ref.startswith('assets/') and not (DIST / urlsplit(ref).path).is_file():
                raise RuntimeError('Missing public asset: ' + ref)
References().feed((DIST/'index.html').read_text(encoding='utf-8'))
for path in DIST.rglob('*'):
    if path.is_file() and (path.suffix.lower() in {'.json','.zip','.py','.mjs','.md'} or any(x in path.parts for x in ('.git','.codex','photo-review'))):
        raise RuntimeError('Non-public material in the deployment package: ' + str(path))
    if path.is_file() and path.suffix.lower() in {'.js','.html','.css','.txt'}:
        text = path.read_text(encoding='utf-8', errors='replace')
        forbidden = [r'AIza[0-9A-Za-z_-]{35}', r'\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{24,}',
            r'\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})',
            r'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b', r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----']
        if any(re.search(pattern,text) for pattern in forbidden):
            raise RuntimeError('Key-like material detected; do not publish: ' + str(path.relative_to(DIST)))
size = sum(path.stat().st_size for path in DIST.rglob('*') if path.is_file())
print(f'Public package ready: {DIST.name}/ ({len(allowed)} files; {size / 1_000_000:.1f} MB).')
