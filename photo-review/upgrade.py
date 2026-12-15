from pathlib import Path
from PIL import Image, ImageStat
from html import escape
import re, json

root = Path(__file__).resolve().parent.parent
p = root / 'index.html'
s = p.read_text(encoding='utf-8')
(root / 'photo-review/index-before-refinement.html').write_text(s, encoding='utf-8')

def icon(name, extra=''):
    return f'<svg class="icon {extra}" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="#ic-{name}"/></svg>'

# Inline only the Lucide symbols used by the page; no icon font or JS needed.
symbols = []
for svg in sorted((root / 'assets/vendor/icons').glob('*.svg')):
    body = re.search(r'<svg[^>]*>(.*?)</svg>', svg.read_text(encoding='utf-8'), re.S)[1]
    symbols.append(f'<symbol id="ic-{svg.stem}" viewBox="0 0 24 24">{body}</symbol>')
s = s.replace('</defs>', ''.join(symbols) + '</defs>', 1)

# Keep image layout stable and never create an enlarged "high-res" derivative.
audit = []
def image_attrs(m):
    tag = m[0]
    src = re.search(r'src="([^"]+)"', tag)
    if not src or not src[1].startswith('assets/photos/'):
        return tag
    path = root / src[1]
    with Image.open(path) as im:
        im.load()
        width, height = im.size
    tag = re.sub(r'\s(?:width|height)="[^"]*"', '', tag)
    tag = tag[:-1] + f' width="{width}" height="{height}" decoding="async">'
    tag = tag.replace(' decoding="async" decoding="async"', ' decoding="async"')
    audit.append({'src': src[1], 'width': width, 'height': height, 'bytes': path.stat().st_size})
    return tag
s = re.sub(r'<img\b[^>]*>', image_attrs, s)

# GLightbox anchors are also a fully working direct-image fallback.
def gallery(m):
    attrs, body = m[1], m[2]
    src = re.search(r'<img src="([^"]+)"', body)[1]
    title = re.search(r'<span class="caption">(.*?)</span>', body)[1]
    attrs = attrs.replace('gallery-item', 'gallery-item glightbox', 1)
    body = re.sub(r'<span class="zoom"[^>]*>.*?</span>', '<span class="zoom">' + icon('zoom-in') + '</span>', body)
    return f'<a {attrs} href="{src}" data-gallery="wedding" data-title="{escape(title, quote=True)}">{body}</a>'
s = re.sub(r'<button (class="gallery-item\b[^>]*?)>(.*?)</button>', gallery, s, flags=re.S)
s = s.replace('<div class="gallery-grid reveal">', '<div class="gallery-grid" id="weddingGallery">')
s = s.replace('Chạm vào ảnh để xem toàn màn hình', 'Chạm để xem ảnh · Vuốt để chuyển · Chạm hai lần để phóng to')

# Put the primary actions beside each other on the opening spread.
s = s.replace('<a href="#invitation" class="btn outline" style="margin-top:25px">Xem thiệp mời <span aria-hidden="true">↓</span></a>',
    '<div class="hero-actions"><a href="#events" class="btn">' + icon('calendar-plus') + '<span>Xem lịch hôn lễ</span></a><a href="#album" class="btn outline">' + icon('images') + '<span>Album ảnh cưới</span></a></div>')
s = s.replace('Together, forever.', 'Ngày mình chung đôi.')
s = s.replace('01 / OUR DAY', 'ĐÀO & LONG · 2026')
s = s.replace('Wedding announcement', 'Hai gia đình · Một ngày vui')
s = s.replace('Our wedding album', 'Những điều thương nhớ')
s = s.replace('The celebration', 'Hẹn bạn ngày chung vui')
s = s.replace('Kindly reply · RSVP', 'Lời hồi đáp từ bạn')
s = s.replace('A day to remember', 'Trân quý từng cuộc gặp')
s = s.replace('Save the date', 'Ngày chung đôi')
s = s.replace('The Wedding Invitation', 'Trân trọng kính mời')
s = s.replace('With love, Đ & L', 'Thương gửi, Đào & Long')
s = s.replace('EST. 2026', '27.12.2026')
s = s.replace('Một chút nắng, một chút hoa, và thật nhiều yêu thương.', 'Những ngày có nắng, có nhau, và có thật nhiều yêu thương.')

