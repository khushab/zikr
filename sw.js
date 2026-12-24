// Saved as soon as the site is first opened, so the installed app works offline from the start
const SHELL = ['./', 'app.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open('zikr').then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Network first, so updates show up right away; fall back to the last copy when offline
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // GitHub lets browsers reuse a page for 10 minutes, so ask for the pages themselves afresh
  const req = e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache' }) : e.request;
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open('zikr').then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
