// HUB Scan service worker: lets the app install and open offline.
// Change VERSION whenever any file is updated, so phones pick up the new copy.
const VERSION = 'hubscan-v4';
const APP = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
// Libraries used on phones without a built-in barcode reader (iPhone) and for Excel plan files.
const LIBS = [
  'https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(APP);
    for (const u of LIBS) { try { await c.add(new Request(u, { mode: 'cors' })); } catch (err) { /* cached later on first use */ } }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // The sort plan (plan.csv / plan.json or an IT link) must always be fresh: network only.
  if (/plan|api|config/i.test(url.pathname) && !/\.(js|png|html|webmanifest)$/i.test(url.pathname)) return;
  // Pages: network first, so a new version shows straight away; cached copy when offline.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      try { const r = await fetch(req, { cache: 'no-store' }); if (r.ok) c.put('./index.html', r.clone()); return r; }
      catch (err) { return (await c.match('./index.html')) || Response.error(); }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req, { ignoreSearch: url.origin === location.origin });
    if (hit) {
      // App files: serve the cached copy, refresh it in the background.
      if (url.origin === location.origin) fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); }).catch(() => {});
      return hit;
    }
    try {
      const r = await fetch(req);
      if (r.ok && (url.origin === location.origin || url.hostname === 'cdnjs.cloudflare.com' || url.hostname.endsWith('gstatic.com') || url.hostname.endsWith('googleapis.com'))) c.put(req, r.clone());
      return r;
    } catch (err) {
      if (req.mode === 'navigate') return (await c.match('./index.html')) || Response.error();
      return Response.error();
    }
  })());
});
