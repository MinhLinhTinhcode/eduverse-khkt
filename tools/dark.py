import re, colorsys, sys
src = open(sys.argv[1], encoding='utf-8').read()
# strip existing generated dark block
src = src.split('/* ===== CHẾ ĐỘ TỐI')[0]
txt = re.sub(r'/\*.*?\*/', '', src, flags=re.S)

def parse_blocks(t):
    out = []; i = 0; n = len(t)
    while i < n:
        j = t.find('{', i)
        if j < 0: break
        sel = t[i:j].strip()
        depth = 1; k = j + 1
        while k < n and depth:
            if t[k] == '{': depth += 1
            elif t[k] == '}': depth -= 1
            k += 1
        inner = t[j+1:k-1]
        if sel.startswith('@media') or sel.startswith('@supports'):
            out += parse_blocks(inner)
        elif sel.startswith('@'):
            pass
        else:
            out.append((sel, inner))
        i = k
    return out
rules = parse_blocks(txt)

def split_top(sel):
    # tách danh sách bộ chọn theo dấu phẩy NGOÀI ngoặc: ".page :is(p, li)" là MỘT bộ chọn
    out, depth, cur = [], 0, ''
    for ch in sel:
        if ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        if ch == ',' and depth == 0: out.append(cur); cur = ''
        else: cur += ch
    out.append(cur)
    return out

def hex2rgb(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(c*2 for c in h)
    return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4))
def rgb2hex(r, g, b): return '#%02x%02x%02x' % (round(r*255), round(g*255), round(b*255))
def hsl(h):
    r, g, b = hex2rgb(h); H, L, S = colorsys.rgb_to_hls(r, g, b); return H, S, L
def fromhsl(H, S, L): return rgb2hex(*colorsys.hls_to_rgb(H, L, S))

HEX = re.compile(r'^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$')
def bg_conv(v):
    v = v.strip()
    if v.lower() in ('white', '#fff', '#ffffff', '#fdfeff'): return 'var(--paper)'
    m = re.match(r'^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$', v)
    if m and min(int(m.group(1)), int(m.group(2)), int(m.group(3))) >= 235: return 'rgba(26, 32, 56, %s)' % (m.group(4) or '1')
    if not HEX.match(v): return None
    H, S, L = hsl(v)
    if L < 0.72: return None
    if S < 0.12 and L > 0.93: return 'var(--paper)'
    nl = min(0.30, 0.12 + (1 - L) * 1.25); return fromhsl(H, min(S, 0.5), nl)
def fg_conv(v):
    v = v.strip()
    if not HEX.match(v): return None
    H, S, L = hsl(v)
    if L > 0.62: return None
    if L <= 0.38: return fromhsl(H, min(S, 0.55), min(0.93, 0.97 - L * 0.5))
    return fromhsl(H, min(S, 0.85), min(0.78, L + 0.27))
def bd_conv(v):
    v = v.strip()
    if not HEX.match(v): return None
    H, S, L = hsl(v)
    if L < 0.78: return None
    return fromhsl(H, min(S, 0.4), 0.22 + (1 - L) * 0.6)

import json
BOOK = json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'bookclasses.json')))
BOOKRE = re.compile(r'\.(?:' + '|'.join(re.escape(c) for c in sorted(BOOK, key=len, reverse=True) if re.match(r'^[A-Za-z_][\w-]*$', c)) + r')(?![\w-])')
ISLAND0 = re.compile(r'fig__art|olab|\.sim|\.mol|\.lab|\.xc|\.demo|\.art\b|\.circ|\.optic|\.chem|\.energy|\.earth|\.gen|\.prot|\.nucl|\.em-|\.cl-|\.pw|\.pl-(?!plain)|\.fr-')
class _Isl:
    def search(self, s): return ISLAND0.search(s) or BOOKRE.search(s)
