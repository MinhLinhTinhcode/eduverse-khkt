/* ==========================================================================
   PREFS — tuỳ chọn âm thanh và giọng đọc (dùng chung cho practice.js, fx.js, app.js, trang Cài đặt).
   Khoá localStorage (thêm mới, không đổi khoá cũ):
     sgk.sound      '0' = tắt hiệu ứng (khoá cũ, giữ nguyên định dạng)
     sgk.sfxkind    "soft" | "bell" | "game"     kiểu âm thanh hiệu ứng
     sgk.sfxvol     0–100                         âm lượng hiệu ứng (%)
     sgk.voiceName  tên giọng đọc tiếng Anh; "" = tự chọn giọng tốt nhất
     sgk.rateMul    0.5–1.5                       hệ số tốc độ đọc (1 = bình thường)
   ========================================================================== */
(function () {
  'use strict';
  const ls = window.localStorage;
  const getJ = (k, d) => { try { const v = ls.getItem('sgk.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const setJ = (k, v) => { try { ls.setItem('sgk.' + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const KINDS = {
    soft: { vi: 'Nhẹ nhàng', en: 'Soft', wave: 'sine' },
    bell: { vi: 'Chuông', en: 'Bell', wave: 'triangle' },
    game: { vi: 'Trò chơi', en: 'Game', wave: 'square' }
  };
  const P = {
    KINDS,
    soundOn() { try { return ls.getItem('sgk.sound') !== '0'; } catch (e) { return true; } },
    setSound(on) { try { ls.setItem('sgk.sound', on ? '1' : '0'); } catch (e) { /* bỏ qua */ } },
    kind() { const k = getJ('sfxkind', 'soft'); return KINDS[k] ? k : 'soft'; },
    setKind(k) { if (KINDS[k]) setJ('sfxkind', k); },
    wave(fallback) { const k = P.kind(); return k === 'soft' ? (fallback || 'sine') : KINDS[k].wave; },
    vol() { const v = Number(getJ('sfxvol', 70)); return isFinite(v) ? clamp(v, 0, 100) / 100 : 0.7; },
    setVol(pct) { setJ('sfxvol', clamp(Math.round(Number(pct) || 0), 0, 100)); },
    voiceName() { const v = getJ('voiceName', ''); return typeof v === 'string' ? v : ''; },
    setVoiceName(n) { setJ('voiceName', String(n || '')); },
    rateMul() { const r = Number(getJ('rateMul', 1)); return isFinite(r) ? clamp(r, 0.5, 1.5) : 1; },
    setRateMul(r) { setJ('rateMul', clamp(Math.round(Number(r) * 10) / 10 || 1, 0.5, 1.5)); },
    /* Phát một tiếng "đúng" theo tuỳ chọn hiện tại (dùng cho nút Nghe thử). */
    test() {
      if (!P.soundOn()) return false;
      try {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
        const c = new AC(), t = c.currentTime, v = 0.15 * P.vol() * 1.4;
        [660, 880].forEach((f, i) => {
          const o = c.createOscillator(), g = c.createGain();
          o.type = P.wave(); o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t + i * 0.1); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + i * 0.1 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.1 + 0.22);
          o.connect(g); g.connect(c.destination); o.start(t + i * 0.1); o.stop(t + i * 0.1 + 0.25);
        });
        window.setTimeout(() => c.close(), 800);
        return true;
      } catch (e) { return false; }
    }
  };
  window.Prefs = P;
})();
