'use strict';

widget('ifchain', el => {
  el.classList.add('widget');
  el.innerHTML = `<div class="w-head">So sánh đoạn A và B (câu 1a đề CQ) <span class="tag">nhập x</span></div>
  <div class="w-input"><label>x ban đầu = <input type="text" class="x" value="8" size="5"></label>
  <button class="b7">x = 7</button><button class="b8">x = 8</button><button class="b9">x = 9</button></div>
  <div class="w-body"><div class="cols"><div class="A"></div><div class="B"></div></div><div class="sum"></div></div>`;
  const codeA = S`if (x >= 8)
    x++;
else if (x >= 9)
    x += 2;`;
  const codeB = S`if (x >= 8)
    x++;
if (x >= 9)
    x += 2;`;
  const mark = (html, lines) => { const d = document.createElement('div'); d.innerHTML = html; lines.forEach(n => { const l = d.querySelector(`.ln[data-ln="${n}"]`); if (l) l.classList.add('cur'); }); return d.innerHTML; };
  const upd = () => {
    const x0 = parseInt(el.querySelector('.x').value, 10);
    if (isNaN(x0)) return;
    // A
    let x = x0; const la = [1]; const sa = [];
    if (x >= 8) { la.push(2); x++; sa.push(`${x0} >= 8 đúng → x++ → x = ${x}. Nhánh else if bị <b>bỏ qua hoàn toàn</b>.`); }
    else { la.push(3); sa.push(`${x0} >= 8 sai → xét else if.`); if (x >= 9) { la.push(4); x += 2; sa.push(`x >= 9 đúng → x = ${x}`); } else sa.push(`${x} >= 9 sai → không làm gì.`); }
    const xa = x;
    // B
    x = x0; const lb = [1, 3]; const sb = [];
    if (x >= 8) { lb.push(2); x++; sb.push(`${x0} >= 8 đúng → x = ${x}.`); } else sb.push(`${x0} >= 8 sai.`);
    if (x >= 9) { lb.push(4); x += 2; sb.push(`Lệnh if thứ 2 <b>độc lập</b>, xét với x hiện tại = ${x - 2}: ≥ 9 đúng → x = ${x}.`); } else sb.push(`Lệnh if thứ 2: ${x} >= 9 sai.`);
    el.querySelector('.A').innerHTML = `<b>A (if ... else if)</b>${mark(codeBlock(codeA), la)}<p>${sa.join('<br>')}</p><p>Kết quả: <b>x = ${xa}</b></p>`;
    el.querySelector('.B').innerHTML = `<b>B (2 lệnh if riêng)</b>${mark(codeBlock(codeB), lb)}<p>${sb.join('<br>')}</p><p>Kết quả: <b>x = ${x}</b></p>`;
    el.querySelector('.sum').innerHTML = xa === x ? `<p>Với x = ${x0}, hai đoạn cho <b>cùng</b> kết quả.</p>` : `<p style="color:var(--bad)"><b>Khác nhau!</b> Với x = ${x0}: A cho ${xa}, B cho ${x}.</p>`;
  };
  el.querySelector('.x').addEventListener('input', upd);
  [7, 8, 9].forEach(v => { el.querySelector('.b' + v).onclick = () => { el.querySelector('.x').value = v; upd(); }; });
  upd();
});