ISLAND = _Isl()
out = []; islands = set()
for sel, body in rules:
    sels = [s.strip() for s in split_top(sel) if s.strip()]
    if any(ISLAND.search(s) for s in sels):
        for s in sels:
            if ISLAND.search(s): islands.add(s)
        sels = [s for s in sels if not ISLAND.search(s)]
        if not sels: continue
    decls = [d for d in re.split(r';(?![^()]*\))', body) if d.strip()]
    new = []
    bgval = None
    for d in decls:
        if ':' not in d: continue
        p, v = d.split(':', 1); p = p.strip().lower(); v = v.strip(); imp = ' !important' if v.endswith('!important') else ''; v0 = v.replace('!important', '').strip()
        if p in ('background', 'background-color'):
            c = bg_conv(v0)
            if c: new.append(p + ': ' + c + imp)
            else: bgval = v0
        elif p == 'color':
            c = fg_conv(v0)
            if c: new.append(p + ': ' + c + imp)
        elif p in ('border-color', 'outline-color'):
            c = bd_conv(v0)
            if c: new.append(p + ': ' + c + imp)
        elif p in ('border', 'border-top', 'border-bottom', 'border-left', 'border-right', 'outline'):
            m = re.search(r'#[0-9a-fA-F]{3,6}\b', v0)
            if m:
                c = bd_conv(m.group(0))
                if c: new.append(p + ': ' + v0.replace(m.group(0), c) + imp)
        elif p == 'fill' or p == 'stroke':
            pass
    # nền màu đậm + chữ trắng: ở chế độ tối biến màu sáng lên, chữ trắng mất tương phản → dùng màu đậm cố định
    DEEP = {'pen': '#3452d1', 'teal': '#0b7f78', 'green': '#15834b', 'violet': '#5b3fd0', 'red': '#c4373c'}
    mdeep = re.match(r'^var\(--(pen|teal|green|violet|red)\)$', bgval or '')
    if (bgval or '').strip() == 'var(--ink)' and any(re.match(r'^\s*color\s*:\s*(#fff\b|#ffffff|white)', d, re.I) for d in decls):
        new.append('color: #10152a')
    if mdeep and any(re.match(r'^\s*color\s*:\s*(#fff\b|#ffffff|white)', d, re.I) for d in decls):
        new.append('background-color: ' + DEEP[mdeep.group(1)])
    # drop text color change if the rule keeps a mid-tone background (e.g. saturated badge)
    if bgval and HEX.match(bgval or ''):
        H, S, L = hsl(bgval)
        if 0.4 <= L < 0.72: new = [x for x in new if not x.startswith('color:')]
    if not new: continue
    for s in sels:
        if re.match(r'^(html|:root)\b', s): s2 = 'html[data-theme="dark"]' + s[4:] if s.startswith('html') else None
        elif s.startswith('body'): s2 = 'html[data-theme="dark"] ' + s
        else: s2 = 'html[data-theme="dark"] ' + s
        if s2 and s2 != s: out.append(s2 + ' { ' + '; '.join(new) + '; }')
seen = set(); dedup = []
for r in out:
    if r not in seen: seen.add(r); dedup.append(r)
