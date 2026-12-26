// 오프라인용 캐시. 앱 파일을 바꾸면 VERSION 숫자를 올린다.
const VERSION = 'rconv-v1';
const FILES = ['./', './index.html', './scenes.json', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('rconv-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 인터넷이 되면 최신 파일을 받고, 안 되면 저장해 둔 파일을 쓴다.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
