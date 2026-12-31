/* ==========================================================================
   TOÁN 8 (TẬP MỘT) — CHƯƠNG I: ĐA THỨC   (bộ Kết nối tri thức với cuộc sống)
   --------------------------------------------------------------------------
     'toan8-bai1'   Bài 1. Đơn thức                          (SGK trang 5–10)
     'toan8-bai2'   Bài 2. Đa thức                           (SGK trang 11–14)
     'toan8-bai3'   Bài 3. Phép cộng, phép trừ đa thức       (SGK trang 15–16)
     'toan8-bai4'   Bài 4. Phép nhân đa thức                 (SGK trang 19–21)
     'toan8-bai5'   Bài 5. Phép chia đa thức cho đơn thức    (SGK trang 22–24)
     'toan8-ltc1'   Luyện tập chung                          (SGK trang 25–26)
     'toan8-btcc1'  Bài tập cuối chương I                    (SGK trang 27–28)

   Đối chiếu SGK ngày 23/12/2026 (bản 2.4). number trong pages chỉ là số thứ tự của app, không phải số trang SGK.
   Lời văn được biên soạn lại, không chép nguyên văn sách giáo khoa.
   Số liệu các ví dụ giữ để kiểm tra được kết quả. Quy ước viết giống
   file lesson-toan9-chuong-ii.js (T`...`, $...$, {term|key}, **đậm**).
   ========================================================================== */
