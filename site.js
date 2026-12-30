// Tabs: show one film and pause the others.
document.querySelectorAll('[data-tabs]').forEach((group) => {
  const picks = group.querySelectorAll('.pick');
  picks.forEach((b) => b.addEventListener('click', () => picks.forEach((p) => {
    p.setAttribute('aria-pressed', p === b);
    const view = document.getElementById(p.dataset.show);
    view.hidden = p !== b;
    const film = view.querySelector('video');
    if (view.hidden) film.pause(); else film.play().catch(() => {});
  })));
});
if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('video[autoplay]').forEach((v) => { v.autoplay = false; v.pause(); });

// Charts: the exact numbers next to the pointer or the focused bar.
const tip = document.createElement('div');
tip.className = 'tip';
tip.hidden = true;
document.body.append(tip);
const show = (mark, x, y) => {
  tip.textContent = mark.dataset.tip;
  tip.hidden = false;
  tip.style.left = Math.max(8, Math.min(x + 12, innerWidth - tip.offsetWidth - 8)) + 'px';
  tip.style.top = Math.max(8, y - tip.offsetHeight - 10) + 'px';
};
document.querySelectorAll('[data-tip]').forEach((mark) => {
  mark.addEventListener('pointermove', (e) => show(mark, e.clientX, e.clientY));
  mark.addEventListener('focus', () => { const r = mark.getBoundingClientRect(); show(mark, r.left, r.top); });
  for (const end of ['pointerleave', 'blur']) mark.addEventListener(end, () => { tip.hidden = true; });
});
