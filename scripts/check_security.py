"""Check the actual deployment package without printing any secret values."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import subprocess, sys, json, re

ROOT = Path(__file__).resolve().parent.parent
subprocess.run([sys.executable,str(ROOT/'scripts/build_public.py')],cwd=ROOT,check=True)
DIST = ROOT/'dist'
class Audit(HTMLParser):
    def __init__(self):
        super().__init__(); self.policy='';self.referrer='';self.scripts=0;self.inline=False;self.assets=0
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        assert not any(key.lower().startswith('on') for key in a), 'Inline event handler'
        if tag=='meta' and a.get('http-equiv','').lower()=='content-security-policy':self.policy=a['content']
        if tag=='meta' and a.get('name')=='referrer':self.referrer=a['content']
        if tag=='script':
            self.scripts+=1;assert a.get('src','').startswith('assets/'), 'Inline or third-party script'
        if a.get('target')=='_blank':assert {'noopener','noreferrer'}.issubset(set(a.get('rel','').split()))
        for key in ('src','href','data-original'):
            value=a.get(key,'')
            assert not value.startswith(('javascript:','http:')), 'Unsafe resource URL'
            if value.startswith('assets/'):
                assert (DIST/urlsplit(value).path).is_file(), 'Missing packaged asset'
                self.assets+=1
        for part in a.get('srcset','').split(','):
            if part.strip():assert (DIST/urlsplit(part.strip().split()[0]).path).is_file()
audit=Audit();audit.feed((DIST/'index.html').read_text(encoding='utf-8'))
for directive in ["script-src 'self'", "connect-src 'none'", "object-src 'none'", "base-uri 'none'", "form-action 'none'"]:
    assert directive in audit.policy,directive
assert "script-src 'self' 'unsafe-inline'" not in audit.policy
assert "unsafe-eval" not in audit.policy
assert audit.referrer=='no-referrer'
headers=(DIST/'_headers').read_text()
assert "frame-ancestors 'none'" in headers and 'X-Content-Type-Options: nosniff' in headers
assert not (DIST/'photo-review').exists() and not (DIST/'.git').exists()
assert not (DIST/'assets/photos/photo-sources.json').exists()
for file in ['assets/site.js','assets/effects.js','assets/download-invitation.js','assets/bootstrap.js']:
    text=(DIST/file).read_text(encoding='utf-8')
    assert not re.search(r'\b(?:eval|Function)\s*\(|\.innerHTML\s*=',text),file
print(json.dumps({'public_package':'PASS','local_script_tags':audit.scripts,'asset_references':audit.assets,
    'inline_javascript':'NONE','CSP_connect_src':'none',
    'live_hosting_headers':'not tested; hosting not provided'}))
