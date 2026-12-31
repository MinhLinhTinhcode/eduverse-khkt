-- EduVerse 2.7 · Thông báo trong tài khoản và yêu cầu giúp đỡ của học sinh. Chạy sau 0003. Chạy lại nhiều lần không hỏng. Quay lại: 0004_quay_lai.sql
CREATE TABLE IF NOT EXISTS ev_notices (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id  INTEGER NOT NULL,
  kind     TEXT    NOT NULL CHECK (kind IN ('moi','han','nx','nhac')),   -- bài mới, đổi hạn, nhận xét, lời nhắc
  ukey     TEXT    NOT NULL,                           -- mỗi sự kiện một khoá nên chạy lại không sinh trùng. Lời nhắc: nhac:<ngày> nên mỗi em tối đa một lời mỗi ngày
  assignment_id INTEGER,                               -- trống với lời nhắc gộp nhiều bài
  data     TEXT    NOT NULL DEFAULT '{}',
  made_at  INTEGER NOT NULL, show_at INTEGER NOT NULL, read_at INTEGER,
  UNIQUE (user_id, ukey)
);
CREATE INDEX IF NOT EXISTS ev_nt_a ON ev_notices (assignment_id);

CREATE TABLE IF NOT EXISTS ev_asks (                   -- em bấm nút xin giúp, lí do chọn từ danh sách có sẵn, không có chữ tự gõ
  assignment_id INTEGER NOT NULL, user_id INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('gio','hieu')), reason TEXT NOT NULL, at INTEGER NOT NULL, done_at INTEGER,
  PRIMARY KEY (assignment_id, user_id, kind)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS ev_ask_u ON ev_asks (user_id);

CREATE TABLE IF NOT EXISTS ev_prefs (user_id INTEGER PRIMARY KEY, auto_off INTEGER NOT NULL DEFAULT 0);   -- em tắt lời nhắc tự động
INSERT INTO ev_meta (k, v) VALUES ('luoc_do', '4') ON CONFLICT(k) DO UPDATE SET v = excluded.v;
