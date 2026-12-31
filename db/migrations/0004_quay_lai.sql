-- QUAY LẠI trước 0004. Mất thông báo và yêu cầu giúp đỡ. Bài đã giao, bài làm, tài khoản không bị ảnh hưởng.
DROP TABLE IF EXISTS ev_notices;
DROP TABLE IF EXISTS ev_asks;
DROP TABLE IF EXISTS ev_prefs;
UPDATE ev_meta SET v = '3' WHERE k = 'luoc_do';
