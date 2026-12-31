/* "Nói để dịch": hàm thuần trong js/phien-dich.js, chạy với đúng thư viện câu của app. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from './_load.mjs';
const W = load(['js/phrases.js', 'js/data/cau-lop.js', 'js/speak-check.js', 'js/phien-dich.js', 'js/talk.js']), P = W.PhienDich, TV = W.Talk.thuVien();
const dich = (text, lang, vai, goi = 'cô') => P.tim(text, { lang, vai, goi }, TV), co = (t, l, v, m, g) => { const r = dich(t, l, v, g); assert.ok(r.ok, t); assert.equal(l === 'vi' ? r.en : r.vi, m, t); }, khong = (t, l, v) => { const r = dich(t, l, v); assert.equal(r.ok, false, t + ' → ' + r.en); };

test('bộ câu mục 11, nói tiếng Việt: đúng kết quả Đợt 1', () => {
  co('Các em mở sách trang hai mươi nhé.', 'vi', 'thay', 'Open your books to page 20.'); co('Em ngồi xuống đi.', 'vi', 'thay', 'Sit down, please.'); co('Em không hiểu ạ.', 'vi', 'em', "I don't understand.");
  khong('Đừng mở sách.', 'vi', 'thay'); khong('Hôm qua em bị ốm nên em chưa làm bài tập.', 'vi', 'em'); khong('Bạn Lan làm tốt lắm!', 'vi', 'thay'); co('Mấy giờ rồi ạ?', 'vi', 'em', 'What time is it?');
});
test('bộ câu mục 11, nói tiếng Anh: đúng kết quả Đợt 1', () => {
  co('May I go out?', 'en', 'em', 'Em xin phép ra ngoài ạ?'); co('Work in groups of four.', 'en', 'thay', 'Làm việc theo nhóm bốn người.'); co('I no understand.', 'en', 'em', 'Em chưa hiểu ạ.');
  co("Don't worry. You can do it!", 'en', 'thay', 'Các em đừng lo. Em làm được mà!'); co('Can you speak slowly, please?', 'en', 'em', 'Cô nói chậm giúp em được không ạ?'); co('Can you speak slowly, please?', 'en', 'em', 'Thầy nói chậm giúp em được không ạ?', 'thầy');
});
test('máy nghe không ghi dấu chấm vẫn tách được hai câu', () => { co("don't worry you can do it", 'en', 'thay', 'Các em đừng lo. Em làm được mà!'); });
test('số viết bằng chữ, 0–199', () => {
  const v = (s) => P.chuan('trang ' + s, 'vi'), e = (s) => P.chuan('page ' + s, 'en');
  for (const [s, n] of [['một', 1], ['mười', 10], ['mười lăm', 15], ['hai mươi', 20], ['hai mươi mốt', 21], ['hai mươi lăm', 25], ['ba mươi tư', 34], ['chín mươi chín', 99], ['một trăm', 100], ['một trăm linh năm', 105], ['một trăm lẻ một', 101], ['một trăm mười hai', 112], ['một trăm chín mươi chín', 199], ['153', 153]]) assert.equal(v(s), 'trang ' + n, s);
  for (const [s, n] of [['zero', 0], ['twelve', 12], ['twenty', 20], ['twenty-one', 21], ['one hundred', 100], ['one hundred and five', 105], ['a hundred ninety nine', 199]]) assert.equal(e(s), 'page ' + n, s);
  assert.equal(P.chuan('đáp án là số không', 'vi'), 'đáp án là số 0'); assert.equal(P.chuan('em không hiểu', 'vi'), 'em không hiểu');
});
test('thay số chỉ trong khoảng cho phép; số phải bằng nhau', () => {
  co('Mở sách ra trang 153', 'vi', 'thay', 'Open your books to page 153.'); co('Open your books to page fifteen', 'en', 'thay', 'Các em mở sách trang 15.'); co('The answer is seven.', 'en', 'em', 'Đáp án là 7 ạ.'); co('Các em có mười phút.', 'vi', 'thay', 'You have 10 minutes.'); co('Hãy nhìn hình ở trang hai mươi mốt', 'vi', 'thay', 'Look at the picture on page 21.');
  khong('Các em mở sách trang 500', 'vi', 'thay'); khong('So sánh ba số', 'vi', 'thay'); assert.ok(P.khacNghia('mở trang 10', 'mở trang 12', 'vi'));
});
test('phủ định và tên riêng: không nhận nhầm', () => {
  assert.ok(P.khacNghia('em hiểu', 'em không hiểu', 'vi')); assert.ok(P.khacNghia(P.chuan("don't open the window", 'en'), P.chuan('open the window', 'en'), 'en'));
  khong("Don't open your books to page 10", 'en', 'thay'); khong('Các em đừng mở sách trang 10', 'vi', 'thay'); khong('My name is Lan', 'en', 'em'); khong('Bạn Lan ngồi xuống', 'vi', 'thay');
});
test('từ đệm cuối câu, cách đặt dấu, viết tắt', () => {
  for (const s of ['Em chưa hiểu', 'em chưa hiểu ạ', 'Em chưa hiểu ạ!']) co(s, 'vi', 'em', "I don't understand."); co('Em khỏe ạ, em cảm ơn. Còn cô ạ?', 'vi', 'em', "I'm fine, thank you. And you?"); co('I do not understand', 'en', 'em', 'Em chưa hiểu ạ.'); co('Raise your hand', 'en', 'thay', 'Các em hãy giơ tay nhé.');
  assert.equal(P.chuan('Em chưa hiểu ạ', 'vi'), 'em chưa hiểu'); assert.notEqual(P.chuan('bạn', 'vi'), P.chuan('bàn', 'vi'));
});
test('câu có "em" chỉ khớp trong đúng vai', () => { khong('Em bị đau đầu ạ.', 'vi', 'thay'); co('Em bị đau đầu ạ.', 'vi', 'em', 'I have a headache.'); khong('Em ngồi xuống đi.', 'vi', 'em'); });
test('không câu nào hiện hay đọc ra dấu gạch chéo; bỏ câu còn chỗ trống', () => {
  for (const c of W.Talk.cauGoc()) for (const g of ['thầy', 'cô']) { if (/\.\.\./.test(c.en + c.vi)) continue; for (const l of ['en', 'vi']) { const r = dich(P.gach(l === 'en' ? c.en : c.vi, g), l, c.vai, g); assert.ok(r.ok, c.en); assert.ok(!/\//.test(r.en + r.vi), r.vi); assert.ok(!/\.\.\./.test(r.en + r.vi)); } }
  assert.equal(P.gach('Của thầy/cô/bạn đây ạ.', 'thầy'), 'Của thầy đây ạ.'); assert.equal(P.gach('Cô/thầy chào cả lớp!', 'thầy'), 'Thầy chào cả lớp!'); khong('Your homework is...', 'en', 'thay');
});
test('mọi "cách nói khác" trỏ tới câu có sẵn, đúng vai', () => {
  const G = new Set(W.Talk.cauGoc().map((c) => c.vai + '|' + c.en)); for (const r of W.CauLop.khac) { assert.ok(G.has(r[0] + '|' + r[3]), r[3]); for (const s of r[2].split('|')) { if (s.includes('#')) { assert.ok(W.CauLop.dien[r[3]], s); continue; } const k = dich(s, r[1], r[0]); assert.ok(k.ok, s); assert.equal(k.en, P.gach(r[3], 'cô'), s); } }
  for (const en of Object.keys(W.CauLop.dien)) assert.ok(G.has('em|' + en) || G.has('thay|' + en), en);
});
test('câu gần giống: tối đa ba, có sẵn trong thư viện', () => { const L = P.ganGiong('Hôm qua em bị ốm nên em chưa làm bài tập', { vai: 'em', lang: 'vi' }, W.Talk.search); assert.ok(L.length > 0 && L.length <= 3); assert.ok(L.every((x) => x.en && x.vi)); });
test('câu hai nghĩa: đưa cả hai để chọn; nói "đừng" thì không gợi ý câu bảo làm', () => { const r = dich('Em chào cô ạ.', 'vi', 'em'); assert.ok(r.ok && r.kia && r.kia.en !== r.en); const L = P.ganGiong('Đừng mở sách.', { vai: 'thay', lang: 'vi' }, W.Talk.search); assert.ok(L.every((x) => /đừng/i.test(x.vi))); });
test('chọn bản nghe khớp thư viện trong ba bản', () => { const r = P.chonNghe(['em không hiệu', 'em không hiểu', 'êm không hiểu'], { lang: 'vi', vai: 'em', goi: 'cô' }, TV); assert.equal(r.nghe, 'em không hiểu'); assert.ok(r.r.ok); });
test('thanh tốc độ: mức khởi điểm, nội suy, giới hạn', () => {
  assert.equal(P.rate(75, 'en'), 0.6); assert.equal(P.rate(100, 'en'), 0.75); assert.equal(P.rate(125, 'en'), 0.92); assert.ok(P.rate(90, 'en') > 0.6 && P.rate(90, 'en') < 0.75); assert.equal(P.rate(100, 'vi'), 0.9); assert.equal(P.rate(70, 'vi'), 0.7); assert.equal(P.rate(130, 'vi'), 1.1); assert.equal(P.rate(130, 'en', 1.4), 1.1);
  let t = 0; for (let x = 70; x <= 130; x += 5) { assert.ok(P.rate(x, 'en') > t); t = P.rate(x, 'en'); } assert.deepEqual([70, 85, 90, 110, 115, 130].map(P.vung), ['Chậm', 'Chậm', 'Vừa', 'Vừa', 'Nhanh', 'Nhanh']); assert.ok(P.chinh(1, 140, 100) < 1 && P.chinh(1, 70, 100) > 1);
});
test('chia cụm giữ nguyên chữ, không cụm nào lẻ một từ', () => {
  assert.deepEqual([...P.chiaCum('Read the question carefully, then write your answer.')], ['Read the question carefully,', 'then write your answer.']);
  for (const c of W.Talk.cauGoc()) { const L = P.chiaCum(c.en); assert.equal(L.join(' '), c.en.trim().replace(/\s+/g, ' ')); if (L.length > 1) assert.ok(L.every((x) => P.soTu(x) > 1 || /[.!?]$/.test(x)), L.join(' / ')); }
});
test('phụ đề: ước lượng tăng dần, đổi vị trí ký tự ra số từ', () => { const s = 'Open your books, then read.', u = P.uocLuong(s, 100, 'en'); assert.equal(u.tu.length, 5); u.tu.forEach((x, i) => i && assert.ok(x > u.tu[i - 1])); assert.ok(Math.abs(u.het - 3.1) < 0.2); assert.equal(P.tuThu(s, 0), 0); assert.equal(P.tuThu(s, 5), 1); assert.equal(P.tuThu(s, 17), 3); assert.equal(P.giau('Open'), 'O___'); assert.equal(P.giau('books.'), 'b___.'); assert.equal(P.giau('I'), 'I'); });
test('câu thường nói trong lớp, đủ cách gọi: dịch đúng, không nhầm sang câu khác', () => {
  for (const [v, t, m] of [['thay', 'Mời bạn ngồi xuống', 'Sit down, please.'], ['thay', 'Mở sách giáo khoa trang 10', 'Open your books to page 10.'], ['thay', 'Các bạn mở sách trang năm', 'Open your books to page 5.'], ['thay', 'Mời em đứng lên', 'Stand up, please.'], ['thay', 'Mời bạn lên bảng', 'Come to the board, please.'], ['thay', 'Đóng cửa lại', 'Close the door, please.'], ['thay', 'Bật quạt lên', 'Turn on the fan, please.'], ['thay', 'Các em làm bài tập 7', 'Do exercise 7.'], ['thay', 'Nộp bài đi các em', 'Hand in your work, please.'], ['thay', 'Đúng rồi', "That's correct."], ['em', 'Mời bạn ngồi xuống', 'Sit down, please.'], ['em', 'Cô ơi em xong rồi', "I've finished."], ['em', 'Em mượn bút', 'May I borrow a pen, please?']]) co(t, 'vi', v, m);
  khong('Mời bạn Lan ngồi xuống', 'vi', 'thay'); khong('Các em đừng ngồi xuống', 'vi', 'thay'); khong('Các em không đúng giờ', 'vi', 'thay'); khong('Em không ngồi xuống', 'vi', 'em');
});

test('chấm câu vừa đọc: phần trăm khớp số từ đúng, đánh dấu đúng từ sai', () => {
  const c = (en, ...n) => P.chamCau(en, n, W.SpeakCheck), CAU = 'Open your books to page 20.';
  let r = c(CAU, 'open your books to page 20'); assert.equal(r.pct, 100); assert.equal(r.dung, 6); assert.equal(r.sai + r.gan, 0);
  assert.equal(c(CAU, 'open your books to page twenty').pct, 100);
  r = c(CAU, 'open your box to page 20'); assert.equal(r.tu[2], 'sai'); assert.equal(r.sai, 1); assert.equal(r.pct, 83);
  r = c(CAU, 'open your book to page 20'); assert.equal(r.tu[2], 'gan'); assert.equal(r.pct, 92);
  r = c(CAU, 'hello'); assert.equal(r.pct, 0); assert.equal(r.sai, 6);
  r = c(CAU, ''); assert.equal(r.pct, 0); assert.equal(r.nghe, '');
  assert.equal(c(CAU, 'open the door', 'open your books to page 20').pct, 100);   /* lấy bản nghe khớp nhất */
  r = c('Don\'t worry.', 'don\'t worry'); assert.equal(r.pct, 100); assert.equal(c('...', 'a').pct, 0);
  assert.equal(c('It\'s time for a warm-up.', 'it\'s time for a warm up').pct, 100);
});
