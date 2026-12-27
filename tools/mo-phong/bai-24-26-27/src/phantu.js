/* Dữ liệu phản ứng, tách khỏi giao diện để kiểm thử. Mốc 0–4: ethylene · nước đến gần · ethylic alcohol · oxygen đến gần · acetic acid và nước.
   BN: liên kết [a, b, bậc ở từng mốc]. Mô hình chỉ cho thấy chất đầu và chất cuối, không phải cơ chế phản ứng. */
export const BN=[['Ca','Cb',2,2,1,1,1],['Ca','H1',1,1,1,1,1],['Ca','H2',1,1,1,1,1],['Cb','H3',1,1,1,1,0],['Cb','H4',1,1,1,1,0],['Ow','Hx',1,1,1,1,1],['Ow','Hw',1,1,0,0,0],['Ca','Hw',0,0,1,1,1],['Cb','Ow',0,0,1,1,1],['Oc','Od',2,2,2,2,0],['Cb','Oc',0,0,0,0,2],['Od','H3',0,0,0,0,1],['Od','H4',0,0,0,0,1]];
export const EL={Ca:'C',Cb:'C',Ow:'O',Oc:'O',Od:'O'};
