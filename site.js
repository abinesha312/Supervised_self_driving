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

// Films marked data-seen play only while they are on the screen.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.4 });
  document.querySelectorAll('video[data-seen]').forEach((v) => seen.observe(v));
}

// The street map beside the film on the first page. It follows the film's clock.
const ride = document.getElementById('ride');
if (ride) fetch('drives.json').then((r) => r.json()).then((drives) => {
  const map = document.getElementById('map'), pen = map.getContext('2d'), where = document.getElementById('where'), pace = document.getElementById('pace');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, hold = document.getElementById('hold');
  const line = (p, close) => { pen.beginPath(); for (let i = 0; i < p.length; i += 2) pen.lineTo(p[i], p[i + 1]); if (close) pen.closePath(); };
  const draw = () => {
    let k = drives.length - 1;
    while (k && ride.currentTime < drives[k].start) k -= 1;
    const d = drives[k], t = ride.currentTime - d.start, n = d.t.length;
    let i = 0;
    while (i < n - 2 && d.t[i + 1] <= t) i += 1;
    const f = Math.max(0, Math.min(1, (t - d.t[i]) / (d.t[i + 1] - d.t[i]))), mix = (a, b) => a + (b - a) * f;
    const x = mix(d.at[2 * i], d.at[2 * i + 2]), y = mix(d.at[2 * i + 1], d.at[2 * i + 3]), turn = mix(d.head[i], d.head[i + 1]);
    const dense = Math.min(devicePixelRatio || 1, 2), w = map.clientWidth * dense, h = map.clientHeight * dense, zoom = Math.max(w, h) / 85;
    if (map.width !== Math.round(w) || map.height !== Math.round(h)) { map.width = w; map.height = h; }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.fillStyle = '#14171B';
    pen.fillRect(0, 0, w, h);
    pen.translate(w / 2, h * 0.68);
    pen.scale(zoom, -zoom);
    pen.rotate(Math.PI / 2 - turn); // the way ahead is always up
    pen.translate(-x, -y);
    pen.lineJoin = pen.lineCap = 'round';
    for (const p of d.lanes) { line(p, true); pen.fillStyle = '#343A44'; pen.fill(); pen.strokeStyle = '#59616E'; pen.lineWidth = 0.18; pen.stroke(); }
    for (const p of d.zebra) { line(p, true); pen.fillStyle = 'rgba(255,255,255,.22)'; pen.fill(); }
    line(d.way[i].map((v, j) => mix(v, d.way[i + 1][j]))); pen.strokeStyle = '#2F6BFF'; pen.lineWidth = 2; pen.stroke();
    line(d.at); pen.strokeStyle = '#fff'; pen.lineWidth = 0.45; pen.stroke();
    pen.translate(x, y); pen.rotate(turn);
    line([2.6, 0, -2, 1.7, -1.1, 0, -2, -1.7], true); pen.fillStyle = '#fff'; pen.fill(); pen.strokeStyle = '#0B0C0E'; pen.lineWidth = 0.35; pen.stroke();
    where.textContent = d.city;
    pace.textContent = Math.round(mix(d.mph[i], d.mph[i + 1])) + ' mph';
  };
  const run = () => { draw(); if (!ride.paused) requestAnimationFrame(run); };
  ride.addEventListener('play', () => { hold.textContent = 'Pause'; run(); });
  ride.addEventListener('pause', () => { hold.textContent = 'Play'; });
  ride.addEventListener('seeked', draw);
  addEventListener('resize', draw);
  hold.addEventListener('click', () => { if (ride.paused) ride.play(); else ride.pause(); });
  if (still) { ride.pause(); hold.textContent = 'Play'; }
  run();
});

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
