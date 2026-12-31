# Dựng lại bộ hình 3D

Hình trong `img/hinh/` được dựng bằng Blender (gói Python `bpy`), không lấy từ kho hình nào.

    pip install bpy numpy scikit-image pillow
    python canh.py 560 40 linhvat xin-phep d-dien

Không ghi tên cảnh thì dựng đủ bộ linh vật (khoảng 12 phút). Ảnh ra ở thư mục `cuoi/`; tệp `.webp` chép vào `img/hinh/`.

- `bach_tuoc.py`: nhân vật bạch tuộc vàng (mắt, miệng, lông mày, tay, vây, khăn, kính).
- `canh.py`: bảng `C` là 24 cảnh, bảng `D` là dụng cụ môn học.
- `lib.py`: hàm dựng khối, vật liệu, ánh sáng dùng chung.

## Linh vật cử động (`img/hinh/dong/`)

    python dong.py 640 28 linhvat chao        # hai hình to ở trang đầu
    python dong.py 400 26 trat-tu mo-sach     # các hình khác; _n1 _n2 là cảnh nhom, _e1 _e2 là em-nhom
    python ghep.py ../../img/hinh ../../img/hinh-goc

Mỗi cảnh dựng 5 tư thế và một lần chớp mắt (khoảng 11 giây một ảnh), `ghep.py` ghép thành `.webp` động và chỉnh khung ảnh tĩnh cho khớp, để lúc đổi hình không bị giật. Tham số thứ hai là bản sao ảnh tĩnh trước khi chỉnh khung; không chạy hai lần trên cùng một bộ ảnh tĩnh.

Hai hình ở trang đầu (`linhvat`, `chao`) có hoạt cảnh riêng: nhún, bật nhảy, vẫy tay, nháy mắt. Dựng bằng `python hero.py 640 28 linhvat chao` rồi `python ghephero.py ../../img/hinh`. Chạy sau `ghep.py`, vì `ghep.py` cũng ghi hai tên này.
