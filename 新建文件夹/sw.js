
const CACHE_NAME = 'mow-dash-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  'https://fonts.loli.net/css2?family=Press+Start+2P&display=swap',
  'https://cdn.jsdelivr.net/npm/react@18.2.0/+esm',
  'https://cdn.jsdelivr.net/npm/react-dom@18.2.0/+esm'
];

// 安装时缓存所有基础资源
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Opened cache');
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// 激活并清理旧缓存
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) return caches.delete(name);
        })
      );
    })
  );
});

// 核心策略：缓存优先，网络更新
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // 返回缓存的同时，在后台发起网络请求尝试更新（Stale-while-revalidate）
        fetch(event.request).then((networkResponse) => {
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, networkResponse);
          });
        }).catch(() => {});
        return cachedResponse;
      }
      return fetch(event.request);
    })
  );
});
