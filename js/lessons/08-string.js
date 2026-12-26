'use strict';

const showCh = c => c === '\0' ? '\\0' : c === ' ' ? '␣' : c === undefined ? '?' : c;
V.chars = (arr, opt = {}) => V.arr(arr.map(showCh), Object.assign({}, opt, {
  cls: Object.assign({}, Object.fromEntries(arr.map((c, i) => [i, c === '\0' ? 'c-null' : ''])), opt.cls || {})
}));

widget('reverse', el => Stepper(el, {
  title: 'Đảo chuỗi: bản SAI của đề Ragnarok (câu 2b) và bản đúng', tag: 'nhìn ký tự \\0',
  code: S`char s[20] = "Valkyrie";
char t[20] = "";
int n = strlen(s);
// BẢN SAI (đề cho):
for (int i = 0; i <= n; i++)
    t[i] = s[n - i];
// BẢN ĐÚNG:
for (int i = 0; i < n; i++)
    t[i] = s[n - 1 - i];
t[n] = '\0';`,
  inputs: [{ id: 's', label: 's =', value: 'Valkyrie', size: 14 }],
  build: v => {
    const s = v.s; if (s.length < 1 || s.length > 15) throw '1–15 ký tự.';
    const n = s.length;
    const sa = (s + '\0').split(''); while (sa.length < n + 2) sa.push('\0');
    let t = Array(n + 2).fill('\0');
    const fr = [];
    fr.push({ line: 3, msg: `n = strlen(s) = ${n}. Ký tự kết thúc <code>'\\0'</code> nằm ở s[${n}]. t ban đầu toàn '\\0'.`, s: sa, t: t.slice(), cs: { [n]: 'c-a' }, ct: {}, vars: { n } });
    for (let i = 0; i <= n; i++) {
      t[i] = sa[n - i];
      fr.push({ line: [5, 6], msg: i === 0 ? `i = 0: t[0] = s[${n}] = <b>'\\0'</b>!!! Chuỗi t kết thúc ngay từ ký tự đầu → t là chuỗi <b>rỗng</b>.` : `i = ${i}: t[${i}] = s[${n - i}] = '${sa[n - i]}'`, s: sa, t: t.slice(), cs: { [n - i]: 'c-a' }, ct: { [i]: i === 0 ? 'c-bad' : 'c-b' }, vars: { n, i, 'strlen(t)': t.indexOf('\0') } });
    }
    fr.push({ line: 6, msg: `Kết quả bản sai: strlen(t) = 0, <code>cout &lt;&lt; t</code> in chuỗi rỗng, nhưng <code>t + 1</code> bắt đầu từ t[1] → in "${t.slice(1, n + 1).join('')}".`, s: sa, t: t.slice(), cs: {}, ct: { 0: 'c-bad' }, vars: { n } });
    t = Array(n + 2).fill('?');
    for (let i = 0; i < n; i++) {
      t[i] = sa[n - 1 - i];
      fr.push({ line: [8, 9], msg: `Bản đúng, i = ${i}: t[${i}] = s[${n - 1 - i}] = '${sa[n - 1 - i]}'`, s: sa, t: t.slice(), cs: { [n - 1 - i]: 'c-a' }, ct: { [i]: 'c-ok' }, vars: { n, i } });
    }
    t[n] = '\0';
    fr.push({ line: 10, msg: `Đặt t[${n}] = '\\0' để kết thúc chuỗi. t = "${t.slice(0, n).join('')}".`, s: sa, t: t.slice(), cs: {}, ct: { [n]: 'c-ok' }, vars: { n } });
    return fr;
  },
  render: f => V.chars(f.s, { label: 's', cls: f.cs }) + V.chars(f.t, { label: 't', cls: f.ct })
}));

