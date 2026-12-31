-- QUAY LẠI trước 0002. Mất toàn bộ ý kiến duyệt câu hỏi; tài khoản và kết quả học không bị ảnh hưởng.
DROP TABLE IF EXISTS ev_reviews;
DROP TABLE IF EXISTS ev_reviewers;
UPDATE ev_meta SET v = '1' WHERE k = 'luoc_do';