# Replace typographic button glyphs with consistent library SVGs.
s = s.replace('＋ Thêm vào lịch', icon('calendar-plus') + '<span>Lưu lịch hẹn</span>')
s = s.replace('Mở Google Maps ↗</a>', icon('map-pin') + '<span>Chỉ đường đến tiệc</span>' + icon('arrow-up-right') + '</a>')
s = s.replace('>Sao chép địa chỉ</button>', '>' + icon('copy') + '<span>Sao chép địa chỉ</span></button>')
s = s.replace('>Sao chép lời chúc</button>', '>' + icon('copy') + '<span>Sao chép phúc đáp</span></button>')
s = s.replace('>Chia sẻ lời chúc</button>', '>' + icon('share-2') + '<span>Chia sẻ phúc đáp</span></button>')
s = s.replace('Tạo lời phúc đáp ♥</button>', icon('mail') + '<span>Chuẩn bị lời phúc đáp</span></button>')
s = s.replace('↺ Mở lại thiệp</button>', icon('heart') + '<span>Mở lại thiệp</span></button>')
s = s.replace('Chia sẻ thiệp ↗</button>', icon('share-2') + '<span>Chia sẻ thiệp</span></button>')
s = s.replace('>Chạm để mở thiệp</button>', '>Mở thiệp mời ' + icon('arrow-down') + '</button>')
s = re.sub(r'<img src="https://api.qrserver.com/[^\"]+"', '<img src="assets/map-qr.svg"', s)
s = s.replace('width="140" height="140"', 'width="296" height="296"')
s = s.replace('Quét mã để mở bản đồ', 'Quét mã để đến chung vui')

# Make form language guest-facing and keep the sharing flow explicit.
s = s.replace('Thiệp HTML chưa kết nối máy chủ nhận RSVP. Bạn có thể sao chép hoặc chia sẻ lời phúc đáp cho cô dâu, chú rể qua ứng dụng nhắn tin.',
    'Sau khi tạo, bạn hãy bấm Chia sẻ hoặc Sao chép để gửi lời phúc đáp cho cô dâu, chú rể.')
s = s.replace('<input id="name"', '<input aria-describedby="replyHelp" id="name"')
s = s.replace('<p class="small">Sau khi tạo,', '<p class="small" id="replyHelp">Sau khi tạo,')
s = s.replace('<textarea id="wish"', '<textarea rows="4" id="wish"')
s = s.replace('<div class="result-actions">', '<p class="result-instruction">Lời phúc đáp đã sẵn sàng. Gửi đến Đào & Long bằng một trong hai cách dưới đây nhé.</p><div class="result-actions">')

# Replace the custom lightbox and reduce clutter in the music controls.
s = re.sub(r'<dialog class="lightbox".*?</dialog>', '', s, flags=re.S)
s = re.sub(r'<div class="float-tools">.*?</div></div>\s*<div class="toast"',
    '<div class="float-tools"><button type="button" id="musicToggle" aria-label="Bật nhạc Ordinary — Alex Warren" aria-pressed="false" title="Bật/tắt nhạc">' + icon('volume-2','music-on') + icon('volume-x','music-off') + '<span class="music-label">Bật nhạc</span><span class="music-bars" aria-hidden="true"><i></i><i></i><i></i></span></button><button type="button" id="topBtn" aria-label="Về đầu trang" title="Về đầu trang">' + icon('arrow-up') + '</button></div><a class="quick-rsvp" href="#rsvp">' + icon('mail') + '<span>Gửi phúc đáp</span></a></div>\n<div class="toast"', s, flags=re.S)
s = s.replace('<nav aria-label="Điều hướng">', '<a href="#invitation" class="skip-link">Đến nội dung thiệp</a><nav aria-label="Điều hướng">')
s = s.replace('</nav>', '<div class="reading-progress" aria-hidden="true"><span id="readingProgress"></span></div></nav>', 1)
s = re.sub(r'<button(?![^>]*\btype=)', '<button type="button"', s)

# Extract application styles and script so the page stays easy to maintain.
style = re.search(r'<style>(.*?)</style>', s, re.S)
css = style[1]
css = re.sub(r'\.js \.reveal:not\(\.seen\)\{[^}]*\}', '', css)
css = re.sub(r'\.js \.reveal\.seen\{[^}]*\}', '', css)
(root / 'assets/site.css').write_text(css, encoding='utf-8')
s = s[:style.start()] + '<link rel="stylesheet" href="assets/vendor/glightbox.min.css"><link rel="stylesheet" href="assets/vendor/aos.css"><link rel="stylesheet" href="assets/site.css"><link rel="stylesheet" href="assets/refinements.css">' + s[style.end():]
s = re.sub(r'<script>\s*\(\(\)=>.*?</script>', '<script defer src="assets/vendor/glightbox.min.js"></script><script defer src="assets/vendor/aos.js"></script><script defer src="assets/site.js"></script>', s, flags=re.S)
p.write_text(s, encoding='utf-8')
(root / 'photo-review/image-audit.json').write_text(json.dumps(audit, indent=2), encoding='utf-8')
print(f'Updated markup; {len(audit)} image placements decoded and dimensioned.')
