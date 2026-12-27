# Danh sách lời đọc → loi.json. Mỗi dòng: [khoá, chữ để đọc (nếu khác phụ đề), ngôn ngữ, phụ đề]
import json
V = '''v_mo1|Nải chuối chín toả ra khí ethylene.
v_mo2|Chuối ủ lên men thành ethylic alcohol, rồi thành giấm, có acetic acid.
v_mo3|Ba chất này đều có hai nguyên tử carbon.
v_dudoan|Giấm và cồn đều có chất gồm hai nguyên tử carbon. Theo em, vì sao chỉ giấm có vị chua?
v_qs1|Đây là phân tử ethylene. Em nhìn chỗ nối giữa hai nguyên tử carbon nhé.
v_qs2|Đây là phản ứng cộng. Nước cộng vào ethylene, nhờ acid và nhiệt độ. Em nhìn nhóm nguyên tử mới xuất hiện nhé.
v_qs3|Đây là lên men giấm. Ethylic alcohol tác dụng với oxygen, nhờ men giấm. Em nhìn đầu bên phải của phân tử nhé.
v_qs4|Ba phân tử đứng cạnh nhau. Em tìm điểm giống nhau nhé.
v_qs5|Ta cho giấy quỳ tím ẩm vào ba lọ. Em xem giấy nào đổi màu.
v_tongket|Cả ba chất đều có hai nguyên tử carbon. Chỉ acetic acid có nhóm COOH, nên có tính acid.|Cả ba chất đều có hai nguyên tử carbon. Chỉ acetic acid có nhóm xê ô ô hát, nên có tính acid.
v_giaithich|Bây giờ, em ghép thành câu tiếng Anh để giải thích nhé.
v_ketluan|Ba chất này đều có hai nguyên tử carbon. Cấu tạo phân tử khác nhau, nên tính chất khác nhau.
v_khampha|Bây giờ, em tự khám phá nhé. Em kéo thanh trượt, hoặc chạm vào mô hình.
v_excellent|Tuyệt vời!
v_welldone|Giỏi lắm!
v_greatjob|Làm tốt lắm!
v_sai|Chưa đúng rồi, em nhìn lại mô hình nhé.
h_1|Em đếm số thanh nối giữa hai quả cầu đen.
h_2|Em đếm số quả cầu đỏ vừa thêm vào.
h_3|Em đếm lại số thanh nối giữa hai carbon.
h_4|Em đếm số quả cầu đỏ ở cuối phân tử.
h_5|Ethylene không có quả cầu đỏ nào.
h_6|Em nhìn lọ nào có giấy màu đỏ.'''
E = '''p_excellent|Excellent!
p_welldone|Well done!
p_greatjob|Great job!
w_goodtry|Good try!
w_almost|Almost!
e_mo1|Ripe bananas.
e_mo2|Vinegar.
e_mo3|Two carbon atoms.
e_dudoan|What makes vinegar sour?
l_1|Ethylene.
l_2|Add water.
l_3|Add oxygen.
l_4|Three molecules.
l_5|Litmus test.
n_ethanol|Ethylic alcohol.
n_acetic|Acetic acid.
b_carbon|Carbon.
b_hydrogen|Hydrogen.
b_oxygen|Oxygen.
b_double|Double bond.
b_hydroxyl|Hydroxyl group.
b_carboxyl|Carboxyl group.
b_water|Water.
b_litmus|Litmus paper.
r_1|Two bonds join the carbon atoms.
r_2|The new group is a hydroxyl group.
r_3|One bond broke. One bond is left.
r_4|The end is now a carboxyl group.
r_5|Each molecule has two carbon atoms.
r_6|The carboxyl group makes it an acid.
e_cau|These three substances each have two carbon atoms. Their molecular structures are different, so they behave differently.'''
rows = []
for lang, T in (('vi', V), ('en', E)):
    for l in T.split('\n'):
        a = l.split('|'); rows.append([a[0], a[2] if len(a) > 2 else '', lang, a[1]])
json.dump(rows, open('loi.json', 'w'), ensure_ascii=False, indent=1)
