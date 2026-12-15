(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const gate = $('gate'), site = $('site');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const address = 'Khu phố 3, phường Bảo Vinh, thành phố Đồng Nai, Việt Nam';
  let opened = false, opening = false, toastTimer, gallery;
  site.inert = true;

  function toast(message) {
    $('toast').textContent = message;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3800);
  }

  function feedback(button, text) {
    if (!button || button.dataset.feedback) return;
    const label = button.querySelector('span');
    const previous = label?.textContent;
    button.dataset.feedback = 'true';
    button.classList.add('is-success');
    if (label) label.textContent = text;
    setTimeout(() => {
      button.classList.remove('is-success');
      delete button.dataset.feedback;
      if (label) label.textContent = previous;
    }, 1800);
  }

  const guest = new URLSearchParams(location.search).get('guest')?.trim().slice(0, 100);
  if (guest) {
    $('guestName').textContent = guest;
    $('gateGuest').textContent = 'Trân trọng kính mời ' + guest;
    $('name').value = guest;
  }

  // The page is readable if animation libraries fail to load.
  if (window.AOS && !reduce.matches) {
    document.querySelectorAll('.reveal').forEach(el => {
      el.dataset.aos = 'fade-up';
      el.dataset.aosDuration = '450';
    });
    document.querySelectorAll('.event').forEach((el, i) => el.dataset.aosDelay = String(i * 50));
    document.querySelectorAll('.overview-heading,.overview-information').forEach((el, i) => {
      el.dataset.aos = 'fade-up';
      el.dataset.aosDelay = String(i * 50);
    });
    AOS.init({ once: true, mirror: false, offset: 0, duration: 450, throttleDelay: 50, easing: 'ease-out-cubic', disableMutationObserver: true, disable: () => reduce.matches });
    reduce.addEventListener('change', () => {
      if (reduce.matches) document.querySelectorAll('[data-aos]').forEach(el => el.removeAttribute('data-aos'));
    });
  }

  let petalTimer;
  function stopPetals() {
    clearTimeout(petalTimer);
    petalTimer = undefined;
    $('petals').replaceChildren();
  }
  function petals() {
    stopPetals();
    if (!opened || reduce.matches || document.hidden) return;
    const host = $('petals');
    const batch = document.createDocumentFragment();
    const smallScreen = matchMedia('(max-width: 760px)').matches;
    const count = smallScreen ? 32 : 48;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('i');
      el.className = i % 5 === 0 ? 'petal blossom' : 'petal';
      el.style.left = Math.random() * 100 + '%';
      el.style.setProperty('--dur', (7 + Math.random() * 5) + 's');
      el.style.setProperty('--delay', Math.random() * 8 + 's');
      el.style.setProperty('--drift', (Math.random() * 220 - 110) + 'px');
      el.style.setProperty('--turn', (Math.random() * 120 - 60) + 'deg');
      const size = (smallScreen ? 7 : 9) + Math.random() * 7;
      el.style.width = size + 'px';
      el.style.height = size * (i % 5 === 0 ? 1 : 1.35) + 'px';
      batch.append(el);
    }
    host.append(batch);
    // The last delayed petal has time to leave before a quiet interval.
    petalTimer = setTimeout(() => {
      host.replaceChildren();
      if (opened && !reduce.matches && !document.hidden) {
        petalTimer = setTimeout(petals, 4500 + Math.random() * 4500);
      }
    }, 20500);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopPetals();
    else if (opened) petals();
  });
  reduce.addEventListener('change', () => {
    if (reduce.matches) stopPetals();
    else if (opened && !document.hidden) petals();
  });

  function openGate() {
    if (opening || opened) return;
    opening = true;
    $('openGate').disabled = $('seal').disabled = true;
    gate.classList.add('opening');
    setTimeout(() => {
      gate.classList.add('gate-done');
      site.inert = false;
      document.body.classList.remove('sealed');
      site.classList.add('site-entered');
      opened = true;
      opening = false;
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.querySelector('.nav-mark').focus({ preventScroll: true });
      gate.setAttribute('aria-hidden', 'true');
      gate.inert = true;
      window.AOS?.refresh();
      petalTimer = setTimeout(petals, 320);
    }, reduce.matches ? 0 : 850);
  }
  $('openGate').addEventListener('click', openGate);
  $('seal').addEventListener('click', openGate);
  $('replay').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    gate.inert = false;
    gate.classList.remove('opening', 'gate-done');
    gate.removeAttribute('aria-hidden');
    document.body.classList.add('sealed');
    site.classList.remove('site-entered');
    opened = opening = false;
    $('openGate').disabled = $('seal').disabled = false;
    $('seal').focus({ preventScroll: true });
    site.inert = true;
    stopPetals();
  });
  gate.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || opening) return;
    const first = $('seal'), last = $('openGate');
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  let countdownReady = false;
  function updateTimer() {
    const diff = Math.max(0, Math.floor((new Date('2026-12-27T08:30:00+07:00') - Date.now()) / 1000));
    const values = [Math.floor(diff / 86400), Math.floor(diff % 86400 / 3600), Math.floor(diff % 3600 / 60), diff % 60];
    ['days', 'hours', 'minutes', 'seconds'].forEach((id, i) => {
      const node = $(id), next = String(values[i]).padStart(2, '0');
      if (node.textContent === next) return;
      node.textContent = next;
      if (countdownReady && !reduce.matches && node.animate) node.animate(
        [{ opacity: .55, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 280, easing: 'ease-out' });
    });
    countdownReady = true;
    if (!diff) $('countText').textContent = 'Cảm ơn bạn đã dành tình cảm cho ngày vui của chúng mình.';
  }
  updateTimer();
  setInterval(updateTimer, 1000);

  const heroImage = document.querySelector('.hero-photo>img');
  heroImage?.decode?.().catch(() => {});
  const music = $('music'), musicBtn = $('musicToggle');
  music.volume = .38;
  let musicChosen = false, musicPending = false;
  const gestures = ['pointerdown', 'touchend', 'keydown'];
  function stopGestureRetry() { gestures.forEach(type => document.removeEventListener(type, gestureMusic, true)); }
  function syncMusic() {
    const playing = !music.paused && !music.error;
    musicBtn.classList.toggle('playing', playing);
    musicBtn.setAttribute('aria-pressed', String(playing));
    musicBtn.setAttribute('aria-label', (playing ? 'Tắt' : 'Bật') + ' nhạc Ordinary — Alex Warren');
    musicBtn.title = (playing ? 'Tắt' : 'Bật') + ' nhạc · Ordinary — Alex Warren';
    musicBtn.querySelector('.music-label').textContent = playing ? 'Đang phát' : 'Bật nhạc';
  }
  async function playMusic(manual = false) {
    if (musicPending) return;
    musicPending = true;
    if (manual) musicBtn.setAttribute('aria-busy', 'true');
    try { await music.play(); stopGestureRetry(); }
    catch { if (manual) toast('Chưa phát được nhạc. Bạn thử bấm lại nhé.'); }
    finally { musicPending = false; musicBtn.removeAttribute('aria-busy'); syncMusic(); }
  }
  function gestureMusic(event) {
    if (musicChosen || event.target.closest?.('#musicToggle')) return;
    if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    playMusic();
  }
  gestures.forEach(type => document.addEventListener(type, gestureMusic, { capture: true, passive: true }));
  musicBtn.addEventListener('click', () => {
    musicChosen = true;
    stopGestureRetry();
    if (music.paused) playMusic(true);
    else { music.pause(); syncMusic(); }
  });
  music.addEventListener('play', () => { stopGestureRetry(); syncMusic(); });
  music.addEventListener('pause', syncMusic);
  music.addEventListener('error', () => { syncMusic(); toast('Không tải được bài Ordinary. Bạn kiểm tra lại kết nối nhé.'); });
  syncMusic();
  playMusic();

  // Library-based touch navigation, zoom, keyboard controls and focus management.
  if (window.GLightbox) {
    gallery = GLightbox({ selector: '.glightbox', touchNavigation: true, keyboardNavigation: true, zoomable: true,
      draggable: true, loop: true, preload: false, openEffect: reduce.matches ? 'none' : 'fade',
      closeEffect: reduce.matches ? 'none' : 'fade', slideEffect: reduce.matches ? 'none' : 'slide' });
    let counter, originalLink, galleryTrigger;
    const galleryLinks = [...document.querySelectorAll('.glightbox')];
    galleryLinks.forEach(a => a.addEventListener('click', () => { galleryTrigger = a; }));
    function updateOriginal(index) {
      const source = galleryLinks[index]?.dataset.original;
      if (!originalLink || !source) return;
      originalLink.href = source;
      originalLink.download = source.split('/').pop();
    }
    gallery.on('open', () => {
      counter = document.createElement('div');
      counter.className = 'gallery-counter';
      counter.setAttribute('aria-live', 'polite');
      document.querySelector('.glightbox-container').append(counter);
      originalLink = document.createElement('a');
      originalLink.className = 'gallery-original';
      originalLink.textContent = 'Tải ảnh gốc';
      document.querySelector('.glightbox-container').append(originalLink);
      updateOriginal(gallery.getActiveSlideIndex());
      counter.textContent = String(gallery.getActiveSlideIndex() + 1).padStart(2, '0') + ' / 12';
      const controls = [['.gclose', 'Đóng ảnh'], ['.gnext', 'Ảnh tiếp theo'], ['.gprev', 'Ảnh trước']];
      controls.forEach(([selector, label]) => document.querySelector(selector)?.setAttribute('aria-label', label));
      document.querySelector('.gclose')?.focus();
    });
    gallery.on('slide_changed', ({ current }) => {
      if (counter) counter.textContent = String(current.index + 1).padStart(2, '0') + ' / 12';
      updateOriginal(current.index);
    });
    gallery.on('close', () => { counter?.remove(); originalLink?.remove(); galleryTrigger?.focus({ preventScroll: true }); });
  }

  document.querySelectorAll('img').forEach(img => {
    function failed() {
      if (img.dataset.failed) return;
      img.dataset.failed = 'true';
      img.hidden = true;
      const note = document.createElement('span');
      note.className = 'image-fallback';
      note.textContent = img.closest('.map-qr') ? 'Bấm để mở Google Maps' : 'Ảnh chưa tải được. Bạn thử tải lại trang nhé.';
      img.after(note);
      img.parentElement.classList.add('image-unavailable');
    }
    img.addEventListener('error', failed);
    if (img.complete && img.naturalWidth === 0) failed();
  });

  const progressBar = $('readingProgress'), topButton = $('topBtn'), navigation = document.querySelector('nav');
  let scrollQueued = false, scrollRange = 0, lastProgress = -1, topVisible, navScrolled;
  function refreshScrollMetrics() {
    scrollRange = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    updateScroll();
  }
  function updateScroll() {
    const progress = scrollRange > 0 ? Math.min(1, Math.max(0, scrollY / scrollRange)) : 0;
    if (Math.abs(progress - lastProgress) > .001) {
      progressBar.style.transform = 'scaleX(' + progress + ')';
      lastProgress = progress;
    }
    const nextTop = scrollY > 480, nextNav = scrollY > 24;
    if (nextTop !== topVisible) { topButton.classList.toggle('is-visible', nextTop); topVisible = nextTop; }
    if (nextNav !== navScrolled) { navigation?.classList.toggle('is-scrolled', nextNav); navScrolled = nextNav; }
    scrollQueued = false;
  }
  addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScroll); } }, { passive: true });
  addEventListener('resize', refreshScrollMetrics, { passive: true });
  addEventListener('load', refreshScrollMetrics, { once: true });
  if ('ResizeObserver' in window) new ResizeObserver(refreshScrollMetrics).observe(document.documentElement);
  document.fonts?.ready?.then(refreshScrollMetrics);
  refreshScrollMetrics();
  $('topBtn').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' });
    document.querySelector('.nav-mark').focus({ preventScroll: true });
  });
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        document.querySelectorAll('.nav-links a').forEach(a => {
          if (a.hash === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-15% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(el => navObserver.observe(el));
  }

  async function copyText(text) {
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; } } catch {}
    const el = document.createElement('textarea');
    el.value = text;
    el.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.append(el);
    const focus = document.activeElement;
    el.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    el.remove();
    focus?.focus({ preventScroll: true });
    return ok;
  }
  async function copyOrShow(text, message, button) {
    if (await copyText(text)) { toast(message); feedback(button, 'Đã sao chép'); }
    else window.prompt('Sao chép nội dung để gửi:', text);
  }
  $('copyAddress').addEventListener('click', event => copyOrShow(address, 'Đã sao chép địa chỉ. Hẹn gặp bạn tại buổi tiệc!', event.currentTarget));

  let reply = '';
  function attendanceSync() {
    const attending = $('attendance').selectedIndex === 0;
    $('guests').disabled = $('session').disabled = !attending;
  }
  $('attendance').addEventListener('change', attendanceSync);
  attendanceSync();
  $('rsvpForm').addEventListener('focusin', () => document.body.classList.add('form-editing'));
  $('rsvpForm').addEventListener('focusout', () => requestAnimationFrame(() => {
    if (!$('rsvpForm').contains(document.activeElement)) document.body.classList.remove('form-editing');
  }));
  $('rsvpForm').addEventListener('submit', event => {
    event.preventDefault();
    const name = $('name').value.trim();
    if (!name) { $('name').value = ''; $('name').reportValidity(); $('name').focus(); return; }
    reply = 'PHÚC ĐÁP THIỆP CƯỚI — HỒNG ĐÀO & THANH LONG\nTên: ' + name + '\nXác nhận: ' + $('attendance').value
      + ($('attendance').selectedIndex === 0 ? '\nSố người: ' + $('guests').value + '\nBuổi: ' + $('session').value : '')
      + ($('wish').value.trim() ? '\nLời chúc: ' + $('wish').value.trim() : '');
    $('rsvpResult').textContent = reply;
    $('resultBox').dataset.guest = name;
    $('resultBox').hidden = false;
    refreshScrollMetrics();
    $('rsvpResult').setAttribute('tabindex', '-1');
    $('rsvpResult').focus({ preventScroll: true });
    $('resultBox').scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth', block: 'center' });
    toast('Lời phúc đáp đã sẵn sàng. Bạn có thể tải thiệp và lưu nội dung về máy.');
  });
  $('copyReply').addEventListener('click', event => copyOrShow(reply, 'Đã sao chép lời phúc đáp.', event.currentTarget));
  $('downloadReply').addEventListener('click', event => {
    if (!reply) return;
    const url = URL.createObjectURL(new Blob(['\uFEFF', reply], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Phuc-dap-Dao-Long.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    feedback(event.currentTarget, 'Đã tạo file');
    toast('Đã tạo file lời phúc đáp để tải về máy.');
  });
  $('seal').focus({ preventScroll: true });
})();
