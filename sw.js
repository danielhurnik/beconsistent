// Offline cache app shellu.
// API volání (Spotify, Supabase) jdou vždy na síť.
const CACHE = 'bc-v20';
const SHELL = [
  './',
  './index.html',
  './css/styles.css',
  './js/app.js',
  './js/program.js',
  './js/tips.js',
  './js/store.js',
  './js/spotify.js',
  './js/gestures.js',
  './js/ics.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

// Mazat jen vlastní staré cache: na GitHub Pages sdílí appka adresu s ostatními weby účtu.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('bc-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Network-first (nové verze z Netlify hned), při offline / slabém signálu (>3 s) cache.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(e.request, { ignoreSearch: true });
    // no-cache: vždy se zeptat serveru na novou verzi (GitHub Pages jinak drží soubory 10 min)
    const network = fetch(e.request, { cache: 'no-cache' }).then((res) => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    if (!cached) return network;
    const timeout = new Promise((resolve) => setTimeout(() => resolve(cached), 3000));
    return Promise.race([network.catch(() => cached), timeout]);
  })());
});
