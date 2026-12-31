-- EduVerse 2.6 · Giao bài, theo dõi, chấm. Chạy sau 0002. Chạy lại nhiều lần không hỏng. Quay lại: 0003_quay_lai.sql
CREATE TABLE IF NOT EXISTS ev_assignments (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  class_id  INTEGER NOT NULL,
  by_user   INTEGER,                                   -- giáo viên giao
  lesson    TEXT    NOT NULL,                          -- mã bài trong app, ví dụ khtn9-bai11
  title     TEXT    NOT NULL,
  acts      TEXT    NOT NULL,                          -- JSON: các việc em tự ghi đã làm: sach, doc, tn, lam, noi
  kind      TEXT    NOT NULL DEFAULT '' CHECK (kind IN ('','lt','ld')),  -- lt = câu luyện tập công khai, ld = câu lấy điểm, '' = không có câu hỏi
  items     TEXT    NOT NULL DEFAULT '[]',             -- bản chụp câu hỏi lúc giao, có đáp án: KHÔNG gửi nguyên cho học sinh
  tries     INTEGER NOT NULL DEFAULT 1,
  open_at   INTEGER NOT NULL, due INTEGER NOT NULL,
  status    TEXT    NOT NULL CHECK (status IN ('nhap','giao','dong')),
  made_at   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ev_asg_c ON ev_assignments (class_id, due);

CREATE TABLE IF NOT EXISTS ev_targets (                -- bài giao cho em nào
  assignment_id INTEGER NOT NULL, user_id INTEGER NOT NULL,
  due     INTEGER,                                     -- hạn riêng khi được gia hạn
  acts    TEXT    NOT NULL DEFAULT '{}',               -- JSON: việc -> lúc em ghi đã làm
  note    TEXT    NOT NULL DEFAULT '', note_at INTEGER,  -- nhận xét của thầy cô
  PRIMARY KEY (assignment_id, user_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS ev_tg_u ON ev_targets (user_id);

CREATE TABLE IF NOT EXISTS ev_attempts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  assignment_id INTEGER NOT NULL, user_id INTEGER NOT NULL,
  n             INTEGER NOT NULL,                      -- lượt thứ mấy
  start_at      INTEGER NOT NULL, end_at INTEGER,      -- end_at trống = đang làm
  hoc INTEGER, hoc_max INTEGER, anh INTEGER, anh_max INTEGER,   -- điểm môn học và tiếng Anh, luôn tách riêng, máy chủ chấm
  UNIQUE (assignment_id, user_id, n)
);
CREATE INDEX IF NOT EXISTS ev_at_u ON ev_attempts (user_id);

CREATE TABLE IF NOT EXISTS ev_answers (
  attempt_id INTEGER NOT NULL, i INTEGER NOT NULL,     -- câu thứ mấy trong bản chụp
  vong       INTEGER NOT NULL,                         -- 1 = lần hỏi đầu, 2 = hỏi lại bằng tiếng Việt
  user_id    INTEGER NOT NULL, item TEXT NOT NULL, lang TEXT NOT NULL,
  pick INTEGER NOT NULL, ok INTEGER NOT NULL, at INTEGER NOT NULL,
  PRIMARY KEY (attempt_id, i, vong)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS ev_an_u ON ev_answers (user_id);

CREATE TABLE IF NOT EXISTS ev_private_items (          -- câu lấy điểm: chỉ có ở máy chủ, chỉ người soạn xem được
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, lesson TEXT NOT NULL,
  body TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('nhap','duyet')), at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ev_pi_u ON ev_private_items (user_id, lesson);
INSERT INTO ev_meta (k, v) VALUES ('luoc_do', '3') ON CONFLICT(k) DO UPDATE SET v = excluded.v;
