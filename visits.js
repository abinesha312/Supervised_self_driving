// Counts a visit without cookies. Sends only the page name, its title, the site the visitor
// came from and the screen size. The rest of the address is never sent: it can hold an access token.
((code) => {
  if (!code || location.hostname !== 'abinesha312.github.io' || navigator.webdriver) return;
  if (location.search.includes('token') || location.hash.includes('token')) return;
  let from = '';
  try { from = new URL(document.referrer).origin; } catch {}
  if (from === location.origin) from = '';
  const sent = new URLSearchParams({ p: location.pathname, t: document.title, r: from, s: screen.width, rnd: Math.random().toString(36).slice(2, 7) });
  const dot = new Image();
  dot.referrerPolicy = 'no-referrer';
  dot.src = `https://${code}.goatcounter.com/count?${sent}`;
})('aharido');