widget('trim', el => Stepper(el, {
  title: 'Chuẩn hoá khoảng trắng trên chuỗi C (tại chỗ)', tag: '2 chỉ số đọc/ghi',
  code: S`void trimSpaces(char s[]) {
    int k = 0;                           // vị trí ghi
    for (int i = 0; s[i] != '\0'; i++) { // vị trí đọc
        if (s[i] != ' ') {
            s[k++] = s[i];
        } else if (k > 0 && s[k - 1] != ' ') {
            s[k++] = ' ';                // chỉ giữ 1 khoảng trắng, không ở đầu
        }
    }
    if (k > 0 && s[k - 1] == ' ') k--;   // bỏ khoảng trắng cuối
    s[k] = '\0';
}`,
  inputs: [{ id: 's', label: 's =', value: '  AB   C  ', size: 18 }],
  build: v => {
    const s = (v.s + '\0').split('');
    if (s.length > 22) throw 'Tối đa 20 ký tự.';
    const fr = []; let k = 0;
    fr.push({ line: 2, msg: 'i đọc, k ghi. Vì k ≤ i nên ghi đè lên chính mảng s là an toàn.', s: s.slice(), ptrs: { 'i,k': 0 }, vars: { k } });
    for (let i = 0; s[i] !== '\0'; i++) {
      let msg;
      if (s[i] !== ' ') { s[k++] = s[i]; msg = `s[${i}] = '${s[i]}' không phải khoảng trắng → chép vào s[${k - 1}].`; }
      else if (k > 0 && s[k - 1] !== ' ') { s[k++] = ' '; msg = `Khoảng trắng đầu tiên sau một từ → giữ lại tại s[${k - 1}].`; }
      else msg = k === 0 ? 'Khoảng trắng ở đầu chuỗi → bỏ.' : 'Khoảng trắng thừa (ký tự vừa ghi đã là khoảng trắng) → bỏ.';
      const ptrs = {}; ptrs.i = i; ptrs.k = k; if (i === k) { delete ptrs.i; delete ptrs.k; ptrs['i,k'] = i; }
      fr.push({ line: s[i] !== ' ' ? [4, 5] : [6, 7], msg, s: s.slice(), ptrs, cls: Object.fromEntries(Array.from({ length: k }, (_, t) => [t, 'c-ok'])), vars: { i, k } });
    }
    if (k > 0 && s[k - 1] === ' ') { k--; fr.push({ line: 10, msg: 'Ký tự cuối là khoảng trắng → k-- để bỏ.', s: s.slice(), ptrs: { k }, vars: { k } }); }
    s[k] = '\0';
    fr.push({ line: 11, msg: `s[${k}] = '\\0'. Kết quả: "${s.slice(0, k).join('')}". Phần phía sau '\\0' còn rác nhưng bị bỏ qua.`, s: s.slice(), ptrs: { k }, cls: Object.assign(Object.fromEntries(Array.from({ length: k }, (_, t) => [t, 'c-ok'])), { [k]: 'c-a' }), vars: { k } });
    return fr;
  },
  render: f => V.chars(f.s, { ptrs: f.ptrs, cls: f.cls })
}));

widget('strtok', el => Stepper(el, {
  title: 'Tách chuỗi theo dấu | bằng strtok', tag: '<cstring>',
  code: S`char line[] = "P01|But bi|VPP|5000|100";
char* token = strtok(line, "|");   // lần đầu: truyền chuỗi
while (token != NULL) {
    cout << token << endl;
    token = strtok(NULL, "|");     // các lần sau: truyền NULL
}`,
  inputs: [{ id: 's', label: 'line =', value: 'P01|But bi|VPP|5000|100', size: 28 }],
  build: v => {
    const s = (v.s + '\0').split(''); if (s.length > 34) throw 'Tối đa 32 ký tự.';
    const fr = []; let pos = 0; const out = [];
    fr.push({ line: 1, msg: 'Chuỗi ban đầu.', s: s.slice(), ptrs: {}, cls: {} });
    let first = true;
    while (true) {
      while (s[pos] === '|') pos++;
      if (s[pos] === '\0') { fr.push({ line: first ? 2 : 5, msg: 'Hết chuỗi → strtok trả về NULL, vòng lặp dừng.', s: s.slice(), ptrs: {}, cls: {}, vars: { token: 'NULL' } }); break; }
      const st = pos; while (s[pos] !== '|' && s[pos] !== '\0') pos++;
      const tok = s.slice(st, pos).join('');
      const cls = {}; for (let t = st; t < pos; t++) cls[t] = 'c-ok';
      let msg = `strtok trả về con trỏ tới s[${st}]`;
      if (s[pos] === '|') { s[pos] = '\0'; cls[pos] = 'c-bad'; msg += ` và <b>ghi '\\0' đè lên dấu |</b> tại s[${pos}]`; pos++; }
      msg += ` → token = "${tok}". Lưu ý: strtok <b>làm hỏng</b> chuỗi gốc.`;
      out.push(tok);
      fr.push({ line: first ? 2 : 5, msg, s: s.slice(), ptrs: { token: st }, cls, vars: { token: '"' + tok + '"' } });
      fr.push({ line: 4, msg: `In "${tok}".`, s: s.slice(), ptrs: { token: st }, cls, vars: { token: '"' + tok + '"' } });
      first = false;
    }
    return fr;
  },
  render: f => V.chars(f.s, { ptrs: f.ptrs, cls: f.cls })
}));

