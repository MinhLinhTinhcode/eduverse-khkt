-- EduVerse 2.8 · Ngưỡng của lớp và nhóm do thầy cô chọn. Chạy sau 0004. Chạy lại nhiều lần không hỏng. Quay lại: 0005_quay_lai.sql
-- Kết quả năng lực KHÔNG được lưu: mỗi lần mở trang, máy chủ tính lại từ câu trả lời.
CREATE TABLE IF NOT EXISTS ev_levels (class_id INTEGER PRIMARY KEY, dat INTEGER NOT NULL, hinh INTEGER NOT NULL);   -- phần trăm: từ "dat" là Đạt, từ "hinh" là Đang hình thành
CREATE TABLE IF NOT EXISTS ev_groups (                 -- thầy cô đổi nhóm cho một em ở một yêu cầu cần đạt
  class_id INTEGER NOT NULL, user_id INTEGER NOT NULL, y TEXT NOT NULL,
  grp TEXT NOT NULL CHECK (grp IN ('bai','anh','san')), at INTEGER NOT NULL,
  PRIMARY KEY (class_id, user_id, y)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS ev_gr_u ON ev_groups (user_id);
INSERT INTO ev_meta (k, v) VALUES ('luoc_do', '5') ON CONFLICT(k) DO UPDATE SET v = excluded.v;
