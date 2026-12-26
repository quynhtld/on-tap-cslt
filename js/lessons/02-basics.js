'use strict';

widget('div-mod', el => {
  el.classList.add('widget');
  el.innerHTML = `<div class="w-head">Máy tính chia nguyên &amp; chia lấy dư kiểu C++ <span class="tag">thử với số âm</span></div>
  <div class="w-input"><label>a = <input type="text" class="a" value="-7" size="6"></label><label>b = <input type="text" class="b" value="2" size="6"></label></div>
  <div class="w-body out"></div>`;
  const upd = () => {
    const a = parseInt(el.querySelector('.a').value, 10), b = parseInt(el.querySelector('.b').value, 10);
    const out = el.querySelector('.out');
    if (isNaN(a) || isNaN(b)) { out.textContent = 'Nhập hai số nguyên.'; return; }
    if (b === 0) { out.innerHTML = '<b style="color:var(--bad)">Chia cho 0 với số nguyên: hành vi không xác định (chương trình thường bị crash).</b>'; return; }
    const q = Math.trunc(a / b), r = a - q * b;
    out.innerHTML = `<table class="t">
      <tr><th>Biểu thức</th><th>Kết quả</th><th>Giải thích</th></tr>
      <tr><td><code>a / b</code></td><td><b>${q}</b></td><td>int / int → chia nguyên, <b>cắt phần thập phân về phía 0</b> (${a}/${b} = ${(a / b).toFixed(3)} → ${q})</td></tr>
      <tr><td><code>a % b</code></td><td><b>${r}</b></td><td>Số dư cùng dấu với <b>số bị chia a</b>. Luôn có: a == (a / b) * b + a % b</td></tr>
      <tr><td><code>(double)a / b</code></td><td><b>${+(a / b).toFixed(6)}</b></td><td>Ép kiểu a trước → chia số thực</td></tr>
      <tr><td><code>(double)(a / b)</code></td><td><b>${q}</b></td><td>Chia nguyên xong mới ép → vẫn mất phần thập phân!</td></tr>
      <tr><td><code>a / 2.0</code></td><td><b>${+(a / 2).toFixed(6)}</b></td><td>Có một toán hạng double → kết quả double</td></tr>
    </table>`;
  };
  el.querySelectorAll('input').forEach(i => i.addEventListener('input', upd));
  upd();
});

widget('incdec', el => Stepper(el, {
  title: 'i++ và ++i khác nhau thế nào?', tag: 'từng bước',
  code: S`int i = 5;
int a = i++;   // dùng giá trị cũ, rồi mới tăng
int b = ++i;   // tăng trước, rồi mới dùng
int c = i--;
int d = --i;
cout << a << " " << b << " " << c << " " << d << " " << i;`,
  build: () => {
    const t = new Tracer();
    t.vars = { i: 5 }; t.f(1, 'Khởi tạo i = 5.');
    t.vars.a = 5; t.vars.i = 6; t.f(2, '<code>i++</code> (hậu tố): biểu thức có giá trị <b>cũ</b> = 5 → a = 5. Sau đó i tăng thành 6.');
    t.vars.i = 7; t.vars.b = 7; t.f(3, '<code>++i</code> (tiền tố): i tăng thành 7 <b>trước</b>, biểu thức có giá trị mới = 7 → b = 7.');
    t.vars.c = 7; t.vars.i = 6; t.f(4, '<code>i--</code>: c nhận giá trị cũ 7, sau đó i giảm còn 6.');
    t.vars.i = 5; t.vars.d = 5; t.f(5, '<code>--i</code>: i giảm còn 5 trước, d = 5.');
    t.f(6, 'In ra: <b>5 7 7 5 5</b>');
    return t.frames;
  },
  render: f => V.mem(Object.keys(f.vars).map(n => ({ name: n, val: f.vars[n], type: 'int' })))
}));

