import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, relative } from 'node:path'

const dist = 'dist'
async function list(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(entries.map(entry =>
    entry.isDirectory() ? list(join(dir, entry.name)) : join(dir, entry.name)))
  return nested.flat()
}
const paths = (await list(dist)).filter(path => !path.endsWith('sw.js') && !path.endsWith('.map')).sort()
const hash = createHash('sha256')
for (const path of paths) { hash.update(path); hash.update(await readFile(path)) }
const cache = 'muyu-offline-' + hash.digest('hex').slice(0, 16)
const urls = paths.map(path => '/' + relative(dist, path).split(/[\\/]/).map(encodeURIComponent).join('/'))
await writeFile(join(dist, 'sw.js'), `
const CACHE = ${JSON.stringify(cache)};
const FILES = ${JSON.stringify(urls)};
const FILE_SET = new Set(FILES);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('muyu-offline-') && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match('/index.html')) || fetch(event.request)));
  } else if (FILE_SET.has(url.pathname)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(url.pathname)) || fetch(event.request)));
  }
});
`)
console.log('Muyu offline: ' + urls.length + ' archivos en la precaché.')
