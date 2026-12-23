# Dựng lại bộ hình 3D

Hình trong `img/hinh/` được dựng bằng Blender 5.3 (gói Python `bpy`), không lấy từ kho hình nào.

    pip install bpy numpy scikit-image pillow
    python canh.py 512 44 linhvat xin-phep d-dien

Ảnh ra ở thư mục ghi trong `canh.py`. Hình cá heo: hàm `heo()` trong `lib.py` (màu, mắt, miệng, vây, nón, khăn, kính). Các cảnh: bảng `C`; dụng cụ môn học: bảng `D` trong `canh.py`.
