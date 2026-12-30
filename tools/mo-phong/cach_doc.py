"""Cách đọc từ mượn và kí hiệu cho giọng máy tiếng Việt. Phụ đề trên màn hình vẫn giữ đúng chính tả.

Bảng dựa trên cách phiên âm trong tệp mẫu của giáo viên. Dòng nào đứng trước được thay trước,
nên cụm dài (RNA polymerase, CO₂) phải nằm trên cụm ngắn (RNA, CO). Tệp này không cần cài gì thêm.
"""
import re

PHAN_BIET_HOA = [   # kí hiệu: phải viết đúng chữ hoa mới thay
    (r'RNA polymerase', 'a rờ en a pô li mê ra'), (r'mRNA', 'em a rờ en a'), (r'tRNA', 'tê a rờ en a'), (r'RNA', 'a rờ en a'), (r'DNA', 'đê en a'),
    (r'CaCO₃', 'can xi các bô nát'), (r'CO₂', 'các bon đai ốc xai'), (r'[–-]?COOH', 'xê, ô, ô, hát'), (r'[–-]OH', 'ô hát'),
    (r'(?:[Kk]hí )?\bCO\b(?![₀-₉])', 'khí xê ô'),
    (r'\bx bình phương', 'ích bình phương'), (r'\bO\b', 'ô'),
]
KHONG_PHAN_BIET = [
    (r'carbon dioxide', 'các bon đai ốc xai'), (r'(?:khí )?carbon monoxide', 'khí các bon mô nô ốc xai'), (r'calcium carbonate', 'can xi các bô nát'),
    (r'ethylic alcohol', 'ê thi lích eo cô hon'), (r'acetic acid', 'a xê tích a xít'), (r'ethylene', 'ê thi lin'), (r'acid', 'a xít'),
    (r'hydrocarbon', 'hi đrô các bon'), (r'oxygen', 'ô xi gen'), (r'oxide', 'ốc xai'), (r'methane', 'mê tan'), (r'carbon', 'các bon'),
    (r'chromatid', 'crô ma tít'), (r'histone', 'hít tôn'), (r'cellulose', 'xen lu lốt'), (r'glucose', 'glu cốt'), (r'iodine', 'ai ô đin'),
    (r'enzyme', 'en zim'), (r'keratin', 'kê ra tin'), (r'polypeptide', 'pô li pép tít'), (r'protein', 'prô tê in'), (r'ribosome', 'ri bô xôm'),
    (r'nucleotide', 'nu clê ô tít'), (r'codon', 'cô đon'), (r'amino', 'a mi nô'), (r'\bgene\b', 'gen'), (r'diesel', 'đi ê zen'),
    (r'tua-bin', 'tua bin'), (r'đuy-ra', 'đuy ra'),
]


def co_tu_muon(chu):
    """Câu có thuật ngữ mượn hay kí hiệu không? Những câu này luôn cần người thật nghe lại."""
    return any(re.search(a, chu) for a, _ in PHAN_BIET_HOA) or any(re.search(a, chu, re.I) for a, _ in KHONG_PHAN_BIET)


def noi(chu):
    """Đổi câu trên màn hình thành câu để máy đọc."""
    def thay(b):
        return lambda m: b[0].upper() + b[1:] if m.start() == 0 else b
    for a, b in PHAN_BIET_HOA:
        chu = re.sub(a, thay(b), chu)
    for a, b in KHONG_PHAN_BIET:
        chu = re.sub(a, thay(b), chu, flags=re.I)
    return chu
