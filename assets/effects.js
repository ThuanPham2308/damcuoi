(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const precisePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const controls = '.btn,.gate-open-btn,.float-tools button,.quick-rsvp';
  const activeAnimations = new Set();

  // Use native button/link behavior; visual feedback never consumes the action.
  function ripple(control, x, y) {
    if (reduced.matches || control.disabled || control.getAttribute('aria-busy') === 'true') return;
    const rect = control.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    control.querySelectorAll('.tap-wave').forEach(el => el.remove());
    const wave = document.createElement('i');
    const diameter = Math.hypot(rect.width, rect.height) * 2;
    wave.className = 'tap-wave';
    wave.setAttribute('aria-hidden', 'true');
    wave.style.width = wave.style.height = diameter + 'px';
    wave.style.left = (x ?? rect.width / 2) - diameter / 2 + 'px';
    wave.style.top = (y ?? rect.height / 2) - diameter / 2 + 'px';
    control.append(wave);
    if (typeof wave.animate !== 'function') { wave.remove(); return; }
    const animation = wave.animate(
      [{ transform: 'scale(0)', opacity: .24 }, { transform: 'scale(1)', opacity: 0 }],
      { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' });
    activeAnimations.add(animation);
    const done = () => { wave.remove(); activeAnimations.delete(animation); };
    animation.finished.then(done, done);
  }
  document.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const control = event.target.closest?.(controls);
    if (!control) return;
    const rect = control.getBoundingClientRect();
    ripple(control, event.clientX - rect.left, event.clientY - rect.top);
  }, { passive: true });
  document.addEventListener('click', event => {
    if (event.detail !== 0) return;
    const control = event.target.closest?.(controls);
    if (control) ripple(control);
  });

  // A few decorative particles, active only while their own section is visible.
  const dustLayers = [];
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('is-in-view', entry.isIntersecting));
    }, { threshold: .05 });
    document.querySelectorAll('.gate-content,.hero-text,.countdown').forEach(host => {
      const layer = document.createElement('div');
      layer.className = 'ambient-dust';
      layer.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 7; i++) {
        const dot = document.createElement('i');
        dot.style.left = (8 + Math.random() * 84) + '%';
        dot.style.top = (15 + Math.random() * 70) + '%';
        dot.style.setProperty('--dust-duration', (7 + Math.random() * 5) + 's');
        dot.style.setProperty('--dust-delay', (-Math.random() * 12) + 's');
        layer.append(dot);
      }
      host.append(layer);
      dustLayers.push(layer);
      visibility.observe(host);
    });
    const reply = document.getElementById('rsvp');
    if (reply) {
      const replyVisibility = new IntersectionObserver(entries => {
        document.body.classList.toggle('at-rsvp', entries.some(entry => entry.isIntersecting));
      }, { rootMargin: '0px 0px -10% 0px' });
      replyVisibility.observe(reply);
    }
  }

  // Pointer-following light is desktop-only and stops on leaving the card.
  document.querySelectorAll('.event,.rsvp-card').forEach(card => {
    let frame = 0, latest;
    card.addEventListener('pointermove', event => {
      if (!precisePointer.matches || reduced.matches || event.pointerType === 'touch') return;
      latest = event;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--light-x', (latest.clientX - rect.left) + 'px');
        card.style.setProperty('--light-y', (latest.clientY - rect.top) + 'px');
        card.classList.add('has-pointer');
        frame = 0;
      });
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      card.classList.remove('has-pointer');
    });
  });

  // Preserve native smooth scrolling and provide a useful keyboard focus target.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button > 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target || target.closest('[inert]')) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
      const focusTarget = target.querySelector('h1,h2') || target;
      if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
      focusTarget.focus({ preventScroll: true });
      try { history.replaceState(null, '', '#' + encodeURIComponent(id)); } catch {}
    });
  });

  function pauseDecorations() {
    document.body.classList.toggle('effects-paused', document.hidden);
    if (document.hidden || reduced.matches) activeAnimations.forEach(animation => animation.cancel());
  }
  document.addEventListener('visibilitychange', pauseDecorations);
  reduced.addEventListener('change', () => {
    if (reduced.matches) dustLayers.forEach(layer => layer.remove());
    document.querySelectorAll('.has-pointer').forEach(card => card.classList.remove('has-pointer'));
    pauseDecorations();
  });
  pauseDecorations();
})();
