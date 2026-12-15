(() => {
  'use strict';
  const button = document.getElementById('downloadInvitation');
  if (!button) return;
  let pending = false;
  function notify(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4500);
  }
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('image-load'));
      image.src = src;
    });
  }
  button.addEventListener('click', async () => {
    if (pending || document.getElementById('resultBox').hidden) return;
    pending = true;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    const label = button.querySelector('span');
    label.textContent = 'Đang tạo ảnh thiệp…';
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      const [photo, qr] = await Promise.all([
        loadImage('assets/photos/DSC_8640.webp'), loadImage('assets/map-qr.png')
      ]);
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 1800;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas-unavailable');
      ctx.fillStyle = '#fffaf2';
      ctx.fillRect(0, 0, 1200, 1800);
      ctx.strokeStyle = '#ad855c';
      ctx.lineWidth = 2;
      ctx.strokeRect(35, 35, 1130, 1730);
      ctx.lineWidth = 1;
      ctx.strokeRect(47, 47, 1106, 1706);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      function text(value, y, size, color = '#762d38', family = '"Be Vietnam Pro", Arial, sans-serif', italic = false) {
        ctx.fillStyle = color;
        ctx.font = `${italic ? 'italic ' : ''}${size}px ${family}`;
        ctx.fillText(value, 600, y, 1010);
      }
      text('TRÂN TRỌNG KÍNH MỜI', 112, 23, '#9b7954');
      text('Hồng Đào & Thanh Long', 205, 65, '#762d38', '"Playfair Display", Georgia, serif', true);
      text('27 · 12 · 2026', 282, 30, '#9b7954');
      // Use a bounded crop from an existing wedding photo, without generating faces.
      const x = 110, y = 345, width = 980, height = 740;
      const imageWidth = photo.naturalWidth || photo.width;
      const imageHeight = photo.naturalHeight || photo.height;
      const scale = Math.max(width / imageWidth, height / imageHeight);
      const sourceWidth = width / scale, sourceHeight = height / scale;
      const sourceX = (imageWidth - sourceWidth) / 2;
      const sourceY = (imageHeight - sourceHeight) * .62;
      ctx.drawImage(photo, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
      ctx.strokeStyle = '#d6c0a8';
      ctx.strokeRect(x - 7, y - 7, width + 14, height + 14);
      const guest = document.getElementById('resultBox').dataset.guest || 'Quý khách';
      text('Thương mời ' + guest, 1145, 35, '#762d38', '"Playfair Display", Georgia, serif', true);
      text('Đến chung vui cùng gia đình chúng tôi', 1205, 25, '#72635c');
      text('LỄ VU QUY 08:30 · TIỆC RƯỢU 11:00', 1278, 27);
      text('Chủ nhật, ngày 27 tháng 12 năm 2026', 1330, 25);
      text('Tư gia nhà gái', 1390, 30, '#762d38', '"Playfair Display", Georgia, serif');
      text('Khu phố 3, phường Bảo Vinh, thành phố Đồng Nai', 1438, 21, '#72635c');
      text('Cơm thân mật: 17:30 · Thứ bảy, 26.12.2026', 1480, 20, '#72635c');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(qr, 526, 1515, 148, 148);
      ctx.imageSmoothingEnabled = true;
      text('Quét mã để mở bản đồ', 1694, 18, '#72635c');
      const blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('export-failed')), 'image/png'));
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Thiep-cuoi-Hong-Dao-Thanh-Long.png';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      notify('Đã tạo ảnh thiệp PNG để tải về máy.');
    } catch {
      notify('Chưa tải được thiệp. Bạn thử lại; nếu đang mở file HTML trực tiếp, hãy mở web qua hosting hoặc máy chủ xem trước.');
    } finally {
      pending = false;
      button.disabled = false;
      button.removeAttribute('aria-busy');
      label.textContent = 'Tải thiệp về máy · PNG';
    }
  });
})();
