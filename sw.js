// يحفظ ملفات الشاشة في الجهاز لتعمل دون إنترنت
const CACHE = 'masjid-1.8.1';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'chime.mp3', 'adhan.mp3', 'geo.js', 'install.mp4', 'usage.mp4', 'install.jpg', 'usage.jpg',
  'fonts/tajawal-400.woff2', 'fonts/tajawal-700.woff2', 'fonts/tajawal-800.woff2', 'fonts/amiri-400.woff2'];
// cache: 'reload' يمنع حفظ نسخة قديمة من ذاكرة المتصفح عند التحديث
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

// سفاري يطلب الصوت على أجزاء (Range) ويرفض تشغيله إن وصله الرد كاملاً بدل الجزء المطلوب
async function partial(req, res) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m || (!m[1] && !m[2])) return res;
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const start = m[1] ? +m[1] : Math.max(0, size - +m[2]);
  const end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  return new Response(buf.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Accept-Ranges': 'bytes',
    'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1) } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // التلاوات من الإنترنت مباشرة
  const ranged = e.request.headers.has('range');
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r ? (ranged ? partial(e.request, r) : r) : fetch(e.request).then(res => {
    if (res.status === 200) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return res;
  }).catch(() => caches.match('index.html'))));
});
