"""Thu lời đọc tiếng Việt.

    python3 tools/mo-phong/thu_vi.py tat-ca              thu mọi câu mới hoặc đã đổi
    python3 tools/mo-phong/thu_vi.py bai-14 pred o0      thu lại đúng các câu này

Giọng và tốc độ nằm ở giong_viet.json (do người dùng chọn). Cách cài bộ giọng: GIONG_DOC.md.
Mỗi dòng trong loi.json: [khoá, lời đọc có dấu nhịp hoặc '', ngôn ngữ, phụ đề]. Phụ đề và lời đọc phải cùng chữ.
"""
import json
import os
import sys
from difflib import SequenceMatcher

import numpy as np

from cach_doc import co_tu_muon, noi
from giong import bo_nhip, cat_lang, do_nhip, doc_viet, ghi_wav, mo_giong_viet, nghe_viet, rut_gon, so_am_tiet, tach_nhip, xuat_mp3

GOC = os.path.dirname(os.path.abspath(__file__))
CHON = json.load(open(f'{GOC}/giong_viet.json'))        # {"sid": …, "ten": …, "toc_do": …, "am": …}
DU_RO = 0.97                                             # máy nghe lại khớp 97% thì dừng
GIAM_DAN = (1, 1, 0.94, 0.88, 0.82, 0.76)               # đọc chưa rõ thì lần sau chậm lại một chút
CAU_NGAN, CHAM_CAU_NGAN = 4, 0.8                         # mảnh từ 4 âm tiết trở xuống dễ bị nuốt chữ nên đọc chậm hơn


def doc_ro_nhat(tts, chu, tep_tam):
    """Đọc từng mảnh nhiều lần, giữ lần máy nghe lại khớp nhất rồi ghép theo nhịp."""
    ra, nghe, thap, sr = [], [], 1.0, 24000
    for manh, he_so, nghi in tach_nhip(chu):
        tot = None
        if so_am_tiet(manh) <= CAU_NGAN:
            he_so *= CHAM_CAU_NGAN
        for giam in GIAM_DAN:
            x, sr = doc_viet(tts, manh, CHON['sid'], CHON['toc_do'] * he_so * giam)
            x, lang = cat_lang(x, sr), np.zeros(sr // 4)
            ghi_wav(np.concatenate([lang, x, lang]), sr, tep_tam)
            h = nghe_viet(tep_tam)
            khop = SequenceMatcher(None, rut_gon(manh), rut_gon(h), autojunk=False).ratio()
            if not tot or khop > tot[0]:
                tot = (khop, h, x)
            if khop >= DU_RO:
                break
        thap = min(thap, tot[0])
        nghe.append(tot[1])
        ra += [tot[2], np.zeros(int(nghi * sr))]
    return np.concatenate(ra), sr, ' / '.join(nghe), thap


def main(bai, chi_thu):
    cac_bai = [d for d in sorted(os.listdir(GOC)) if d.startswith('bai-')] + ['chung'] if bai == 'tat-ca' else [bai]
    tts, tam = mo_giong_viet(), f'/tmp/_thu_{os.getpid()}.wav'
    for b in cac_bai:
        tep = f'{GOC}/{b}/am/bao_cao_vi.json'
        bao_cao = json.load(open(tep)) if os.path.exists(tep) else {}
        for khoa, loi, ngon_ngu, phu_de in json.load(open(f'{GOC}/{b}/loi.json')):
            if ngon_ngu != 'vi' or loi == 'mau' or (chi_thu and khoa not in chi_thu):
                continue
            doc = noi(loi or phu_de)
            cu = bao_cao.get(khoa, {})
            if not chi_thu and cu.get('doc') == doc and cu.get('giong') == CHON['ten'] and cu.get('toc_do') == CHON['toc_do']:
                continue
            x, sr, nghe, khop = doc_ro_nhat(tts, doc, tam)
            ghi_wav(x, sr, tam)
            xuat_mp3(tam, f'{GOC}/{b}/am/{khoa}.mp3', am=CHON['am'])
            bao_cao[khoa] = dict(doc=doc, giong=CHON['ten'], toc_do=CHON['toc_do'], nghe_lai=nghe, khop=round(khop, 2),
                                 nhip=round(do_nhip(x, sr, doc)[0], 1), can_nguoi_nghe=khop < 0.93 or co_tu_muon(phu_de))
            print(b, khoa, bao_cao[khoa]['khop'], bao_cao[khoa]['nhip'], '|', nghe, flush=True)
            json.dump(bao_cao, open(tep, 'w'), ensure_ascii=False, indent=1)
    if os.path.exists(tam):
        os.remove(tam)
    print('XONG', flush=True)


if __name__ == '__main__':
    main(sys.argv[1], set(sys.argv[2:]))
