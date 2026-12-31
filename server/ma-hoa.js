/* Băm, mã hoá và mã hai lớp. Chỉ dùng WebCrypto có sẵn của Cloudflare. */
const enc = new TextEncoder(), dec = new TextDecoder();
export const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
export const randHex = (n) => hex(rand(n));
export const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s); };
export const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const safeEq = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

async function hmac(hash, keyBytes, data) {
  const k = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}
/* Dấu vết có trộn PEPPER: dùng cho địa chỉ mạng, mã dự phòng, mật khẩu dùng một lần (đều ngẫu nhiên hoặc ngắn hạn). */
export const dau = async (env, s) => hex(await hmac('SHA-256', enc.encode(env.PEPPER), enc.encode(s)));

/* Mật khẩu người dùng tự đặt: PBKDF2-SHA256, 100 000 vòng (mức cao nhất Cloudflare cho phép), muối riêng, trộn PEPPER. */
export async function bamMatKhau(env, pw, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(await dau(env, pw)), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256));
}
/* Mật khẩu trên thẻ: 8 kí tự ngẫu nhiên, bỏ các chữ dễ nhầm (0 O 1 I L), chỉ dùng một lần. */
const AL = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export function maNgauNhien(n) { let s = ''; while (s.length < n) for (const x of rand(n)) if (x < 248 && s.length < n) s += AL[x % 31]; return s; }

async function khoaAes(secret, info) {
  const base = await crypto.subtle.importKey('raw', enc.encode(secret), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('eduverse'), info: enc.encode(info) }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function maHoa(secret, info, text, aad = '') {
  const iv = rand(12), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(aad) }, await khoaAes(secret, info), enc.encode(text)));
  return b64(iv) + '.' + b64(ct);
}
export async function giaiMa(secret, info, s, aad = '') {
  const [iv, ct] = String(s).split('.').map(unb64);
  return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(aad) }, await khoaAes(secret, info), ct));
}

/* ---------- Mã hai lớp (RFC 6238, 6 số, 30 giây) ---------- */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function base32(u8) { let bits = 0, v = 0, o = ''; for (const b of u8) { v = (v << 8) | b; bits += 8; while (bits >= 5) { o += B32[(v >>> (bits - 5)) & 31]; bits -= 5; } v &= (1 << bits) - 1; } if (bits) o += B32[(v << (5 - bits)) & 31]; return o; }
export function unbase32(s) { let bits = 0, v = 0; const o = []; for (const c of s) { v = (v << 5) | B32.indexOf(c); bits += 5; if (bits >= 8) { o.push((v >>> (bits - 8)) & 255); bits -= 8; } v &= (1 << bits) - 1; } return new Uint8Array(o); }
export async function maTotp(secret32, step) {
  const m = new Uint8Array(8); new DataView(m.buffer).setUint32(0, Math.floor(step / 4294967296)); new DataView(m.buffer).setUint32(4, step >>> 0);
  const h = await hmac('SHA-1', unbase32(secret32), m), o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1000000).padStart(6, '0');
}
/* Trả về bước thời gian khớp (chấp nhận lệch 30 giây), hoặc 0. */
export async function khopTotp(secret32, code, now, last) {
  const s = Math.floor(now / 30000); let ok = 0;
  for (const x of [s - 1, s, s + 1]) if (safeEq(await maTotp(secret32, x), code) && x > last) ok = x;
  return ok;
}
