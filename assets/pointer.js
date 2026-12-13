(() => {
  'use strict';
  const root = document.documentElement;
  const dialog = document.querySelector('#detail');
  const pointer = matchMedia('screen and (any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const glow = document.createElement('div');
  glow.id = 'pointer-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);

  const cards = '.contact, .portrait, .news-window, .filters, .paper';
  let x, y, frame = 0, activeCard = null;

  function lightCard(card) {
    if (activeCard !== card) {
      activeCard?.removeAttribute('data-lift');
      activeCard?.style.removeProperty('--rim-angle');
      activeCard = card;
      activeCard?.setAttribute('data-lift', '');
    }
    if (!card) return;
    const box = card.getBoundingClientRect();
    const angle = Math.atan2(y - box.top - box.height / 2, x - box.left - box.width / 2);
    card.style.setProperty('--rim-angle', (angle + Math.PI / 2).toFixed(3) + 'rad');
  }

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    glow.removeAttribute('data-visible');
    lightCard(null);
  }

  function paint() {
    frame = 0;
    if (!pointer.matches || dialog.open || root.hasAttribute('data-motion-paused')) return clear();
    const target = document.elementFromPoint(x, y);
    if (!target) return clear();
    lightCard(target.closest(cards));
    glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    glow.toggleAttribute('data-visible', true);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || event.buttons) return clear();
    if (!pointer.matches || dialog.open) return;
    x = event.clientX;
    y = event.clientY;
    schedule();
  }, { passive: true });
  // The document and the two scrollable lists can move under a stationary mouse.
  document.addEventListener('scroll', () => {
    if (glow.hasAttribute('data-visible')) schedule();
  }, { capture: true, passive: true });
  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') clear();
  }, { passive: true });
  root.addEventListener('pointerleave', clear);
  document.addEventListener('pointercancel', clear);
  document.addEventListener('keydown', clear);
  document.addEventListener('visibilitychange', clear);
  window.addEventListener('blur', clear);
  window.addEventListener('resize', clear);
  // A preference change may arrive in the same frame as the first mouse move.
  pointer.addEventListener('change', () => { if (!pointer.matches) clear(); });
  const observer = new MutationObserver(records => {
    if (dialog.open || root.hasAttribute('data-motion-paused') ||
        records.some(record => record.attributeName === 'lang')) clear();
  });
  observer.observe(root, { attributes: true, attributeFilter: ['lang', 'data-motion-paused'] });
  observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
})();
