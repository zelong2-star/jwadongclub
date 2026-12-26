// 초심랜선레슨 카톡 미리보기 워커 (Cloudflare Workers)
// /v/영상ID  → 그 영상의 제목·부제·사진이 담긴 미리보기 페이지 (사람이 열면 앱으로 바로 이동)
// /img/영상ID.jpg → 미리보기 사진
const PROJECT = 'jwadong-duty';                                   // Firebase 프로젝트
const APP = 'https://zelong2-star.github.io/jwadongclub/lesson/'; // 앱 주소
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const str = d => d?.fields ? Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, v.stringValue ?? v.booleanValue ?? (v.arrayValue?.values || []).map(x => x.stringValue)])) : null;
const get = async p => { try { const r = await fetch(FS + p, { cf: { cacheTtl: 60 } }); return r.ok ? str(await r.json()) : null } catch { return null } };
const ytId = u => (String(u || '').match(/(?:youtu\.be\/|shorts\/|embed\/|live\/|[?&]v=)([\w-]{11})/) || [])[1];

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/ig') return ig(req, env);
    const m = u.pathname.match(/^\/(v|img)\/([\w-]+?)(?:\.jpg)?$/);
    if (!m) return Response.redirect(APP, 302);
    const [, kind, id] = m;
    const v = await get('lesson_videos/' + id);
    if (!v || v.hidden === true) return Response.redirect(APP, 302);          // 없거나 비공개면 앱 첫 화면으로

    if (kind === 'img') {
      const og = await get('lesson_og/' + id);
      const data = og?.img || (v.thumb && v.thumb.startsWith('data:') ? v.thumb : '');
      if (data) {
        const b = Uint8Array.from(atob(data.split(',')[1]), c => c.charCodeAt(0));
        return new Response(b, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=300' } });
      }
      const y = ytId(v.url);
      return Response.redirect(y ? `https://i.ytimg.com/vi/${y}/hqdefault.jpg` : APP + 'og.jpg', 302);
    }

    const title = `[초심랜선레슨] ${v.title || ''}`;
    const desc = v.sub || v.pt || '카톡방에서 본 레슨 영상을 언제든 다시 찾아보세요';
    const to = APP + '?v=' + id, img = `${u.origin}/img/${id}.jpg?t=${esc(v.created || '')}`;
    return new Response(`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta property="og:type" content="website"><meta property="og:site_name" content="초심랜선레슨 · 좌동배드민턴클럽">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="${u.origin}/v/${id}"><meta http-equiv="refresh" content="0;url=${to}"></head>
<body><script>location.replace(${JSON.stringify(to)})</script><a href="${to}">레슨 영상 열기</a></body></html>`,
      { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60' } });
  }
};


// ───────── 인스타 릴스 자동 수집 (/ig) ─────────
// 관리자만 호출 가능: 앱이 보낸 로그인 토큰으로 Firestore에 쓰기를 시도해 보고, 되면 관리자로 인정해요.
// APIFY_TOKEN 은 Cloudflare → Variables and Secrets 에 'Secret'으로만 넣어요 (코드·깃허브에 없음).
const ORIGIN = 'https://zelong2-star.github.io';
const MONTH_LIMIT = 40;            // 한 달 자동 수집 최대 횟수 (무료 크레딧 $5 ≈ 1,900건이라 넉넉)
const cors = { 'access-control-allow-origin': ORIGIN, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST,OPTIONS', 'vary': 'origin' };
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, 'content-type': 'application/json' } });
const fsw = async (path, fields, tok) => fetch(FS + path, { method: 'PATCH', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify({ fields }) });

async function ig(req, env) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST' || req.headers.get('origin') !== ORIGIN) return J({ err: 'forbidden' }, 403);
  let b; try { b = await req.json() } catch { return J({ err: 'bad' }, 400) }
  const tok = String(b.token || ''), IGU = /^https?:\/\/(?:www\.)?instagram\.com\/(?:reels?|p)\/([\w-]{5,20})/;
  let uu = String(b.url || '');
  if (/^https?:\/\/(?:www\.)?instagram\.com\/share\//.test(uu)) {            // 공유 링크(/share/코드)는 실제 릴스 주소로 먼저 바꿔요
    try { const r = await fetch(uu, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' } }); uu = new URL(r.headers.get('location') || '', uu); uu = (uu.searchParams.get('next') && /login/.test(uu.pathname) ? new URL(uu.searchParams.get('next'), uu) : uu).href } catch {}
  }
  const code = (uu.match(IGU) || [])[1];
  if (!code) return J({ err: 'url' }, 400);
  if (!env.APIFY_TOKEN) return J({ err: 'nosecret' }, 500);
  // 1) 관리자 확인 (관리자만 쓸 수 있는 문서에 쓰기 → 성공해야 통과)
  const ym = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 7).replace('-', '');
  const uPath = 'lesson_og/_usage' + ym;
  let used = 0;
  try { const r = await fetch(FS + uPath, { headers: { authorization: 'Bearer ' + tok } }); if (r.ok) used = +((await r.json()).fields?.n?.integerValue || 0) } catch {}
  if (used >= MONTH_LIMIT) return J({ err: 'limit', used }, 429);
  const ok = await fsw(uPath, { n: { integerValue: String(used + 1) } }, tok);       // 호출 1회로 기록 (관리자가 아니면 여기서 거절)
  if (!ok.ok) return J({ err: 'auth' }, 401);
  // 2) Apify 호출 (릴스 1개만, 동기 실행)
  let it;
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 45000);
    const r = await fetch('https://api.apify.com/v2/acts/apify~instagram-reel-scraper/run-sync-get-dataset-items?timeout=40', {
      method: 'POST', signal: c.signal, headers: { authorization: 'Bearer ' + env.APIFY_TOKEN, 'content-type': 'application/json' },
      body: JSON.stringify({ username: ['https://www.instagram.com/reel/' + code + '/'], resultsLimit: 1 }) });
    clearTimeout(t);
    if (!r.ok) return J({ err: 'apify', st: r.status }, 502);
    it = (await r.json())[0];
  } catch { return J({ err: 'timeout' }, 504) }
  if (!it || it.error) return J({ err: 'empty' }, 404);
  // 3) 썸네일은 인스타 주소가 만료되니 여기서 받아서 앱에 넘겨요 (앱이 저장)
  let img = '';
  try {
    const u = it.displayUrl || it.thumbnailUrl;
    if (u && /^https:\/\/[\w.-]+\.(cdninstagram\.com|fbcdn\.net)\//.test(u)) {
      const r = await fetch(u); const buf = new Uint8Array(await r.arrayBuffer());
      if (r.ok && buf.length < 1.5e6) { let s = ''; for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192)); img = 'data:' + (r.headers.get('content-type') || 'image/jpeg') + ';base64,' + btoa(s) }
    }
  } catch {}
  return J({ ok: 1, used: used + 1, limit: MONTH_LIMIT, d: {
    code: it.shortCode || code, caption: it.caption || '', hashtags: it.hashtags || [], dur: it.videoDuration ?? null,
    user: it.ownerUsername || '', name: it.ownerFullName || '', ts: it.timestamp || '', views: it.videoPlayCount ?? null, transcript: it.transcript || '', img } });
}
