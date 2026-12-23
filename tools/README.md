# Công cụ build

1. Sửa CSS (phần viết tay đặt **trước** dòng `/* ===== CHẾ ĐỘ TỐI`), rồi sinh lại phần chế độ tối:
   `python3 tools/dark.py css/styles.css`
2. Gom mã: `npm i -D esbuild` (một lần), rồi
   `node tools/build.mjs . tools/index.template.html index.html`
   → tạo `js/eduverse.<hash>.js` mới và `index.html` trỏ tới nó. Xoá bundle cũ.
3. Kiểm thử: `npm test` (hàm tính toán, API) và `node tests/e2e-giai-doan-1.mjs` (giao diện, cần máy chủ thử).

Thêm tệp JS mới: thêm thẻ `<script src="js/...">` vào `tools/index.template.html`, không sửa `index.html` bằng tay.
