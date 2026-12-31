-- EduVerse 2.2 · Duyệt câu hỏi. Chạy sau 0001. Chạy lại nhiều lần không hỏng. Quay lại: 0002_quay_lai.sql
CREATE TABLE IF NOT EXISTS ev_reviewers (            -- giáo viên được quản trị giao duyệt môn nào
  user_id INTEGER NOT NULL, mon TEXT NOT NULL, PRIMARY KEY (user_id, mon)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS ev_reviews (              -- ý kiến mới nhất cho từng câu; hash đổi khi câu bị sửa, khi đó phải duyệt lại
  item TEXT PRIMARY KEY, hash TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('duyet','tra')), note TEXT NOT NULL DEFAULT '', user_id INTEGER, at INTEGER NOT NULL
);
INSERT INTO ev_meta (k, v) VALUES ('luoc_do', '2') ON CONFLICT(k) DO UPDATE SET v = excluded.v;
