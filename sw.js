// Waveform offline helper: keeps the app working without internet.
// Bump VERSION whenever index.html changes so everyone gets the update.
const VERSION = 'waveform-v31';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin && u.pathname.includes('/radar/')) return; // the radar app handles itself
  // the app page itself: try the network first (fresh updates), fall back to the saved copy
  if (r.mode === 'navigate') { e.respondWith(fetch(r, { cache: 'no-store' }).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put('./index.html', c)); return res; }).catch(() => caches.match('./index.html'))); return; }
  // everything else (icons, fonts): saved copy first, then network
  if (u.origin === location.origin || u.host.endsWith('gstatic.com') || u.host.endsWith('googleapis.com')) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(VERSION).then(x => x.put(r, c)); } return res; })));
  }
});