widget('switch-fall', el => Stepper(el, {
  title: 'switch: chạy "rơi" xuống khi thiếu break', tag: 'đổi n',
  code: S`int n = 2, s = 0;
switch (n) {
    case 1:
        s += 1;
    case 2:
        s += 10;
    case 3:
        s += 100;
        break;
    case 4:
        s += 1000;
    default:
        s += 5;
}
cout << s;`,
  inputs: [{ id: 'n', label: 'n =', value: '2', size: 5 }],
  build: v => {
    const n = V.parseInt1(v.n, 'n');
    const t = new Tracer();
    t.vars = { n, s: 0 };
    t.f(1, `n = ${n}, s = 0`);
    t.f(2, 'Tính giá trị biểu thức trong switch, nhảy tới case khớp (hoặc default).');
    const cases = [[3, 1, 4, 1], [5, 2, 6, 10], [7, 3, 8, 100, true], [10, 4, 11, 1000]];
    let start = cases.findIndex(c => c[1] === n);
    const run = (from) => {
      for (let i = from; i < cases.length; i++) {
        const c = cases[i];
        t.f(c[0], i === from ? `Khớp <code>case ${c[1]}</code>, bắt đầu chạy từ đây.` : `Không có break → <b>rơi xuống</b> case ${c[1]} (không kiểm tra lại giá trị!).`);
        t.vars.s += c[3];
        t.f(c[2], `s += ${c[3]} → s = ${t.vars.s}`);
        if (c[4]) { t.f(9, '<code>break</code> → thoát khỏi switch.'); return true; }
      }
      t.f(12, 'Rơi tiếp xuống default.');
      t.vars.s += 5;
      t.f(13, `s += 5 → s = ${t.vars.s}`);
      return true;
    };
    if (start >= 0) run(start);
    else { t.f(12, `Không có case ${n} → nhảy tới <code>default</code>.`); t.vars.s += 5; t.f(13, `s = ${t.vars.s}`); }
    t.f(15, `In ra <b>${t.vars.s}</b>`);
    return t.frames;
  },
  render: f => V.mem([{ name: 'n', val: f.vars.n, type: 'int' }, { name: 's', val: f.vars.s, type: 'int', cls: 'hl' }])
}));

