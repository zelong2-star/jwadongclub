// 초심랜선레슨(좌동 레슨방) 전용 서비스워커 — 게임현황판/기록앱 캐시와 이름·범위가 겹치지 않아요.
// 규칙: 화면 파일은 인터넷이 되면 항상 새것, 안 될 때만 저장본. 데이터(Firestore)·영상 사이트는 건드리지 않아요.
const V = 'lesson-v14-202612260946';
const CORE = ['./', './index.html', './share.html', './icons/icon-192.png', './icons/icon-512.png', './logo.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // 내 캐시(lesson-)만 정리해요. 다른 앱 캐시는 지우지 않아요.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lesson-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;                       // Firebase·유튜브·글꼴 CDN 등은 그대로
  if (!url.pathname.startsWith('/jwadongclub/lesson/')) return;     // 범위 밖은 건드리지 않음
  const page = req.mode === 'navigate' || /\.(html|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/lesson/');
  if (page) {
    // 새 버전 우선: 옛 캐시 때문에 오류가 나지 않게 해요
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => {
      if (r && r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(req.mode === 'navigate' && !url.pathname.endsWith('share.html') ? './index.html' : req, cp)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(h => h || caches.match('./index.html'))));
    return;
  }
  // 아이콘·로고: 저장본 먼저, 없으면 받아서 저장
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); } return r; })));
});
