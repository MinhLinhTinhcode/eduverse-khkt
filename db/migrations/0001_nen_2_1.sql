-- EduVerse 2.1 · Nền tài khoản, đồng ý, đồng bộ, nhật kí.
-- Chạy trên cơ sở dữ liệu D1 MỚI của nhà trường. Chạy lại nhiều lần không hỏng (IF NOT EXISTS).
-- Mọi bảng bắt đầu bằng ev_ nên không đụng tới bảng của bản cũ. Quay lại: 0001_quay_lai.sql
-- KHÔNG có cột nào chứa họ tên, ngày sinh, số điện thoại, email, ảnh, vị trí của học sinh.

CREATE TABLE IF NOT EXISTS ev_meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
INSERT OR IGNORE INTO ev_meta (k, v) VALUES ('luoc_do', '1');

CREATE TABLE IF NOT EXISTS ev_users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  username   TEXT    NOT NULL UNIQUE,                  -- học sinh 9a2-07, giáo viên gv-..., quản trị qt-...
  role       TEXT    NOT NULL CHECK (role IN ('hs','gv','qt')),
  label      TEXT,                                     -- cách gọi giáo viên trong app, ví dụ "Cô Mai"; học sinh luôn để trống
  class_id   INTEGER,                                  -- lớp của học sinh
  stt        INTEGER,                                  -- số thứ tự trong lớp
  pw_kind    TEXT    NOT NULL DEFAULT 'moi',           -- moi = mật khẩu dùng một lần trên thẻ, pb = mật khẩu đã đổi (PBKDF2)
  salt       TEXT    NOT NULL,
  pw_hash    TEXT    NOT NULL,
  pw_exp     INTEGER NOT NULL DEFAULT 0,               -- hạn của mật khẩu dùng một lần (ms)
  totp       TEXT,                                     -- khoá hai lớp, đã mã hoá
  totp_on    INTEGER NOT NULL DEFAULT 0,
  totp_step  INTEGER NOT NULL DEFAULT 0,               -- bước mã gần nhất đã dùng, chặn dùng lại
  consent    INTEGER NOT NULL DEFAULT 0,               -- 1 = đã có phiếu đồng ý của phụ huynh
  off        INTEGER NOT NULL DEFAULT 0,               -- 1 = tạm khoá
  created_at INTEGER NOT NULL,
  last_login INTEGER,
  CHECK (role <> 'hs' OR label IS NULL)
);
CREATE INDEX IF NOT EXISTS ev_users_lop ON ev_users (class_id, stt);

CREATE TABLE IF NOT EXISTS ev_recovery (user_id INTEGER NOT NULL, hash TEXT NOT NULL, PRIMARY KEY (user_id, hash)) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS ev_sessions (
  hash    TEXT PRIMARY KEY,                            -- SHA-256 của mã phiên
  sid     TEXT NOT NULL,                               -- mã ngắn để hiện và đăng xuất từng máy
  user_id INTEGER NOT NULL,
  stage   TEXT NOT NULL,                               -- du | doi | bat2 | cho2
  shared  INTEGER NOT NULL DEFAULT 0,
  device  TEXT NOT NULL DEFAULT '',                    -- chỉ loại máy, ví dụ "Chrome, Android"
  made_at INTEGER NOT NULL, seen_at INTEGER NOT NULL, exp INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ev_sessions_u ON ev_sessions (user_id);

CREATE TABLE IF NOT EXISTS ev_classes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  code       TEXT    NOT NULL UNIQUE,                  -- ví dụ 9A2
  keep_until INTEGER NOT NULL,                         -- quá ngày này thì ngừng nhận dữ liệu và nhắc xoá
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ev_class_teachers (class_id INTEGER NOT NULL, user_id INTEGER NOT NULL, PRIMARY KEY (class_id, user_id)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS ev_ct_u ON ev_class_teachers (user_id);

CREATE TABLE IF NOT EXISTS ev_consents (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,                            -- mã học sinh
  version TEXT    NOT NULL,                            -- phiên bản phiếu
  status  TEXT    NOT NULL CHECK (status IN ('dong-y','rut')),
  at      INTEGER NOT NULL,
  by_user INTEGER                                      -- giáo viên ghi nhận
);
CREATE INDEX IF NOT EXISTS ev_consents_u ON ev_consents (user_id, id);

CREATE TABLE IF NOT EXISTS ev_data (
  user_id INTEGER NOT NULL, key TEXT NOT NULL,
  value   TEXT,                                        -- NULL = đã xoá ở máy học sinh
  rev     INTEGER NOT NULL, op TEXT NOT NULL, at INTEGER NOT NULL,
  PRIMARY KEY (user_id, key)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS ev_ops (                    -- mã thay đổi đã nhận, để gửi lại không bị tính hai lần
  user_id INTEGER NOT NULL, op TEXT NOT NULL, rev INTEGER NOT NULL, at INTEGER NOT NULL,
  PRIMARY KEY (user_id, op)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS ev_requests (               -- yêu cầu xoá dữ liệu của học sinh, phụ huynh
  user_id INTEGER PRIMARY KEY, kind TEXT NOT NULL, at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ev_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, actor INTEGER, action TEXT NOT NULL, class_id INTEGER, target INTEGER, note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS ev_audit_at ON ev_audit (at);
CREATE TABLE IF NOT EXISTS ev_rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, reset_at INTEGER NOT NULL);
