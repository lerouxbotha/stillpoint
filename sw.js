// Stillpoint service worker: keeps the app working offline.
// Bump VERSION whenever index.html, the icons, the characters or the breath cues change so phones pick up the update.
const VERSION = 'stillpoint-v6';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  ...['moss', 'knot', 'tor', 'ember', 'drift', 'sol', 'puff', 'nox'].map(c => `./characters/${c}.webp`),
  ...['in', 'hold', 'out'].map(c => `./voice/breath-${c}.mp3`),
  ...Object.entries({in: 6, hold: 5, out: 6, rest: 4}).flatMap(([c, n]) => Array.from({length: n}, (_, i) => `./voice/breath-${c}-${i + 1}.mp3`))];

self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache so we never store a stale copy
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first (so updates show up when online), cache as the offline fallback.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request.url, {cache: 'no-cache'})
      .then(res => {
        if (!res.ok) return res;
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./index.html')))
  );
});
