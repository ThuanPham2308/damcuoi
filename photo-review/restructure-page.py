from pathlib import Path
from PIL import Image
import json, re

root = Path(__file__).resolve().parent.parent
p = root / 'index.html'
s = p.read_text(encoding='utf-8')
(root / 'photo-review/index-before-structure.html').write_text(s, encoding='utf-8')

edited = root / 'assets/photos/edited/DSC_7469-clean.png'
with Image.open(edited) as im:
    im = im.convert('RGB')
    width, height = im.size
    for target_width in (480, 768, width):
        filename = f'DSC_7469-clean-{target_width}.webp'
        im.resize((target_width, round(height*target_width/width)), Image.Resampling.LANCZOS).save(edited.parent / filename, 'WEBP', quality=94, method=5)

hero = re.search(r'<div class="hero-photo"><img\b[^>]*>', s)
assert hero
tag = hero[0]
for key in ('src', 'srcset', 'width', 'height'):
    tag = re.sub(r'\s' + key + r'="[^"]*"', '', tag)
tag = tag[:-1] + f' src="assets/photos/edited/DSC_7469-clean-{width}.webp" srcset="assets/photos/edited/DSC_7469-clean-480.webp 480w, assets/photos/edited/DSC_7469-clean-768.webp 768w, assets/photos/edited/DSC_7469-clean-{width}.webp {width}w" width="{width}" height="{height}">'
s = s[:hero.start()] + tag + s[hero.end():]

def icon(name):
    return f'<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="#ic-{name}"/></svg>'

overview = '''<section class="day-overview paper" aria-labelledby="overviewTitle">
  <div class="wrap overview-shell">
    <header class="overview-heading">
      <p class="eyebrow">Hẹn bạn đến chung vui</p>
      <h2 id="overviewTitle">Ngày vui của đôi mình</h2>
      <p class="overview-date">Chủ nhật · 27 tháng 12 năm 2026</p>
      <p class="small">Cơm thân mật: 17:30 · Thứ bảy, 26.12.2026</p>
    </header>
    <div class="overview-information">
      <dl class="overview-details">
        <div><dt>Lễ vu quy</dt><dd><time datetime="2026-12-27T08:30:00+07:00">08:30</time></dd></div>
        <div><dt>Tiệc rượu</dt><dd><time datetime="2026-12-27T11:00:00+07:00">11:00</time></dd></div>
        <div class="overview-venue"><dt>Địa điểm</dt><dd>Tư gia nhà gái<span>Bảo Vinh · Đồng Nai</span></dd></div>
      </dl>
      <div class="overview-actions">
        <a class="btn" href="https://maps.app.goo.gl/tN1MFNwWgHtg9vhK6" target="_blank" rel="noopener">MAP_ICON<span>Chỉ đường đến tiệc</span></a>
        <a class="btn outline" href="#rsvp">MAIL_ICON<span>Gửi lời phúc đáp</span></a>
      </div>
    </div>
  </div>
</section>'''.replace('MAP_ICON', icon('map-pin')).replace('MAIL_ICON', icon('mail'))

main = re.search(r'(<main id="home">)(.*?)(</main>)', s, re.S)
assert main
sections = re.findall(r'<section\b.*?</section>', main[2], re.S)
def find(marker):
    matches = [section for section in sections if marker in section.split('>', 1)[0]]
    assert len(matches) == 1, marker
    return matches[0]
ordered = [find('class="hero"'), overview, find('id="invitation"'), find('class="countdown"'),
    find('id="events"'), find('couple-section'), find('id="album"'), find('id="rsvp"'), find('quote-section')]
assert len(ordered) == len(sections) + 1
s = s[:main.start()] + main[1] + '\n' + '\n\n'.join(ordered) + '\n' + main[3] + s[main.end():]
p.write_text(s, encoding='utf-8')
record = {
    'mode': 'built-in image_gen',
    'use_case': 'precise-object-edit',
    'input': 'assets/photos/DSC_7469.webp',
    'output': 'assets/photos/edited/DSC_7469-clean.png',
    'instruction': 'Remove the photographer at the extreme left edge, including raised hands, device, body, legs and shoes. Reconstruct garden foliage, trees, grass and ground. Preserve the bride, groom, faces, pose, clothing, white railing, steps, lighting and full 2:3 framing. No other edits.',
    'output_dimensions': [width, height],
    'original_drive_file': 'assets/photos/originals/DSC_7469.JPG'
}
(root / 'photo-review/hero-edit.json').write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding='utf-8')
print('Clean hero installed; page reordered and event overview added.')
