/* Snelheid meten op een echte telefoon (2 januari 2027). Staat uit, tenzij je de app opent met #meet erachter. Er wordt niets verstuurd: de cijfers staan alleen in beeld. */
(function () {
  var R = {}, oudst = 0, vorig = 0, beelden = 0, t0 = performance.now(), klein = false;
  try { R = JSON.parse(sessionStorage.getItem('kt-meet-r') || '{}'); } catch (e) {}
  var plan = /bovenkant/.test(location.pathname), w = plan ? 'plan' : 'start', s = function (ms) { return (ms / 1000).toFixed(2).replace('.', ',') + ' s'; };
  var b = document.createElement('div'); b.setAttribute('style', 'position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:99999;background:#0B1433;color:#fff;font:500 13px/1.5 system-ui,sans-serif;padding:10px 12px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.35);opacity:.94');
  function toon() {
    var L = []; if (R.start) L.push('Startscherm open: ' + s(R.start.eerst)); if (R.film) L.push('Mint: ' + (R.film.soort === 'pose' ? 'losse beelden' : 'filmpje') + ', ' + R.film.bps + ' beelden per seconde');
    if (R.plan) L.push('Je plan open: ' + s(R.plan.eerst)); if (R.tik) L.push('Laatste tik: scherm reageert na ' + s(R.tik.teken) + (R.tik.bedrag ? ', bedrag klaar na ' + s(R.tik.bedrag) : '')); if (R.hap) L.push('Langste hapering: ' + s(R.hap));
    b.innerHTML = (klein ? '' : L.join('<br>') + '<br>') + '<button type="button" data-m="k" style="font:inherit;font-weight:700;color:#0B1433;background:#7FF0C0;border:0;border-radius:8px;padding:8px 12px;margin:6px 8px 0 0">' + (klein ? 'Cijfers' : 'Kleiner') + '</button><button type="button" data-m="c" style="font:inherit;font-weight:700;color:#0B1433;background:#fff;border:0;border-radius:8px;padding:8px 12px;margin:6px 8px 0 0">Kopieer</button><button type="button" data-m="x" style="font:inherit;color:#fff;background:none;border:0;padding:8px 6px;margin-top:6px;text-decoration:underline">Stop</button>';
    try { sessionStorage.setItem('kt-meet-r', JSON.stringify(R)); } catch (e) {} return L;
  }
  b.addEventListener('click', function (e) {
    var m = e.target.getAttribute('data-m'); e.stopPropagation(); if (m === 'k') { klein = !klein; toon(); }
    if (m === 'x') { try { sessionStorage.removeItem('kt-meet'); sessionStorage.removeItem('kt-meet-r'); } catch (x) {} b.remove(); }
    if (m === 'c') { var t = toon().join('\n') + '\n' + navigator.userAgent, k = e.target; try { navigator.clipboard.writeText(t).then(function () { b.querySelector('[data-m=c]').textContent = 'Gekopieerd'; }, function () { b.querySelector('[data-m=c]').textContent = 'Lukt niet, maak een schermfoto'; }); } catch (x) { k.textContent = 'Lukt niet, maak een schermfoto'; } }
  });
  setTimeout(function () { var f = performance.getEntriesByName('first-contentful-paint')[0]; R[w] = { eerst: Math.round(f ? f.startTime : t0) }; document.body.appendChild(b); toon(); }, 1200);
  (function lus(nu) {
    if (vorig && !document.hidden) { var d = nu - vorig; if (d < 3000 && d > 50 && nu - t0 > 2500) { if (d > (R.hap || 0)) { R.hap = Math.round(d); if (b.isConnected) toon(); } } beelden++; } vorig = nu;
    if (!plan && !oudst && nu - t0 > 7000) { oudst = 1; var m = window.__mint && __mint.stand(); if (m) { R.film = { soort: m.soort, bps: Math.round(beelden / ((nu - t0) / 1000)) }; toon(); } }
    requestAnimationFrame(lus);
  })(performance.now());
  document.addEventListener('click', function (e) {
    if (b.contains(e.target)) return; var t = performance.now(), n = [].filter.call(document.querySelectorAll('.tv-num'), function (x) { return x.offsetParent; })[0], o = n && n.textContent, laatst = 0; R.tik = {};
    requestAnimationFrame(function () { setTimeout(function () { R.tik.teken = Math.round(performance.now() - t); toon(); }, 0); });
    if (!n) return; var k = new MutationObserver(function () { if (n.textContent !== o) { o = n.textContent; laatst = performance.now() - t; } }); k.observe(n, { childList: true, characterData: true, subtree: true });
    setTimeout(function () { k.disconnect(); if (laatst) { R.tik.bedrag = Math.round(laatst); toon(); } }, 5000);
  }, true);
})();