lesson({
  id: 'branch', group: 'Kiến thức nền', title: '3. Rẽ nhánh: if–else, switch',
  lead: 'Câu lệnh rẽ nhánh chọn đoạn code nào được chạy dựa trên điều kiện. Đề CQ năm rồi hỏi đúng sự khác nhau giữa if–else if và hai lệnh if rời.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['if', 'if / if–else / else if'], ['ab', 'else if khác gì 2 lệnh if?'], ['dang', 'else đi với if nào?'], ['sw', 'switch–case'], ['bug', 'Lỗi thường gặp'], ['q', 'Luyện tập']])}
${ZERO.branch()}
${H2('if', 'if / if–else / else if')}
${C`
if (dieuKien) {
    // chạy khi dieuKien đúng (khác 0)
}

if (diem >= 5) {
    cout << "Dau";
} else {
    cout << "Rot";
}

// Chuỗi else if: chỉ MỘT nhánh được chạy - nhánh đầu tiên có điều kiện đúng
if (gpa >= 8.5) rank = "Gioi";
else if (gpa >= 7.0) rank = "Kha";      // ở đây đã biết gpa < 8.5
else if (gpa >= 5.0) rank = "Trung binh";
else rank = "Yeu";

int maxValue = (a > b) ? a : b;         // toán tử 3 ngôi: dk ? giaTriDung : giaTriSai`}
<p>Nếu khối lệnh chỉ có 1 câu thì được bỏ ${K`{ }`}, nhưng <b>nên luôn viết ngoặc</b> để tránh lỗi khi thêm lệnh sau này.</p>

${H2('ab', 'else if khác gì 2 lệnh if?')}
<p>Trong chuỗi ${K`if ... else if`}, khi một nhánh đã đúng thì các nhánh sau <b>bị bỏ qua</b>. Với hai lệnh ${K`if`} rời nhau, lệnh thứ hai luôn được xét, <b>với giá trị x đã bị lệnh thứ nhất thay đổi</b>.</p>
${W('ifchain')}
${examBox('Đáp án câu 1a đề CQ (viết như vầy)', R`<ul>
<li>x &lt; 8: cả hai đoạn không làm gì, x giữ nguyên.</li>
<li>x = 8: A → x = 9 (else if bị bỏ qua). B → x++ thành 9, rồi if thứ hai thấy 9 ≥ 9 → x = 11.</li>
<li>x ≥ 9: A → x + 1. B → x + 1 + 2 = x + 3.</li>
<li>Ngoài ra, trong A nhánh ${K`else if (x >= 9)`} <b>không bao giờ chạy</b>: muốn vào else thì x &lt; 8, khi đó x ≥ 9 không thể đúng (code chết).</li></ul>`)}

${H2('dang', 'else đi với if nào?')}
<p>Quy tắc: ${K`else`} gắn với ${K`if`} <b>gần nhất phía trên chưa có else</b> (trong cùng khối), bất kể thụt lề thế nào.</p>
${C`
if (a > 0)
    if (b > 0)
        cout << "A";
else                 // thụt lề đánh lừa: else này thuộc về if (b > 0)!
    cout << "B";     // a = 1, b = -1  -> in "B";  a = -1 -> không in gì`}
<p>Muốn else đi với ${K`if (a > 0)`} thì phải dùng ngoặc: ${K`if (a > 0) { if (b > 0) cout << "A"; } else cout << "B";`}</p>

${H2('sw', 'switch–case')}
${C`
switch (bieuThuc) {         // bieuThuc phải là số nguyên / char (KHÔNG dùng string, double)
    case 1:
        ...;
        break;              // thoát switch
    case 2:
    case 3:                 // gộp nhiều case: 2 hoặc 3 đều chạy đoạn dưới
        ...;
        break;
    default:                // không khớp case nào
        ...;
}`}
<ul>
<li>case chỉ nhận <b>hằng số</b> (${K`case 1:`}, ${K`case 'a':`}), không nhận khoảng (${K`case > 5`} sai).</li>
<li>Quên ${K`break`} → chạy tiếp xuống case dưới (fall-through), không kiểm tra lại giá trị.</li>
</ul>
${W('switch-fall')}
${predict('In ra gì với ch = \'b\'?', S`char ch = 'b';
int count = 0;
switch (ch) {
    case 'a': count += 1;
    case 'b': count += 2;
    case 'c': count += 3; break;
    default: count += 100;
}
cout << count << endl;`, '5', "Khớp case 'b' → +2, không break nên rơi xuống case 'c' → +3, rồi break. count = 5.")}

${H2('bug', 'Lỗi thường gặp')}
<table class="t">
<tr><th>Code sai</th><th>Vấn đề</th></tr>
<tr><td>${K`if (x = 0)`}</td><td>Gán chứ không so sánh. Luôn sai (vì 0), và x bị đổi thành 0</td></tr>
<tr><td>${K`if (x > 0);`} ${K`{ ... }`}</td><td>Dấu ${K`;`} kết thúc if → khối ${K`{ }`} luôn chạy</td></tr>
<tr><td>${K`if (0 < x < 10)`}</td><td>Luôn đúng. Phải viết ${K`0 < x && x < 10`}</td></tr>
<tr><td>${K`if (s == "abc")`} với ${K`char s[]`}</td><td>So sánh địa chỉ, không so sánh nội dung. Dùng ${K`strcmp(s, "abc") == 0`}</td></tr>
<tr><td>${K`if (a == 0.1 + 0.2)`} với double</td><td>Số thực có sai số. So sánh ${K`fabs(a - b) < 1e-9`}</td></tr>
</table>

${H2('q', 'Luyện tập')}
${predict('In ra gì?', S`int a = 1, b = -1;
if (a > 0)
    if (b > 0)
        cout << "X";
else
    cout << "Y";
cout << "Z" << endl;`, 'YZ', 'else thuộc về if (b > 0) gần nhất. a > 0 đúng, b > 0 sai → vào else → in Y. Sau đó in Z.')}
${predict('In ra gì?', S`int x = 5;
if (x = 0)
    cout << "zero ";
else
    cout << "nonzero ";
cout << x << endl;`, 'nonzero 0', 'x = 0 là phép gán, giá trị biểu thức là 0 → sai → else. Nhưng x đã bị gán bằng 0.')}
${mcq('Đoạn nào tương đương với <code>if (x == 1 || x == 2) A(); else B();</code>?', ['<code>switch(x){case 1: A(); case 2: A(); default: B();}</code>', '<code>switch(x){case 1: case 2: A(); break; default: B();}</code>', '<code>switch(x){case 1, 2: A(); break; default: B();}</code>', '<code>switch(x){case 1 || 2: A(); break; default: B();}</code>'], 1, 'Gộp case bằng cách viết liên tiếp <code>case 1: case 2:</code>. Đáp án A thiếu break nên x = 1 sẽ chạy A() hai lần rồi B(). C sai cú pháp, D tính 1 || 2 = 1.')}
`
});
