"""Làm bốn mẫu nghe thử cùng một đoạn của Bài 14 để chọn giọng: python3 tools/mo-phong/mau_giong.py <thư mục ra>

Với mỗi giọng, máy tự dò tốc độ để cả đoạn (tính cả chỗ nghỉ) vào nhịp mong muốn, đọc vài lần rồi giữ lần rõ nhất.
"""
import json
import os
import sys
from difflib import SequenceMatcher

import numpy as np

from cach_doc import noi
from giong import bo_nhip, cat_lang, do_nhip, doc_co_nhip, doc_viet, ghi_wav, mo_giong_viet, nghe_viet, rut_gon, tach_nhip, xuat_mp3

DOAN = [
    '[nhanh]Một hòn than đen sì… có thể thắp sáng cả căn phòng! | [cham]Bằng cách nào?',
    '[nhanh]Than cháy, nước sôi, hơi nước ào ra, đẩy tua-bin quay tít! | [thuong]Tua-bin kéo theo một khung dây, quay giữa hai cực nam châm.',
    '[thuong]Nhưng đây mới là điều kì lạ. | [nhanh]Khung vẫn quay, nam châm vẫn ở đó, vậy mà có lúc… || [cham]dòng điện bằng không!',
    '[thuong]Đèn tắt, rồi lại sáng. Vì sao thế? || Bí mật nằm ở số đường sức từ xuyên qua khung dây. | [cham]Số ấy thay đổi, trong khung mới có dòng điện.',
]
GIONG = [   # chữ cái, sid, tên trong bộ giọng, mô tả, nhịp mong muốn (âm tiết/giây, tính cả chỗ nghỉ)
    ('A', 6, 'M2', 'Nam trầm, lên xuống nhiều nhất', 4.8),
    ('B', 9, 'M5', 'Nam trầm, ấm và chắc', 4.5),
    ('C', 8, 'M4', 'Nam trung, ấm, gần gũi', 4.8),
    ('D', 2, 'F3', 'Nữ trầm: giọng đang dùng, đọc theo nhịp mới', 4.5),
]
CHU = ' || '.join(DOAN)


def doc_ro_nhat(tts, dich, sid, toc, lan=5):
    """Mỗi mảnh đọc vài lần, giữ lần máy nghe lại khớp nhất. Trả về âm thanh ghép, độ khớp từng mảnh, chữ máy nghe được."""
    ra, khop, nghe, sr = [], [], [], 24000
    for manh, he_so, nghi in tach_nhip(dich):
        tot = None
        for _ in range(lan):
            x, sr = doc_viet(tts, manh, sid, toc * he_so, 24)
            x = cat_lang(x, sr)
            ghi_wav(np.concatenate([np.zeros(sr // 4), x, np.zeros(sr // 4)]), sr, '/tmp/_manh.wav')   # chừa lặng để máy nghe đủ đầu và cuối
            h = nghe_viet('/tmp/_manh.wav')
            c = SequenceMatcher(None, rut_gon(manh), rut_gon(h), autojunk=False).ratio()
            if not tot or c > tot[0]:
                tot = (c, h, x)
            if c > 0.97:
                break
        khop.append(round(tot[0], 2))
        nghe.append(tot[1])
        ra += [tot[2], np.zeros(int(nghi * sr))]
    return np.concatenate(ra), khop, nghe


def main(ra):
    os.makedirs(ra, exist_ok=True)
    tts, bang, dich = mo_giong_viet(), [], noi(CHU)
    for chu_cai, sid, ten, mo_ta, muon in GIONG:
        toc = 1.35
        for _ in range(4):                                  # dò tốc độ: nhịp gần tỉ lệ thuận với tốc độ
            x, sr = doc_co_nhip(tts, dich, sid, toc, 8)
            nhip = do_nhip(x, sr, dich)[0]
            if abs(nhip - muon) < 0.08:
                break
            toc = min(1.7, toc * (muon / nhip) ** 1.15)
        x, khop, nghe = doc_ro_nhat(tts, dich, sid, toc)
        ghi_wav(x, sr, '/tmp/_mau.wav')
        xuat_mp3('/tmp/_mau.wav', f'{ra}/{chu_cai}.mp3', 96, am=True)
        ca_nghi, luc_doc = do_nhip(x, sr, dich)
        bang.append(dict(chu=chu_cai, ten=ten, mo_ta=mo_ta, toc_do=round(toc, 2), nhip=round(ca_nghi, 1), nhip_luc_doc=round(luc_doc, 1),
                         giay=round(len(x) / sr, 1), khop=khop, nghe_lai=nghe))
        print(bang[-1], flush=True)
    json.dump({'doan': bo_nhip(CHU), 'giong': bang}, open(f'{ra}/bang.json', 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main(sys.argv[1])
