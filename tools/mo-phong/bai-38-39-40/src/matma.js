/* Trình tự ví dụ (tự đặt, không phải gene keratin thật) và quy tắc bổ sung, tách khỏi giao diện để kiểm thử */
export const RNA='AUGGCUUGCAAAGGUUCUGAAUAA';                       // mRNA 5'→3', 8 codon, kết thúc bằng UAA
export const AA=['Met','Ala','Cys','Lys','Gly','Ser','Glu'];        // amino acid theo bảng mã di truyền (SGK Hình 40.1)
export const CO_={A:'T',U:'A',G:'C',C:'G'};                         // nucleotide trên mRNA → nucleotide trên mạch khuôn
export const CR={A:'U',U:'A',G:'C',C:'G'};                          // bổ sung giữa hai mạch RNA (codon – bộ ba đối mã)
export const TM=[...RNA].map((c)=>CO_[c]);                          // mạch khuôn của gene
