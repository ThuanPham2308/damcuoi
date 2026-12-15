(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const gate = $('gate'), site = $('site');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const address = 'Khu phố 3, phường Bảo Vinh, thành phố Đồng Nai, Việt Nam';
  const mapURL = 'https://maps.app.goo.gl/tN1MFNwWgHtg9vhK6';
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
      el.dataset.aosDuration = '800';
    });
    document.querySelectorAll('.event').forEach((el, i) => el.dataset.aosDelay = String(i * 100));
    document.querySelectorAll('.overview-heading,.overview-information').forEach((el, i) => {
      el.dataset.aos = 'fade-up';
      el.dataset.aosDelay = String(i * 100);
    });
    document.querySelectorAll('.gallery-item img').forEach((el, i) => {
      el.dataset.aos = 'fade';
      el.dataset.aosDuration = '700';
      el.dataset.aosDelay = String((i % 2) * 50);
    });
    AOS.init({ once: true, mirror: false, offset: 35, duration: 700, easing: 'ease-out-cubic', disableMutationObserver: true, disable: () => reduce.matches });
    reduce.addEventListener('change', () => {
      if (reduce.matches) document.querySelectorAll('[data-aos]').forEach(el => el.removeAttribute('data-aos'));
    });
  }

  function petals() {
    if (reduce.matches) return;
    const host = $('petals');
    host.replaceChildren();
    for (let i = 0; i < 22; i++) {
      const el = document.createElement('i');
      el.className = 'petal';
      el.style.left = Math.random() * 100 + '%';
      el.style.setProperty('--dur', (3.5 + Math.random() * 2.5) + 's');
      el.style.setProperty('--delay', Math.random() + 's');
      el.style.setProperty('--drift', (Math.random() * 160 - 80) + 'px');
      host.append(el);
    }
    setTimeout(() => host.replaceChildren(), 7500);
  }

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
      petals();
    }, reduce.matches ? 0 : 1450);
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
    $('petals').replaceChildren();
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
    let counter, galleryTrigger;
    document.querySelectorAll('.glightbox').forEach(a => a.addEventListener('click', () => { galleryTrigger = a; }));
    gallery.on('open', () => {
      counter = document.createElement('div');
      counter.className = 'gallery-counter';
      counter.setAttribute('aria-live', 'polite');
      document.querySelector('.glightbox-container').append(counter);
      counter.textContent = String(gallery.getActiveSlideIndex() + 1).padStart(2, '0') + ' / 12';
      const controls = [['.gclose', 'Đóng ảnh'], ['.gnext', 'Ảnh tiếp theo'], ['.gprev', 'Ảnh trước']];
      controls.forEach(([selector, label]) => document.querySelector(selector)?.setAttribute('aria-label', label));
      document.querySelector('.gclose')?.focus();
    });
    gallery.on('slide_changed', ({ current }) => {
      if (counter) counter.textContent = String(current.index + 1).padStart(2, '0') + ' / 12';
    });
    gallery.on('close', () => { counter?.remove(); galleryTrigger?.focus({ preventScroll: true }); });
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

  let scrollQueued = false;
  function updateScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('readingProgress').style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
    $('topBtn').classList.toggle('is-visible', scrollY > 480);
    document.querySelector('nav')?.classList.toggle('is-scrolled', scrollY > 24);
    scrollQueued = false;
  }
  addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScroll); } }, { passive: true });
  addEventListener('resize', updateScroll, { passive: true });
  updateScroll();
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

  const events = [['Bữa cơm thân mật', '20261226T103000Z'], ['Lễ vu quy', '20261227T013000Z'], ['Tiệc rượu chung vui', '20261227T040000Z']];
  const icsEscape = text => text.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  function saveFile(data, name, type) {
    const url = URL.createObjectURL(new Blob([data], { type }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  document.querySelectorAll('[data-calendar]').forEach(button => button.addEventListener('click', () => {
    const i = Number(button.dataset.calendar), [name, start] = events[i];
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z/, 'Z');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dao Long Wedding//VI', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:dao-long-' + i + '-2026@wedding.local', 'DTSTAMP:' + stamp, 'DTSTART:' + start,
      'SUMMARY:' + icsEscape(name + ' — Hồng Đào & Thanh Long'), 'LOCATION:' + icsEscape(address),
      'URL:' + mapURL, 'DESCRIPTION:' + icsEscape('Trân trọng kính mời bạn đến chung vui cùng gia đình. Bản đồ: ' + mapURL),
      'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    saveFile(ics, 'Dao-Long-' + (i + 1) + '.ics', 'text/calendar;charset=utf-8');
    feedback(button, 'Đã tải lịch hẹn');
    toast('Đã tải lịch hẹn. Mở file vừa tải để thêm vào lịch của bạn.');
  }));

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
    $('resultBox').hidden = false;
    $('rsvpResult').setAttribute('tabindex', '-1');
    $('rsvpResult').focus({ preventScroll: true });
    $('resultBox').scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth', block: 'center' });
    toast('Lời phúc đáp đã sẵn sàng. Bạn hãy chia sẻ cho Đào & Long nhé!');
  });
  $('copyReply').addEventListener('click', event => copyOrShow(reply, 'Đã sao chép lời phúc đáp.', event.currentTarget));
  async function share(data, fallback, button) {
    if (navigator.share) {
      try { await navigator.share(data); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    await copyOrShow(fallback, 'Đã sao chép nội dung để chia sẻ.', button);
  }
  $('shareReply').addEventListener('click', event => share({ title: 'Phúc đáp thiệp cưới Đào & Long', text: reply }, reply, event.currentTarget));
  $('shareSite').addEventListener('click', event => {
    if (location.protocol === 'file:') { toast('Đưa thiệp lên hosting để chia sẻ đường dẫn với mọi người nhé.'); return; }
    const url = new URL(location.href);
    url.hash = '';
    share({ title: 'Thiệp cưới Hồng Đào & Thanh Long', url: url.href }, url.href, event.currentTarget);
  });
  $('seal').focus({ preventScroll: true });
})();
