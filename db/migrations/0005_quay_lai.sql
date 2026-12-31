-- QUAY LẠI trước 0005. Mất ngưỡng riêng của lớp và nhóm thầy cô tự chọn. Bài làm, tài khoản không bị ảnh hưởng.
DROP TABLE IF EXISTS ev_levels;
DROP TABLE IF EXISTS ev_groups;
UPDATE ev_meta SET v = '4' WHERE k = 'luoc_do';
