"""Tách một tệp mẫu HTML của giáo viên (từ số 12 bản mới, 27 bản mới, 31 trở đi) thành thư mục mô hình của EduVerse.
Dùng: python3 tools/mo-phong/tach-mau.py <tệp.html> <thư mục> '{"7":35}' ["canh=jv,…"]
Giữ nguyên hình, màu, lời văn, giọng đọc, trình tự học. Chỉ sửa: tách mã, tiếng, phông thành tệp riêng (CSP), hình 2D dự phòng,
nút Về bài học, bộ đếm nhiệm vụ dùng chung, bố cục điện thoại, thuyết minh cho nút khám phá, trò Nghe và tìm.
Mỗi chỗ sửa phải khớp đúng một lần, không khớp thì dừng để người làm xem lại."""
import re, sys, json, base64, pathlib
D = pathlib.Path(__file__).parent
def tach(tep, ten, bai, canh='', thu='', can='{}'):   # can: nút của từng nhiệm vụ, dạng {1:'[data-t="n+"]'} (xem nhiemVu trong chung/mau.js); thu: tên các hằng số cần cho kiểm thử, thêm vào window.__d
    t = open(tep, encoding='utf8').read(); S = re.findall(r'<script\b[^>]*>(.*?)</script>', t, re.S); assert len(S) == 3, len(S)
    O = D / ten; (O / 'src').mkdir(parents=True, exist_ok=True); (O / 'am').mkdir(exist_ok=True)
    # ---- lời và tiếng
    dec = json.JSONDecoder(); g = S[1]; i = g.index('VOICE=') + 6; VOICE, j = dec.raw_decode(g[i:]); W = g[i + j:]; WORDS, _ = dec.raw_decode(W[W.index('{'):])
    chung = {r[0]: r[-1] for r in json.load(open(D / 'chung/loi.json', encoding='utf8')) if not re.match(r'[pw]_', r[0])}
    khac = [k for k in WORDS if k in chung and chung[k] != WORDS[k]]
    if khac: print('  lời dùng chung khác bản mẫu:', {k: (WORDS[k], chung[k]) for k in khac})
    loi = [[k, 'mau', 'en' if re.match(r'[ew]_', k) else 'vi', v] for k, v in WORDS.items() if k not in chung]
    json.dump(loi, open(O / 'loi.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    for f in (O / 'am').glob('*.mp3'): f.unlink()
    for k, v in VOICE.items():
        if k not in chung: (O / 'am' / (k + '.mp3')).write_bytes(base64.b64decode(v.split(',', 1)[1]))
    print('  thiếu tiếng:', [r[0] for r in loi if r[0] not in VOICE])
    # ---- kiểu dáng
    css = ''.join(re.findall(r'<style[^>]*>(.*?)</style>', t, re.S)); css = re.sub(r'@font-face\{.*?\}\n?', '', css, flags=re.S)
    css = re.sub(r':root\[data-theme=\w+\]\{[^}]*\}', '', css).replace('color-scheme:light dark', 'color-scheme:light')
    while 'light-dark(' in css:   # trang luôn nền sáng: lấy vế thứ nhất
        a = css.index('light-dark('); q = a + 11; d = 1; ph = None
        while d:
            c = css[q]; d += (c == '(') - (c == ')')
            if c == ',' and d == 1 and ph is None: ph = q
            q += 1
        css = css[:a] + css[a + 11:ph] + css[q:]
    assert 'url(data:font' not in css
    a = css.index('/* ===== Giao diện vui tươi'); e = css.index('@media(max-width:1000px) and (min-aspect-ratio:1001/1000)', a); css = css[:a] + '/*@nut-chung@*/\n' + css[e:]   # kiểu nút chung của mọi mô hình (build.mjs chèn)
    css = re.sub(r'#names\{[^}]*position:fixed[^}]*\}', '', css)
    (O / 'src/style.css').write_text(css.strip() + '\n' + (D / 'chung/mau-moi.css').read_text(encoding='utf8'), encoding='utf8')
    # ---- trang
    h = re.sub(r'<script\b[^>]*>.*?</script>', '', t, flags=re.S); h = re.sub(r'<style[^>]*>.*?</style>', '', h, flags=re.S); tua = re.search(r'<title>(.*?)</title>', h)[1]
    than = h[h.index('<main'):h.rindex('</dialog>') + 9]; assert than.count('<div class="top" id="top">') == 1 and 'base64' not in than
    than = than.replace('<div class="top" id="top">', '<a class="bk" id="bk" href="../../">‹ Về bài học</a><span class="nhap" title="Chưa được giáo viên bộ môn duyệt">Bản nháp – chờ giáo viên duyệt</span>\n<div class="top" id="top">')
    than = than.replace('<button class="names" id="stop" hidden>', '<button class="names" id="stop" hidden>'); assert 'id="stop"' in than
    than, c = re.subn(r'(<p class="n">AI \(Claude\).*)(?=<div class="row">)', r'<details class="ng"><summary>Nguồn và cách làm</summary>\1\n<p class="n">Trang không gửi và không thu thập dữ liệu nào của học sinh.</p></details>', than, flags=re.S); assert c == 1, c
    (O / 'src/index.html').write_text(f'''<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{tua} — EduVerse</title>
<link rel="stylesheet" href="../chung/phong.css?v=__VC__">
<link rel="stylesheet" href="style.css?v=__V__">
<link rel="stylesheet" href="../chung/mau.css?v=__VC__">
</head>
<body>
{than}
<script src="../chung/three.min.js?v=__VC__"></script>
<script src="app.js?v=__V__"></script>
</body>
</html>
''', encoding='utf8')
    # ---- mã
    s = S[2].strip(); assert s[0] == '{' and s[-1] == '}'; s = s[1:-1]
    def r(a, b, n=1):
        nonlocal s; assert s.count(a) == n, (ten, s.count(a), a[:110]); s = s.replace(a, b)
    def x(p, b, n=1):
        nonlocal s; s, c = re.subn(p, b, s, flags=re.S); assert c == n, (ten, c, p[:110])
    CUA = ['taiAm', 'veBai', 'nhay', 'nho', 'chua', 'thanh', 'anhThay', 'tranh', 'nhiemVu', 'ngheTim']   # tên trùng với biến của mẫu thì đổi tên khi nhập
    B = {k: k + ('_' if re.search(r'(?:\b(?:const|let|function)\s+|,)' + k + r'\s*[=(]', s) else '') for k in CUA}
    for k in ('sang', 'chay', 'NGHE', 'TaoPM', 'nhe', 'dangDoc', 'giuCanh', 'veThem', 'keoThanh', 'MOCANH', 'HOIU', 'vd'): assert not re.search(r'(?:\b(?:const|let|function)\s+|[,;])' + k + r'\s*[=(]', s), (ten, 'trùng tên', k)
    r("}catch(e){$('start').querySelector('p').textContent='Trình duyệt này chưa bật đồ hoạ 3D. Em mở bằng Chrome, Edge hoặc Safari bản mới nhé.';$('begin').hidden=true;throw e}", "}catch(e){/* máy không chạy được 3D: hiện hình 2D chụp sẵn ở từng mức, cùng câu hỏi và lời đọc */nhe=true;R=" + B['anhThay'] + "($('cv'),()=>S)}\nconst TaoPM=()=>nhe?{fromScene:()=>({texture:null}),fromEquirectangular:()=>({texture:null}),dispose(){}}:new T.PMREMGenerator(R);")
    r('let R;try{R=new', "let R,nhe=false;try{if(/[?&]2d\\b/.test(location.search))throw 0;R=new"); s = s.replace('const p=new T.PMREMGenerator(R)', 'const p=TaoPM()'); assert s.count('PMREMGenerator') == 1
    if 'getRenderTarget' in s: s = s.replace('R.getRenderTarget(', '(nhe?()=>null:R.getRenderTarget.bind(R))(').replace('R.setRenderTarget(', '(nhe?()=>{}:R.setRenderTarget.bind(R))(').replace('R.clear(', '(nhe?()=>{}:R.clear.bind(R))(')
    r('v[3]*=1.1*q;v[1]+=v[3]*.06*q', 'v[3]*=S.step===3?(NGHE.on?.92:.74):.92;v[1]+=v[3]*.05*q')
    x(r"const low=\$\('low'\)\.hidden\|\|\$\('dock'\)\.hidden\?0:\$\('dock'\)\.offsetHeight;", "const ch=" + B['chua'] + "();if(ch.dinh&&S.step===3)ch.dinh+=24;/* mục Khám phá: vật cần cầm không nằm dưới nhãn Bản nháp */const low=($('low').hidden||$('dock').hidden?0:$('dock').offsetHeight)+ch.day;")
    r("vh=b.height-low;cam.aspect=b.width/vh;cam.setViewOffset(b.width,vh,0,0,b.width,b.height);dirty=true;", "vh=b.height-low-ch.dinh;cam.aspect=b.width/vh;cam.setViewOffset(b.width,vh,0,-ch.dinh,b.width,b.height);vh+=ch.dinh;dirty=true;")
    r("const seen=k=>", "/* mép dưới thật của mô hình: trên điện thoại tính tới thanh trượt, để bộ phận nằm sát đáy vẫn chạm được */const vd=()=>" + B['nho'] + "()?$('stage').offsetHeight-($('low').hidden||$('dock').hidden?0:$('dock').offsetHeight):vh;\nconst seen=k=>")
    r("s[1]>60&&s[1]<vh-10", "s[1]>60&&s[1]<vd()-10"); r("s[1]>vh-14", "s[1]>vd()-14"); r("y=Math.max(62,Y-h-18)", "y=Math.max(" + B['nho'] + "()?130:62,Y-h-18)")
    r("function name(k){if(!k)", "function name(k){if(k&&chay){sang(null);big(null)}if(!k)")
    r("if(a.length)name(a[(a.indexOf(sel)+1)%a.length])};", "if(a.length)name(a[(a.indexOf(sel)+1)%a.length]);else if(!playing)to([{p:Math.round(S.p),d:.4}],()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=avail();b.length&&name(b[0])})))};/* đang ở giữa hai mức, chưa có bộ phận nào hiện rõ: về mức gần nhất rồi đọc tên */")
    r("name(best);hit=h}", "if(NGHE.on){NGHE.chon(best,!!NGHE.k&&wh[NGHE.k].some(a=>{const s=scr(a);return Math.hypot(s[0]-x,s[1]-y)<48}));return}name(best);hit=h}")
    x(r"/\* Tiếng Việt: ưu tiên tệp thu âm.*?(?=function next\(\))", "let dangDoc=false;")
    r("const k=queue.shift();if(!k)", "const k=queue.shift();dangDoc=!!k;if(!k)"); x(r"if\(!VOICE\[k\]\)\{if\(viV.*?else wait\(\);return\}", "if(!VOICE[k]){wait();return}")
    r("function hush(){turnNo++;SY&&SY.cancel();", "function hush(){dangDoc=false;")
    r('if(!mov&&!dirty)return;dirty=false;', 'if(dirty)veThem=3;if(!mov&&veThem<1)return;veThem--;dirty=false;/* máy giảm chuyển động: vẽ thêm hai khung cho hình và chữ đứng hẳn */'); r('function loop(ms){', 'let veThem=0;function loop(ms){')
    r("R.render(sc,cam);label();if(", "R.render(sc,cam);label();" + B['tranh'] + "();if(")
    r("$('pk').oninput=e=>{stopPlay();if(G.ov)", "const keoThanh=" + B['thanh'] + "($('pk'));$('pk').oninput=e=>{stopPlay();hush();sang(null);big(null);if(G.ov)")
    r("if(S.step===1&&!S.sum)to([{p:S.pos,d:1.2}])};", "if(S.step===1&&!S.sum)to([{p:S.pos,d:1.2}]);else if(S.step===3){const r=Math.round(S.p);if(Math.abs(S.p-r)<(keoThanh.tay?.13:.02)){to([{p:r,d:.4}]);say(['g'+r])}}};")
    r("...(ok&&c<S.q.length-1?['q'+s0+(c+1)]:[])", "...(ok?[c<S.q.length-1?'q'+s0+(c+1):'tiep']:[])")
    r("$('low').hidden=w;$('dock').hidden=S.step===0||playing;$('names').hidden=playing;$('stop').hidden=!playing;$('top').hidden=w;", "$('low').hidden=w;$('app').dataset.b=S.step;$('dock').hidden=S.step===0||NGHE.on||" + B['nho'] + "()&&S.step<3||playing;$('names').hidden=playing||NGHE.on;$('stop').hidden=!playing;$('bk').hidden=$('top').hidden=w;")
    r("function startPlay(){name(null);Object.assign(G,HOME);playing=true;", "function startPlay(){name(null);sang(null);Object.assign(G,HOME);tween=null;S.p=0;VC=null;" + B['nhay'] + "($('cv'),calm);playing=true;")
    s = re.sub(r"(function stp\(k,d\)\{[^\n]*?)stopPlay\(\);name\(null\);", r"\1stopPlay();sang(null);big(null);name(null);", s)
    r("function jump(a,b,d){stopPlay();name(null);Object.assign(G,HOME);ovb();S.p=a;VC=null;ding(2);to([{p:b,d}])}", """/* Mỗi nút đứng thẳng vào đầu đoạn đó rồi chạy, không tua ngược qua đoạn khác; có thuyết minh */
let chay=null,giuCanh=false;const sang=id=>{chay=id;for(const k of ['j1','j2','j3','j4']){const b=$(k);b&&!b.dataset.bat&&b.setAttribute('aria-pressed',k===id)}};
function jump(a,b,d,id){stopPlay();name(null);Object.assign(G,HOME);ovb();ding(2);tween=null;S.p=calm?Math.max(0,a):a;a=S.p;VC=null;NHAY($('cv'),calm);sang(id);const cuoi=Math.round(b),k0=a<=0?0:Math.min(cuoi,Math.floor(a+.001)+1);const lv=k=>{big(k);let n=0;const nx=()=>{if(++n===2&&chay){if(k<cuoi)lv(k+1);else{sang(null);big(null)}}};to([...(k===k0?[{p:a,d:calm?.01:.6}]:[]),{p:k===cuoi?b:k,d:a===b?.1:k0===cuoi?d:DUR[k]}],nx);say(['g'+k],nx)};lv(k0)}""".replace('NHAY', B['nhay']))
    # nhiệm vụ: điều kiện của mẫu, bộ đếm dùng chung
    m = re.search(r"const NVD=\[(.*?)\],nv=\{.*?\n(?=\n|function go)", s, re.S); q, L, d = m[1], [''], 0
    for c in q:
        d += (c in '([{') - (c in ')]}')
        if c == ',' and d == 0: L.append('')
        else: L[-1] += c
    assert len(L) == 3 and all(a.startswith('()=>') for a in L), L
    s = s[:m.start()] + "/* bộ đếm nhiệm vụ dùng chung ở chung/mau.js */\nconst nv=" + B['nhiemVu'] + "([" + ','.join("[()=>!tween&&(" + a[4:] + ")," + "'" + WORDS['nv%d' % k].replace("'", "\\'") + "']" for k, a in enumerate(L)) + "],{" + ('can:' + can + ',' if can != '{}' else '') + "mo:()=>!NGHE.on&&S.step===3&&S.begun&&!intro&&!playing,ban:()=>dangDoc,say,ding});\n" + s[m.end():]
    r("function go(n){if(playing){playing=false;big(null)}S.step=n;", """const NGHE=NGHETIM({PARTS,head,say,ding,go:n=>go(n),name:k=>name(k),avail:()=>avail(),muc:p=>{Object.assign(G,HOME);U.on=false;C.ov=0;ovb();S.p=p;VC=null;dirty=true},don:()=>{document.querySelector('.hud').prepend($('names'));stopPlay();sang(null);big(null);name(null);hush();if(tween){tween=null;S.p=Math.max(0,Math.round(S.p));VC=null}chrome();ding(2);dirty=true}});
function go(n){NGHE.on=false;document.querySelector('.hud').prepend($('names'));playing=false;big(null);chay=null;S.step=n;""".replace('NGHETIM', B['ngheTim']))
    x(r"""<p class="n"><span class="nv'\+\(nv\.i>2\?' xong':''\)\+'" id="nv" role="status">'\+nv\.ruot\(\)\+'</span></p>""", lambda _: """<p class="n">'+nv.chu()+'</p>""")
    x(r'(id="jb" aria-pressed="false">[^<]*</button>)', r'\1<button id="jd">Nghe và tìm</button>')
    r("nv.cham=nv.cho=false;say(nv.i?(nv.i<3?['nv'+nv.i]:[]):['kp','nv0']);", "say(nv.doc());")
    for k in '123': x(r"(\$\('j%s'\)\.onclick=\(\)=>jump\([^)]*)\)" % k, r"\1,'j%s')" % k)
    r("()=>{ding(2);tween=null;stopPlay();name(null);const o=G.ov===v?0:v;", "()=>{ding(2);tween=null;sang(null);big(null);stopPlay();name(null);const o=G.ov===v?0:v;")
    r("$('pl').onclick=startPlay;", "$('jd').onclick=()=>NGHE.mo();$('pl').onclick=startPlay;if(" + B['nho'] + "())document.querySelector('.opts.duo').append($('names'));")
    r("if(!k&&!calm){S.p=-1;VC=null}else if(S.p-k>1.5){S.p=k;VC=null}to([...(S.p>k+.01||S.p<k-1.01?[{p:Math.max(0,k-1),d:1.4}]:[]),{p:k,d:DUR[k]}],", "if(!k){tween=null;S.p=calm?0:-1;VC=null}else if(S.p>k+.01||S.p<k-1.01){tween=null;S.p=k-1;VC=null;" + B['nhay'] + "($('cv'),calm)}to([{p:k,d:DUR[k]}],")
    x(r'<img src="data:image/webp;base64,[^"]*"', '<img src="../../img/hinh/chuc-mung.webp"')
    r("else if(i===S.order.length){S.order.push(i)", "else if(i===S.order.length){ding(2);S.order.push(i)"); r("}else{b.animate&&!calm&&b.animate", "}else{ding(0);say(['s_no']);b.animate&&!calm&&b.animate")
    r("function runIntro(){", "function runIntro(){NGHE.on=false;")
    j = '{' + ','.join("%s:'%s'" % tuple(c.split('=')) for c in canh.split(',') if c) + '}'
    r("$('begin').onclick=()=>{S.begun=true;$('start').hidden=true;", "const HOIU=new URLSearchParams(location.search),MOCANH=" + j + "[HOIU.get('canh')];$('begin').onclick=()=>{S.begun=true;$('start').hidden=true;const muc=HOIU.get('muc');if(MOCANH||/^[0-4]$/.test(muc||'')){go(3);giuCanh=true;if(MOCANH)$(MOCANH).click();else{tween=null;S.p=+muc;VC=null;dirty=true;say(['g'+muc])}return}/* thẻ cạnh hình trong bài mở thẳng cảnh hoặc mức đó */")
    r("if(!S.sound){turnNo++;SY&&SY.cancel();au.pause()}", "if(!S.sound&&dangDoc){au.pause();clearTimeout(tm);tm=setTimeout(next,1500)}")
    r("phao(nv.i>2?110:60)", "phao(/xong/.test(e.className)?110:60)")
    # cầm nắm, chấm sáng, tự đưa về cảnh của nhiệm vụ
    r("const vatKeo=()=>{if(S.step!==3||", "const vatKeo=()=>{if(NGHE.on||S.step!==3||"); r("function namTay(e){", "function namTay(e){if(e.target!==$('cv'))return;/* bấm nút hay thanh trượt nằm trên cảnh thì không cầm vật */")
    if '.cham{' in s: r("const on=S.step===3&&S.begun", "const on=!NGHE.on&&S.step===3&&S.begun")
    x(r'(function namTay\(e\)\{[^\n]*?const k=chamGan\(e\);if\(!k\)return;)', r'\1nv.bd=nv.i;')
    i = s.index('function thaTay('); k = s.index('nv.cham=true;', i); s = s[:k] + 'nv.cham=true;nv.tha=nv.bd===nv.i;/* em đã bắt tay vào nhiệm vụ: không tự đặt lại cảnh nữa */' + s[k + 13:]
    n = s.count("da=nv.i;cho=0;")
    if n: x(r"da=nv\.i;cho=0;if\(!(sanS?)\(\)\)den\(\)", r"const dau=da<0;da=nv.i;cho=0;if(!(dau&&(G.ov||giuCanh))&&!nv.tha&&!\1())den();giuCanh=false", n)
    r("setInterval(()=>{if(S.step!==3||!S.begun||intro||playing", "setInterval(()=>{if(NGHE.on||S.step!==3||!S.begun||intro||playing")
    i = s.index('const hot=window.claude'); k = s.index('\n', i) + 1; e = s.index("if(location.protocol==='file:')window.__d=", k); giua = s[k:e]; dbg = s[e:]; s = s[:i] + giua
    dbg = re.search(r"window\.__d=(\{.*\});?", dbg)[1]; co = set(re.findall(r'(?<![\w.])(\w+)(?=[,:}])', dbg[:400]))
    them = ','.join(v for k_, v in [('NT', 'NT:NGHE'), ('NHV', 'NHV:nv'), ('avail', 'avail'), ('sel', 'sel:()=>sel'), ('PARTS', 'PARTS'), ('playing', 'get playing(){return playing}'), ('tween', 'get tween(){return tween}'), ('cam', 'cam')] if k_ not in co)
    s += "start({});" + B['veBai'] + "($('bk')," + bai + (",'toan-9'" if ten.startswith('toan') else '') + ");{const t=new URLSearchParams(location.search).get('trang');if(/^\\d{1,3}$/.test(t||''))$('bk').href=$('bk').href.replace(/\\d+$/,t)}\nwindow.__d={" + them + ',' + ''.join(k + ',' for k in thu.split(',') if k and k not in co) + dbg[1:] + ';\n'
    for c in ('speechSynthesis', 'base64', 'turnNo', 'viV', 'nv.cho', 'window.claude'): assert c not in s, (ten, 'còn sót', c)
    nhap = ', '.join(k if v == k else k + ' as ' + v for k, v in B.items())
    (O / 'src/main.js').write_text("/* Tách bằng tools/mo-phong/tach-mau.py. Giữ nguyên hình, màu, lời văn, giọng đọc và trình tự của tệp mẫu do giáo viên gửi. */\nimport { " + nhap + " } from '../../chung/mau.js';\nconst THREE=window.THREE,{VOICE,WORDS}=" + B['taiAm'] + "();\n" + s, encoding='utf8')
    return set(re.findall(r'\bT\.([A-Z]\w+)', s))
if __name__ == '__main__': print(sorted(tach(*sys.argv[1:])))
