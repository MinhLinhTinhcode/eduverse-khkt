# Dựng lại bộ hình 3D

Hình trong `img/hinh/` được dựng bằng Blender (gói Python `bpy`), không lấy từ kho hình nào.

    pip install bpy numpy scikit-image pillow
    python canh.py 560 40 linhvat xin-phep d-dien

Không ghi tên cảnh thì dựng đủ bộ linh vật (khoảng 12 phút). Ảnh ra ở thư mục `cuoi/`; tệp `.webp` chép vào `img/hinh/`.

- `bach_tuoc.py`: nhân vật bạch tuộc vàng (mắt, miệng, lông mày, tay, vây, khăn, kính).
- `canh.py`: bảng `C` là 24 cảnh, bảng `D` là dụng cụ môn học.
- `lib.py`: hàm dựng khối, vật liệu, ánh sáng dùng chung.
