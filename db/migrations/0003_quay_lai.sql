-- QUAY LẠI trước 0003. Mất toàn bộ bài đã giao, bài làm và câu lấy điểm. Tài khoản và tiến độ tự học không bị ảnh hưởng.
DROP TABLE IF EXISTS ev_answers;
DROP TABLE IF EXISTS ev_attempts;
DROP TABLE IF EXISTS ev_targets;
DROP TABLE IF EXISTS ev_assignments;
DROP TABLE IF EXISTS ev_private_items;
UPDATE ev_meta SET v = '2' WHERE k = 'luoc_do';
