/* ==========================================================================
   MODEL 3D — trình xem mô hình 3D dùng chung (Giai đoạn 4). Nạp SAU model-calc.js và lab-kit.js, TRƯỚC interactive.js.

   - Three.js (bản rút gọn js/vendor/three-lite.js, ~128 KB nén) CHỈ tải khi học sinh bấm "Xem 3D".
   - Máy không có WebGL, RAM thấp, hoặc học sinh chọn "Bản 2D" → hình 2D cùng nhãn, cùng câu hỏi.
   - Chạm/nhấp một bộ phận → nhãn song ngữ + nút nghe; danh sách bộ phận dùng được bằng bàn phím.
   - Tách lớp, Đặt lại góc nhìn, câu hỏi ngay trên mô hình, ghi chú phóng đại / màu quy ước.
   - Đóng (rời trang, đổi trang sách, bấm Đóng) → giải phóng hình, vật liệu, bộ dựng hình và ngữ cảnh WebGL.
   Giao diện chung: mount(el), setLanguageLevel(n), getObservations(), reset(), destroy()
   ========================================================================== */
(function () {
  'use strict';
  const MC = window.ModelCalc;
  if (!MC) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => Array.from(r.querySelectorAll(s));
  const reduce = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fmt = (x, d) => (x == null || !isFinite(x) ? '—' : (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('vi-VN'));
  let THREE_P = null;
  function loadThree() {
    if (!THREE_P) {
      const url = new URL('js/vendor/three-lite.js', document.baseURI).href;
      THREE_P = import(url).catch((e) => { THREE_P = null; throw e; });
    }
    return THREE_P;
  }
  /* Có chạy 3D được không: cần WebGL; máy báo RAM < 3 GB thì mặc định 2D (học sinh vẫn bấm thử 3D được). */
  function can3D() {
    try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }
  const lowMem = () => typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory < 3;
  const PREF = 'sgk.model2d';                                                     /* khoá mới: "1" = luôn dùng bản 2D */
  const pref2D = () => { try { return window.localStorage.getItem(PREF) === '1'; } catch (e) { return false; } };

  /* Nhãn chữ trong không gian 3D (Sprite từ canvas). */
  function textSprite(T, text, color) {
    const c = document.createElement('canvas'), ctx = c.getContext('2d'), fs = 48;
    ctx.font = 'bold ' + fs + 'px system-ui, sans-serif';
    const w = Math.ceil(ctx.measureText(text).width) + 24; c.width = w; c.height = fs + 20;
    ctx.font = 'bold ' + fs + 'px system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(0, 0, w, c.height);
    ctx.fillStyle = color || '#14224a'; ctx.textBaseline = 'middle'; ctx.fillText(text, 12, c.height / 2 + 2);
    const tex = new T.CanvasTexture(c), sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false }));
    sp.scale.set(w / c.height * 0.8, 0.8, 1); sp.renderOrder = 10;
    return sp;
  }

  /* ======================================================================
     KHUNG XEM CHUNG
     ====================================================================== */
  const running = {};
  function create(model) {
    let el = null, mode = null, T = null, R = null, raf = 0, io = null, onVis = null, lastT = 0, dirty = true, frames = 0, fpsT = 0;
    const S = model.state();                                                       /* trạng thái riêng của mô hình */
    const V = { yaw: model.view ? model.view.yaw : 0.5, pitch: model.view ? model.view.pitch : 0.25, dist: model.view ? model.view.dist : 8 };
    const sel = { id: null }, Q = { ans: null };
    let built = null, scene = null, camera = null, renderer = null, ray = null;
    const stats = { fps: 0, disposed: false };

    function shell() {
      el.innerHTML = '<div class="m3" data-m3="' + model.id + '">' +
        '<div class="m3-bar" role="toolbar" aria-label="Điều khiển mô hình">' +
        (mode === '3d' ? '<button type="button" class="btn btn--sm" data-m="reset-view">↺ Đặt lại góc nhìn</button>' : '') +
        (model.layerLabel ? '<button type="button" class="btn btn--sm" data-m="layer" aria-pressed="' + !!S.layer + '">' + esc(model.layerLabel) + '</button>' : '') +
        '<button type="button" class="btn btn--sm" data-m="mode">' + (mode === '3d' ? 'Bản 2D' : 'Xem 3D') + '</button>' +
        '<button type="button" class="btn btn--sm" data-m="close">Đóng</button></div>' +
        '<div class="m3-stage"><div class="m3-view" data-view tabindex="0" role="img" aria-label="' + esc(model.aria) + ' Dùng phím mũi tên để xoay, phím + − để phóng to, thu nhỏ."></div>' +
        '<div class="m3-side"><div class="m3-lbl" data-lbl role="status" aria-live="polite">' + labelHTML() + '</div>' +
        '<div class="m3-ctl" data-ctl>' + (model.controlsHTML ? model.controlsHTML(S) : '') + '</div></div></div>' +
        '<div data-extra>' + (model.extraHTML ? model.extraHTML(S) : '') + '</div>' +
        '<details class="m3-parts"><summary>Danh sách bộ phận</summary><ul data-parts>' + partsHTML() + '</ul></details>' +
        '<fieldset class="ilab-pred m3-q"><legend>' + esc(model.question.vi) + ' <i lang="en">' + esc(model.question.en) + '</i></legend>' +
        model.question.options.map((o) => '<label class="ilab-opt' + (Q.ans != null && o.id === model.question.answer ? ' is-right' : Q.ans === o.id && o.id !== model.question.answer ? ' is-wrong' : '') + '"><input type="radio" name="' + model.id + '-q" value="' + o.id + '"' + (Q.ans === o.id ? ' checked' : '') + '><span>' + esc(o.vi) + '</span></label>').join('') +
        (Q.ans != null ? '<p class="ilab-why">' + esc(model.question.why) + '</p>' : '') + '</fieldset>' +
        '<p class="m3-note">ⓘ ' + esc(model.note) + '</p></div>';
    }
    function partsHTML() {
      return model.parts(S).map((p) => '<li><button type="button" class="m3-part' + (sel.id === p.id ? ' is-on' : '') + '" data-part="' + esc(p.id) + '" aria-pressed="' + (sel.id === p.id) + '">' + esc(p.vi) + ' <i lang="en">' + esc(p.en) + '</i></button></li>').join('');
    }
    function labelHTML() {
      const p = sel.id && model.parts(S).find((x) => x.id === sel.id);
      if (!p) return '<p class="ilab-hint">Chạm vào một bộ phận (hoặc chọn trong danh sách) để xem tên.</p>';
      return '<p class="m3-name"><b>' + esc(p.vi) + '</b><br><span lang="en">' + esc(p.en) + '</span> <button type="button" class="say ilab-say" data-say="' + esc(p.en) + '" aria-label="' + esc('Nghe: ' + p.en) + '">🔊</button></p>' +
        (p.info ? '<p class="m3-info">' + esc(p.info) + '</p>' : '');
    }
    function refreshSide() {
      const l = $('[data-lbl]', el); if (l) l.innerHTML = labelHTML();
      const u = $('[data-parts]', el); if (u) u.innerHTML = partsHTML();
      const x = $('[data-extra]', el); if (x && model.extraHTML) x.innerHTML = model.extraHTML(S);
    }
    function select(id) {
      sel.id = sel.id === id ? null : id;
      if (built && built.highlight) built.highlight(sel.id);
      if (mode === '2d') draw2D();
      refreshSide(); dirty = true;
    }

    /* ---------- 2D ---------- */
    function draw2D() { const v = $('[data-view]', el); if (v) v.innerHTML = model.svg2d(S, sel.id); }

    /* ---------- 3D ---------- */
    function start3D() {
      const view = $('[data-view]', el);
      view.innerHTML = '<p class="ilab-hint m3-load">Đang tải mô hình 3D…</p>';
      return loadThree().then((three) => {
        if (!el || mode !== '3d') return;
        T = three;
        scene = new T.Scene(); scene.background = new T.Color(0xf4f7ff);
        camera = new T.PerspectiveCamera(45, 1, 0.1, 200);
        renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        scene.add(new T.AmbientLight(0xffffff, 0.75));
        const dl = new T.DirectionalLight(0xffffff, 1.6); dl.position.set(4, 8, 6); scene.add(dl);
        built = model.build3d(T, S, { textSprite: (t, c) => textSprite(T, t, c) });
        scene.add(built.group);
        ray = new T.Raycaster();
        view.innerHTML = ''; view.appendChild(renderer.domElement);
        renderer.domElement.setAttribute('aria-hidden', 'true');
        resize(); bind3D(view);
        if (sel.id && built.highlight) built.highlight(sel.id);
        dirty = true; loop();
      }).catch(() => { if (!el) return; mode = '2d'; shell(); draw2D(); const n = $('.m3-note', el); if (n) n.insertAdjacentHTML('beforebegin', '<p class="ilab-warn">Máy này không tải được 3D, đang dùng bản 2D.</p>'); });
    }
    function resize() {
      if (!renderer) return;
      const v = $('[data-view]', el); const w = Math.max(200, v.clientWidth), h = Math.round(Math.min(420, Math.max(240, w * 0.7)));
      renderer.setSize(w, h, true); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true;
    }
    function placeCam() {
      const d = V.dist, cp = Math.cos(V.pitch);
      camera.position.set(d * cp * Math.sin(V.yaw), d * Math.sin(V.pitch), d * cp * Math.cos(V.yaw));
      camera.lookAt(0, 0, 0);
    }
    function bind3D(view) {
      const cv = renderer.domElement; let down = null, moved = 0, pinch = null;
      const pts = new Map();
      cv.style.touchAction = 'none';
      cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); down = [e.clientX, e.clientY]; moved = 0; if (pts.size === 2) { const a = [...pts.values()]; pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } });
      cv.addEventListener('pointermove', (e) => {
        if (!pts.has(e.pointerId)) return;
        const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2 && pinch) { const a = [...pts.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); V.dist = Math.min(30, Math.max(3, V.dist * pinch / d)); pinch = d; dirty = true; return; }
        const dx = e.clientX - prev[0], dy = e.clientY - prev[1]; moved += Math.abs(dx) + Math.abs(dy);
        V.yaw -= dx * 0.01; V.pitch = Math.max(-1.3, Math.min(1.3, V.pitch + dy * 0.01)); dirty = true; kick();
      });
      const up = (e) => {
        pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
        if (down && moved < 6) pick(e);
        down = null;
      };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); down = null; });
      cv.addEventListener('wheel', (e) => { e.preventDefault(); V.dist = Math.min(30, Math.max(3, V.dist * (e.deltaY > 0 ? 1.1 : 0.9))); dirty = true; kick(); }, { passive: false });
      view.addEventListener('keydown', (e) => {
        const k = e.key; let used = true;
        if (k === 'ArrowLeft') V.yaw += 0.15; else if (k === 'ArrowRight') V.yaw -= 0.15;
        else if (k === 'ArrowUp') V.pitch = Math.min(1.3, V.pitch + 0.12); else if (k === 'ArrowDown') V.pitch = Math.max(-1.3, V.pitch - 0.12);
        else if (k === '+' || k === '=') V.dist = Math.max(3, V.dist * 0.9); else if (k === '-') V.dist = Math.min(30, V.dist * 1.1);
        else used = false;
        if (used) { e.preventDefault(); e.stopPropagation(); dirty = true; kick(); }   /* không để phím mũi tên lật trang sách */
      });
      io = new IntersectionObserver((en) => { en.forEach((x) => { if (x.isIntersecting) kick(); }); });
      io.observe(view);
      onVis = () => { if (!document.hidden) kick(); };
      document.addEventListener('visibilitychange', onVis);
      window.addEventListener('resize', resize);
    }
    function pick(e) {
      const r = renderer.domElement.getBoundingClientRect();
      const m = new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(m, camera);
      const hit = ray.intersectObjects(built.pickables(), false).find((h) => h.object.userData.part);
      if (hit) select(hit.object.userData.part);
    }
    function kick() { if (!raf && renderer) { lastT = 0; raf = requestAnimationFrame(loop); } }
    function loop(now) {
      raf = 0;
      if (!renderer || !el) return;
      if (!renderer.domElement.isConnected) { api.destroy(); return; }                 /* trang sách đã vẽ lại: dọn bộ nhớ */
      const dt = lastT && now ? Math.min(0.1, (now - lastT) / 1000) : 0; lastT = now || 0;
      const anim = !reduce() && model.animating && model.animating(S);
      if (anim) { model.tick(S, dt); built.update(S); refreshLive(); dirty = true; }
      if (dirty) { placeCam(); renderer.render(scene, camera); dirty = false; frames++; }
      if (now) { if (!fpsT) fpsT = now; if (now - fpsT > 1000) { stats.fps = Math.round(frames * 1000 / (now - fpsT)); frames = 0; fpsT = now; } }
      if (anim || document.activeElement === $('[data-view]', el)) raf = requestAnimationFrame(loop);
    }
    function refreshLive() { if (model.live) model.live(S, el); }

    function setMode(m) {
      if (mode === '3d' && m !== '3d') free3D();
      mode = m; shell();
      if (m === '3d') start3D(); else { draw2D(); if (model.animating && model.animating(S) && !reduce()) tick2D(); }
      refreshLive();
    }
    let t2 = 0;
    function tick2D() {
      cancelAnimationFrame(t2); let last = 0;
      const step = (now) => {
        if (!el || mode !== '2d') return;
        if (!$('[data-view]', el) || !$('[data-view]', el).isConnected) { api.destroy(); return; }
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
        if (model.animating(S)) { model.tick(S, dt); draw2D(); refreshLive(); t2 = requestAnimationFrame(step); }
      };
      t2 = requestAnimationFrame(step);
    }
    function free3D() {
      cancelAnimationFrame(raf); raf = 0;
      if (io) io.disconnect(); io = null;
      if (onVis) document.removeEventListener('visibilitychange', onVis); onVis = null;
      window.removeEventListener('resize', resize);
      if (scene) scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        ms.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      });
      if (renderer) { renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); if (renderer.domElement) renderer.domElement.remove(); }
      renderer = null; scene = null; camera = null; built = null; stats.disposed = true;
    }

    const onClick = (e) => {
      const b = e.target.closest('[data-m],[data-part],[data-ma]'); if (!b || !el.contains(b)) return;
      if (b.dataset.part) { select(b.dataset.part); const nb = $('[data-part="' + b.dataset.part + '"]', el); if (nb) nb.focus(); return; }
      if (b.dataset.ma) { model.act(S, b.dataset.ma, sel, b); after(); return; }
      const m = b.dataset.m;
      if (m === 'reset-view') { V.yaw = model.view ? model.view.yaw : 0.5; V.pitch = model.view ? model.view.pitch : 0.25; V.dist = model.view ? model.view.dist : 8; dirty = true; kick(); }
      else if (m === 'layer') { S.layer = !S.layer; b.setAttribute('aria-pressed', String(S.layer)); after(); }
      else if (m === 'mode') { const to = mode === '3d' ? '2d' : '3d'; try { window.localStorage.setItem(PREF, to === '2d' ? '1' : '0'); } catch (er) { /* bỏ qua */ } setMode(to); const nb = $('[data-m="mode"]', el); if (nb) nb.focus(); }
      else if (m === 'close') { const host = el; api.destroy(); intro(host); }
    };
    function after() {
      if (built) { built.update(S, true); if (built.highlight) built.highlight(sel.id); }
      if (mode === '2d') draw2D();
      const c = $('[data-ctl]', el); if (c && model.controlsHTML) { const f = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.mk || document.activeElement.dataset.ma || document.activeElement.dataset.mx : null; c.innerHTML = model.controlsHTML(S); if (f) { const n = $('[data-mk="' + f + '"],[data-ma="' + f + '"],[data-mx="' + f + '"]', c); if (n) n.focus(); } }
      refreshSide(); refreshLive(); dirty = true; kick();
      if (mode === '2d' && model.animating && model.animating(S) && !reduce()) tick2D();
    }
    const onInput = (e) => {
      const t = e.target;
      if (t.dataset.mk) { model.set(S, t.dataset.mk, t.value); if (built) built.update(S, true); if (mode === '2d') draw2D(); refreshLive(); dirty = true; kick(); if (mode === '2d' && model.animating && model.animating(S) && !reduce()) tick2D(); }
    };
    const onChange = (e) => {
      const t = e.target;
      if (t.name === model.id + '-q') { Q.ans = t.value; shellKeep(); }
      else if (t.dataset.mx) { model.set(S, t.dataset.mx, t.value); after(); }
    };
    /* Vẽ lại khung câu hỏi mà không phá canvas 3D */
    function shellKeep() {
      const f = $('.m3-q', el); if (!f) return;
      const tmp = document.createElement('div');
      const save = el; el = tmp; shell(); el = save;
      f.outerHTML = $('.m3-q', tmp).outerHTML;
      const r = $('input[name="' + model.id + '-q"]:checked', el); if (r) r.focus();
    }

    const api = {
      mount(target, opts) {
        el = target;
        el.addEventListener('click', onClick); el.addEventListener('input', onInput); el.addEventListener('change', onChange);
        const want3d = opts && opts.mode ? opts.mode === '3d' : !pref2D();
        setMode(want3d && can3D() && !(lowMem() && !(opts && opts.mode)) ? '3d' : '2d');
        return api;
      },
      setLanguageLevel() { return 1; },                                               /* nhãn mô hình luôn song ngữ */
      getObservations() { return { id: model.id, mode, selected: sel.id, answer: Q.ans, correct: Q.ans == null ? null : Q.ans === model.question.answer, state: model.observe ? model.observe(S) : null }; },
      reset() { Object.assign(S, model.state()); sel.id = null; Q.ans = null; V.yaw = model.view ? model.view.yaw : 0.5; V.pitch = model.view ? model.view.pitch : 0.25; V.dist = model.view ? model.view.dist : 8; setMode(mode); return api; },
      destroy() {
        cancelAnimationFrame(t2);
        free3D();
        if (el) { el.removeEventListener('click', onClick); el.removeEventListener('input', onInput); el.removeEventListener('change', onChange); el.innerHTML = ''; }
        el = null;
      },
      stats() { return { fps: stats.fps, disposed: stats.disposed, mode, mem: renderer ? renderer.info.memory : null }; },
      _state: S
    };
    return api;
  }

  /* Thẻ mở đầu: chưa tải gì cho tới khi học sinh bấm (tiết kiệm dữ liệu và pin). */
  function intro(host) {
    const id = host.dataset.m3host, m = MODELS[id];
    host.innerHTML = '<div class="m3-intro"><p>' + esc(m.introVi) + '</p><div class="ilab-nav">' +
      (can3D() ? '<button type="button" class="btn btn--primary" data-open3="3d">🧊 Xem 3D</button>' : '') +
      '<button type="button" class="btn' + (can3D() ? '' : ' btn--primary') + '" data-open3="2d">Bản 2D</button></div>' +
      (can3D() ? '' : '<p class="ilab-hint">Máy này không chạy được 3D, dùng bản 2D có cùng nhãn và câu hỏi.</p>') + '</div>';
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-open3]'); if (!b) return;
    const host = b.closest('[data-m3host]'); if (!host) return;
    const id = host.dataset.m3host;
    if (running[id]) running[id].destroy();
    running[id] = create(MODELS[id]).mount(host, { mode: b.dataset.open3 });
  });
  window.addEventListener('hashchange', () => { Object.keys(running).forEach((k) => { const r = running[k]; if (r && r.stats().mode && !document.querySelector('[data-m3="' + k + '"]')) { r.destroy(); delete running[k]; } }); });

  /* ======================================================================
     MÔ HÌNH A — Bài 14: khung dây quay giữa hai cực nam châm
     ====================================================================== */
  const G = MC.gen;
  const genModel = {
    id: 'm3d-gen',
    aria: 'Mô hình máy phát điện: khung dây quay giữa hai cực nam châm.',
    introVi: 'Khung dây quay giữa hai cực nam châm sinh ra dòng điện. Đổi tốc độ quay và số vòng dây, xem đồ thị dòng điện theo góc quay.',
    note: 'Màu đỏ cực Bắc (N), xanh cực Nam (S) và các đường sức từ là cách vẽ quy ước. Khung dây vẽ phóng to so với nam châm. B = 0,2 T, diện tích khung 0,01 m², điện trở mạch 2 Ω là giá trị mô phỏng.',
    layerLabel: 'Tách nam châm',
    view: { yaw: 0.6, pitch: 0.35, dist: 9 },
    state: () => ({ N: 20, f: 0.5, theta: 0, layer: false, paused: false }),
    set(S, k, v) { const n = Number(v); if (k === 'N') S.N = Math.round(Math.min(100, Math.max(1, n))); if (k === 'f') S.f = Math.min(3, Math.max(0, n)); if (k === 'theta') S.theta = ((n % 360) + 360) % 360 * Math.PI / 180; },
    animating: (S) => S.f > 0 && !S.paused,
    act(S, a) { if (a === 'pause') S.paused = !S.paused; },
    tick(S, dt) { S.theta = (S.theta + 2 * Math.PI * S.f * dt) % (2 * Math.PI); },
    observe: (S) => ({ N: S.N, f: S.f, thetaDeg: Math.round(S.theta * 180 / Math.PI), i: G.current(S.N, S.f, S.theta) }),
    parts: () => [
      { id: 'mN', vi: 'Cực Bắc (N) của nam châm', en: 'North pole of the magnet' },
      { id: 'mS', vi: 'Cực Nam (S) của nam châm', en: 'South pole of the magnet' },
      { id: 'coil', vi: 'Khung dây dẫn', en: 'Coil of wire', info: 'Khung quay làm số đường sức xuyên qua khung thay đổi.' },
      { id: 'axle', vi: 'Trục quay', en: 'Axle' },
      { id: 'rings', vi: 'Vành khuyên', en: 'Slip rings' },
      { id: 'brush', vi: 'Thanh quét', en: 'Brushes' },
      { id: 'field', vi: 'Đường sức từ', en: 'Magnetic field lines' }
    ],
    controlsHTML(S) {
      return '<label class="stg__range"><span>Tốc độ quay: <output data-o="f">' + fmt(S.f, 1) + '</output> vòng/s</span><input type="range" min="0" max="3" step="0.1" value="' + S.f + '" data-mk="f"></label>' +
        '<label class="stg__range"><span>Số vòng dây N: <output data-o="N">' + S.N + '</output></span><input type="range" min="1" max="100" step="1" value="' + S.N + '" data-mk="N"></label>' +
        '<div class="ilab-nav"><button type="button" class="btn btn--sm" data-ma="pause" aria-pressed="' + !!S.paused + '">' + (S.paused ? '▶ Chạy tiếp' : '⏸ Dừng hình') + '</button></div>' +
        '<label class="stg__range"><span>Góc quay θ (khi dừng hình): <output data-o="t">' + Math.round(S.theta * 180 / Math.PI) + '°</output></span><input type="range" min="0" max="360" step="5" value="' + Math.round(S.theta * 180 / Math.PI) + '" data-mk="theta"' + (S.f > 0 && !S.paused ? ' disabled' : '') + '></label>' +
        '<p class="ilab-hint">Dừng hình để xem giá trị tức thời của dòng điện ở từng góc (khung vẫn coi như đang quay với tốc độ đã chọn).</p>';
    },
    extraHTML() { return '<div class="m3-graph" data-graph></div>'; },
    live(S, el) {
      const o = (k, v) => { const x = $('[data-o="' + k + '"]', el); if (x) x.textContent = v; };
      o('f', fmt(S.f, 1)); o('N', S.N); o('t', Math.round(S.theta * 180 / Math.PI) + '°');
      const th = $('[data-mk="theta"]', el); if (th) { const run = S.f > 0 && !S.paused; th.disabled = run; if (run) th.value = Math.round(S.theta * 180 / Math.PI); }
      const g = $('[data-graph]', el); if (g) g.innerHTML = genGraph(S);
    },
    question: {
      vi: 'Dòng điện bằng 0 khi mặt khung dây ở vị trí nào?', en: 'When is the current zero?',
      answer: 'perp',
      options: [{ id: 'perp', vi: 'Mặt khung vuông góc với đường sức từ (θ = 0°, 180°)' }, { id: 'para', vi: 'Mặt khung song song với đường sức từ (θ = 90°, 270°)' }, { id: 'never', vi: 'Không lúc nào bằng 0' }],
      why: 'Khi mặt khung vuông góc với đường sức, số đường sức qua khung lớn nhất nhưng đang ngừng thay đổi, nên dòng điện bằng 0. Qua vị trí đó, dòng điện đổi chiều.'
    },
    build3d(T, S, U) {
      const g = new T.Group(), pick = [];
      const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.1 });
      const tag = (o, id) => { o.userData.part = id; pick.push(o); return o; };
      const mN = tag(new T.Mesh(new T.BoxGeometry(1.2, 2.4, 2.4), mat(0xe0393e)), 'mN'); mN.position.x = -2.6;
      const mS = tag(new T.Mesh(new T.BoxGeometry(1.2, 2.4, 2.4), mat(0x1f6fd0)), 'mS'); mS.position.x = 2.6;
      const ln = U.textSprite('N', '#b3141a'); ln.position.set(-2.6, 1.6, 0); const ls = U.textSprite('S', '#17338f'); ls.position.set(2.6, 1.6, 0);
      g.add(mN, mS, ln, ls);
      /* đường sức từ: các đoạn thẳng nét đứt từ N sang S */
      const fl = new T.Group(), lm = new T.LineDashedMaterial({ color: 0x55658a, dashSize: 0.15, gapSize: 0.12 });
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const geo = new T.BufferGeometry().setFromPoints([new T.Vector3(-2, a * 0.7, b * 0.7), new T.Vector3(2, a * 0.7, b * 0.7)]); const l = new T.Line(geo, lm); l.computeLineDistances(); l.userData.part = 'field'; fl.add(l); }
      const arrow = tag(new T.Mesh(new T.ConeGeometry(0.12, 0.3, 12), mat(0x55658a)), 'field'); arrow.rotation.z = -Math.PI / 2; arrow.position.set(1.7, 1.05, 0);
      fl.add(arrow); g.add(fl);
      /* khung dây quay quanh trục y */
      const rot = new T.Group(), wire = mat(0xd08a2a), w = 1.6, h = 1.8, r = 0.07;
      const bar = (len, x, y, horiz) => { const m = tag(new T.Mesh(new T.CylinderGeometry(r, r, len, 10), wire), 'coil'); m.position.set(x, y, 0); if (horiz) m.rotation.z = Math.PI / 2; return m; };
      rot.add(bar(h, -w / 2, 0), bar(h, w / 2, 0), bar(w, 0, h / 2, true), bar(w, 0, -h / 2, true));
      g.add(rot);
      const ax = tag(new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 4.4, 8), mat(0x8d949c)), 'axle'); ax.position.y = -0.7; g.add(ax);
      const rings = new T.Group();
      [-1.6, -1.9].forEach((y) => { const t = tag(new T.Mesh(new T.TorusGeometry(0.22, 0.05, 8, 24), mat(0xb08d57)), 'rings'); t.rotation.x = Math.PI / 2; t.position.y = y; rings.add(t); });
      g.add(rings);
      const brushes = new T.Group();
      [-1.6, -1.9].forEach((y) => { const b = tag(new T.Mesh(new T.BoxGeometry(0.4, 0.1, 0.12), mat(0x3b3b3b)), 'brush'); b.position.set(0.42, y, 0); brushes.add(b); });
      g.add(brushes);
      const all = { mN, mS, coil: rot, axle: ax, rings, brush: brushes, field: fl };
      const base = new Map();
      return {
        group: g, pickables: () => pick,
        update(S2) {
          rot.rotation.y = S2.theta + Math.PI / 2;                        /* θ = 0: pháp tuyến khung song song đường sức (trục x) → mặt khung vuông góc đường sức */
          const off = S2.layer ? 1.4 : 0; mN.position.x = -2.6 - off; mS.position.x = 2.6 + off; ln.position.x = -2.6 - off; ls.position.x = 2.6 + off;
        },
        highlight(id) {
          pick.forEach((o) => { if (!o.material.emissive) return; if (!base.has(o)) base.set(o, o.material.emissive.getHex()); o.material.emissive.setHex(base.get(o)); });
          if (!id || !all[id]) return;
          all[id].traverse((o) => { if (o.material && o.material.emissive) { if (!base.has(o)) base.set(o, o.material.emissive.getHex()); o.material.emissive.setHex(0x335500); } });
        }
      };
    },
    svg2d(S, selId) {
      const c = (id) => (selId === id ? ' is-sel' : ''), th = S.theta, cx = 160, cy = 100, L = 46, ph = th + Math.PI / 2;   /* mặt khung vuông góc với pháp tuyến */
      const x1 = cx - L * Math.cos(ph), y1 = cy - L * Math.sin(ph), x2 = cx + L * Math.cos(ph), y2 = cy + L * Math.sin(ph);
      let lines = ''; for (let k = -2; k <= 2; k++) lines += '<line class="m2-field" x1="74" y1="' + (cy + k * 16) + '" x2="246" y2="' + (cy + k * 16) + '" data-part="field"/>';
      return '<svg class="m2" viewBox="0 0 320 200" role="img" aria-label="Hình 2D nhìn từ trên: khung dây quay giữa hai cực nam châm, góc ' + Math.round(th * 180 / Math.PI) + ' độ">' +
        '<rect class="m2-N' + c('mN') + '" x="20" y="50" width="54" height="100" rx="6" data-part="mN"/><text class="m2-t" x="47" y="106" text-anchor="middle">N</text>' +
        '<rect class="m2-S' + c('mS') + '" x="246" y="50" width="54" height="100" rx="6" data-part="mS"/><text class="m2-t" x="273" y="106" text-anchor="middle">S</text>' +
        lines + '<line class="m2-coil' + c('coil') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" data-part="coil"/>' +
        '<circle class="m2-axle' + c('axle') + '" cx="' + cx + '" cy="' + cy + '" r="5" data-part="axle"/>' +
        '<text class="m2-s" x="160" y="186" text-anchor="middle">θ = ' + Math.round(th * 180 / Math.PI) + '° (nhìn từ trên xuống)</text></svg>';
    }
  };
  function genGraph(S) {
    const W = 320, H = 150, L = 44, Rr = 10, T0 = 12, B = 28, pk = Math.max(1e-4, G.peak(S.N, Math.max(S.f, 0.1)));   /* trục tung theo i lớn nhất hiện tại */
    const sx = (d) => L + d / 360 * (W - L - Rr), sy = (i) => T0 + (H - B - T0) / 2 * (1 - i / pk);
    let d = '';
    for (let k = 0; k <= 72; k++) { const deg = k * 5, i = G.current(S.N, S.f || 0.0001, deg * Math.PI / 180) * (S.f ? 1 : 0); d += (k ? 'L' : 'M') + sx(deg).toFixed(1) + ' ' + sy(i).toFixed(1); }
    const deg = S.theta * 180 / Math.PI, cur = G.current(S.N, S.f, S.theta);
    let g = '<line class="ilab-axis" x1="' + L + '" y1="' + sy(0) + '" x2="' + (W - Rr) + '" y2="' + sy(0) + '"/><line class="ilab-axis" x1="' + L + '" y1="' + T0 + '" x2="' + L + '" y2="' + (H - B) + '"/>';
    [0, 90, 180, 270, 360].forEach((a) => { g += '<line class="ilab-g" x1="' + sx(a) + '" y1="' + T0 + '" x2="' + sx(a) + '" y2="' + (H - B) + '"/><text class="ilab-tick" x="' + sx(a) + '" y="' + (H - B + 13) + '" text-anchor="middle">' + a + '°</text>'; });
    g += '<text class="ilab-tick" x="' + (L - 4) + '" y="' + (T0 + 8) + '" text-anchor="end">' + fmt(pk * 1000, 0) + '</text><text class="ilab-tick" x="' + (L - 4) + '" y="' + (H - B) + '" text-anchor="end">−' + fmt(pk * 1000, 0) + '</text>';
    g += '<path class="ilab-fitc" d="' + d + '"/><circle class="ilab-pt" cx="' + sx(deg) + '" cy="' + sy(cur || 0) + '" r="6"/>';
    g += '<text class="ilab-axl" x="' + ((L + W) / 2) + '" y="' + (H - 2) + '" text-anchor="middle">góc quay θ</text><text class="ilab-axl" x="10" y="' + (T0 + 40) + '" transform="rotate(-90 10 ' + (T0 + 40) + ')">i (mA)</text>';
    return '<svg class="ilab-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Đồ thị dòng điện theo góc quay, hình sin; dòng điện bằng 0 ở 0° và 180°">' + g + '</svg>' +
      '<p class="m3-read" aria-live="off">i = ' + fmt((cur || 0) * 1000, 1) + ' mA · θ = ' + Math.round(deg) + '° · i lớn nhất ' + fmt(G.peak(S.N, S.f || 0) * 1000, 1) + ' mA</p>';
  }

  /* ======================================================================
     MÔ HÌNH B — Bài 23: lắp phân tử alkane
     ====================================================================== */
  const AK = MC.alkane;
  const WARN = { 'c-over': 'Carbon này đã đủ 4 liên kết, không gắn thêm được.', 'h-full': 'Hydrogen chỉ có 1 liên kết. Hãy chọn một nguyên tử carbon.', 'too-long': 'Bài này chỉ lắp tới propane (3 carbon).', branch: 'Chỉ lắp mạch thẳng.', invalid: 'Chọn một nguyên tử trước.' };
  const akModel = {
    id: 'm3d-alkane',
    aria: 'Mô hình lắp phân tử alkane: quả cầu đen là carbon, quả cầu trắng là hydrogen.',
    introVi: 'Lắp phân tử methane, ethane, propane. Mỗi carbon cần đúng 4 liên kết; góc giữa hai liên kết khoảng 109,5°.',
    note: 'Màu đen cho carbon, trắng cho hydrogen là màu quy ước. Quả cầu vẽ to hơn thật để dễ nhìn; độ dài liên kết theo tỉ lệ (C–C 1,54 Å, C–H 1,09 Å).',
    layerLabel: 'Ẩn H (xem mạch carbon)',
    view: { yaw: 0.4, pitch: 0.3, dist: 7 },
    state: () => ({ mol: AK.empty(), cur: 0, warn: '', layer: false, goal: 1 }),
    set(S, k, v) { if (k === 'goal') S.goal = Number(v) || 1; },
    act(S, a, sel) {
      const i = sel.id ? Number(String(sel.id).slice(1)) : 0;
      S.warn = '';
      if (a === 'addH' || a === 'addC') { const r = AK.add(S.mol, i, a === 'addH' ? 'H' : 'C'); if (r.ok) S.mol = r.mol; else S.warn = WARN[r.warn] || ''; }
      else if (a === 'del') { if (!sel.id || i === 0) S.warn = 'Chọn một nguyên tử H hoặc carbon ở đầu mạch để bỏ.'; else { const m = AK.remove(S.mol, i); if (m === S.mol) S.warn = 'Không bỏ được carbon ở giữa mạch.'; else { S.mol = m; sel.id = null; } } }
      else if (a === 'full') { S.mol = AK.full(S.goal); sel.id = null; }
      else if (a === 'clear') { S.mol = AK.empty(); sel.id = 'a0'; }
    },
    observe: (S) => AK.check(S.mol),
    parts(S) {
      let nC = 0, nH = 0;
      return S.mol.atoms.map((a, i) => ({ id: 'a' + i, vi: a.el === 'C' ? 'Carbon C' + (++nC) + ' (' + AK.degree(S.mol, i) + '/4 liên kết)' : 'Hydrogen H' + (++nH), en: a.el === 'C' ? 'carbon atom' : 'hydrogen atom', info: a.el === 'C' ? 'Carbon có hoá trị IV: tạo 4 liên kết.' : 'Hydrogen có hoá trị I: tạo 1 liên kết.' }));
    },
    controlsHTML(S) {
      const c = AK.check(S.mol);
      return '<label class="stg__sel"><span>Mục tiêu</span><select data-mx="goal">' + [1, 2, 3].map((n) => '<option value="' + n + '"' + (S.goal === n ? ' selected' : '') + '>' + AK.NAMES[n][0] + ' (' + AK.NAMES[n][2] + ')</option>').join('') + '</select></label>' +
        '<div class="ilab-nav"><button type="button" class="btn btn--sm" data-ma="addH">+ H</button><button type="button" class="btn btn--sm" data-ma="addC">+ C</button><button type="button" class="btn btn--sm" data-ma="del">Bỏ nguyên tử</button></div>' +
        '<div class="ilab-nav"><button type="button" class="btn btn--sm" data-ma="full">Lắp sẵn mục tiêu</button><button type="button" class="btn btn--sm" data-ma="clear">Làm lại</button></div>' +
        '<p class="m3-read" role="status"><b>' + c.formula.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]) + '</b>' + (c.name ? ' — ' + c.name[0] + ' ✓' + (c.n === S.goal ? ' Đúng mục tiêu!' : '') : '') + '</p>' +
        (S.warn ? '<p class="ilab-warn" role="alert">' + esc(S.warn) + '</p>' : '') +
        (c.under.length ? '<p class="ilab-warn">' + c.under.map((i) => 'Carbon C' + (AK.carbons(S.mol).indexOf(i) + 1) + ' mới có ' + AK.degree(S.mol, i) + ' liên kết, cần đủ 4.').join(' ') + '</p>' : '') +
        (c.complete ? '<p class="m3-read">Góc giữa hai liên kết quanh mỗi carbon ≈ ' + fmt(AK.bondAngle(), 1) + '°.</p>' : '') +
        '<p class="ilab-hint">Chọn một nguyên tử (chạm vào mô hình hoặc trong danh sách) rồi bấm + H hoặc + C.</p>';
    },
    question: {
      vi: 'Góc giữa hai liên kết C–H trong methane khoảng bao nhiêu?', en: 'What is the H–C–H angle in methane?',
      answer: 'a109', options: [{ id: 'a90', vi: '90°' }, { id: 'a109', vi: '109,5°' }, { id: 'a120', vi: '120°' }, { id: 'a180', vi: '180°' }],
      why: 'Bốn liên kết của carbon đẩy nhau ra xa nhất, hướng về bốn đỉnh của một tứ diện đều, nên góc giữa hai liên kết là khoảng 109,5°.'
    },
    build3d(T, S) {
      const g = new T.Group(); let pick = [], parts = {};
      const geoC = new T.SphereGeometry(0.42, 24, 16), geoH = new T.SphereGeometry(0.28, 20, 12), geoB = new T.CylinderGeometry(0.08, 0.08, 1, 10);
      const mC = () => new T.MeshStandardMaterial({ color: 0x2b2f38, roughness: 0.4 }), mH = () => new T.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 }), mB = new T.MeshStandardMaterial({ color: 0x9aa3ad });
      const inner = new T.Group(); g.add(inner);
      function rebuild(S2) {
        inner.children.slice().forEach((o) => { inner.remove(o); if (o.material && o.material !== mB) o.material.dispose(); });
        pick = []; parts = {};
        const P = AK.positions(S2.mol), cen = [0, 0, 0], k = 1.3;
        P.forEach((p) => p.forEach((x, i) => { cen[i] += x / P.length; }));
        const at = (p) => new T.Vector3((p[0] - cen[0]) * k, (p[1] - cen[1]) * k, (p[2] - cen[2]) * k);
        S2.mol.atoms.forEach((a, i) => {
          if (a.el === 'H' && S2.layer) return;
          const m = new T.Mesh(a.el === 'C' ? geoC : geoH, a.el === 'C' ? mC() : mH()); m.position.copy(at(P[i])); m.userData.part = 'a' + i; pick.push(m); parts['a' + i] = m; inner.add(m);
        });
        S2.mol.bonds.forEach((b) => {
          if (S2.layer && (S2.mol.atoms[b[0]].el === 'H' || S2.mol.atoms[b[1]].el === 'H')) return;
          const A = at(P[b[0]]), Bv = at(P[b[1]]), d = Bv.clone().sub(A), L = d.length();
          const c = new T.Mesh(geoB, mB); c.scale.set(1, L, 1); c.position.copy(A).add(d.multiplyScalar(0.5));
          c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), Bv.clone().sub(A).normalize()); inner.add(c);
        });
      }
      rebuild(S);
      return {
        group: g, pickables: () => pick,
        update(S2, structural) { if (structural) rebuild(S2); },
        highlight(id) { Object.keys(parts).forEach((k) => parts[k].material.emissive.setHex(k === id ? 0x2255ff : 0x000000)); }
      };
    },
    svg2d(S, selId) {
      const cs = AK.carbons(S.mol), sp = 70, x0 = 160 - (cs.length - 1) * sp / 2, y = 100;
      let s = '';
      cs.forEach((c, k) => {
        const x = x0 + k * sp;
        if (k) s += '<line class="m2-bond" x1="' + (x - sp + 14) + '" y1="' + y + '" x2="' + (x - 14) + '" y2="' + y + '"/>';
        const hs = S.mol.bonds.map((b) => (b[0] === c ? b[1] : b[1] === c ? b[0] : -1)).filter((o) => o >= 0 && S.mol.atoms[o].el === 'H');
        const slots = [[0, -1], [0, 1], [k === 0 ? -1 : null, 0], [k === cs.length - 1 ? 1 : null, 0]].filter((v) => v[0] !== null);
        hs.forEach((h, j) => { const v = slots[j] || [0.7, -0.7]; const hx = x + v[0] * 46, hy = y + v[1] * 46; if (!S.layer) s += '<line class="m2-bond" x1="' + (x + v[0] * 14) + '" y1="' + (y + v[1] * 14) + '" x2="' + (hx - v[0] * 10) + '" y2="' + (hy - v[1] * 10) + '"/><text class="m2-H' + (selId === 'a' + h ? ' is-sel' : '') + '" x="' + hx + '" y="' + (hy + 6) + '" text-anchor="middle" data-part="a' + h + '">H</text>'; });
        s += '<text class="m2-C' + (selId === 'a' + c ? ' is-sel' : '') + (AK.degree(S.mol, c) < 4 ? ' is-under' : '') + '" x="' + x + '" y="' + (y + 7) + '" text-anchor="middle" data-part="a' + c + '">C</text>';
      });
      return '<svg class="m2" viewBox="0 0 320 200" role="img" aria-label="Công thức cấu tạo 2D: ' + AK.check(S.mol).formula + '">' + s + '<text class="m2-s" x="160" y="190" text-anchor="middle">Công thức cấu tạo (2D không thể hiện góc 109,5°)</text></svg>';
    }
  };

  /* ======================================================================
     MÔ HÌNH C — Bài 38: DNA xoắn kép
     ====================================================================== */
  const DN = MC.dna, SEQ = 'ATGCGTACGTTA', HIDE = [2, 5, 7, 10];
  const BCOL = { A: 0xe0393e, T: 0xe1a800, G: 0x17a05d, C: 0x1f6fd0 }, BCSS = { A: '#e0393e', T: '#b88a00', G: '#17a05d', C: '#1f6fd0' };
  const dnaModel = {
    id: 'm3d-dna',
    aria: 'Mô hình DNA xoắn kép: hai mạch xoắn phải, ngược chiều, các cặp base A–T, G–C ở giữa.',
    introVi: 'Xoay chuỗi xoắn kép DNA, tách hai mạch và ghép base bổ sung A–T, G–C.',
    note: 'Mô hình không đúng tỉ lệ. Màu các base là màu quy ước. Mô hình 10 cặp base mỗi vòng xoắn, xoắn phải; không vẽ rãnh lớn, rãnh nhỏ. [CẦN GIÁO VIÊN DUYỆT]',
    layerLabel: 'Tách hai mạch',
    view: { yaw: 0.2, pitch: 0.1, dist: 19 },
    state: () => ({ layer: false, sep: 0, ans: HIDE.reduce((o, i) => { o[i] = ''; return o; }, {}), checked: false }),
    set(S, k, v) { if (/^b\d+$/.test(k)) { S.ans[Number(k.slice(1))] = v; S.checked = false; } },
    animating: (S) => Math.abs(S.sep - (S.layer ? 1.4 : 0)) > 0.01,
    tick(S, dt) { const t = S.layer ? 1.4 : 0; S.sep += Math.sign(t - S.sep) * Math.min(Math.abs(t - S.sep), dt * 2); },
    act(S, a) { if (a === 'check') S.checked = true; if (a === 'fill') { HIDE.forEach((i) => { S.ans[i] = DN.complement(SEQ[i]); }); S.checked = true; } },
    observe: (S) => { const got = SEQ.split('').map((b, i) => (HIDE.indexOf(i) >= 0 ? S.ans[i] || '-' : DN.complement(b))).join(''); return DN.grade(SEQ, got); },
    parts: () => [
      { id: 's1', vi: 'Mạch 1 (chiều 5′ → 3′ đi lên)', en: 'Strand 1 (5′ to 3′, going up)' },
      { id: 's2', vi: 'Mạch 2 (chiều 5′ → 3′ đi xuống)', en: 'Strand 2 (5′ to 3′, going down)', info: 'Hai mạch chạy ngược chiều nhau (đối song song).' },
      { id: 'A', vi: 'Base adenine (A)', en: 'Adenine (A)', info: 'A luôn ghép với T bằng 2 liên kết hydrogen.' },
      { id: 'T', vi: 'Base thymine (T)', en: 'Thymine (T)' },
      { id: 'G', vi: 'Base guanine (G)', en: 'Guanine (G)', info: 'G luôn ghép với C bằng 3 liên kết hydrogen.' },
      { id: 'C', vi: 'Base cytosine (C)', en: 'Cytosine (C)' },
      { id: 'hb', vi: 'Liên kết hydrogen giữa hai base', en: 'Hydrogen bonds between bases' }
    ],
    controlsHTML(S) {
      const r = S.checked ? dnaModel.observe(S) : null;
      const row = SEQ.split('').map((b, i) => '<span class="m3-bp"><b style="color:' + BCSS[b] + '">' + b + '</b>' +
        (HIDE.indexOf(i) >= 0 ? '<select data-mx="b' + i + '" aria-label="Base ghép với ' + b + ' ở vị trí ' + (i + 1) + '"' + (r && r.wrong.indexOf(i) >= 0 ? ' class="is-wrong"' : '') + '><option value="">?</option>' + 'ATGC'.split('').map((x) => '<option' + (S.ans[i] === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select>' : '<b style="color:' + BCSS[DN.complement(b)] + '">' + DN.complement(b) + '</b>') + '</span>').join('');
      return '<p class="ilab-cl">Ghép base bổ sung cho mạch 2</p><div class="m3-seq"><span class="m3-bp m3-bp--h"><small>5′</small><small>3′</small></span>' + row + '<span class="m3-bp m3-bp--h"><small>3′</small><small>5′</small></span></div>' +
        '<div class="ilab-nav"><button type="button" class="btn btn--sm btn--primary" data-ma="check">Kiểm tra</button><button type="button" class="btn btn--sm" data-ma="fill">Xem đáp án</button></div>' +
        (r ? '<p class="' + (r.ok ? 'm3-read' : 'ilab-warn') + '" role="status">' + (r.ok ? 'Đúng hết! A ghép T, G ghép C.' : 'Còn ' + r.wrong.length + ' vị trí chưa đúng (ô viền đỏ).') + '</p>' : '');
    },
    question: {
      vi: 'Hai mạch của phân tử DNA chạy theo chiều nào?', en: 'How do the two DNA strands run?',
      answer: 'anti', options: [{ id: 'anti', vi: 'Ngược chiều nhau: một mạch 5′→3′, mạch kia 3′→5′' }, { id: 'same', vi: 'Cùng chiều 5′→3′' }, { id: 'none', vi: 'Không có chiều' }],
      why: 'Hai mạch DNA đối song song: khi một mạch đi theo chiều 5′→3′ thì mạch bổ sung đi theo chiều ngược lại.'
    },
    build3d(T, S, U) {
      const g = new T.Group(), pick = [], by = {}, n = SEQ.length, sc = 1.1;
      const add = (o, id) => { o.userData.part = id; pick.push(o); (by[id] = by[id] || []).push(o); return o; };
      const s1 = new T.Group(), s2 = new T.Group(), bases = new T.Group(); g.add(s1, s2, bases);
      const zc = (n - 1) * DN.rise * sc * 3 / 2;
      /* (x, y, z) → (x, z, −y): phép QUAY quanh trục x (định thức +1) để trục xoắn dựng đứng mà vẫn giữ xoắn phải.
         (Đổi chỗ y và z mà không đổi dấu là phép đối xứng gương → thành xoắn trái: sai.) Chiều cao kéo giãn 3 lần cho dễ nhìn. */
      const P = (i, s, sep) => { const p = DN.pos(i, s, sep); return new T.Vector3(p[0] * sc, p[2] * sc * 3 - zc, -p[1] * sc); };
      const mats = { s1: new T.MeshStandardMaterial({ color: 0x55658a }), s2: new T.MeshStandardMaterial({ color: 0x8a6bd8 }) };
      const tubes = [1, 2].map((s) => { const tb = add(new T.Mesh(new T.BufferGeometry(), mats['s' + s]), 's' + s); (s === 1 ? s1 : s2).add(tb); return tb; });
      function backbones(sep) {
        tubes.forEach((tb, k) => {
          const s = k + 1, pts = []; for (let q = 0; q <= (n - 1) * 4; q++) pts.push(P(q / 4, s, sep));
          tb.geometry.dispose(); tb.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 96, 0.1, 8, false);
        });
      }
      const cyl = new T.CylinderGeometry(0.09, 0.09, 1, 8), bm = {};
      'ATGC'.split('').forEach((b) => { bm[b] = new T.MeshStandardMaterial({ color: BCOL[b] }); });
      const hbm = new T.MeshStandardMaterial({ color: 0xdddddd }), unk = new T.MeshStandardMaterial({ color: 0xc9ccd6 });
      const rungs = [];
      for (let i = 0; i < n; i++) {
        const b1 = SEQ[i], b2 = DN.complement(b1);
        const h1 = add(new T.Mesh(cyl, bm[b1]), b1), h2 = add(new T.Mesh(cyl, bm[b2]), b2), hb = add(new T.Mesh(new T.SphereGeometry(0.07, 8, 6), hbm), 'hb');
        bases.add(h1, h2, hb); rungs.push([i, h1, h2, hb]);
      }
      const labels = [['5′', 0, 1], ['3′', n - 1, 1], ['3′', 0, 2], ['5′', n - 1, 2]].map((x) => { const sp = U.textSprite(x[0], x[2] === 1 ? '#3b4a70' : '#5b3fd0'); bases.add(sp); return [sp, x[1], x[2]]; });
      const seg = (m, A, B) => { const d = B.clone().sub(A), L = d.length(); m.scale.set(1, Math.max(0.001, L), 1); m.position.copy(A).add(d.multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };
      function place(S2) {
        backbones(S2.sep);
        rungs.forEach(([i, h1, h2, hb]) => {
          const A = P(i, 1, S2.sep), B = P(i, 2, S2.sep), mid = A.clone().add(B).multiplyScalar(0.5);
          const gap = S2.sep > 0.05 ? 0.25 : 0, dir = B.clone().sub(A).normalize();
          seg(h1, A, mid.clone().sub(dir.clone().multiplyScalar(gap))); seg(h2, mid.clone().add(dir.clone().multiplyScalar(gap)), B); hb.position.copy(mid); hb.visible = S2.sep < 0.05;
          if (HIDE.indexOf(i) >= 0) { const a = S2.ans[i]; h2.material = a ? bm[a] : unk; h2.userData.part = a || 'hb'; }   /* ô học sinh chưa ghép: màu xám */
        });
        labels.forEach(([sp, i, s]) => { const p = P(i, s, S2.sep + 0.5); sp.position.set(p.x, p.y + (i ? 0.45 : -0.45), p.z); });
      }
      place(S);
      return {
        group: g, pickables: () => pick,
        update(S2) { place(S2); },
        highlight(id) { pick.forEach((o) => { if (o.material.emissive) o.material.emissive.setHex(0); }); if (id && by[id]) by[id].forEach((o) => o.material.emissive.setHex(0x444444)); }
      };
    },
    svg2d(S, selId) {
      const n = SEQ.length, dx = 24, x0 = 26, sep = S.layer ? 14 : 0, y1 = 40 - sep, y2 = 170 + sep;
      let s = '<text class="m2-s" x="8" y="' + (y1 - 6) + '">5′</text><text class="m2-s" x="' + (x0 + n * dx - 6) + '" y="' + (y1 - 6) + '">3′</text><text class="m2-s" x="8" y="' + (y2 + 16) + '">3′</text><text class="m2-s" x="' + (x0 + n * dx - 6) + '" y="' + (y2 + 16) + '">5′</text>';
      s += '<line class="m2-bb' + (selId === 's1' ? ' is-sel' : '') + '" x1="' + x0 + '" y1="' + y1 + '" x2="' + (x0 + (n - 1) * dx + 8) + '" y2="' + y1 + '" data-part="s1"/>';
      s += '<line class="m2-bb2' + (selId === 's2' ? ' is-sel' : '') + '" x1="' + x0 + '" y1="' + y2 + '" x2="' + (x0 + (n - 1) * dx + 8) + '" y2="' + y2 + '" data-part="s2"/>';
      SEQ.split('').forEach((b, i) => {
        const x = x0 + 4 + i * dx, c = DN.complement(b), ans = HIDE.indexOf(i) >= 0 ? S.ans[i] : c;
        s += '<rect x="' + (x - 4) + '" y="' + y1 + '" width="8" height="44" fill="' + BCSS[b] + '" data-part="' + b + '"/><text class="m2-b" x="' + x + '" y="' + (y1 + 58) + '" text-anchor="middle">' + b + '</text>';
        s += '<rect x="' + (x - 4) + '" y="' + (y2 - 44) + '" width="8" height="44" fill="' + (ans ? BCSS[ans] : '#ccd') + '" data-part="' + (ans || 'hb') + '"/><text class="m2-b" x="' + x + '" y="' + (y2 - 50) + '" text-anchor="middle">' + (ans || '?') + '</text>';
        if (!sep) s += '<line class="m2-hb" x1="' + x + '" y1="' + (y1 + 62) + '" x2="' + x + '" y2="' + (y2 - 64) + '"/>';
      });
      return '<svg class="m2" viewBox="0 0 330 216" role="img" aria-label="Hình 2D: thang DNA, hai mạch ngược chiều, các cặp base A–T, G–C">' + s + '<text class="m2-s" x="165" y="212" text-anchor="middle">Bản 2D duỗi thẳng (không thể hiện chiều xoắn phải)</text></svg>';
    }
  };

  const MODELS = { 'm3d-gen': genModel, 'm3d-alkane': akModel, 'm3d-dna': dnaModel };
  const LabSims = (window.LabSims = window.LabSims || {});
  const META = {
    'm3d-gen': ['Mô hình 3D: máy phát điện xoay chiều', 'Model: a simple AC generator'],
    'm3d-alkane': ['Mô hình 3D: lắp phân tử alkane', 'Model: building alkane molecules'],
    'm3d-dna': ['Mô hình 3D: DNA xoắn kép', 'Model: the DNA double helix']
  };
  Object.keys(MODELS).forEach((id) => {
    LabSims[id] = { fn: (body) => { body.dataset.m3host = id; intro(body); }, vi: META[id][0], en: META[id][1], intro: MODELS[id].introVi };
  });
  window.Model3D = { create, models: MODELS, running, can3D, loadThree };
})();