isl = ',\n'.join('html[data-theme="dark"] ' + s for s in sorted(islands) if '::' not in s and not re.search(r'\.pl-|\.fr-', s))
isl += ',\nhtml[data-theme="dark"] .book'
vars_ = """html[data-theme="dark"] {
  color-scheme: dark;
  --ink: #e6ebff; --ink-2: #c5cef0; --muted: #9aa7cf; --pen: #7ea0ff; --pen-d: #a9c0ff; --pen-l: #25305a; --pen-xl: #1b2342;
  --red: #ff7b80; --red-l: #4a2327; --sun: #ffe24a; --sun-l: #4a4220; --sun-d: #ffd75e; --teal: #2fd3c8; --teal-d: #5fe0d6; --teal-l: #17403d;
  --violet: #a592ff; --violet-d: #c0b3ff; --violet-l: #2f2a58; --green: #3fd486; --green-l: #163b29; --paper: #1a2038; --desk: #10152a;
  --grid: rgba(126, 160, 255, 0.07); --line: #2f3a66; --rule-en: #34406e; --sgk-blue: #7ea0ff;
  --page-shadow: 0 1px 2px rgba(0, 0, 0, 0.5), 0 18px 40px -18px rgba(0, 0, 0, 0.8);
}
html[data-theme="dark"] body { background-color: var(--desk); color: var(--ink); }
/* các khối vẽ sẵn nền sáng (hình minh hoạ, phòng thí nghiệm ảo) giữ nguyên màu sáng, đặt lại biến màu cục bộ */
%s {
  --ink: #14224a; --ink-2: #2d3b63; --muted: #55658a; --pen: #1f46d0; --pen-d: #17338f; --pen-l: #dbe4ff; --pen-xl: #eef2ff; --red: #e0393e; --red-l: #ffe3e4;
  --sun-l: #fff6bf; --sun-d: #8a6400; --teal: #0aa39a; --teal-d: #067b74; --teal-l: #d6f4ef; --violet: #6c4be8; --violet-d: #4e32c2; --violet-l: #e9e3ff;
  --green: #17a05d; --green-l: #dcf5e4; --paper: #fdfeff; --line: #d3dcf3; --rule-en: #c9d5f6; color: #14224a; color-scheme: light;
}
html[data-theme="dark"] .fig__art { background: #fdfeff; }
html[data-theme="dark"] input, html[data-theme="dark"] textarea, html[data-theme="dark"] select { background-color: #10152a; color: var(--ink); border-color: var(--line); }
html[data-theme="dark"] dialog { background: var(--paper); color: var(--ink); }
html[data-theme="dark"] dialog::backdrop { background: rgba(5, 8, 20, 0.7); }
html[data-theme="dark"] .btn--primary, html[data-theme="dark"] .btn--primary:hover { background-color: #3452d1; color: #fff; border-color: #3452d1; }
html[data-theme="dark"] .btn--ghost { color: var(--ink); }
html[data-theme="dark"] .cloudbtn { background: var(--paper) !important; }
html[data-theme="dark"] ::selection { background: #3b5bdb; color: #fff; }
.theme-ico::before { content: "🌙"; font-style: normal; } html[data-theme="dark"] .theme-ico::before { content: "☀️"; }
""" % isl
res = '/* ===== CHẾ ĐỘ TỐI (sinh tự động từ các luật màu ở trên bằng bld/dark.py; chạy lại mỗi khi sửa màu) ===== */\n' + vars_ + '\n' + '\n'.join(dedup) + '\n'
_pl = ',\n'.join('html[data-theme="dark"] ' + x for x in sorted(islands) if '::' not in x and re.search(r'\.pl-|\.fr-', x))
_vt = re.search(r'--sun-l: #fff6bf;.*?--rule-en: #c9d5f6;', vars_, re.S).group(0)
res += _pl + ' {\n  ' + _vt + '\n}\n'
res += 'html[data-theme="dark"] :is(.pl-sakura, .pl-ocean, .pl-forest, .pl-sunset, .pl-meadow, .pl-mono) :is(.plate__nm, .plate__n) { color: #14224a; }\nhtml[data-theme="dark"] :is(.pl-sakura, .pl-ocean, .pl-forest, .pl-sunset, .pl-meadow) .plate__xp { color: #14224a; }\n'
res = res.replace('html[data-theme="dark"] .plate { background: var(--paper); }', 'html[data-theme="dark"] .plate.pl-plain { background: var(--paper); }')
open(sys.argv[1], 'w', encoding='utf-8').write(src.rstrip() + '\n\n' + res)
print(len(rules), 'rules ->', len(dedup), 'dark overrides;', len(islands), 'island selectors')
