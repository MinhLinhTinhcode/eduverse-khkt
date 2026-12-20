-- EduVerse · Cơ sở dữ liệu SQLite trên Cloudflare D1
-- Chạy 1 lần:  npx wrangler d1 execute eduverse-db --remote --file=db/schema.sql
-- (D1 không cho BEGIN/COMMIT trong file, nên file chỉ gồm các lệnh đơn.)

-- ===== TÀI KHOẢN =====
CREATE TABLE IF NOT EXISTS users (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  username     TEXT    NOT NULL UNIQUE CHECK (length(username) BETWEEN 3 AND 20),
  name         TEXT    NOT NULL,
  role         TEXT    NOT NULL DEFAULT 'student' CHECK (role IN ('student','teacher')),
  avatar       TEXT,
  hue          INTEGER,
  plate        TEXT,
  frame        TEXT,
  last_seen    INTEGER,                     -- lần hoạt động gần nhất (ms), để hiện chấm online
  is_admin     INTEGER NOT NULL DEFAULT 0,   -- 1 = quản trị viên (tạo giáo viên, sửa tài khoản)
  salt         TEXT    NOT NULL,            -- muối ngẫu nhiên cho PIN
  pin_hash     TEXT    NOT NULL,            -- PBKDF2-SHA256, không lưu PIN rõ
  nick         TEXT,                        -- biệt danh hiện trên bảng xếp hạng
  xp           INTEGER NOT NULL DEFAULT 0,  -- sao chép từ sgk.prog để xếp hạng nhanh
  created_at   INTEGER NOT NULL,
  last_login   INTEGER,
  failed_n     INTEGER NOT NULL DEFAULT 0,  -- số lần sai PIN liên tiếp
  locked_until INTEGER NOT NULL DEFAULT 0   -- khoá tạm đến mốc này (ms)
);
CREATE INDEX IF NOT EXISTS idx_users_xp ON users (xp DESC);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,              -- SHA-256 của mã phiên (mã gốc chỉ nằm ở máy người dùng)
  user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_exp  ON sessions (expires_at);

-- ===== DỮ LIỆU HỌC CỦA TỪNG NGƯỜI (tiến độ, XP, thẻ ôn từ, nhiệm vụ, huy hiệu…) =====
-- Mỗi khoá "sgk.*" trong localStorage là một dòng.
CREATE TABLE IF NOT EXISTS user_data (
  user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  key        TEXT    NOT NULL,
  value      TEXT    NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, key)
) WITHOUT ROWID;

