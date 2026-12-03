'use strict';

const scope = new URL(self.registration.scope);
const cachePrefix = 'es.orbe.parteamistoso:pwa:' + encodeURIComponent(scope.href) + ':';
const cacheName = cachePrefix + 'v4';
const indexUrl = new URL('index.html', scope).href;
const shell = [
  'index.html',
  'manifest.webmanifest',
  'pwa.js',
  'pasos.js',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png'
].map(path => new URL(path, scope).href);
const shellUrls = new Set(shell);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(shell.map(url => new Request(url, {cache: 'reload'})))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  url.search = '';
  const isStart = request.mode === 'navigate' && (url.href === scope.href || url.href === indexUrl);
  const target = isStart ? indexUrl : url.href;
  if (!shellUrls.has(target)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(target);
    return cached || fetch(request);
  })());
});
