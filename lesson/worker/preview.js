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
  async fetch(req) {
    const u = new URL(req.url), m = u.pathname.match(/^\/(v|img)\/([\w-]+?)(?:\.jpg)?$/);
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
