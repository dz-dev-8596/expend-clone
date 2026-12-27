const C = 'qist-v5';
const CDN = ["https://cdn.tailwindcss.com/3.4.17", "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"];
const LOCAL = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(async c => {
  await c.addAll(LOCAL);
  await Promise.all(CDN.map(u => fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r))));
  self.skipWaiting();
})));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.hostname.endsWith('supabase.co')) return;
  const keep = res => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(C).then(c => c.put(r, copy)); } return res; };
  if (u.origin === location.origin)   // newest version first, saved copy when offline
    e.respondWith(fetch(r, { signal: AbortSignal.timeout(4000) }).then(keep).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match('./'))));
  else
    e.respondWith(caches.match(r).then(x => x || fetch(r).then(keep)));
});
