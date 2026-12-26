/* 말랑필사 오프라인 캐시
   내 파일: 네트워크 먼저(새 버전이 바로 보이게), 안 되면 저장본 — 인터넷이 없어도 열리게.
   글꼴(CDN·구글 폰트): 저장본 먼저(주소에 버전이 박혀 있어 바뀌지 않는다). */
const CACHE = 'malangps-v10-lock'; // 12/26 19세 작품 대사 4장, 12/26 엑셀 66선 추가, 12/26 「확인 전」 표시, 12/26 캡처 대사 카드, 12/26 만화 갈래 분리·비중 올림, 12/12 고사성어·명언 300장씩, 12/14 명언 500장, 12/20 갈래 개편(시 삭제·속담·명대사 추가)
const CORE = [
  './', 'index.html', 'site.lock', 'manifest.webmanifest', 'icons/favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
// 말랑 앱들은 같은 주소 아래에 있어 저장 칸을 함께 쓴다 — 내 옛 저장본만 지운다(다른 앱 것은 건드리지 않는다)
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('malangps-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // cache: 'no-cache' — 브라우저 HTTP 캐시를 건너뛰고 서버에 바뀌었는지 물어본다(안 바뀌면 304라 가볍다)
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then((res) => {
        if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
    );
  } else if (/^(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname)) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
        return res;
      }))
    );
  }
});
