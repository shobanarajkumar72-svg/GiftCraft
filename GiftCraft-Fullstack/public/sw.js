// Network first, so prices and stock are always current. Shows a friendly page when offline.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;text-align:center;padding:60px 20px"><h2>🎁 GiftCraft</h2><p>No internet connection.</p><button onclick="location.reload()">Try again</button>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
