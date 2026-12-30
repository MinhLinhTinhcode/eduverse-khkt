/* Gom một trang trong mo-phong/ thành MỘT tệp .html (nhúng sẵn thư viện, phông, tiếng) để giáo viên bấm đúp là mở, không cần mạng.
   Chỉ để gửi xem thử; bản trong app vẫn là các tệp tách rời. Chạy: node tools/mo-phong/mot-tep.mjs <thư mục ra> */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const G = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), M = path.join(G, 'mo-phong'), OUT = path.resolve(process.argv[2] || 'mot-tep'); fs.mkdirSync(OUT, { recursive: true });
const TEN = { 'bai-14': '1_tu-hon-than-den-ngon-den', 'bai-42': '2_chuoi-ngoc-su-song', 'bai-30': '3_hat-gao-va-chiec-non-la', 'bai-34': '5_giot-nuoc-lam-nen-hang-dong', 'bai-18-20': '7_vi-sao-hop-kim-cung-hon', 'bai-43': '8_nhiem-sac-the-chia-doi', 'bai-25': '9_mo-dau-duoi-day-bien', 'bai-17': '10_ben-trong-tua-bin-gio', 'bai-20': '11_lo-cao-luyen-gang', 'bai-24-26-27': '4_nai-chuoi-va-lo-giam', 'bai-38-39-40': '6_tu-gene-den-protein',
  'bai-3': '15_tau-luon-va-co-nang', 'bai-6': '18_tia-sang-trong-cap-quang', 'bai-7': '12_cau-vong-trong-giot-mua', 'bai-32': '13_tu-mu-cao-su-den-lop-xe', 'bai-35': '14_hanh-trinh-cua-carbon', 'bai-46': '16_khi-nhiem-sac-the-bi-dut', 
  'toan-31-32': '19_hinh-tru-hinh-non-hinh-cau', 'bai-31': '20_bi-mat-trong-qua-trung-luoc', 'toan-11-12': '22_do-ma-khong-can-treo', 'bai-21': '21_ruot-but-chi-va-kim-cuong', 'bai-16': '24_chuyen-di-cua-giot', 'toan-18': '23_ti-hon-va-chiec-cong-vom', 'bai-49': '28_chuyen-cua-buom-sam', 'bai-48': '17_cay-trong-bien-doi-gene', 'bai-22-23': '25_bon-canh-tay-cua-carbon', 'bai-28': '26_giot-dau-thanh-xa-phong', 'bai-5': '27_dong-xu-tang-hinh', 'bai-51': '29_tu-phan-tu-den-te-bao', 'bai-02': '30_nhat-bua-trong-lo-ren', 'bai-29': '31_chiec-guong-tu-duong-nho', 'bai-33': '32_kho-bau-duoi-chan-em', 'bai-4': '33_rong-roc-o-cong-truong', 'bai-44': '34_x-hay-y', 'bai-41': '35_mot-cap-chu-doi-khac', 'bai-45': '36_doi-ban-tren-nhiem-sac-the', 'bai-50': '37_vi-sao-huou-co-co-dai', 'bai-15': '38_mot-dong-dien-bon-tac-dung', 'bai-47': '39_bo-nhiem-sac-the-ke-chuyen', 'bai-1': '40_phong-thi-nghiem-cua-em' };
const b64 = (f, m) => 'data:' + m + ';base64,' + fs.readFileSync(f).toString('base64');
for (const [b, ten] of Object.entries(TEN)) {
  const D = path.join(M, b); let h = fs.readFileSync(path.join(D, 'index.html'), 'utf8'); const A = {};
  h = h.replace(/<link rel="stylesheet" href="([^"?]+)[^>]*>/g, (_, u) => { const f = path.join(D, u); return '<style>' + fs.readFileSync(f, 'utf8').replace(/url\(([^)]+\.woff2)\)/g, (_, w) => 'url(' + b64(path.join(path.dirname(f), w), 'font/woff2') + ')') + '</style>'; });
  for (const d of ['am', '../chung/am']) for (const f of fs.readdirSync(path.join(D, d))) A[d + '/' + f] = b64(path.join(D, d, f), 'audio/mpeg');
  if (fs.existsSync(path.join(D, 'anh'))) for (const f of fs.readdirSync(path.join(D, 'anh'))) A['anh/' + f] = b64(path.join(D, 'anh', f), 'image/webp');
  const ca = b64(path.join(G, 'img/hinh/chuc-mung.webp'), 'image/webp');
  h = h.replace(/<script src="([^"?]+)[^>]*><\/script>/g, (_, u) => { let s = fs.readFileSync(path.join(D, u), 'utf8').replaceAll('../../img/hinh/chuc-mung.webp', ca); return '<script>' + (u.includes('three') ? 'window.__TIENG=' + JSON.stringify(A) + ';' : '') + s.replace(/<\/script/g, '<\\/script') + '</script>'; });
  h = h.replace(/<a class="(bk|back)"([^>]*)>.*?<\/a>/, '<a class="$1"$2 style="display:none"></a>');
  const f = path.join(OUT, ten + '.html'); fs.writeFileSync(f, h); console.log(path.basename(f), (fs.statSync(f).size / 1048576).toFixed(2) + ' MB');
}