lesson({
  id: 'basics', group: 'Kiến thức nền', title: '2. Kiểu dữ liệu, biểu thức, nhập xuất',
  lead: 'Phần này nhỏ nhưng xuất hiện trong mọi câu: chia nguyên, ++/--, ép kiểu, short-circuit, cin/getline. Câu đọc output hay bẫy ở đây.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['prog', 'Khung chương trình'], ['types', 'Kiểu dữ liệu & kích thước'], ['ops', 'Toán tử'], ['div', 'Chia nguyên, chia dư'], ['inc', 'Tăng/giảm ++ --'], ['logic', 'So sánh, logic, short-circuit'], ['conv', 'Ép kiểu, char là số'], ['io', 'Nhập / xuất'], ['q', 'Luyện tập']])}
${ZERO.basics()}

${H2('prog', 'Khung chương trình')}
${C`
#include <iostream>     // cin, cout
#include <cstring>      // strlen, strcpy... (chuỗi C)
#include <cmath>        // sqrt, pow, fabs...
using namespace std;    // để viết cout thay vì std::cout

const int MAX_SIZE = 100;   // hằng số: viết HOA_GẠCH_DƯỚI

int main() {
    int n;
    cout << "Nhap n: ";
    cin >> n;
    cout << "Ban vua nhap " << n << endl;
    return 0;            // 0 = kết thúc bình thường
}`}
<ul>
<li>Mỗi câu lệnh kết thúc bằng ${K`;`}. Khối lệnh đặt trong ${K`{ }`}.</li>
<li>Biến <b>cục bộ chưa gán giá trị thì chứa rác</b> (giá trị ngẫu nhiên). Luôn khởi tạo: ${K`int sum = 0;`}</li>
<li>Biến khai báo trong ${K`{ }`} chỉ sống trong khối đó (phạm vi - scope).</li>
</ul>

${H2('types', 'Kiểu dữ liệu & kích thước')}
<table class="t">
<tr><th>Kiểu</th><th>Kích thước (thường gặp)</th><th>Phạm vi / ghi chú</th></tr>
<tr><td>${K`char`}</td><td>1 byte</td><td>-128..127. Lưu mã ASCII: ${K`'A'`} = 65, ${K`'a'`} = 97, ${K`'0'`} = 48</td></tr>
<tr><td>${K`bool`}</td><td>1 byte</td><td>${K`true`} (1) / ${K`false`} (0). Mọi số khác 0 đều được coi là true</td></tr>
<tr><td>${K`short`}</td><td>2 byte</td><td>-32768..32767 (đề GPS: "số nguyên 2 byte" → short)</td></tr>
<tr><td>${K`int`}</td><td>4 byte</td><td>khoảng ±2.1 tỉ (2 147 483 647)</td></tr>
<tr><td>${K`long long`}</td><td>8 byte</td><td>khoảng ±9.2 × 10<sup>18</sup></td></tr>
<tr><td>${K`float`}</td><td>4 byte</td><td>~7 chữ số có nghĩa</td></tr>
<tr><td>${K`double`}</td><td>8 byte</td><td>~15 chữ số có nghĩa (dùng mặc định cho số thực)</td></tr>
<tr><td>con trỏ (${K`int*`}, ${K`Node*`}...)</td><td>8 byte (máy 64-bit)</td><td>lưu địa chỉ</td></tr>
</table>
${warn('Tràn số (overflow)', R`${K`int x = 2147483647; x = x + 1;`} → x thành số âm (-2147483648). Khi nhân hai số lớn (VD tính giai thừa, tổng doanh thu) hãy dùng ${K`long long`}. Đề Ragnarok yêu cầu "hàm không được tràn số": cách an toàn là <b>trừ dần</b> thay vì cộng dồn rồi so sánh.`)}

${H2('ops', 'Toán tử & độ ưu tiên')}
<table class="t">
<tr><th>Ưu tiên (cao → thấp)</th><th>Toán tử</th></tr>
<tr><td>1</td><td>${K`()  []  ->  .`}  và hậu tố ${K`a++ a--`}</td></tr>
<tr><td>2</td><td>một ngôi: ${K`++a --a  !  -a  *p  &x  (kiểu)  sizeof`}</td></tr>
<tr><td>3</td><td>${K`*  /  %`}</td></tr>
<tr><td>4</td><td>${K`+  -`}</td></tr>
<tr><td>5</td><td>${K`<<  >>`} (cũng là toán tử của cout/cin)</td></tr>
<tr><td>6</td><td>${K`<  <=  >  >=`}</td></tr>
<tr><td>7</td><td>${K`==  !=`}</td></tr>
<tr><td>8</td><td>${K`&&`}</td></tr>
<tr><td>9</td><td>${K`||`}</td></tr>
<tr><td>10</td><td>${K`?:`} rồi tới gán ${K`=  +=  -=  *=  /=  %=`}</td></tr>
</table>
${tip('Hai bẫy ưu tiên hay gặp', R`<ul><li>${K`*p++`} = ${K`*(p++)`}: lấy giá trị tại p, <b>rồi tăng con trỏ p</b> (không phải tăng giá trị). Muốn tăng giá trị: ${K`(*p)++`}.</li>
<li>${K`cout << a < b;`} lỗi biên dịch vì ${K`<<`} ưu tiên cao hơn ${K`<`}. Viết ${K`cout << (a < b);`}</li></ul>`)}

${H2('div', 'Chia nguyên, chia dư')}
<p><b>int / int = int</b>: C++ cắt bỏ phần thập phân (làm tròn về phía 0). Đây là nguồn gốc của rất nhiều lỗi "tính trung bình ra sai".</p>
${W('div-mod')}
${C`
int sum = 7, n = 2;
double avg1 = sum / n;          // 3.0  (SAI: chia nguyên trước rồi mới gán)
double avg2 = (double)sum / n;  // 3.5  (ĐÚNG)
double avg3 = sum * 1.0 / n;    // 3.5  (ĐÚNG)
int lastDigit = 1234 % 10;      // 4   : lấy chữ số cuối
int rest = 1234 / 10;           // 123 : bỏ chữ số cuối
bool isEven = (x % 2 == 0);     // kiểm tra chẵn`}

${H2('inc', 'Tăng / giảm: ++ và --')}
${W('incdec')}
${warn('Đừng viết', R`${K`i = i++;`} hoặc ${K`a[i] = i++;`} hay ${K`cout << i++ << i++;`}: sửa đổi một biến hai lần trong cùng biểu thức → kết quả không xác định / phụ thuộc trình biên dịch. Đề thi sẽ không hỏi kiểu này (nếu có, câu trả lời là "không xác định").`)}
${predict('Đoạn sau in ra gì?', S`int i = 0;
int arr[5] = {10, 20, 30, 40, 50};
int x = arr[i++];
int y = arr[++i];
cout << x << " " << y << " " << i << endl;`, '10 30 2', 'x = arr[0] = 10 rồi i thành 1; ++i làm i = 2 rồi y = arr[2] = 30. (Đây chính là dòng 15–16 của câu 2 đề Ragnarok.)')}

${H2('logic', 'So sánh, logic và short-circuit')}
<ul>
<li>${K`==`} là so sánh, ${K`=`} là gán. ${K`if (x = 5)`} luôn đúng (gán 5 rồi xét 5 ≠ 0) — lỗi kinh điển.</li>
<li>${K`!`} phủ định, ${K`&&`} và, ${K`||`} hoặc. Kết quả là ${K`true`}/${K`false`} (in ra 1/0).</li>
<li><b>Short-circuit (đánh giá tắt)</b>: với ${K`A && B`}, nếu A sai thì <b>B không được tính</b>. Với ${K`A || B`}, nếu A đúng thì B không được tính. Dùng để bảo vệ: ${K`if (p != NULL && p->data == x)`}, ${K`if (i < n && a[i] > 0)`}.</li>
<li>Không viết ${K`if (1 < x < 5)`}: C++ tính ${K`(1 < x)`} ra 0/1 rồi so với 5 → luôn đúng. Viết ${K`if (1 < x && x < 5)`}.</li>
</ul>
${predict('Hàm askAI đếm số lần được gọi. In ra gì? (câu 2a đề Làng Code)', S`#include <iostream>
using namespace std;
int used = 0;
bool askAI(int x) {
    used++;
    return x > 0;
}
int main() {
    int a = 3, b = 0, p = 0;
    if (b > 0 && askAI(a)) p++;
    if (a > 0 || askAI(b)) p++;
    if (askAI(b) || askAI(a)) p += 2;
    cout << p << " " << used << endl;
    return 0;
}`, '3 2', R`<ul><li>Dòng 1: ${K`b > 0`} sai → ${K`askAI(a)`} <b>không được gọi</b>. p = 0.</li>
<li>Dòng 2: ${K`a > 0`} đúng → ${K`askAI(b)`} không được gọi. p = 1.</li>
<li>Dòng 3: ${K`askAI(b)`} được gọi (used = 1), trả về false → phải gọi tiếp ${K`askAI(a)`} (used = 2), true → p = 3.</li></ul>Qua đó thấy: có 4 chỗ viết askAI nhưng chỉ gọi 2 lần.`)}

${H2('conv', 'Ép kiểu, char là số')}
<ul>
<li>Trộn int với double → int được tự động đổi sang double.</li>
<li>Gán double cho int → <b>mất phần thập phân</b>: ${K`int x = 3.99;`} → 3.</li>
<li>${K`char`} thực chất là số nguyên nhỏ. ${K`'a' + 1`} = 98, ${K`(char)('a' + 1)`} = ${K`'b'`}.</li>
<li>Chữ số ↔ số: ${K`c - '0'`} (VD ${K`'7' - '0'`} = 7), ${K`d + '0'`} (7 → ${K`'7'`}).</li>
<li>Hoa ↔ thường: ${K`c - 'a' + 'A'`} hoặc ${K`c + 32`} (hoa → thường). Kiểm tra: ${K`c >= 'a' && c <= 'z'`}.</li>
<li>Số → chữ cái: ${K`'a' + k - 1`} (1 → a, 26 → z) — dùng trong câu decode đề TCTA.</li>
</ul>

${H2('io', 'Nhập / xuất')}
${C`
int n; double x; char name[50]; string s;
cin >> n >> x;              // đọc, bỏ qua khoảng trắng; DỪNG ở khoảng trắng
cin.ignore();               // bỏ ký tự '\n' còn sót lại sau cin >>
cin.getline(name, 50);      // đọc cả dòng (có khoảng trắng) vào chuỗi C
getline(cin, s);            // đọc cả dòng vào string

cout << fixed;              // in số thực dạng thường (không 1.5e+07)
cout.precision(2);          // 2 chữ số sau dấu phẩy (KHÔNG cần <iomanip>)
cout << x << endl;          // VD 3.14`}
${warn('Bẫy cin >> rồi getline', R`Sau ${K`cin >> n;`}, ký tự xuống dòng ${K`'\n'`} vẫn nằm trong bộ đệm. Gọi ngay ${K`getline`} sẽ đọc được một dòng rỗng. Cách sửa: gọi ${K`cin.ignore();`} (hoặc ${K`cin.ignore(1000, '\n');`}) trước khi getline. Với file cũng y hệt: ${K`fin >> x; fin.ignore();`}`)}

${H2('q', 'Luyện tập')}
${predict('In ra gì?', S`int a = 7, b = 2;
double c = a / b;
double d = (double)a / b;
cout << c << " " << d << " " << a % b << " " << -a % b << endl;`, '3 3.5 1 -1', 'a / b là chia nguyên = 3 rồi mới gán vào double → 3. Số dư lấy dấu theo số bị chia: -7 % 2 = -1.')}
${predict('In ra gì?', S`int x = 10;
int y = x++ + 5;
int z = --x * 2;
cout << x << " " << y << " " << z << endl;`, '10 15 20', 'y = 10 + 5 = 15 (x thành 11). --x làm x = 10, z = 20.')}
${predict('In ra gì?', S`char c = 'A';
c = c + 2;
int d = c - 'A';
cout << c << " " << d << " " << (char)(c + 32) << " " << '9' - '0' << endl;`, 'C 2 c 9', "'A' + 2 = 'C'. d = 2. 'C' + 32 = 'c' (chữ thường). '9' - '0' = 9.")}
${mcq('Biểu thức <code>5 / 2 * 2.0</code> có giá trị bao nhiêu?', ['5.0', '4.0', '4', '2.5'], 1, 'Tính từ trái sang: 5 / 2 = 2 (chia nguyên), rồi 2 * 2.0 = 4.0.')}
${mcq('Với <code>int x = 0;</code>, câu nào gây crash nếu <code>p == NULL</code>?', ['<code>if (p != NULL &amp;&amp; p-&gt;data == x)</code>', '<code>if (p == NULL || p-&gt;data == x)</code>', '<code>if (p-&gt;data == x &amp;&amp; p != NULL)</code>', 'Không câu nào'], 2, 'Đáp án C truy cập p->data trước khi kiểm tra p → crash. A và B an toàn nhờ short-circuit.')}
`
});