(function () {
  'use strict';

  const D = (window.TEXTBOOK = window.TEXTBOOK || {});
  D.lessons = D.lessons || {};
  D.glossary = D.glossary || {};

  const T = String.raw;
  const g = (word, ipa, pos, vi, ctx, exEn, exVi) => ({ word, ipa, pos, vi, ctx, ex: { en: exEn, vi: exVi } });

  Object.assign(D.glossary, {
    monomial: g('monomial', '/mɒˈnəʊ.mi.əl/', 'n', 'đơn thức',
      'Trong Toán: Biểu thức đại số chỉ gồm một số, một biến, hoặc tích của các số và các biến, như 5, x, −3x²y.',
      '−3x²y is a monomial.', '−3x²y là một đơn thức.'),
    polynomial: g('polynomial', '/ˌpɒl.iˈnəʊ.mi.əl/', 'n', 'đa thức',
      'Trong Toán: Tổng của những đơn thức; mỗi đơn thức trong tổng là một hạng tử của đa thức.',
      'x² − 3x + 2 is a polynomial.', 'x² − 3x + 2 là một đa thức.'),
    term: g('term', '/tɜːm/', 'n', 'hạng tử',
      'Trong Toán: Mỗi đơn thức trong tổng làm nên một đa thức.',
      'The polynomial x² − 3x + 2 has three terms.', 'Đa thức x² − 3x + 2 có ba hạng tử.'),
    degree: g('degree', '/dɪˈɡriː/', 'n', 'bậc (của đơn thức, đa thức)',
      'Trong Toán: Với đơn thức, là tổng số mũ của các biến; với đa thức, là bậc lớn nhất của các hạng tử sau khi thu gọn.',
      'The degree of 5x²y is 3.', 'Bậc của 5x²y là 3.'),
    'like-terms': g('like terms', '/laɪk tɜːmz/', 'n', 'các hạng tử đồng dạng',
      'Trong Toán: Những đơn thức có cùng phần biến (khác nhau nhiều nhất ở hệ số), nên cộng trừ được với nhau.',
      '3x²y and −5x²y are like terms.', '3x²y và −5x²y là hai đơn thức đồng dạng.'),
    simplify: g('simplify', '/ˈsɪm.plɪ.faɪ/', 'v', 'thu gọn, rút gọn',
      'Trong Toán: Viết biểu thức gọn hơn bằng cách cộng trừ các số hạng đồng dạng.',
      'Simplify 2x + 3x to get 5x.', 'Thu gọn 2x + 3x ta được 5x.'),
    expand: g('expand', '/ɪkˈspænd/', 'v', 'khai triển, nhân phá ngoặc',
      'Trong Toán: Thực hiện phép nhân để bỏ dấu ngoặc, chẳng hạn x(x + 2) = x² + 2x.',
      'Expand x(x + 2).', 'Khai triển x(x + 2).'),
    exponent: g('exponent', '/ɪkˈspəʊ.nənt/', 'n', 'số mũ',
      'Trong Toán: Số viết nhỏ phía trên bên phải, cho biết số lần lấy thừa số; trong x³ số mũ là 3.',
      'In x³ the exponent is 3.', 'Trong x³ số mũ là 3.'),
    'distributive-law': g('distributive law', '/dɪˈstrɪb.jə.tɪv lɔː/', 'n', 'tính chất phân phối',
      'Trong Toán: a(b + c) = ab + ac; cơ sở của việc nhân đơn thức với đa thức.',
      'Use the distributive law to expand 2(x + 3).', 'Dùng tính chất phân phối để khai triển 2(x + 3).'),
    'constant-term': g('constant term', '/ˈkɒn.stənt tɜːm/', 'n', 'hạng tử tự do',
      'Trong Toán: Hạng tử chỉ là một số, không chứa biến; trong x² − 3x + 2 là số 2.',
      'The constant term of x² − 3x + 2 is 2.', 'Hạng tử tự do của x² − 3x + 2 là 2.'),
    'algebraic-expression': g('algebraic expression', '/ˌæl.dʒəˈbreɪ.ɪk ɪkˈspreʃ.ən/', 'n', 'biểu thức đại số',
      'Trong Toán: Biểu thức gồm số, chữ (biến) và các phép toán.',
      '2x + 5 is an algebraic expression.', '2x + 5 là một biểu thức đại số.'),
    'divisible-by': g('divisible by', '/dɪˈvɪz.ə.bəl baɪ/', 'adj', 'chia hết cho',
      'Trong Toán: A chia hết cho B khi thương của phép chia A : B là một đa thức (không có phần dư).',
      '6x² is divisible by 3x.', '6x² chia hết cho 3x.')
  });

  /* ------------------------------------------------------------------------
     Hàm dựng khối
     ------------------------------------------------------------------------ */
  const p = (vi, en, extra) => Object.assign({ t: 'p', vi, en }, extra);
  const h2 = (n, vi, en) => ({ t: 'h2', n, vi, en });
  const tip = (...items) => ({ t: 'tip', items });
  const key = (blocks, title) => ({ t: 'key', title, blocks });
  const steps = (items) => ({ t: 'steps', items });
  const st = (n, vi, en) => ({ label: { vi: 'Bước ' + n, en: 'Step ' + n }, vi, en });
  const ex = (no, body, solution) => ({ t: 'ex', kind: 'example', no, body, solution });
  const lt = (no, body) => ({ t: 'ex', kind: 'practice', no, body });
  const vd = (no, body) => ({ t: 'ex', kind: 'apply', no, body });
  const head = (kind, vi, en) => ({ t: 'head', kind, vi, en });
  const goals = (...items) => ({ t: 'goals', lead: { vi: 'Sau bài học này em sẽ:', en: 'After this lesson you will:' }, items });
  const bt = (no, vi, en) => p('**Câu ' + no + '.** ' + vi, '**Question ' + no + '.** ' + en);
  const it = (vi, en) => ({ vi, en });
  const Q = (id, vi, en, opts, answer, whyVi, whyEn) => ({ id, vi, en, options: opts.map((o) => ({ vi: o[0], en: o[1] })), answer, whyVi, whyEn });
  const O = (s) => [s, s]; /* đáp án là biểu thức, dùng chung hai thứ tiếng */
  const quiz = (items) => ({ t: 'quiz', title: { vi: 'Tự kiểm tra', en: 'Self-check' }, items });
  const summary = (items) => ({ t: 'summary', title: { vi: 'Tóm tắt bài học', en: 'Lesson summary' }, items });
  const vocab = (keys) => ({ t: 'vocab', title: { vi: 'Từ vựng trong bài', en: 'Words from this lesson' }, hint: 'Bấm vào từ để xem ví dụ, bấm loa để nghe.', keys });

  const topic = { label: 'Chương', labelEn: 'Chapter', number: 'I', vi: 'Đa thức', en: 'Polynomials' };
  const lesson = (id, number, vi, en, labels, pages) => {
    D.lessons[id] = { gradeId: 8, number, book: 'Toán 8', title: { vi, en }, topic, spreadLabels: labels, pages };
  };

  /* ========================================================================
     BÀI 1. ĐƠN THỨC
     ======================================================================== */
  lesson('toan8-bai1', '1', 'Đơn thức', 'Monomials', ['Khái niệm đơn thức, thu gọn, bậc', 'Đơn thức đồng dạng, cộng và trừ'], [
    { number: 6, blocks: [
      { t: 'banner' },
      goals(
        it(T`Nhận biết đơn thức, phần hệ số và phần biến.`, T`Recognise a {monomial}, its {coefficient} and its variable part.`),
        it(T`Thu gọn đơn thức và tìm bậc của đơn thức.`, T`{Simplify|simplify} a monomial and find its {degree}.`),
        it(T`Nhận biết đơn thức đồng dạng, cộng và trừ hai đơn thức đồng dạng.`, T`Recognise {like terms|like-terms}, then add and subtract them.`)
      ),
      p(T`Một hình chữ nhật có chiều dài $2x$ (cm) và chiều rộng $x$ (cm). Diện tích của nó là $2x\cdot x=2x^2$ (cm²). Biểu thức $2x^2$ gồm một số nhân với biến viết dưới dạng luỹ thừa. Những biểu thức như vậy gọi là gì?`,
        T`A rectangle has length $2x$ cm and width $x$ cm. Its area is $2x\cdot x=2x^2$ cm². The expression $2x^2$ is a number times a variable written as a power. What do we call expressions like this?`),
      h2('1', 'Đơn thức', 'Monomials'),
      key([
        p(T`**Đơn thức** là biểu thức đại số chỉ gồm một số, hoặc một biến, hoặc một tích của các số và các biến.`,
          T`A **{monomial}** is an {algebraic expression|algebraic-expression} made of a single number, or a single variable, or a product of numbers and variables.`)
      ], { vi: 'Khái niệm đơn thức', en: 'What a monomial is' }),
      p(T`Chẳng hạn $5$, $x$, $-3x^2y$, $\frac{2}{3}xy^3$ là các đơn thức. Còn $x+1$ (là tổng) hay $\frac{2}{x}$ (biến nằm ở mẫu) thì không phải đơn thức.`,
        T`For example $5$, $x$, $-3x^2y$, $\frac{2}{3}xy^3$ are monomials. But $x+1$ (a sum) and $\frac{2}{x}$ (a variable in the denominator) are not.`),
      ex(1, [p(T`Trong các biểu thức sau, biểu thức nào là đơn thức? a) $5x^2y$; b) $x+1$; c) $-7$; d) $\frac{2}{x}$.`, T`Which of these are monomials? a) $5x^2y$; b) $x+1$; c) $-7$; d) $\frac{2}{x}$.`)],
        [p(T`a) và c) là đơn thức. b) là tổng của hai đơn thức; d) có biến ở mẫu nên không phải đơn thức.`, T`a) and c) are monomials. b) is a sum of two monomials; d) has a variable in the denominator, so it is not a monomial.`)]),
      lt(1, [p(T`Trong các biểu thức $3xy$, $x-y$, $0$, $\frac{x}{3}$, $\sqrt{x}$, biểu thức nào là đơn thức?`, T`Which of $3xy$, $x-y$, $0$, $\frac{x}{3}$, $\sqrt{x}$ are monomials?`)])
    ] },
    { number: 7, blocks: [
      h2('2', 'Thu gọn đơn thức, bậc của đơn thức', 'Simplifying and the degree of a monomial'),
      p(T`Một đơn thức đã **thu gọn** khi nó gồm một số (gọi là **hệ số**) nhân với các biến, mỗi biến chỉ xuất hiện một lần và viết dưới dạng luỹ thừa. Chẳng hạn $-6x^3y$ có hệ số $-6$, phần biến $x^3y$.`,
        T`A monomial is **simplified** when it is one number (the **{coefficient}**) times variables, each variable appearing once as a power. For instance $-6x^3y$ has coefficient $-6$ and variable part $x^3y$.`),
      key([
        p(T`**Bậc của đơn thức** (có hệ số khác 0, đã thu gọn) là tổng các số mũ của tất cả các biến trong đơn thức. Số thực khác 0 là đơn thức bậc 0. Số 0 cũng là đơn thức nhưng không có bậc.`,
          T`The **{degree}** of a simplified monomial with non-zero coefficient is the sum of the {exponents|exponent} of all its variables. A non-zero number is a monomial of degree 0. The number 0 is also a monomial, but it has no degree.`)
      ], { vi: 'Bậc của đơn thức', en: 'Degree of a monomial' }),
      ex(2, [p(T`Thu gọn đơn thức $2x\cdot(-3)\cdot x^2\cdot y$, rồi chỉ ra hệ số, phần biến và bậc.`, T`{Simplify} $2x\cdot(-3)\cdot x^2\cdot y$, then give its coefficient, variable part and degree.`)],
        [p(T`Nhân các số: $2\cdot(-3)=-6$. Nhân các biến: $x\cdot x^2=x^3$. Vậy đơn thức là $-6x^3y$, hệ số $-6$, phần biến $x^3y$, bậc $3+1=4$.`,
          T`Multiply the numbers: $2\cdot(-3)=-6$. Multiply the variables: $x\cdot x^2=x^3$. So the monomial is $-6x^3y$ with coefficient $-6$, variable part $x^3y$ and degree $3+1=4$.`)]),
      ex(3, [p(T`Tính giá trị của $4x^2y$ tại $x=-1$, $y=3$.`, T`Find the value of $4x^2y$ at $x=-1$, $y=3$.`)],
        [p(T`Thay vào: $4\cdot(-1)^2\cdot 3=4\cdot 1\cdot 3=12$.`, T`{Substitute|substitute}: $4\cdot(-1)^2\cdot 3=4\cdot 1\cdot 3=12$.`)]),
      lt(2, [p(T`Thu gọn rồi tìm bậc của $\frac{1}{2}x\cdot 4y\cdot x^2$.`, T`{Simplify} and find the degree of $\frac{1}{2}x\cdot 4y\cdot x^2$.`)])
    ] },
    { number: 8, blocks: [
      h2('3', 'Đơn thức đồng dạng', 'Like terms'),
      key([
        p(T`Hai đơn thức khác 0 là **đồng dạng** nếu chúng có cùng phần biến. Muốn **cộng (trừ)** các đơn thức đồng dạng, ta cộng (trừ) các hệ số và giữ nguyên phần biến.`,
          T`Two non-zero monomials are **{like terms|like-terms}** when they have the same variable part. To **add (subtract)** like terms, add (subtract) the coefficients and keep the variable part.`)
      ], { vi: 'Đơn thức đồng dạng', en: 'Like terms' }),
      ex(4, [p(T`Trong các cặp sau, cặp nào đồng dạng? a) $3x^2y$ và $-5x^2y$; b) $2xy^2$ và $2x^2y$. Tính $3x^2y+(-5x^2y)$.`, T`Which pairs are like terms? a) $3x^2y$ and $-5x^2y$; b) $2xy^2$ and $2x^2y$. Compute $3x^2y+(-5x^2y)$.`)],
        [p(T`a) đồng dạng (cùng phần biến $x^2y$); b) không (phần biến $xy^2$ khác $x^2y$). $3x^2y+(-5x^2y)=(3-5)x^2y=-2x^2y$.`,
          T`a) are like terms (same variable part $x^2y$); b) are not ($xy^2$ differs from $x^2y$). $3x^2y+(-5x^2y)=(3-5)x^2y=-2x^2y$.`)]),
      lt(3, [p(T`Tính $7xy^2-2xy^2+xy^2$.`, T`Compute $7xy^2-2xy^2+xy^2$.`)])
    ] },
    { number: 9, blocks: [
      ex(5, [p(T`Hai đơn thức $x^2y^3$ và $x^3y^2$ có cùng bậc. Chúng có đồng dạng không?`, T`The monomials $x^2y^3$ and $x^3y^2$ have the same degree. Are they like terms?`)],
        [p(T`Cả hai có bậc $5$, nhưng phần biến khác nhau nên không đồng dạng, không cộng gọn được.`, T`Both have degree $5$, but their variable parts are different. They are not like terms, so we cannot combine them.`)]),
      head('practice', 'Bài tập', 'Exercises'),
      bt('1', T`Trong các biểu thức $2x^2y$, $x+y$, $\frac{1}{3}$, $5x-1$, $-xy^2z$, biểu thức nào là đơn thức?`, T`Which of $2x^2y$, $x+y$, $\frac{1}{3}$, $5x-1$, $-xy^2z$ are monomials?`),
      bt('2', T`Thu gọn các đơn thức và tìm bậc: a) $3x\cdot 2xy$; b) $(-2)x^2\cdot(-3)y\cdot x$.`, T`Simplify and find the degree: a) $3x\cdot 2xy$; b) $(-2)x^2\cdot(-3)y\cdot x$.`),
      bt('3', T`Tính: a) $5x^2-8x^2$; b) $4ab+3ab-ab$.`, T`Compute: a) $5x^2-8x^2$; b) $4ab+3ab-ab$.`),
      bt('4', T`Tính giá trị của $3x^2y^3$ tại $x=2$, $y=-1$.`, T`Find the value of $3x^2y^3$ at $x=2$, $y=-1$.`),
      bt('5', T`Cho $M=5x^2y$ và $N=-2x^2y$. Tính $M+N$, $M-N$ rồi tính giá trị của $M+N$ tại $x=1$, $y=4$.`, T`Let $M=5x^2y$ and $N=-2x^2y$. Find $M+N$ and $M-N$, then the value of $M+N$ at $x=1$, $y=4$.`),
      quiz([
        Q('q1', 'Biểu thức nào là đơn thức?', 'Which expression is a monomial?', [[O('$x+2$')[0], '$x+2$'], ['$-3x^2y$', '$-3x^2y$'], ['$\\frac{3}{x}$', '$\\frac{3}{x}$'], ['$x-y$', '$x-y$']], 1, 'Chỉ $-3x^2y$ là tích của số và biến.', 'Only $-3x^2y$ is a product of a number and variables.'),
        Q('q2', 'Bậc của đơn thức $-6x^3y$ là:', 'The degree of $-6x^3y$ is:', [['3', '3'], ['4', '4'], ['6', '6'], ['−6', '−6']], 1, 'Tổng số mũ $3+1=4$.', 'The sum of exponents is $3+1=4$.'),
        Q('q3', 'Hệ số của đơn thức $-\\frac{2}{3}x^2y$ là:', 'The coefficient of $-\\frac{2}{3}x^2y$ is:', [['$-\\frac{2}{3}$', '$-\\frac{2}{3}$'], ['$\\frac{2}{3}$', '$\\frac{2}{3}$'], ['$2$', '$2$'], ['$-2$', '$-2$']], 0, 'Số đứng trước phần biến là $-\\frac{2}{3}$.', 'The number in front of the variable part is $-\\frac{2}{3}$.'),
        Q('q4', '$3x^2y+(-5x^2y)=$', '$3x^2y+(-5x^2y)=$', [['$-2x^2y$', '$-2x^2y$'], ['$2x^2y$', '$2x^2y$'], ['$-2x^4y^2$', '$-2x^4y^2$'], ['$-8x^2y$', '$-8x^2y$']], 0, 'Cộng hệ số $3-5=-2$, giữ phần biến.', 'Add coefficients $3-5=-2$ and keep the variable part.'),
        Q('q5', 'Đơn thức nào đồng dạng với $2x^2y^3$?', 'Which monomial is a like term of $2x^2y^3$?', [['$2x^3y^2$', '$2x^3y^2$'], ['$-7x^2y^3$', '$-7x^2y^3$'], ['$2xy^3$', '$2xy^3$'], ['$x^2+y^3$', '$x^2+y^3$']], 1, 'Cùng phần biến $x^2y^3$, chỉ khác hệ số.', 'The variable part $x^2y^3$ is the same; only the coefficient differs.'),
        Q('q6', 'Giá trị của $4x^2y$ tại $x=-1$, $y=3$ là:', 'The value of $4x^2y$ at $x=-1$, $y=3$ is:', [['12', '12'], ['−12', '−12'], ['6', '6'], ['−6', '−6']], 0, '$4\\cdot1\\cdot3=12$ vì $(-1)^2=1$.', '$4\\cdot1\\cdot3=12$ because $(-1)^2=1$.')
      ]),
      summary([
        it('Đơn thức là số, biến hoặc tích của các số và biến; bậc là tổng các số mũ của biến.', 'A monomial is a number, a variable or a product of them; its degree is the sum of the exponents.'),
        it('Đơn thức đồng dạng cùng phần biến; cộng trừ bằng cách cộng trừ hệ số.', 'Like terms share the variable part; add or subtract their coefficients.'),
        it('Hai đơn thức cùng bậc chưa chắc đồng dạng: phải so phần biến.', 'Monomials of the same degree are not always like terms: compare the variable parts.')
      ]),
      vocab(['monomial', 'coefficient', 'variable', 'degree', 'exponent', 'like-terms', 'simplify', 'algebraic-expression'])
    ] }
  ]);

  /* ========================================================================
     BÀI 2. ĐA THỨC
     ======================================================================== */
  lesson('toan8-bai2', '2', 'Đa thức', 'Polynomials', ['Khái niệm đa thức, thu gọn', 'Bậc và giá trị của đa thức'], [
    { number: 10, blocks: [
      { t: 'banner' },
      goals(
        it(T`Nhận biết đa thức và các hạng tử của nó.`, T`Recognise a {polynomial} and its {terms|term}.`),
        it(T`Thu gọn đa thức và tìm bậc.`, T`{Simplify|simplify} a polynomial and find its {degree}.`),
        it(T`Tính giá trị của đa thức khi biết giá trị các biến.`, T`Find the value of a polynomial for given values of the variables.`)
      ),
      p(T`Một mảnh vườn hình chữ nhật có chiều rộng $x$ (m) và chiều dài hơn chiều rộng 3 m. Diện tích là $x(x+3)=x^2+3x$ (m²), chu vi là $2(x+x+3)=4x+6$ (m). Các biểu thức $x^2+3x$ và $4x+6$ đều là tổng của những đơn thức.`,
        T`A rectangular garden has width $x$ m and length 3 m more. Its area is $x(x+3)=x^2+3x$ m² and its perimeter is $2(x+x+3)=4x+6$ m. Both expressions are sums of monomials.`),
      h2('1', 'Đa thức', 'Polynomials'),
      key([
        p(T`**Đa thức** là tổng của những đơn thức. Mỗi đơn thức trong tổng gọi là một **hạng tử** của đa thức đó.`,
          T`A **{polynomial}** is a sum of monomials. Each monomial in the sum is a **{term}** of the polynomial.`)
      ], { vi: 'Khái niệm đa thức', en: 'What a polynomial is' }),
      p(T`Mỗi đơn thức cũng được coi là một đa thức. Hạng tử chỉ là một số (không có biến) gọi là **hạng tử tự do**; chẳng hạn trong $x^2-3x+2$ hạng tử tự do là $2$.`,
        T`Every monomial is also a polynomial. A term that is only a number is the **{constant term}**; in $x^2-3x+2$ it is $2$.`),
      ex(1, [p(T`Cho đa thức $P=2x^2y-3xy+5$. Chỉ ra các hạng tử của $P$.`, T`For $P=2x^2y-3xy+5$ list the terms.`)],
        [p(T`$P$ có ba hạng tử: $2x^2y$, $-3xy$ và $5$ (hạng tử tự do).`, T`$P$ has three terms: $2x^2y$, $-3xy$ and $5$ (the constant term).`)])
    ] },
    { number: 11, blocks: [
      h2('2', 'Thu gọn đa thức', 'Simplifying a polynomial'),
      p(T`**Thu gọn đa thức** là cộng (trừ) các hạng tử đồng dạng để trong đa thức không còn hai hạng tử nào đồng dạng.`,
        T`**{Simplifying|simplify}** a polynomial means adding (subtracting) {like terms|like-terms} until no two terms are alike.`),
      steps([
        st(1, T`Nhóm các hạng tử đồng dạng (cùng phần biến) lại với nhau.`, T`Group the like terms together.`),
        st(2, T`Cộng (trừ) các hệ số của từng nhóm.`, T`Add or subtract the coefficients in each group.`),
        st(3, T`Viết kết quả, thường sắp xếp theo luỹ thừa giảm của biến.`, T`Write the result, usually in descending powers.`)
      ]),
      ex(2, [p(T`Thu gọn $A=3x^2y-2xy+5-x^2y+xy$.`, T`{Simplify} $A=3x^2y-2xy+5-x^2y+xy$.`)],
        [p(T`Nhóm: $A=(3x^2y-x^2y)+(-2xy+xy)+5$. Cộng hệ số: $A=2x^2y-xy+5$.`, T`Group: $A=(3x^2y-x^2y)+(-2xy+xy)+5$. Add coefficients: $A=2x^2y-xy+5$.`)]),
      lt(1, [p(T`Thu gọn $B=4x^3-2x+x^3+5x-7$.`, T`{Simplify} $B=4x^3-2x+x^3+5x-7$.`)])
    ] },
    { number: 12, blocks: [
      h2('3', 'Bậc của đa thức', 'Degree of a polynomial'),
      key([
        p(T`**Bậc của đa thức** (khác 0, đã thu gọn) là bậc của hạng tử có bậc cao nhất trong đa thức đó.`,
          T`The **{degree}** of a simplified non-zero polynomial is the highest degree among its terms.`)
      ], { vi: 'Bậc của đa thức', en: 'Degree of a polynomial' }),
      ex(3, [p(T`Tìm bậc của $5x^3-2x^4y+7$.`, T`Find the degree of $5x^3-2x^4y+7$.`)],
        [p(T`Các hạng tử có bậc $3$, $4+1=5$ và $0$. Bậc cao nhất là $5$ nên đa thức có bậc $5$.`, T`The terms have degrees $3$, $4+1=5$ and $0$. The highest is $5$, so the polynomial has degree $5$.`)]),
      h2('4', 'Giá trị của đa thức', 'Value of a polynomial'),
      ex(4, [p(T`Tính giá trị của $A=x^2-2xy+y^2$ tại $x=3$, $y=1$.`, T`Find the value of $A=x^2-2xy+y^2$ at $x=3$, $y=1$.`)],
        [p(T`$A=3^2-2\cdot3\cdot1+1^2=9-6+1=4$.`, T`$A=3^2-2\cdot3\cdot1+1^2=9-6+1=4$.`)]),
      lt(2, [p(T`Tính giá trị của $x^3-2x+1$ tại $x=-2$.`, T`Find the value of $x^3-2x+1$ at $x=-2$.`)])
    ] },
    { number: 13, blocks: [
      head('practice', 'Bài tập', 'Exercises'),
      bt('1', T`Chỉ ra các hạng tử và hạng tử tự do của $3x^2-4x+7$.`, T`List the terms and the constant term of $3x^2-4x+7$.`),
      bt('2', T`Thu gọn và tìm bậc: a) $x^2y+3xy-2x^2y+xy$; b) $2x^3-x^2+5-2x^3+x^2$.`, T`Simplify and find the degree: a) $x^2y+3xy-2x^2y+xy$; b) $2x^3-x^2+5-2x^3+x^2$.`),
      bt('3', T`Tính giá trị của $M=x^2+3xy-y^2$ tại $x=2$, $y=-1$.`, T`Find the value of $M=x^2+3xy-y^2$ at $x=2$, $y=-1$.`),
      bt('4', T`Một hình chữ nhật có chiều rộng $x$ (cm), chiều dài hơn chiều rộng 5 cm. Viết đa thức biểu thị chu vi và diện tích, rồi tính khi $x=4$.`,
        T`A rectangle has width $x$ cm and length 5 cm more. Write polynomials for the perimeter and area, then evaluate at $x=4$.`),
      quiz([
        Q('q1', 'Đa thức $2x^2y-3xy+5$ có bao nhiêu hạng tử?', 'How many terms does $2x^2y-3xy+5$ have?', [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']], 1, 'Ba hạng tử: $2x^2y$, $-3xy$, $5$.', 'Three terms: $2x^2y$, $-3xy$, $5$.'),
        Q('q2', 'Thu gọn $3x^2y-2xy+5-x^2y+xy$ được:', 'Simplify $3x^2y-2xy+5-x^2y+xy$:', [['$2x^2y-xy+5$', '$2x^2y-xy+5$'], ['$4x^2y-3xy+5$', '$4x^2y-3xy+5$'], ['$2x^2y-3xy+5$', '$2x^2y-3xy+5$'], ['$2x^2y+xy+5$', '$2x^2y+xy+5$']], 0, '$(3-1)x^2y+(-2+1)xy+5$.', '$(3-1)x^2y+(-2+1)xy+5$.'),
        Q('q3', 'Bậc của $5x^3-2x^4y+7$ là:', 'The degree of $5x^3-2x^4y+7$ is:', [['3', '3'], ['4', '4'], ['5', '5'], ['7', '7']], 2, 'Hạng tử $-2x^4y$ có bậc $4+1=5$.', 'The term $-2x^4y$ has degree $4+1=5$.'),
        Q('q4', 'Giá trị của $x^2-2xy+y^2$ tại $x=3$, $y=1$ là:', 'The value of $x^2-2xy+y^2$ at $x=3$, $y=1$ is:', [['4', '4'], ['16', '16'], ['10', '10'], ['2', '2']], 0, '$9-6+1=4$.', '$9-6+1=4$.'),
        Q('q5', 'Hạng tử tự do của $x^2-3x+2$ là:', 'The constant term of $x^2-3x+2$ is:', [['$x^2$', '$x^2$'], ['$-3x$', '$-3x$'], ['2', '2'], ['−3', '−3']], 2, 'Hạng tử không chứa biến là $2$.', 'The term without a variable is $2$.')
      ]),
      summary([
        it('Đa thức là tổng những đơn thức; mỗi đơn thức là một hạng tử.', 'A polynomial is a sum of monomials; each is a term.'),
        it('Thu gọn đa thức bằng cách cộng trừ các hạng tử đồng dạng.', 'Simplify by adding or subtracting like terms.'),
        it('Bậc của đa thức là bậc cao nhất của các hạng tử sau thu gọn.', 'The degree is the highest degree of the terms after simplifying.')
      ]),
      vocab(['polynomial', 'term', 'constant-term', 'like-terms', 'simplify', 'degree', 'substitute'])
    ] }
  ]);

  /* ========================================================================
     BÀI 3. PHÉP CỘNG, PHÉP TRỪ ĐA THỨC
     ======================================================================== */
  lesson('toan8-bai3', '3', 'Phép cộng, phép trừ đa thức', 'Adding and subtracting polynomials', ['Cộng đa thức', 'Trừ đa thức và bài tập'], [
    { number: 14, blocks: [
      { t: 'banner' },
      goals(
        it(T`Cộng hai đa thức.`, T`Add two {polynomials|polynomial}.`),
        it(T`Trừ hai đa thức, chú ý dấu khi bỏ ngoặc.`, T`Subtract two polynomials, watching the signs when removing brackets.`),
        it(T`Vận dụng vào bài toán thực tế.`, T`Apply this to real problems.`)
      ),
      h2('1', 'Cộng hai đa thức', 'Adding polynomials'),
      steps([
        st(1, T`Viết tổng hai đa thức, mỗi đa thức đặt trong dấu ngoặc.`, T`Write the sum, each polynomial in brackets.`),
        st(2, T`Bỏ ngoặc (đằng trước là dấu $+$ thì giữ nguyên dấu các hạng tử).`, T`Remove the brackets (after a $+$ sign the signs stay the same).`),
        st(3, T`Nhóm các hạng tử đồng dạng rồi thu gọn.`, T`Group the {like terms|like-terms} and {simplify}.`)
      ]),
      ex(1, [p(T`Tính $(2x^2-3x+1)+(x^2+5x-4)$.`, T`Compute $(2x^2-3x+1)+(x^2+5x-4)$.`)],
        [p(T`$=2x^2-3x+1+x^2+5x-4=(2x^2+x^2)+(-3x+5x)+(1-4)=3x^2+2x-3$.`, T`$=2x^2-3x+1+x^2+5x-4=(2x^2+x^2)+(-3x+5x)+(1-4)=3x^2+2x-3$.`)]),
      lt(1, [p(T`Tính $(x^2+2x)+(3x^2-x+5)$.`, T`Compute $(x^2+2x)+(3x^2-x+5)$.`)])
    ] },
    { number: 15, blocks: [
      h2('2', 'Trừ hai đa thức', 'Subtracting polynomials'),
      key([
        p(T`Khi bỏ ngoặc có dấu $-$ đằng trước, ta **đổi dấu** tất cả các hạng tử trong ngoặc: $-(a-b+c)=-a+b-c$.`,
          T`When brackets follow a $-$ sign, **change the sign** of every term inside: $-(a-b+c)=-a+b-c$.`)
      ], { vi: 'Quy tắc dấu ngoặc', en: 'Bracket rule' }),
      ex(2, [p(T`Tính $(4x^2y-3xy+5)-(2x^2y-xy-1)$.`, T`Compute $(4x^2y-3xy+5)-(2x^2y-xy-1)$.`)],
        [p(T`$=4x^2y-3xy+5-2x^2y+xy+1=(4-2)x^2y+(-3+1)xy+(5+1)=2x^2y-2xy+6$.`, T`$=4x^2y-3xy+5-2x^2y+xy+1=(4-2)x^2y+(-3+1)xy+(5+1)=2x^2y-2xy+6$.`)]),
      lt(2, [p(T`Tính $(3x^2-2x+1)-(x^2-5x+4)$.`, T`Compute $(3x^2-2x+1)-(x^2-5x+4)$.`)])
    ] },
    { number: 16, blocks: [
      ex(3, [p(T`Tìm đa thức $P$ biết $P+(x^2-2x+3)=3x^2+x-1$.`, T`Find $P$ if $P+(x^2-2x+3)=3x^2+x-1$.`)],
        [p(T`$P=(3x^2+x-1)-(x^2-2x+3)=3x^2+x-1-x^2+2x-3=2x^2+3x-4$.`, T`$P=(3x^2+x-1)-(x^2-2x+3)=3x^2+x-1-x^2+2x-3=2x^2+3x-4$.`)]),
      vd(1, [p(T`Hai hình chữ nhật có chu vi lần lượt $6x+4$ (cm) và $2x+7$ (cm). Viết đa thức biểu thị tổng và hiệu hai chu vi.`, T`Two rectangles have perimeters $6x+4$ cm and $2x+7$ cm. Write polynomials for the sum and difference of the perimeters.`)])
    ] },
    { number: 17, blocks: [
      head('practice', 'Bài tập', 'Exercises'),
      bt('1', T`Tính: a) $(x^2+3x-2)+(2x^2-x+4)$; b) $(5x^3-x)-(2x^3+3x-1)$.`, T`Compute: a) $(x^2+3x-2)+(2x^2-x+4)$; b) $(5x^3-x)-(2x^3+3x-1)$.`),
      bt('2', T`Cho $A=x^2+2x-1$, $B=2x^2-3x+5$. Tính $A+B$ và $A-B$.`, T`Given $A=x^2+2x-1$, $B=2x^2-3x+5$, find $A+B$ and $A-B$.`),
      bt('3', T`Tìm $Q$ biết $Q-(x^2-4x)=2x^2+x-3$.`, T`Find $Q$ if $Q-(x^2-4x)=2x^2+x-3$.`),
      bt('4', T`Tính giá trị của $(2x^2-x)-(x^2-3x)$ tại $x=-2$.`, T`Find the value of $(2x^2-x)-(x^2-3x)$ at $x=-2$.`),
      quiz([
        Q('q1', '$(2x^2-3x+1)+(x^2+5x-4)=$', '$(2x^2-3x+1)+(x^2+5x-4)=$', [['$3x^2+2x-3$', '$3x^2+2x-3$'], ['$3x^2-2x-3$', '$3x^2-2x-3$'], ['$x^2-8x+5$', '$x^2-8x+5$'], ['$3x^2+2x+5$', '$3x^2+2x+5$']], 0, 'Cộng từng nhóm đồng dạng.', 'Add each group of like terms.'),
        Q('q2', '$-(a-b+c)=$', '$-(a-b+c)=$', [['$-a+b-c$', '$-a+b-c$'], ['$-a-b-c$', '$-a-b-c$'], ['$-a+b+c$', '$-a+b+c$'], ['$a-b+c$', '$a-b+c$']], 0, 'Đổi dấu mọi hạng tử trong ngoặc.', 'Change every sign inside.'),
        Q('q3', '$(3x^2-2x+1)-(x^2-5x+4)=$', '$(3x^2-2x+1)-(x^2-5x+4)=$', [['$2x^2+3x-3$', '$2x^2+3x-3$'], ['$2x^2-7x-3$', '$2x^2-7x-3$'], ['$2x^2+3x+5$', '$2x^2+3x+5$'], ['$4x^2-7x+5$', '$4x^2-7x+5$']], 0, '$3x^2-x^2=2x^2$; $-2x+5x=3x$; $1-4=-3$.', '$3x^2-x^2=2x^2$; $-2x+5x=3x$; $1-4=-3$.'),
        Q('q4', 'Nếu $P+(x^2-2x+3)=3x^2+x-1$ thì $P=$', 'If $P+(x^2-2x+3)=3x^2+x-1$ then $P=$', [['$2x^2+3x-4$', '$2x^2+3x-4$'], ['$4x^2-x+2$', '$4x^2-x+2$'], ['$2x^2-x-4$', '$2x^2-x-4$'], ['$2x^2+3x+2$', '$2x^2+3x+2$']], 0, 'Lấy vế phải trừ đa thức đã cho.', 'Subtract the given polynomial from the right side.')
      ]),
      summary([
        it('Cộng đa thức: bỏ ngoặc, nhóm hạng tử đồng dạng, thu gọn.', 'Add polynomials: remove brackets, group like terms, simplify.'),
        it('Trừ đa thức: đổi dấu các hạng tử trong ngoặc đứng sau dấu trừ.', 'Subtract polynomials: change the signs inside brackets after a minus.')
      ]),
      vocab(['polynomial', 'like-terms', 'simplify', 'term'])
    ] }
  ]);

  /* ========================================================================
     BÀI 4. PHÉP NHÂN ĐA THỨC
     ======================================================================== */
  lesson('toan8-bai4', '4', 'Phép nhân đa thức', 'Multiplying polynomials', ['Nhân đơn thức với đa thức', 'Nhân đa thức với đa thức'], [
    { number: 18, blocks: [
      { t: 'banner' },
      goals(
        it(T`Nhân hai đơn thức, nhân đơn thức với đa thức.`, T`Multiply two {monomials|monomial}, and a monomial by a {polynomial}.`),
        it(T`Nhân đa thức với đa thức.`, T`Multiply a polynomial by a polynomial.`),
        it(T`Rút gọn biểu thức có phép nhân.`, T`{Simplify} expressions that contain products.`)
      ),
      h2('1', 'Nhân đơn thức với đơn thức, với đa thức', 'Multiplying a monomial by a monomial or a polynomial'),
      p(T`Muốn nhân hai đơn thức, ta nhân các hệ số với nhau và nhân các phần biến với nhau. Cùng một biến thì cộng số mũ: $x^m\cdot x^n=x^{m+n}$.`,
        T`To multiply two monomials, multiply the coefficients and multiply the variable parts. For the same variable, add the exponents: $x^m\cdot x^n=x^{m+n}$.`),
      ex(1, [p(T`Tính $(2x^2y)\cdot(-3xy^3)$ và cho biết bậc của kết quả.`, T`Compute $(2x^2y)\cdot(-3xy^3)$ and state the degree of the result.`)],
        [p(T`Hệ số: $2\cdot(-3)=-6$. Biến: $x^2\cdot x=x^3$, $y\cdot y^3=y^4$. Kết quả $-6x^3y^4$, bậc $3+4=7$.`,
          T`Coefficients: $2\cdot(-3)=-6$. Variables: $x^2\cdot x=x^3$, $y\cdot y^3=y^4$. The result is $-6x^3y^4$, of degree $3+4=7$.`)]),
      key([
        p(T`Muốn nhân một đơn thức với một đa thức, ta nhân đơn thức với từng hạng tử của đa thức rồi cộng các tích lại: $A(B+C)=AB+AC$ (tính chất phân phối).`,
          T`To multiply a monomial by a polynomial, multiply it by each term and add the products: $A(B+C)=AB+AC$ (the {distributive law}).`)
      ], { vi: 'Quy tắc nhân', en: 'The rule' }),
      ex(2, [p(T`Khai triển: a) $2x(x^2-3x+4)$; b) $-3xy(x^2-2y)$.`, T`{Expand}: a) $2x(x^2-3x+4)$; b) $-3xy(x^2-2y)$.`)],
        [p(T`a) $2x\cdot x^2-2x\cdot3x+2x\cdot4=2x^3-6x^2+8x$. b) $-3xy\cdot x^2+(-3xy)(-2y)=-3x^3y+6xy^2$.`,
          T`a) $2x\cdot x^2-2x\cdot3x+2x\cdot4=2x^3-6x^2+8x$. b) $-3xy\cdot x^2+(-3xy)(-2y)=-3x^3y+6xy^2$.`)]),
      lt(1, [p(T`Khai triển $x(x^2-2x+3)$.`, T`Expand $x(x^2-2x+3)$.`)])
    ] },
    { number: 19, blocks: [
      ex(3, [p(T`Rút gọn $x(x+2)-x(x-3)$.`, T`{Simplify} $x(x+2)-x(x-3)$.`)],
        [p(T`$=x^2+2x-x^2+3x=5x$.`, T`$=x^2+2x-x^2+3x=5x$.`)]),
      vd(1, [p(T`Một mảnh đất hình chữ nhật có chiều rộng $x$ (m) và chiều dài $2x+5$ (m). Viết biểu thức diện tích và tính khi $x=10$.`, T`A rectangular plot has width $x$ m and length $2x+5$ m. Write its area and evaluate at $x=10$.`)])
    ] },
    { number: 20, blocks: [
      h2('2', 'Nhân đa thức với đa thức', 'Polynomial times polynomial'),
      key([
        p(T`Muốn nhân một đa thức với một đa thức, ta nhân mỗi hạng tử của đa thức này với từng hạng tử của đa thức kia rồi cộng các tích lại và thu gọn.`,
          T`To multiply two polynomials, multiply each term of one by every term of the other, add the products and {simplify}.`)
      ], { vi: 'Quy tắc nhân đa thức', en: 'Polynomial product' }),
      ex(4, [p(T`Tính: a) $(x-3)(2x+5)$; b) $(x+2)(x^2-3x+1)$.`, T`Compute: a) $(x-3)(2x+5)$; b) $(x+2)(x^2-3x+1)$.`)],
        [p(T`a) $2x^2+5x-6x-15=2x^2-x-15$. b) $x^3-3x^2+x+2x^2-6x+2=x^3-x^2-5x+2$.`,
          T`a) $2x^2+5x-6x-15=2x^2-x-15$. b) $x^3-3x^2+x+2x^2-6x+2=x^3-x^2-5x+2$.`)]),
      ex(5, [p(T`Rút gọn $x(x-1)-(x+2)(x-3)$.`, T`{Simplify} $x(x-1)-(x+2)(x-3)$.`)],
        [p(T`$(x+2)(x-3)=x^2-x-6$ nên biểu thức $=x^2-x-(x^2-x-6)=6$. Giá trị không phụ thuộc vào $x$.`,
          T`$(x+2)(x-3)=x^2-x-6$, so the expression is $x^2-x-(x^2-x-6)=6$, independent of $x$.`)])
    ] },
    { number: 21, blocks: [
      head('practice', 'Bài tập', 'Exercises'),
      bt('1', T`Khai triển: a) $3x(x^2-2x+1)$; b) $-2xy(3x-y)$.`, T`Expand: a) $3x(x^2-2x+1)$; b) $-2xy(3x-y)$.`),
      bt('2', T`Tính: a) $(x+3)(x-4)$; b) $(2x-1)(x^2+x-2)$.`, T`Compute: a) $(x+3)(x-4)$; b) $(2x-1)(x^2+x-2)$.`),
      bt('3', T`Rút gọn: a) $x(x+1)-(x-2)(x+3)$; b) $(x+1)(x-1)-x^2$.`, T`Simplify: a) $x(x+1)-(x-2)(x+3)$; b) $(x+1)(x-1)-x^2$.`),
      bt('4', T`Chứng minh $(x-1)(x^2+x+1)=x^3-1$.`, T`Show that $(x-1)(x^2+x+1)=x^3-1$.`),
      quiz([
        Q('q1', '$2x(x^2-3x+4)=$', '$2x(x^2-3x+4)=$', [['$2x^3-6x^2+8x$', '$2x^3-6x^2+8x$'], ['$2x^3-3x^2+4x$', '$2x^3-3x^2+4x$'], ['$2x^3+6x^2+8x$', '$2x^3+6x^2+8x$'], ['$x^3-6x^2+8x$', '$x^3-6x^2+8x$']], 0, 'Nhân $2x$ với từng hạng tử.', 'Multiply $2x$ by each term.'),
        Q('q2', '$(x-3)(2x+5)=$', '$(x-3)(2x+5)=$', [['$2x^2-x-15$', '$2x^2-x-15$'], ['$2x^2+x-15$', '$2x^2+x-15$'], ['$2x^2-x+15$', '$2x^2-x+15$'], ['$2x^2-11x-15$', '$2x^2-11x-15$']], 0, '$2x^2+5x-6x-15$.', '$2x^2+5x-6x-15$.'),
        Q('q3', '$(x+2)(x^2-3x+1)=$', '$(x+2)(x^2-3x+1)=$', [['$x^3-x^2-5x+2$', '$x^3-x^2-5x+2$'], ['$x^3+x^2-5x+2$', '$x^3+x^2-5x+2$'], ['$x^3-x^2+5x+2$', '$x^3-x^2+5x+2$'], ['$x^3-5x^2-x+2$', '$x^3-5x^2-x+2$']], 0, '$x^3-3x^2+x+2x^2-6x+2$.', '$x^3-3x^2+x+2x^2-6x+2$.'),
        Q('q4', 'Rút gọn $x(x-1)-(x+2)(x-3)$ được:', 'Simplify $x(x-1)-(x+2)(x-3)$:', [['6', '6'], ['−6', '−6'], ['$2x-6$', '$2x-6$'], ['$x^2-6$', '$x^2-6$']], 0, 'Các hạng tử chứa $x$ triệt tiêu, còn $6$.', 'The $x$ terms cancel, leaving $6$.'),
        Q('q5', '$(x-1)(x^2+x+1)=$', '$(x-1)(x^2+x+1)=$', [['$x^3-1$', '$x^3-1$'], ['$x^3+1$', '$x^3+1$'], ['$x^3-x-1$', '$x^3-x-1$'], ['$x^2-1$', '$x^2-1$']], 0, '$x^3+x^2+x-x^2-x-1=x^3-1$.', '$x^3+x^2+x-x^2-x-1=x^3-1$.'),
        Q('q6', '$(2x^2y)\\cdot(-3xy^3)=$', '$(2x^2y)\\cdot(-3xy^3)=$', [['$-6x^3y^4$', '$-6x^3y^4$'], ['$-6x^2y^3$', '$-6x^2y^3$'], ['$6x^3y^4$', '$6x^3y^4$'], ['$-x^3y^4$', '$-x^3y^4$']], 0, 'Hệ số $-6$; $x^2\\cdot x=x^3$; $y\\cdot y^3=y^4$.', 'Coefficient $-6$; $x^2\\cdot x=x^3$; $y\\cdot y^3=y^4$.')
      ]),
      summary([
        it('Nhân đơn thức với đa thức: nhân với từng hạng tử rồi cộng lại.', 'Monomial times polynomial: multiply each term and add.'),
        it('Nhân đa thức với đa thức: nhân từng hạng tử với từng hạng tử rồi thu gọn.', 'Polynomial times polynomial: multiply every pair of terms and simplify.')
      ]),
      vocab(['expand', 'distributive-law', 'polynomial', 'monomial', 'simplify'])
    ] }
  ]);

  /* ========================================================================
     BÀI 5. PHÉP CHIA ĐA THỨC CHO ĐƠN THỨC
     ======================================================================== */
  lesson('toan8-bai5', '5', 'Phép chia đa thức cho đơn thức', 'Dividing a polynomial by a monomial', ['Chia đơn thức cho đơn thức', 'Chia đa thức cho đơn thức'], [
    { number: 22, blocks: [
      { t: 'banner' },
      goals(
        it(T`Biết khi nào một đơn thức chia hết cho một đơn thức, và thực hiện phép chia.`, T`Know when a {monomial} is {divisible by|divisible-by} another monomial, and divide them.`),
        it(T`Chia một đa thức cho một đơn thức.`, T`Divide a {polynomial} by a monomial.`)
      ),
      h2('1', 'Chia đơn thức cho đơn thức', 'Monomial divided by monomial'),
      p(T`Đơn thức $A$ **chia hết** cho đơn thức $B$ ($B\ne0$) khi mỗi biến của $B$ đều có trong $A$ với số mũ không nhỏ hơn. Khi đó, ta chia hệ số cho hệ số, chia các luỹ thừa cùng cơ số: $x^m:x^n=x^{m-n}$ ($m\ge n$).`,
        T`A monomial $A$ is **{divisible by|divisible-by}** $B\ne0$ if every variable of $B$ is in $A$ with at least the same exponent. Then divide the coefficients and the powers of the same base: $x^m:x^n=x^{m-n}$ ($m\ge n$).`),
      ex(1, [p(T`Tính: a) $12x^3y^2:4xy$; b) $(-15x^4y^3):(5x^2y)$.`, T`Compute: a) $12x^3y^2:4xy$; b) $(-15x^4y^3):(5x^2y)$.`)],
        [p(T`a) $(12:4)x^{3-1}y^{2-1}=3x^2y$. b) $(-15:5)x^{4-2}y^{3-1}=-3x^2y^2$.`, T`a) $(12:4)x^{3-1}y^{2-1}=3x^2y$. b) $(-15:5)x^{4-2}y^{3-1}=-3x^2y^2$.`)]),
      ex(2, [p(T`Vì sao $6x^2y$ không chia hết cho $2xy^2$?`, T`Why is $6x^2y$ not {divisible by|divisible-by} $2xy^2$?`)],
        [p(T`Số mũ của $y$ trong $2xy^2$ là $2$, lớn hơn số mũ của $y$ trong $6x^2y$ là $1$. Vậy đây không phải phép chia hết.`, T`In $2xy^2$ the exponent of $y$ is $2$, which is greater than its exponent $1$ in $6x^2y$. So the division is not exact.`)]),
      lt(1, [p(T`Tính $18x^4y^2:(-6x^2y)$.`, T`Compute $18x^4y^2:(-6x^2y)$.`)])
    ] },
    { number: 23, blocks: [
      h2('2', 'Chia đa thức cho đơn thức', 'Polynomial divided by monomial'),
      key([
        p(T`Muốn chia một đa thức cho một đơn thức (trường hợp mỗi hạng tử chia hết cho đơn thức), ta chia từng hạng tử của đa thức cho đơn thức rồi cộng các kết quả lại.`,
          T`To divide a polynomial by a monomial (when every term is divisible), divide each term by the monomial and add the results.`)
      ], { vi: 'Quy tắc chia', en: 'Division rule' }),
      ex(3, [p(T`Tính $(6x^3y^2-9x^2y+3xy):3xy$.`, T`Compute $(6x^3y^2-9x^2y+3xy):3xy$.`)],
        [p(T`$=6x^3y^2:3xy-9x^2y:3xy+3xy:3xy=2x^2y-3x+1$.`, T`$=6x^3y^2:3xy-9x^2y:3xy+3xy:3xy=2x^2y-3x+1$.`)]),
      ex(4, [p(T`Tính $(8x^4-4x^3+2x^2):2x^2$.`, T`Compute $(8x^4-4x^3+2x^2):2x^2$.`)],
        [p(T`$=4x^2-2x+1$.`, T`$=4x^2-2x+1$.`)])
    ] },
    { number: 24, blocks: [
      ex(5, [p(T`Rút gọn rồi tính giá trị của $A=(9x^2y^3-6xy^2):3xy^2$ tại $x=2$, $y=-1$.`, T`{Simplify} then evaluate $A=(9x^2y^3-6xy^2):3xy^2$ at $x=2$, $y=-1$.`)],
        [p(T`$A=3xy-2$. Tại $x=2$, $y=-1$: $A=3\cdot2\cdot(-1)-2=-8$.`, T`$A=3xy-2$. At $x=2$, $y=-1$: $A=3\cdot2\cdot(-1)-2=-8$.`)]),
      vd(1, [p(T`Diện tích một hình chữ nhật là $6x^2+9x$ (m²), chiều rộng $3x$ (m). Tìm chiều dài.`, T`A rectangle has area $6x^2+9x$ m² and width $3x$ m. Find its length.`)])
    ] },
    { number: 25, blocks: [
      head('practice', 'Bài tập', 'Exercises'),
      bt('1', T`Tính: a) $15x^5y^3:5x^2y$; b) $(-8a^3b^2):(4ab)$.`, T`Compute: a) $15x^5y^3:5x^2y$; b) $(-8a^3b^2):(4ab)$.`),
      bt('2', T`Tính: a) $(10x^3-5x^2):5x$; b) $(12x^4y-8x^3y^2+4x^2y):4x^2y$.`, T`Compute: a) $(10x^3-5x^2):5x$; b) $(12x^4y-8x^3y^2+4x^2y):4x^2y$.`),
      bt('3', T`Tìm đa thức $P$ biết $P\cdot 2x=6x^3-4x^2+2x$.`, T`Find $P$ if $P\cdot2x=6x^3-4x^2+2x$.`),
      quiz([
        Q('q1', '$12x^3y^2:4xy=$', '$12x^3y^2:4xy=$', [['$3x^2y$', '$3x^2y$'], ['$3x^3y^2$', '$3x^3y^2$'], ['$8x^2y$', '$8x^2y$'], ['$3x^4y^3$', '$3x^4y^3$']], 0, 'Chia hệ số $12:4=3$; trừ số mũ.', 'Divide $12:4=3$; subtract exponents.'),
        Q('q2', '$(-15x^4y^3):(5x^2y)=$', '$(-15x^4y^3):(5x^2y)=$', [['$-3x^2y^2$', '$-3x^2y^2$'], ['$3x^2y^2$', '$3x^2y^2$'], ['$-3x^6y^4$', '$-3x^6y^4$'], ['$-10x^2y^2$', '$-10x^2y^2$']], 0, '$-15:5=-3$; $x^{4-2}y^{3-1}$.', '$-15:5=-3$; $x^{4-2}y^{3-1}$.'),
        Q('q3', '$(6x^3y^2-9x^2y+3xy):3xy=$', '$(6x^3y^2-9x^2y+3xy):3xy=$', [['$2x^2y-3x+1$', '$2x^2y-3x+1$'], ['$2x^2y-3x$', '$2x^2y-3x$'], ['$2x^2y+3x+1$', '$2x^2y+3x+1$'], ['$3x^2y-3x+1$', '$3x^2y-3x+1$']], 0, 'Chia từng hạng tử cho $3xy$.', 'Divide each term by $3xy$.'),
        Q('q4', '$(8x^4-4x^3+2x^2):2x^2=$', '$(8x^4-4x^3+2x^2):2x^2=$', [['$4x^2-2x+1$', '$4x^2-2x+1$'], ['$4x^2-2x$', '$4x^2-2x$'], ['$4x^2+2x+1$', '$4x^2+2x+1$'], ['$16x^2-8x+4$', '$16x^2-8x+4$']], 0, '$8:2=4$, $4:2=2$, $2:2=1$.', '$8:2=4$, $4:2=2$, $2:2=1$.')
      ]),
      summary([
        it('Chia đơn thức: chia hệ số, trừ số mũ của cùng một biến.', 'Divide monomials: divide the coefficients, subtract exponents of the same variable.'),
        it('Chia đa thức cho đơn thức: chia từng hạng tử rồi cộng lại.', 'Polynomial by monomial: divide each term and add.')
      ]),
      vocab(['divisible-by', 'monomial', 'polynomial', 'quotient', 'exponent'])
    ] }
  ]);

  /* ========================================================================
     LUYỆN TẬP CHUNG
     ======================================================================== */
  lesson('toan8-ltc1', 'LT', 'Luyện tập chung', 'General practice', ['Luyện tập chung'], [
    { number: 26, blocks: [
      { t: 'banner' },
      head('practice', 'Bài tập', 'Exercises'),
      bt('1', T`Thu gọn rồi tìm bậc của đa thức $x^2y+2xy^2-3x^2y+xy^2+7$.`, T`Simplify and find the degree of $x^2y+2xy^2-3x^2y+xy^2+7$.`),
      bt('2', T`Cho $A=2x^2-x+3$ và $B=x^2+4x-1$. Tính $A+B$, $A-B$, $A\cdot B$ (khai triển, thu gọn).`, T`Given $A=2x^2-x+3$, $B=x^2+4x-1$, find $A+B$, $A-B$ and $A\cdot B$ (expand and simplify).`),
      bt('3', T`Rút gọn $(x+3)(x-3)-x(x-2)$ rồi tính giá trị tại $x=1$.`, T`Simplify $(x+3)(x-3)-x(x-2)$ and evaluate at $x=1$.`)
    ] },
    { number: 27, blocks: [
      bt('4', T`Tính $(15x^3y^2-10x^2y^3+5xy):5xy$.`, T`Compute $(15x^3y^2-10x^2y^3+5xy):5xy$.`),
      bt('5', T`Một hình chữ nhật có chiều dài $x+4$ (m), chiều rộng $x$ (m). Nếu tăng mỗi chiều thêm 2 m thì diện tích tăng thêm bao nhiêu? Viết dưới dạng đa thức.`,
        T`A rectangle is $x+4$ m by $x$ m. If each side grows by 2 m, how much does the area increase? Give a polynomial.`),
      quiz([
        Q('q1', 'Thu gọn $x^2y+2xy^2-3x^2y+xy^2+7$:', 'Simplify $x^2y+2xy^2-3x^2y+xy^2+7$:', [['$-2x^2y+3xy^2+7$', '$-2x^2y+3xy^2+7$'], ['$-2x^2y+xy^2+7$', '$-2x^2y+xy^2+7$'], ['$2x^2y+3xy^2+7$', '$2x^2y+3xy^2+7$'], ['$-4x^2y+3xy^2+7$', '$-4x^2y+3xy^2+7$']], 0, '$1-3=-2$ và $2+1=3$.', '$1-3=-2$ and $2+1=3$.'),
        Q('q2', '$(x+3)(x-3)-x(x-2)=$', '$(x+3)(x-3)-x(x-2)=$', [['$2x-9$', '$2x-9$'], ['$-2x-9$', '$-2x-9$'], ['$2x+9$', '$2x+9$'], ['$-9$', '$-9$']], 0, '$x^2-9-x^2+2x=2x-9$.', '$x^2-9-x^2+2x=2x-9$.'),
        Q('q3', '$(15x^3y^2-10x^2y^3+5xy):5xy=$', '$(15x^3y^2-10x^2y^3+5xy):5xy=$', [['$3x^2y-2xy^2+1$', '$3x^2y-2xy^2+1$'], ['$3x^2y-2xy^2$', '$3x^2y-2xy^2$'], ['$3x^2y+2xy^2+1$', '$3x^2y+2xy^2+1$'], ['$10x^2y-5xy^2+1$', '$10x^2y-5xy^2+1$']], 0, 'Chia từng hạng tử cho $5xy$.', 'Divide each term by $5xy$.')
      ]),
      vocab(['polynomial', 'simplify', 'expand', 'divisible-by', 'degree'])
    ] }
  ]);

  /* ========================================================================
     BÀI TẬP CUỐI CHƯƠNG I
     ======================================================================== */
  lesson('toan8-btcc1', 'BT', 'Bài tập cuối chương I', 'End-of-chapter exercises', ['Trắc nghiệm và tự luận'], [
    { number: 28, blocks: [
      { t: 'banner' },
      head('practice', 'A. Trắc nghiệm', 'A. Multiple choice'),
      bt('1', T`Bậc của đa thức $x^3y-2x^2y^2+xy-5$ là: A. 2; B. 3; C. 4; D. 5.`, T`The degree of $x^3y-2x^2y^2+xy-5$ is: A. 2; B. 3; C. 4; D. 5.`),
      bt('2', T`Kết quả của $(x-2)(x+2)$ là: A. $x^2-4$; B. $x^2+4$; C. $x^2-2x+4$; D. $x^2-4x-4$.`, T`The result of $(x-2)(x+2)$ is: A. $x^2-4$; B. $x^2+4$; C. $x^2-2x+4$; D. $x^2-4x-4$.`),
      bt('3', T`Đơn thức đồng dạng với $3x^2y$ là: A. $3xy^2$; B. $-x^2y$; C. $x^2$; D. $3x^2y^2$.`, T`A like term of $3x^2y$ is: A. $3xy^2$; B. $-x^2y$; C. $x^2$; D. $3x^2y^2$.`),
      bt('4', T`Kết quả của $6x^3y^2:2xy$ là: A. $3x^2y$; B. $3x^3y$; C. $4x^2y$; D. $3x^2y^2$.`, T`The result of $6x^3y^2:2xy$ is: A. $3x^2y$; B. $3x^3y$; C. $4x^2y$; D. $3x^2y^2$.`),
      head('practice', 'B. Tự luận', 'B. Written problems'),
      bt('5', T`Thu gọn và tính giá trị của $P=x^2-2xy+y^2+2xy-y^2$ tại $x=-3$.`, T`Simplify and evaluate $P=x^2-2xy+y^2+2xy-y^2$ at $x=-3$.`)
    ] },
    { number: 29, blocks: [
      bt('6', T`Tính: a) $(2x-3)(x^2-x+1)$; b) $(x^3-2x^2+x):x$.`, T`Compute: a) $(2x-3)(x^2-x+1)$; b) $(x^3-2x^2+x):x$.`),
      bt('7', T`Chứng minh biểu thức $(x+1)(x+2)-x(x+3)$ có giá trị không phụ thuộc vào $x$.`, T`Show that $(x+1)(x+2)-x(x+3)$ does not depend on $x$.`),
      quiz([
        Q('q1', 'Bậc của $x^3y-2x^2y^2+xy-5$ là:', 'The degree of $x^3y-2x^2y^2+xy-5$ is:', [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']], 2, 'Hai hạng tử đầu đều có bậc $4$.', 'The first two terms both have degree $4$.'),
        Q('q2', '$(x-2)(x+2)=$', '$(x-2)(x+2)=$', [['$x^2-4$', '$x^2-4$'], ['$x^2+4$', '$x^2+4$'], ['$x^2-2x+4$', '$x^2-2x+4$'], ['$x^2-4x-4$', '$x^2-4x-4$']], 0, '$x^2+2x-2x-4$.', '$x^2+2x-2x-4$.'),
        Q('q3', 'Đơn thức đồng dạng với $3x^2y$ là:', 'A like term of $3x^2y$ is:', [['$3xy^2$', '$3xy^2$'], ['$-x^2y$', '$-x^2y$'], ['$x^2$', '$x^2$'], ['$3x^2y^2$', '$3x^2y^2$']], 1, 'Cùng phần biến $x^2y$.', 'Same variable part $x^2y$.'),
        Q('q4', '$6x^3y^2:2xy=$', '$6x^3y^2:2xy=$', [['$3x^2y$', '$3x^2y$'], ['$3x^3y$', '$3x^3y$'], ['$4x^2y$', '$4x^2y$'], ['$3x^2y^2$', '$3x^2y^2$']], 0, '$6:2=3$, $x^{3-1}y^{2-1}$.', '$6:2=3$, $x^{3-1}y^{2-1}$.'),
        Q('q5', '$(x+1)(x+2)-x(x+3)=$', '$(x+1)(x+2)-x(x+3)=$', [['2', '2'], ['$2x+2$', '$2x+2$'], ['$-2$', '$-2$'], ['$x+2$', '$x+2$']], 0, '$x^2+3x+2-x^2-3x=2$.', '$x^2+3x+2-x^2-3x=2$.')
      ]),
      key([p(T`Chương I đã giúp em nắm: đơn thức, đa thức, cộng trừ, nhân và chia đa thức cho đơn thức. Các kĩ năng này là nền cho hằng đẳng thức ở chương sau.`,
        T`This chapter covered monomials, polynomials, adding, subtracting, multiplying and dividing by a monomial. These skills lead into the identities of the next chapter.`)],
        { vi: 'Em đã học', en: 'What you have learned' }),
      vocab(['monomial', 'polynomial', 'term', 'degree', 'like-terms', 'expand'])
    ] }
  ]);
})();