-- ===== NỘI DUNG BÀI HỌC =====
CREATE TABLE IF NOT EXISTS lessons (
  id         TEXT PRIMARY KEY,              -- ví dụ khtn9-bai12, tin9-bai1
  grade_id   INTEGER NOT NULL,
  subject    TEXT    NOT NULL,              -- ví dụ Khoa học tự nhiên 9
  subject_en TEXT,
  topic_vi   TEXT,
  topic_en   TEXT,
  slug       TEXT    NOT NULL,              -- bai-12
  number     TEXT,
  title_vi   TEXT    NOT NULL,
  title_en   TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  body_bytes INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_lessons_subject ON lessons (subject, sort_order);

-- Nội dung đầy đủ (JSON) cắt thành nhiều đoạn vì D1 giới hạn ~100 KB mỗi câu lệnh.
CREATE TABLE IF NOT EXISTS lesson_chunks (
  lesson_id TEXT    NOT NULL REFERENCES lessons (id) ON DELETE CASCADE,
  seq       INTEGER NOT NULL,
  body      TEXT    NOT NULL,
  PRIMARY KEY (lesson_id, seq)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS glossary (
  word  TEXT PRIMARY KEY,
  ipa   TEXT,
  pos   TEXT,
  vi    TEXT,
  ctx   TEXT,
  ex_en TEXT,
  ex_vi TEXT
);

-- Kết quả theo bài của từng người (server tự rút ra từ sgk.prog khi đồng bộ).
CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  lesson_id  TEXT    NOT NULL,
  best_json  TEXT    NOT NULL,              -- {"che-do": {"s":điểm,"t":tổng}, ...}
  best_pct   INTEGER NOT NULL DEFAULT 0,    -- % cao nhất trong các chế độ
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, lesson_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_lp_lesson ON lesson_progress (lesson_id);

-- ===== CUỘC THI THỜI GIAN THỰC =====
CREATE TABLE IF NOT EXISTS contests (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT    NOT NULL,
  creator_id INTEGER NOT NULL REFERENCES users (id),
  start_at   INTEGER NOT NULL,           -- giờ bắt đầu (ms)
  qsec       INTEGER NOT NULL,           -- số giây mỗi câu
  nq         INTEGER NOT NULL,           -- số câu
  questions  TEXT    NOT NULL,           -- JSON [{q, o:[...], a}] (đáp án a chỉ gửi sau khi hết giờ câu)
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS contest_players (
  contest_id INTEGER NOT NULL, user_id INTEGER NOT NULL, joined_at INTEGER NOT NULL,
  PRIMARY KEY (contest_id, user_id)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS contest_answers (
  contest_id INTEGER NOT NULL, user_id INTEGER NOT NULL, qi INTEGER NOT NULL,
  choice INTEGER NOT NULL, ok INTEGER NOT NULL, pts INTEGER NOT NULL, at INTEGER NOT NULL,
  PRIMARY KEY (contest_id, user_id, qi)   -- mỗi câu chỉ trả lời một lần
) WITHOUT ROWID;

-- ===== DIỄN ĐÀN =====
CREATE TABLE IF NOT EXISTS posts (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users (id),
  title      TEXT    NOT NULL,
  body       TEXT    NOT NULL,
  created_at INTEGER NOT NULL,
  last_at    INTEGER NOT NULL,
  ccount     INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_posts_last ON posts (last_at DESC);
CREATE TABLE IF NOT EXISTS comments (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id    INTEGER NOT NULL,
  user_id    INTEGER NOT NULL REFERENCES users (id),
  body       TEXT    NOT NULL,
  created_at INTEGER NOT NULL,
  likes      INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_comments_post ON comments (post_id, created_at);
CREATE TABLE IF NOT EXISTS comment_likes (
  comment_id INTEGER NOT NULL, user_id INTEGER NOT NULL, created_at INTEGER NOT NULL,
  PRIMARY KEY (comment_id, user_id)       -- mỗi người thích mỗi bình luận đúng 1 lần
) WITHOUT ROWID;

-- ===== HỌC LIỆU (giáo viên đăng, phân loại theo môn và lớp) =====
CREATE TABLE IF NOT EXISTS materials (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users (id),
  title      TEXT    NOT NULL,
  subject    TEXT    NOT NULL,           -- tin | toan | khtn | khac
  grade      INTEGER NOT NULL DEFAULT 0, -- 0 = chung, 6..9
  kind       TEXT    NOT NULL,           -- text | link
  body       TEXT    NOT NULL DEFAULT '',
  url        TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_materials_sg ON materials (subject, grade, updated_at DESC);

-- ===== BẠN BÈ, CHẶN, NHẮN TIN, BÁO CÁO =====
CREATE TABLE IF NOT EXISTS friendships (
  user_a INTEGER NOT NULL, user_b INTEGER NOT NULL,   -- luôn user_a < user_b
  status TEXT NOT NULL,                               -- pending | accepted
  requester INTEGER NOT NULL, created_at INTEGER NOT NULL,
  PRIMARY KEY (user_a, user_b)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS blocks (
  blocker INTEGER NOT NULL, blocked INTEGER NOT NULL, created_at INTEGER NOT NULL,
  PRIMARY KEY (blocker, blocked)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_a INTEGER NOT NULL, user_b INTEGER NOT NULL,   -- cuộc trò chuyện (user_a < user_b)
  sender INTEGER NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages (user_a, user_b, id);
CREATE TABLE IF NOT EXISTS dm_reads (
  user_id INTEGER NOT NULL, other_id INTEGER NOT NULL, last_read INTEGER NOT NULL,
  PRIMARY KEY (user_id, other_id)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reporter INTEGER NOT NULL, target INTEGER NOT NULL, msg_id INTEGER NOT NULL,
  snippet TEXT NOT NULL, reason TEXT, created_at INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0
);

-- ===== NHÓM HỌC, THÁCH ĐẤU, HUY HIỆU =====
ALTER TABLE contests ADD COLUMN kind TEXT NOT NULL DEFAULT 'open';   -- open | group | pvp
ALTER TABLE contests ADD COLUMN group_id INTEGER;
ALTER TABLE contests ADD COLUMN opp_id INTEGER;                      -- đối thủ (thách đấu 1-1)
ALTER TABLE contests ADD COLUMN acc INTEGER NOT NULL DEFAULT 0;      -- 1 = đối thủ đã nhận lời
ALTER TABLE contests ADD COLUMN done INTEGER NOT NULL DEFAULT 0;     -- 1 = đã trao huy hiệu
ALTER TABLE contests ADD COLUMN winner INTEGER;
CREATE TABLE IF NOT EXISTS groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, code TEXT NOT NULL UNIQUE,
  owner INTEGER NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS group_members (
  group_id INTEGER NOT NULL, user_id INTEGER NOT NULL, joined_at INTEGER NOT NULL,
  PRIMARY KEY (group_id, user_id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_gm_user ON group_members (user_id);
CREATE TABLE IF NOT EXISTS group_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, group_id INTEGER NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS badges (
  user_id INTEGER NOT NULL, code TEXT NOT NULL, earned_at INTEGER NOT NULL, ref INTEGER,
  PRIMARY KEY (user_id, code)
) WITHOUT ROWID;

ALTER TABLE groups ADD COLUMN kind TEXT NOT NULL DEFAULT 'class';
ALTER TABLE groups ADD COLUMN about TEXT NOT NULL DEFAULT '';
ALTER TABLE groups ADD COLUMN is_public INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS group_msgs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, group_id INTEGER NOT NULL, user_id INTEGER NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_gmsg ON group_msgs (group_id, id);
CREATE TABLE IF NOT EXISTS group_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT, group_id INTEGER NOT NULL, title TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', subject TEXT NOT NULL DEFAULT 'khac',
  questions TEXT NOT NULL, due_at INTEGER NOT NULL DEFAULT 0, created_by INTEGER NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_gtask ON group_tasks (group_id, created_at);
CREATE TABLE IF NOT EXISTS group_task_runs (
  task_id INTEGER NOT NULL, user_id INTEGER NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 1, at INTEGER NOT NULL,
  PRIMARY KEY (task_id, user_id)
) WITHOUT ROWID;

ALTER TABLE group_task_runs ADD COLUMN leaves INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS group_task_starts (
  task_id INTEGER NOT NULL, user_id INTEGER NOT NULL, start_at INTEGER NOT NULL, leaves INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (task_id, user_id)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS cheat_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, kind TEXT NOT NULL, ref TEXT NOT NULL DEFAULT '', why TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cheat_user ON cheat_events (user_id, at);
