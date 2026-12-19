/* Nạp bài học và từ điển vào D1 một lần. XOÁ FILE NÀY SAU KHI NẠP XONG. */
const TOKEN = '0a926d9f2d7a1ac6ea948b4b';
const FILES = ['seed_lessons', 'seed_lesson_bodies', 'seed_glossary'];

const PAGE = `<!doctype html><meta charset="utf-8"><title>Nạp dữ liệu</title>
<body style="font:16px sans-serif;padding:24px;max-width:560px"><h2>Nạp bài học vào D1</h2><pre id="o">Đang chạy…</pre>
<script>
const t=new URLSearchParams(location.search).get('t'),F=${JSON.stringify(FILES)},o=document.getElementById('o');
(async()=>{for(const f of F){let line=0;for(;;){const r=await fetch('?t='+t+'&f='+f+'&line='+line);const j=await r.json();
if(!j.ok){o.textContent+='\\nLỖI ở '+f+' dòng '+line+': '+j.error;return}
line=j.next;o.textContent=f+': '+line+'/'+j.total+' dòng';if(j.done)break}
o.textContent+='\\n✔ xong '+f}o.textContent+='\\nHOÀN TẤT. Hãy xoá file functions/api/admin/seed.js trên GitHub.'})();
</script>`;

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (url.searchParams.get('t') !== TOKEN) return new Response('Not found', { status: 404 });
  const f = url.searchParams.get('f');
  if (!f) return new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
  if (FILES.indexOf(f) < 0) return j({ ok: false, error: 'tên file sai' }, 400);
  try {
    const res = await env.ASSETS.fetch(new URL('/db/' + f + '.sql', request.url));
    if (!res.ok) return j({ ok: false, error: 'không đọc được /db/' + f + '.sql (' + res.status + ')' }, 500);
    const lines = (await res.text()).split('\n').filter((x) => x.length);
    let i = Math.max(0, parseInt(url.searchParams.get('line') || '0', 10) || 0), bytes = 0;
    const st = [];
    while (i < lines.length && st.length < 60 && bytes < 250000) { bytes += lines[i].length; st.push(env.DB.prepare(lines[i])); i++; }
    if (st.length) await env.DB.batch(st);
    return j({ ok: true, next: i, total: lines.length, done: i >= lines.length });
  } catch (e) { return j({ ok: false, error: String(e && e.message || e) }, 500); }
}