lesson({
  id: 'string', group: 'Mảng, chuỗi, struct', title: '8. Chuỗi: C-string và std::string',
  lead: 'Chuỗi C là mảng char kết thúc bằng ký tự \'\\0\'. Hầu như mọi bài file văn bản và câu con trỏ mypointers trong đề TCTA đều dựa vào kiến thức này.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['c', 'Chuỗi C là gì'], ['lit', 'Chuỗi hằng và const char*'], ['io', 'Nhập chuỗi'], ['lib', 'Hàm thư viện <cstring>'], ['self', 'Tự viết các hàm xử lý chuỗi'], ['rev', 'Đảo chuỗi, chuẩn hoá khoảng trắng'], ['tok', 'Tách chuỗi'], ['cpp', 'std::string'], ['q', 'Luyện tập']])}
${ZERO.string()}

${H2('c', 'Chuỗi C là gì')}
${C`
char s[10] = "Hello";     // s = H e l l o \0 ? ? ? ?   (kích thước mảng 10, độ dài chuỗi 5)
char t[] = "Hi";          // t có 3 phần tử: 'H' 'i' '\0'
char u[5] = {'a', 'b'};   // a b \0 \0 \0  (phần còn lại = 0 = '\0')
sizeof(s);                // 10: số byte của MẢNG
strlen(s);                // 5 : số ký tự trước '\0'`}
${V.chars('Hello\0'.split('').concat(['?', '?', '?', '?']), { label: 's' })}
<ul>
<li>Muốn chứa chuỗi độ dài L cần mảng <b>ít nhất L + 1</b> phần tử (chỗ cho ${K`'\0'`}).</li>
<li>Mọi hàm chuỗi (${K`strlen`}, ${K`cout <<`}...) đọc tới khi gặp ${K`'\0'`}. Thiếu ${K`'\0'`} → đọc tràn ra vùng nhớ bên cạnh (in ra rác).</li>
<li>${K`'A'`} (nháy đơn) là 1 ký tự; ${K`"A"`} (nháy kép) là chuỗi 2 byte ${K`{'A', '\0'}`}.</li>
<li>Không gán chuỗi bằng ${K`=`} (${K`s = "abc";`} lỗi) và không so sánh bằng ${K`==`} (so sánh địa chỉ). Dùng ${K`strcpy`}, ${K`strcmp`}.</li>
</ul>

${H2('lit', 'Chuỗi hằng và const char* (TCTA câu 2)')}
${C`
const char* mypointers[] = {"Hello World", "C++", "FITUS", "Final Exam"};`}
<p>Đây là <b>mảng 4 con trỏ</b>. Mỗi con trỏ trỏ tới một <b>chuỗi hằng</b> nằm trong vùng nhớ chỉ-đọc. Mảng chỉ chứa 4 địa chỉ, không chứa ký tự.</p>
<table class="t">
<tr><th>Lệnh</th><th>Hợp lệ?</th><th>Vì sao</th></tr>
<tr><td>${K`mypointers[0] = mypointers[1];`}</td><td><b style="color:var(--ok)">Hợp lệ</b></td><td>${K`const char*`} là "con trỏ tới char hằng": <b>nội dung</b> không được sửa, nhưng bản thân <b>con trỏ</b> được gán sang chỗ khác. Sau lệnh này mypointers[0] trỏ tới "C++" (chuỗi "Hello World" vẫn còn trong bộ nhớ, chỉ là không còn ai trỏ tới).</td></tr>
<tr><td>${K`mypointers[0][0] = 'h';`}</td><td><b style="color:var(--bad)">Không hợp lệ</b> (lỗi biên dịch)</td><td>${K`mypointers[0][0]`} có kiểu ${K`const char`} → không được gán. Kể cả bỏ const đi (${K`char*`}) thì chuỗi hằng nằm trong vùng chỉ-đọc, sửa sẽ gây crash.</td></tr>
<tr><td>${K`char s[] = "Hello"; s[0] = 'h';`}</td><td><b style="color:var(--ok)">Hợp lệ</b></td><td>s là mảng riêng, được <b>sao chép</b> nội dung từ chuỗi hằng.</td></tr>
</table>
${predict('Câu 2c đề TCTA: in ra gì?', S`const char* mypointers[] = {"Hello World", "C++", "FITUS", "Final Exam"};
for (int i = 0; i < 4; i++) {
    for (int j = i; j < 4; j++) {
        if (strlen(mypointers[i]) < strlen(mypointers[j])) {
            const char* tmp = mypointers[i];
            mypointers[i] = mypointers[j];
            mypointers[j] = tmp;
        }
    }
}
for (int i = 0; i < 4; i++)
    cout << mypointers[i] << endl;`, 'Hello World\nFinal Exam\nFITUS\nC++', R`Đây là sắp xếp <b>giảm dần theo độ dài</b> (độ dài: 11, 3, 5, 10). Chỉ các <b>con trỏ</b> bị hoán đổi, các chuỗi không bị di chuyển hay sửa. Kết quả theo độ dài 11, 10, 5, 3.`)}

${H2('io', 'Nhập chuỗi')}
${C`
char name[50];
cin >> name;              // chỉ đọc 1 TỪ (dừng ở khoảng trắng)
cin.getline(name, 50);    // đọc cả dòng, tối đa 49 ký tự + '\0'
cin.getline(name, 50, '|'); // đọc tới dấu '|' (dấu '|' bị lấy ra và bỏ đi)

string s;
getline(cin, s);          // đọc cả dòng vào std::string
getline(cin, s, '|');     // đọc tới '|'
// Nhớ: sau cin >> x phải cin.ignore() trước khi getline`}

${H2('lib', 'Hàm thư viện <cstring>')}
<table class="t">
<tr><th>Hàm</th><th>Ý nghĩa</th><th>Lưu ý</th></tr>
<tr><td>${K`strlen(s)`}</td><td>độ dài (không tính '\0')</td><td>Gọi trong điều kiện vòng lặp sẽ tính lại mỗi lần (chậm) → lưu vào biến</td></tr>
<tr><td>${K`strcpy(dst, src)`}</td><td>chép src vào dst (kể cả '\0')</td><td>dst phải đủ chỗ</td></tr>
<tr><td>${K`strncpy(dst, src, n)`}</td><td>chép tối đa n ký tự</td><td>Có thể <b>không</b> thêm '\0' → tự gán ${K`dst[n] = '\0'`}</td></tr>
<tr><td>${K`strcat(dst, src)`}</td><td>nối src vào cuối dst</td><td>dst phải là chuỗi hợp lệ (đã có '\0') và đủ chỗ</td></tr>
<tr><td>${K`strcmp(a, b)`}</td><td>&lt; 0 nếu a đứng trước b (thứ tự từ điển), 0 nếu bằng, &gt; 0 nếu sau</td><td>Phân biệt hoa thường ('Z' &lt; 'a'). Kiểm tra bằng nhau: ${K`strcmp(a, b) == 0`}</td></tr>
<tr><td>${K`strchr(s, c)`}</td><td>con trỏ tới ký tự c đầu tiên, hoặc NULL</td><td>Vị trí = ${K`p - s`}</td></tr>
<tr><td>${K`strstr(s, t)`}</td><td>con trỏ tới lần xuất hiện đầu của chuỗi t, hoặc NULL</td><td></td></tr>
<tr><td>${K`strtok(s, delim)`}</td><td>tách chuỗi theo các ký tự phân cách</td><td>Sửa chuỗi gốc; lần sau gọi với NULL</td></tr>
</table>

${H2('self', 'Tự viết các hàm xử lý chuỗi')}
<p>Đề hay yêu cầu viết lại các hàm này (hoặc cấm dùng thư viện). Tất cả đều dựa trên một mẫu: ${K`for (int i = 0; s[i] != '\0'; i++)`}.</p>
${C`
int myStrlen(const char s[]) {
    int len = 0;
    while (s[len] != '\0') len++;
    return len;
}
void myStrcpy(char dst[], const char src[]) {
    int i = 0;
    while (src[i] != '\0') { dst[i] = src[i]; i++; }
    dst[i] = '\0';                      // ĐỪNG QUÊN
}
int myStrcmp(const char a[], const char b[]) {
    int i = 0;
    while (a[i] != '\0' && a[i] == b[i]) i++;
    return a[i] - b[i];                 // âm / 0 / dương
}
void toUpper(char s[]) {
    for (int i = 0; s[i] != '\0'; i++)
        if (s[i] >= 'a' && s[i] <= 'z') s[i] = s[i] - 'a' + 'A';
}
int countWords(const char s[]) {        // từ = dãy ký tự khác khoảng trắng
    int count = 0;
    for (int i = 0; s[i] != '\0'; i++)
        if (s[i] != ' ' && (i == 0 || s[i - 1] == ' ')) count++;   // ký tự đầu của một từ
    return count;
}
bool isPalindrome(const char s[]) {
    int i = 0, j = strlen(s) - 1;
    while (i < j) {
        if (s[i] != s[j]) return false;
        i++; j--;
    }
    return true;
}
// "CaPheMuoi" -> "ca phe muoi" (đề 2 senior câu 6.2): gặp chữ hoa (trừ ký tự đầu) thì chèn ' ', rồi đổi thường`}

${H2('rev', 'Đảo chuỗi, chuẩn hoá khoảng trắng')}
${W('reverse')}
${predict('Đoạn sai của đề Ragnarok (câu 2b) in ra gì?', S`char s[20] = "Valkyrie";
char t[20] = "";
int n = strlen(s);
for (int i = 0; i <= n; i++)
    t[i] = s[n - i];
cout << sizeof(s) << " " << strlen(s) << " " << strlen(t) << endl;
cout << "[" << t << "]" << endl;
cout << t + 1 << endl;`, '20 8 0\n[]\neiryklaV', "sizeof(s) = 20 (kích thước mảng, không phải độ dài chuỗi). Vòng lặp chạy i = 0..8: t[0] = s[8] = '\\0' nên t là chuỗi rỗng; t[1..8] = s[7..0] = \"eiryklaV\"; t[9] vẫn là '\\0' từ lúc khởi tạo. Vì vậy t + 1 in ra eiryklaV. Sửa: chạy i < n, t[i] = s[n - 1 - i], rồi t[n] = '\\0'.")}
${W('trim')}

${H2('tok', 'Tách chuỗi')}
${W('strtok')}
<p>Khi đọc file, cách gọn hơn là đọc từng trường bằng ${K`getline(..., '|')`} ngay từ đầu (xem bài <a href="#/textfile">File văn bản</a>). strtok hữu ích khi đã có sẵn cả dòng trong mảng char.</p>

${H2('cpp', 'std::string')}
${C`
string s = "Hello";
s += " World";              // nối
s.length();  s.size();      // 11
s[0] = 'h';                 // truy cập ký tự
s == "hello World";         // so sánh bằng == được (khác chuỗi C!)
s < t;                      // so sánh thứ tự từ điển
s.substr(6, 5);             // "World": từ vị trí 6, lấy 5 ký tự
s.find("lo");               // 3, không thấy trả về string::npos
s.insert(0, ">> ");  s.erase(0, 3);
s.c_str();                  // đổi sang const char* (dùng cho hàm cần chuỗi C, mở file)
to_string(123);             // "123"
stoi("42");  stod("3.5");   // chuỗi -> số (có trong <string>)
strcpy(cstr, s.c_str());    // string -> char[]
string s2 = cstr;           // char[] -> string`}
${tip('Khi nào dùng loại nào?', R`Nếu prototype/struct của đề dùng ${K`char name[100]`} hay ${K`const char*`} thì phải dùng hàm chuỗi C. Nếu đề tự do, ${K`string`} an toàn hơn (không lo tràn, so sánh bằng ${K`==`}). Lưu ý: <b>không ghi struct chứa ${K`string`} vào file nhị phân</b> (string chứa con trỏ).`)}

${H2('q', 'Luyện tập')}
${predict('In ra gì?', S`char s[] = "abcdef";
char* p = s + 2;
p[1] = 'X';
cout << p << " " << strlen(p) << " " << s << " " << sizeof(s) << endl;`, 'cXef 4 abcXef 7', 'p trỏ tới s[2]. p[1] là s[3] bị đổi thành X. sizeof(s) = 6 ký tự + \\0 = 7.')}
${predict('In ra gì?', S`char a[10] = "abc", b[10] = "abd";
cout << (strcmp(a, b) < 0) << " " << (a == b) << " ";
strcat(a, b);
cout << a << " " << strlen(a) << endl;`, '1 0 abcabd 6', '"abc" < "abd" vì c < d. a == b so sánh hai địa chỉ mảng khác nhau → 0. strcat nối b vào a.')}
${mcq('<code>char s[5]; strcpy(s, "Hello");</code> có vấn đề gì?', ['Không vấn đề', 'Tràn mảng: "Hello" cần 6 byte (kể cả \\0)', 'strcpy không chép được chữ hoa', 'Phải dùng strcat'], 1, 'Mảng 5 phần tử chỉ chứa được chuỗi tối đa 4 ký tự.')}
`
});
