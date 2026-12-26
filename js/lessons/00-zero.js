'use strict';

/* =========================================================
   Phần "Học từ đầu" cho các bài khó (struct, con trỏ, cấp phát
   động, file, DSLK, stack/queue). Viết cho người CHƯA biết gì:
   vấn đề → hình dung → ví dụ nhỏ nhất giải thích từng dòng →
   quy tắc cốt lõi → tự kiểm tra. Được chèn vào đầu mỗi bài.
   ========================================================= */

// Bảng "dòng code | nghĩa là gì"
function lineNotes(rows) {
  return `<table class="ln-notes"><thead><tr><th>Dòng code</th><th>Nghĩa là gì</th></tr></thead><tbody>${rows.map(([c, n]) =>
    `<tr><td><code>${esc(c)}</code></td><td>${n}</td></tr>`).join('')}</tbody></table>`;
}
// Khung các bước
function steps(items) {
  return `<ol class="zsteps">${items.map(t => `<li>${t}</li>`).join('')}</ol>`;
}
function zero(id, html) {
  return `<section class="zero" id="zero">
  <div class="zero-head"><span class="zero-badge">Học từ đầu</span><span class="muted">Chưa học bài này bao giờ? Đọc phần này trước. Đã nắm rồi thì nhảy xuống phần ôn chi tiết.</span></div>
  ${html}
  <p class="zero-next">Xong phần nền tảng. Các mục bên dưới đi sâu từng thao tác, có mô phỏng chạy từng bước và bài tập theo dạng đề.</p>
</section>`;
}

const ZERO = {};

/* ------------------------------ STRUCT ------------------------------ */
ZERO.struct = () => zero('struct', R`
<h3>1. Vấn đề: dữ liệu của một "đối tượng" bị xé lẻ</h3>
<p>Giả sử cần lưu 50 sinh viên, mỗi người có <b>tên</b>, <b>MSSV</b>, <b>điểm</b>. Chỉ với kiến thức mảng, bạn phải dùng 3 mảng song song:</p>
${CN`
string names[50];
int ids[50];
double scores[50];   // sinh viên thứ i = names[i], ids[i], scores[i]`}
<p>Mọi thao tác đều phải làm trên cả 3 mảng cùng lúc. Sắp xếp theo điểm mà quên hoán đổi ${K`names`} là tên bị gán nhầm điểm. Hàm in một sinh viên cần 3 tham số. Càng nhiều thông tin, càng dễ sai.</p>

<h3>2. Hình dung: struct là một "mẫu phiếu"</h3>
<p>Struct cho phép tự tạo <b>một kiểu dữ liệu mới</b> gom nhiều thông tin lại. Hãy nghĩ tới <b>mẫu phiếu thông tin</b> in sẵn các ô "Họ tên / MSSV / Điểm":</p>
<ul>
<li>Định nghĩa ${K`struct Student {...};`} = thiết kế mẫu phiếu. <b>Chưa có phiếu nào được điền</b>, chưa có dữ liệu nào trong bộ nhớ.</li>
<li>Khai báo ${K`Student a;`} = lấy một tờ phiếu trắng theo mẫu đó. Lúc này mới có biến thật.</li>
<li>Mỗi ô trên phiếu gọi là một <b>trường</b> (field / member). Truy cập bằng dấu chấm: ${K`a.name`}, ${K`a.score`}.</li>
</ul>

<h3>3. Chương trình nhỏ nhất</h3>
${C`
struct Student {
    string name;
    int id;
    double score;
};

int main() {
    Student a;
    a.name = "An";
    a.id = 2401;
    a.score = 8.5;
    Student b = a;
    b.score = 9;
    cout << a.name << " " << a.score << " | " << b.name << " " << b.score;
}`}
${lineNotes([
  ['struct Student { ... };', 'Tạo kiểu mới tên <b>Student</b> (viết hoa chữ đầu theo quy ước). Bên trong liệt kê các trường và kiểu của chúng. <b>Dấu ; sau } là bắt buộc</b>, quên nó là lỗi biên dịch khó hiểu.'],
  ['Student a;', 'Tạo biến <b>a</b> kiểu Student. a chứa đủ 3 ô: name, id, score.'],
  ['a.name = "An";', 'Dấu chấm = "vào ô name của a". Mỗi trường dùng y như một biến bình thường cùng kiểu.'],
  ['Student b = a;', 'Gán struct cho struct: <b>chép toàn bộ</b> các trường. b là một tờ phiếu khác, độc lập với a.'],
  ['b.score = 9;', 'Chỉ sửa phiếu b. Phiếu a vẫn giữ 8.5.'],
])}
${predict('Chạy chương trình trên, màn hình in gì?', S`
struct Student {
    string name;
    int id;
    double score;
};

int main() {
    Student a;
    a.name = "An";
    a.id = 2401;
    a.score = 8.5;
    Student b = a;
    b.score = 9;
    cout << a.name << " " << a.score << " | " << b.name << " " << b.score;
}`, 'An 8.5 | An 9', 'Gán struct là chép giá trị, không phải "đặt tên khác cho cùng một phiếu". Sửa b không ảnh hưởng a.')}

<h3>4. Dùng struct trong hàm và trong mảng</h3>
${C`
void printStudent(const Student& s) {      // & : không chép cả phiếu; const : hứa không sửa
    cout << s.name << " (" << s.id << "): " << s.score << "\n";
}
void addBonus(Student& s, double bonus) {  // & không const : muốn sửa phiếu gốc
    s.score += bonus;
}

Student list[50];      // mảng 50 phiếu
int n = 2;
list[0] = {"An", 2401, 8.5};          // gán nhanh theo đúng thứ tự trường
list[1] = {"Binh", 2402, 7};
addBonus(list[1], 0.5);
for (int i = 0; i < n; i++) printStudent(list[i]);`}
<p>Đọc ${K`list[1].score`} từ trái sang phải: phần tử số 1 của mảng, rồi ô score của phiếu đó.</p>

<h3>5. Bốn quy tắc cốt lõi</h3>
${steps([
  `Biến struct dùng <b>dấu chấm</b> ${K`a.score`}. Con trỏ tới struct dùng <b>mũi tên</b> ${K`p->score`}, viết gọn của ${K`(*p).score`}. Mục "Con trỏ tới struct" bên dưới nói kỹ.`,
  `Không ${K`cout << a;`} và không so sánh ${K`a == b`} cả struct được: phải in hoặc so <b>từng trường</b>.`,
  `Truyền vào hàm: muốn sửa thì dùng ${K`Student& s`}; chỉ đọc thì dùng ${K`const Student& s`}. Truyền thẳng ${K`Student s`} thì hàm nhận <b>bản sao</b>, sửa bên trong không có tác dụng bên ngoài.`,
  `Đọc đề, mỗi "thông tin" của một đối tượng thành một trường. Chọn kiểu theo dữ liệu: tên → ${K`string`} hoặc ${K`char[]`}; số lượng → ${K`int`}; giá, điểm → ${K`double`}.`,
])}
${mcq('Sau dòng <code>struct Point { int x; int y; };</code> (chưa có dòng nào khác), trong bộ nhớ đã có bao nhiêu biến kiểu Point?',
  ['0 biến', '1 biến', '2 biến (x và y)', 'Tuỳ trình biên dịch'], 0,
  'Định nghĩa struct chỉ là <b>thiết kế mẫu phiếu</b>. Phải có <code>Point p;</code> thì mới có biến.')}
${mcq('Hàm <code>void reset(Student s) { s.score = 0; }</code>. Gọi <code>reset(a);</code> với a.score = 8.5. Sau lời gọi, a.score bằng bao nhiêu?',
  ['0', '8.5', 'Lỗi biên dịch', 'Giá trị rác'], 1,
  'Tham số <code>Student s</code> nhận <b>bản sao</b> của a, nên hàm chỉ sửa bản sao. Muốn sửa a phải viết <code>Student&amp; s</code>.')}
`);

/* ------------------------------ CON TRỎ ------------------------------ */
ZERO.pointer = () => zero('pointer', R`
<h3>1. Vấn đề: hàm không sửa được biến của người gọi</h3>
${C`
void swapValue(int a, int b) { int t = a; a = b; b = t; }
int main() {
    int x = 1, y = 2;
    swapValue(x, y);
    cout << x << " " << y;   // vẫn in 1 2 !
}`}
<p>Lý do: ${K`a`} và ${K`b`} là <b>bản sao</b> của x và y. Hàm đổi chỗ hai bản sao, rồi bản sao biến mất khi hàm kết thúc. Muốn hàm đụng được vào x, y thật thì phải đưa cho hàm <b>"chỗ ở" của x và y</b> thay vì giá trị của chúng. "Chỗ ở" đó gọi là <b>địa chỉ</b>, còn biến dùng để cất địa chỉ gọi là <b>con trỏ</b>.</p>

<h3>2. Hình dung: dãy tủ đồ đánh số</h3>
<ul>
<li>Bộ nhớ (RAM) là một dãy rất dài các ngăn tủ. Mỗi ngăn 1 byte, có <b>số thứ tự</b> riêng, gọi là địa chỉ, thường viết dạng hex như ${K`0x100`}.</li>
<li>Khai báo ${K`int x = 5;`} là dán nhãn "x" lên vài ngăn liền nhau (int chiếm 4 byte) và bỏ số 5 vào đó.</li>
<li><b>Con trỏ</b> cũng là một biến, nhưng thứ nó cất bên trong là <b>số ngăn của biến khác</b>, giống tờ giấy ghi "đồ nằm ở ngăn 0x100". Khi vẽ, ta vẽ con trỏ thành một <b>mũi tên</b> chỉ tới biến đó.</li>
</ul>

<h3>3. Chương trình nhỏ nhất</h3>
${C`
int x = 5;
int* p = &x;
cout << *p << "\n";
*p = 7;
cout << x << "\n";
int y = 100;
p = &y;
*p = *p + 1;
cout << x << " " << y;`}
${lineNotes([
  ['int x = 5;', 'Ngăn tên x chứa 5. Giả sử x nằm ở địa chỉ 0x100.'],
  ['int* p = &x;', '<b>int*</b> = "kiểu con trỏ tới int". <b>&x</b> = "địa chỉ của x" = 0x100. Vậy p chứa 0x100, tức <b>p trỏ tới x</b>. Vẽ: p ──▶ x.'],
  ['cout << *p;', '<b>*p</b> = "đi theo mũi tên của p, lấy thứ ở đó" = giá trị của x = 5. (Còn <code>cout &lt;&lt; p</code> sẽ in chính địa chỉ 0x100.)'],
  ['*p = 7;', 'Đi theo mũi tên rồi <b>ghi</b> 7 vào đó, nên x thành 7 dù dòng này không nhắc tới tên x.'],
  ['p = &y;', 'Không có dấu *, nên đây là đổi <b>chính con trỏ</b>: mũi tên giờ chỉ sang y. x không bị ảnh hưởng.'],
  ['*p = *p + 1;', 'Lấy giá trị ở chỗ p trỏ tới (y = 100), cộng 1, ghi lại vào đó: y = 101.'],
])}
${predict('Chương trình trên in ra gì?', S`
int x = 5;
int* p = &x;
cout << *p << "\n";
*p = 7;
cout << x << "\n";
int y = 100;
p = &y;
*p = *p + 1;
cout << x << " " << y;`, '5\n7\n7 101', 'Sau <code>p = &amp;y</code>, mọi thao tác <code>*p</code> đều tác động lên y, còn x giữ nguyên 7.')}

<h3>4. Hai ký hiệu, mỗi cái hai nghĩa: dễ nhầm nhất</h3>
<table class="t">
<tr><th>Viết ở đâu</th><th><code>*</code></th><th><code>&amp;</code></th></tr>
<tr><td>Trong <b>khai báo</b> (có tên kiểu đứng trước)</td><td>${K`int* p;`} khai báo p là con trỏ</td><td>${K`int& r = x;`} khai báo r là <b>tham chiếu</b>, một tên khác của x (không phải con trỏ)</td></tr>
<tr><td>Trong <b>biểu thức</b></td><td>${K`*p`} đi theo mũi tên (giải tham chiếu)</td><td>${K`&x`} lấy địa chỉ của x</td></tr>
</table>
<p>Mẹo đọc: gặp ${K`*`} hoặc ${K`&`}, hỏi ngay <b>"đây là khai báo hay đang dùng?"</b>.</p>

<h3>5. Giải quyết vấn đề ban đầu</h3>
${C`
void swapPtr(int* a, int* b) {   // nhận ĐỊA CHỈ
    int t = *a;                  // t = giá trị ở chỗ a trỏ tới (x)
    *a = *b;                     // ghi vào chỗ của x giá trị của y
    *b = t;
}
// gọi: swapPtr(&x, &y);         // đưa địa chỉ của x, y`}
<p>C++ còn có cách gọn hơn là <b>tham chiếu</b>: ${K`void swapRef(int& a, int& b)`}, gọi ${K`swapRef(x, y)`}. Bên trong viết ${K`a = b`} như biến thường nhưng thực chất là sửa x, y. Đề vẫn hay hỏi phiên bản con trỏ vì nó lộ rõ cơ chế.</p>
${predict('Đoán output:', S`
void swapPtr(int* a, int* b) { int t = *a; *a = *b; *b = t; }
int main() {
    int x = 1, y = 2;
    swapPtr(&x, &y);
    cout << x << " " << y;
}`, '2 1')}

<h3>6. Cách làm bài con trỏ: luôn vẽ</h3>
${steps([
  'Mỗi biến thường: một hộp có tên, ghi giá trị bên trong.',
  'Mỗi con trỏ: một hộp, vẽ mũi tên tới hộp nó trỏ. Con trỏ chưa gán thì ghi "?" (rác). Con trỏ <code>nullptr</code> thì ghi NULL, không có mũi tên.',
  'Chạy từng dòng. Có dấu * thì đi theo mũi tên rồi sửa hộp ở đầu kia. Không có dấu * thì sửa chính hộp con trỏ (vẽ lại mũi tên).',
])}
${mcq('Đoạn <code>int* p; *p = 3;</code> có vấn đề gì?',
  ['Không sao, p sẽ trỏ tới số 3', 'p chưa được gán địa chỉ nên trỏ vào chỗ ngẫu nhiên. Ghi vào đó là lỗi (hành vi không xác định, có thể crash)', 'Lỗi biên dịch vì thiếu &', 'Phải viết p = 3'], 1,
  'Khai báo con trỏ <b>không</b> tạo ra chỗ để chứa int. p chứa rác, nên <code>*p</code> là đi theo một mũi tên chỉ lung tung. Luôn khởi tạo: <code>int* p = &amp;x;</code> hoặc <code>int* p = nullptr;</code>.')}
`);

/* -------------------------- CẤP PHÁT ĐỘNG -------------------------- */
ZERO.dynamic = () => zero('dynamic', R`
<h3>1. Vấn đề: chưa biết trước cần bao nhiêu chỗ</h3>
<p>Đề cho "đọc n, rồi n số". Với mảng tĩnh bạn phải đoán trước: ${K`int a[1000];`}. Nếu n = 5 thì phí 995 ô; nếu n = 2000 thì tràn mảng. Còn ${K`int a[n];`} với n nhập lúc chạy <b>không phải C++ chuẩn</b> (một số máy chấm báo lỗi, nên đừng dùng).</p>
<p>Vấn đề thứ hai: biến tạo trong hàm sẽ <b>biến mất khi hàm kết thúc</b>. Muốn hàm "tạo ra một mảng rồi trả về" thì cần chỗ chứa sống lâu hơn hàm.</p>

<h3>2. Hình dung: bàn làm việc và nhà kho</h3>
<ul>
<li><b>Stack</b> giống bàn làm việc của từng hàm. Biến thường nằm ở đây; hàm chạy xong thì bàn được dọn sạch, tự động.</li>
<li><b>Heap</b> giống một nhà kho lớn. ${K`new`} là <b>thuê</b> một khoang: kho đưa lại cho bạn <b>địa chỉ</b> của khoang, và bạn cất địa chỉ đó trong một con trỏ. Khoang tồn tại cho tới khi bạn ${K`delete`} (trả lại), kể cả khi hàm đã kết thúc.</li>
<li>Quên trả thì kho cứ bị chiếm dần: <b>rò rỉ bộ nhớ</b> (memory leak). Trả rồi mà vẫn dùng tiếp là vào khoang người khác đang thuê: lỗi.</li>
</ul>

<h3>3. Chương trình nhỏ nhất</h3>
${C`
int n;
cin >> n;
int* a = new int[n];
for (int i = 0; i < n; i++) a[i] = i * 10;
cout << a[n - 1];
delete[] a;
a = nullptr;`}
${lineNotes([
  ['int* a = new int[n];', 'Thuê n ô int <b>liền nhau</b> trên heap. new trả về địa chỉ ô đầu tiên, cất vào con trỏ a.'],
  ['a[i] = i * 10;', 'Dùng <b>y hệt mảng thường</b>. a[i] chính là *(a + i): đi tới ô thứ i tính từ ô đầu.'],
  ['delete[] a;', 'Trả lại cả khối. Có [] vì lúc thuê dùng new[]. Quy tắc cặp: <b>new ↔ delete</b>, <b>new[] ↔ delete[]</b>.'],
  ['a = nullptr;', 'Sau khi trả, a vẫn còn giữ địa chỉ cũ (con trỏ "treo"). Gán nullptr để lỡ dùng lại thì lỗi rõ ràng, không âm thầm sai.'],
])}

<h3>4. Hàm tạo mảng và trả về</h3>
${C`
int* makeSquares(int n) {
    int* a = new int[n];             // nằm trên heap → còn sống sau khi hàm kết thúc
    for (int i = 0; i < n; i++) a[i] = i * i;
    return a;                        // trả về ĐỊA CHỈ, người gọi chịu trách nhiệm delete[]
}
int* wrong() {
    int local[3] = {1, 2, 3};        // nằm trên stack của hàm
    return local;                    // SAI: hàm kết thúc là local bị dọn, địa chỉ trả về vô nghĩa
}`}
${predict('Đoán output:', S`
int* makeSquares(int n) {
    int* a = new int[n];
    for (int i = 0; i < n; i++) a[i] = i * i;
    return a;
}
int main() {
    int* p = makeSquares(4);
    cout << p[3] << " " << *(p + 2);
    delete[] p;
}`, '9 4', 'Mảng là 0 1 4 9. <code>p[3]</code> = 9; <code>*(p + 2)</code> chính là <code>p[2]</code> = 4.')}

<h3>5. Quy tắc cốt lõi</h3>
${steps([
  `Mỗi ${K`new`} phải có <b>đúng một</b> ${K`delete`} tương ứng: không thiếu (rò rỉ), không thừa (xoá 2 lần là crash).`,
  `${K`new T[n]`} đi với ${K`delete[] p`}; ${K`new T`} (một phần tử) đi với ${K`delete p`}.`,
  `Trước khi gán con trỏ sang khối mới, hãy ${K`delete[]`} khối cũ, nếu không sẽ mất địa chỉ khối cũ mãi mãi.`,
  `Hàm muốn <b>đổi chính con trỏ</b> của người gọi (cấp phát lại, gán nullptr) thì tham số phải là ${K`int*& p`} (tham chiếu tới con trỏ).`,
])}
${mcq('<code>int* a = new int[5]; ... delete a;</code> sai ở đâu?',
  ['Không sai', 'Phải dùng <code>delete[] a;</code> vì cấp phát bằng new[]', 'Phải dùng <code>free(a)</code>', 'Phải delete từng phần tử a[i]'], 1,
  'new[] phải đi với delete[]. Dùng delete thường là hành vi không xác định. Đây là lỗi kinh điển trong dạng tìm lỗi.')}
`);

/* ---------------------------- FILE VĂN BẢN ---------------------------- */
ZERO.textfile = () => zero('textfile', R`
<h3>1. Vấn đề: dữ liệu biến mất khi tắt chương trình</h3>
<p>Mọi biến đều nằm trong RAM; chương trình kết thúc là mất hết. Muốn lưu lại (danh sách sản phẩm, điểm thi...), hoặc muốn đọc vào 1000 dòng dữ liệu thay vì gõ tay, ta dùng <b>file</b>.</p>

<h3>2. Hình dung: cin và cout, nhưng nối với file</h3>
<ul>
<li>${K`cin`} đọc từ bàn phím. ${K`ifstream fin("a.txt")`} tạo một "cin" đọc từ file a.txt. Mọi thứ bạn biết về ${K`cin >>`} và ${K`getline`} đều dùng được với fin.</li>
<li>${K`cout`} ghi ra màn hình. ${K`ofstream fout("b.txt")`} tạo một "cout" ghi vào file b.txt.</li>
<li>File văn bản chỉ là một dãy <b>ký tự</b>, giống hệt những gì bạn sẽ gõ. Có một <b>con trỏ đọc</b> (vị trí đang đọc) chạy từ đầu tới cuối: đọc tới đâu nó tiến tới đó, không quay lại.</li>
</ul>

<h3>3. Chương trình nhỏ nhất</h3>
<p>File <b>diem.txt</b> (dòng đầu là số người):</p>
<pre class="code nonum"><span class="ln">3</span><span class="ln">An 8.5</span><span class="ln">Binh 7</span><span class="ln">Chi 9.25</span></pre>
${C`
#include <iostream>
#include <fstream>
#include <string>
using namespace std;

int main() {
    ifstream fin("diem.txt");
    if (!fin.is_open()) {
        cout << "Khong mo duoc file";
        return 1;
    }
    int n;
    fin >> n;
    string name;
    double score, sum = 0;
    for (int i = 0; i < n; i++) {
        fin >> name >> score;
        sum += score;
    }
    fin.close();

    ofstream fout("ketqua.txt");
    fout << "Trung binh: " << sum / n << "\n";
    fout.close();
}`}
${lineNotes([
  ['#include <fstream>', 'Thư viện chứa ifstream / ofstream (được phép dùng trong đề).'],
  ['ifstream fin("diem.txt");', 'Mở file để <b>đọc</b>. File phải nằm cùng thư mục với chương trình đang chạy (hoặc ghi đường dẫn đầy đủ).'],
  ['if (!fin.is_open())', '<b>Luôn kiểm tra</b>: sai tên file, file không tồn tại thì mọi lệnh đọc sau đó đều thất bại âm thầm. Đề thường cho điểm phần này.'],
  ['fin >> n;', 'Đọc số 3, giống <code>cin &gt;&gt; n</code>. Con trỏ đọc dừng ngay sau chữ số 3.'],
  ['fin >> name >> score;', '>> tự bỏ qua khoảng trắng và xuống dòng rồi đọc tới khoảng trắng kế tiếp: "An" rồi 8.5. Vòng sau đọc "Binh" 7...'],
  ['fin.close();', 'Đóng file khi dùng xong.'],
  ['ofstream fout("ketqua.txt");', 'Mở file để <b>ghi</b>. Nếu file đã có, <b>nội dung cũ bị xoá sạch</b>. Muốn ghi nối đuôi: <code>ofstream fout("x.txt", ios::app);</code>'],
  ['fout << ... ;', 'Ghi y như cout.'],
])}

<h3>4. Ba cách đọc, dùng khi nào</h3>
<table class="t">
<tr><th>Cách</th><th>Đọc được</th><th>Dùng khi</th></tr>
<tr><td>${K`fin >> x`}</td><td>Một "từ" hoặc một số, dừng ở khoảng trắng</td><td>Dữ liệu cách nhau bởi khoảng trắng, không có tên chứa dấu cách</td></tr>
<tr><td>${K`getline(fin, s)`}</td><td>Cả dòng tới trước '\n'</td><td>Tên có dấu cách ("Nguyen Van A"), hoặc cần tự tách dòng</td></tr>
<tr><td>${K`getline(fin, s, ',')`}</td><td>Tới trước dấu ',' (hoặc ký tự bạn chọn)</td><td>Dòng dạng <code>SP01,Ban phim,250000</code>. Đây là dạng đề TCTA hay ra nhất</td></tr>
</table>
${box('warn', 'Bẫy kinh điển khi trộn >> với getline', R`Sau ${K`fin >> n;`} con trỏ đọc vẫn đứng <b>trước ký tự xuống dòng</b>. getline ngay sau đó sẽ đọc được một chuỗi rỗng. Cách sửa: ${K`fin.ignore(1000, '\n');`} trước khi getline.`)}

<h3>5. Không biết trước có bao nhiêu dòng</h3>
${CN`
while (fin >> name >> score) {   // phép đọc thành công mới vào thân vòng lặp
    ...                          // hết file → đọc thất bại → vòng lặp dừng đúng lúc
}`}
<p>Đừng viết ${K`while (!fin.eof())`}. Mục "Bẫy eof()" bên dưới có mô phỏng cho thấy vì sao nó đọc thừa một lần.</p>
${mcq('Trong file <b>out.txt</b> đang có 10 dòng. Chương trình chạy <code>ofstream f("out.txt"); f &lt;&lt; "Hi";</code>. Sau đó file chứa gì?',
  ['10 dòng cũ + "Hi"', 'Chỉ còn "Hi"', '"Hi" + 10 dòng cũ', 'Không đổi vì file đã tồn tại'], 1,
  'Mặc định ofstream mở ở chế độ ghi đè: xoá sạch rồi ghi. Muốn nối đuôi phải thêm <code>ios::app</code>.')}
${mcq('File chứa dòng <code>Nguyen Van A 8.5</code>. Đọc bằng <code>fin &gt;&gt; name &gt;&gt; score;</code> (name là string) thì name và score là gì?',
  ['name = "Nguyen Van A", score = 8.5', 'name = "Nguyen", rồi đọc "Van" vào score bị lỗi, score không đọc được', 'name = "Nguyen Van A 8.5"', 'Lỗi biên dịch'], 1,
  '>> dừng ở khoảng trắng nên chỉ lấy được "Nguyen". Sau đó cố đọc "Van" thành double thì thất bại, luồng chuyển sang trạng thái lỗi. Tên có dấu cách phải dùng getline với dấu phân cách.')}
`);

/* ---------------------------- FILE NHỊ PHÂN ---------------------------- */
ZERO.binfile = () => zero('binfile', R`
<h3>1. Vấn đề: file văn bản phải "dịch" và phải đọc tuần tự</h3>
<ul>
<li>Trong RAM, ${K`int x = 258`} là 4 byte. Ghi ra file văn bản, nó thành 3 <b>ký tự</b> '2' '5' '8'; đọc lại phải dịch chữ sang số. Số 7 thì chỉ 1 ký tự, số 1000000 thì 7 ký tự: <b>mỗi dòng dài ngắn khác nhau</b>.</li>
<li>Vì độ dài không đều, muốn lấy dòng thứ 1000 thì bắt buộc đọc qua 999 dòng trước.</li>
</ul>
<p>File nhị phân giải quyết cả hai: <b>chép nguyên các byte trong RAM ra đĩa</b>, không dịch gì cả.</p>

<h3>2. Hình dung: chụp ảnh vùng nhớ</h3>
<ul>
<li>${K`write`} giống chụp ảnh vùng nhớ của một biến (đúng sizeof byte) rồi dán liên tiếp vào file.</li>
<li>${K`read`} dán ngược tấm ảnh đó vào vùng nhớ của một biến cùng kiểu, nên biến có lại đúng giá trị cũ.</li>
<li>Mọi bản ghi cùng kiểu đều dài <b>đúng sizeof</b>, nên bản ghi thứ i bắt đầu ở byte <b>i × sizeof</b>. Có thể nhảy thẳng tới đó bằng ${K`seekg`}, không cần đọc qua các bản ghi trước.</li>
<li>Mở file nhị phân bằng Notepad sẽ thấy ký tự lạ: đó là byte thô, không phải chữ.</li>
</ul>

<h3>3. Chương trình nhỏ nhất: ghi rồi đọc lại một struct</h3>
${C`
struct Point {
    int x, y;
};

int main() {
    Point a = {3, 258};
    ofstream fout("p.bin", ios::binary);
    fout.write((char*)&a, sizeof(Point));
    fout.close();

    Point b;
    ifstream fin("p.bin", ios::binary);
    fin.read((char*)&b, sizeof(Point));
    fin.close();
    cout << b.x << " " << b.y;
}`}
${lineNotes([
  ['ios::binary', 'Mở ở chế độ nhị phân. Quên cờ này trên Windows thì một số byte (như 0x0A) bị biến đổi khi ghi/đọc.'],
  ['(char*)&a', '<b>&a</b> là địa chỉ của a. write chỉ hiểu "một dãy byte" nên phải ép địa chỉ về kiểu <b>char*</b> (con trỏ tới byte).'],
  ['sizeof(Point)', 'Số byte cần chép: 2 int × 4 = 8 byte. Đây là lý do mọi bản ghi dài bằng nhau.'],
  ['fin.read((char*)&b, sizeof(Point));', 'Đọc 8 byte từ file, đặt thẳng vào vùng nhớ của b, nên b.x = 3, b.y = 258.'],
])}
${predict('Chương trình trên in ra gì?', S`
struct Point {
    int x, y;
};

int main() {
    Point a = {3, 258};
    ofstream fout("p.bin", ios::binary);
    fout.write((char*)&a, sizeof(Point));
    fout.close();

    Point b;
    ifstream fin("p.bin", ios::binary);
    fin.read((char*)&b, sizeof(Point));
    fin.close();
    cout << b.x << " " << b.y;
}`, '3 258', 'Ghi 8 byte, đọc lại đúng 8 byte vào cùng kiểu struct nên được lại nguyên giá trị.')}

<h3>4. Nhảy tới bản ghi thứ i</h3>
${CN`
Point p;
fin.seekg(i * sizeof(Point));           // đặt con trỏ đọc tới byte i*8 (tính từ đầu file, i từ 0)
fin.read((char*)&p, sizeof(Point));     // đọc đúng bản ghi thứ i

fin.seekg(0, ios::end);                 // nhảy tới cuối file
int count = fin.tellg() / sizeof(Point); // tellg = vị trí hiện tại = kích thước file → số bản ghi`}

<h3>5. Quy tắc cốt lõi</h3>
${steps([
  `Luôn có ${K`ios::binary`}, luôn dùng ${K`(char*)&bien`} và ${K`sizeof`} của đúng kiểu.`,
  `Struct ghi xuống file nhị phân <b>không được chứa ${K`string`} hay con trỏ</b>: thứ được chép chỉ là địa chỉ bên trong, không phải nội dung chữ. Dùng mảng ký tự cố định như ${K`char name[30];`}.`,
  `Đọc và ghi phải dùng <b>cùng một định nghĩa struct</b> (cùng thứ tự, cùng kiểu trường), nếu không các byte sẽ bị hiểu sai.`,
  `Đọc cả mảng một lần: ${K`fin.read((char*)arr, n * sizeof(T));`}. Không có & vì tên mảng đã là địa chỉ.`,
])}
${mcq('Struct <code>struct SV { string name; double gpa; };</code> được ghi bằng <code>write</code> ra file, rồi một chương trình khác đọc lại bằng <code>read</code>. Điều gì xảy ra?',
  ['Đọc lại bình thường', 'name bị hỏng: file chỉ lưu các byte bên trong đối tượng string (có con trỏ tới vùng chữ trong RAM của chương trình cũ), không lưu nội dung chữ', 'Lỗi biên dịch', 'gpa bị hỏng còn name đúng'], 1,
  'Đề CNTN và senior đều dùng <code>char name[...]</code> cho struct ghi nhị phân là vì lý do này.')}
`);

/* ---------------------------- DSLK ---------------------------- */
ZERO.linkedlist = () => zero('linkedlist', R`
<p class="muted">Cần nắm trước: struct (dấu chấm, mũi tên ${K`->`}), con trỏ (vẽ hộp và mũi tên), ${K`new`}/${K`delete`}. Chưa chắc thì xem phần "Học từ đầu" của các bài 9, 10, 11.</p>

<h3>1. Vấn đề: mảng phải nằm liền nhau</h3>
<p>Các phần tử mảng nằm sát nhau trong bộ nhớ. Muốn chèn một số vào <b>đầu</b> mảng 1 triệu phần tử thì phải dời 1 triệu phần tử sang phải một ô. Kích thước mảng tĩnh lại cố định từ đầu.</p>

<h3>2. Hình dung: trò truy tìm kho báu</h3>
<ul>
<li>Mỗi phần tử là một <b>tờ giấy</b> (gọi là <b>node</b>) ghi 2 thứ: một <b>giá trị</b> và <b>chỗ giấu tờ tiếp theo</b> (địa chỉ node kế tiếp, con trỏ ${K`pNext`}).</li>
<li>Các tờ giấy nằm rải rác khắp nơi (trên heap, tạo bằng new). Chỉ cần biết <b>tờ đầu tiên</b> nằm ở đâu (con trỏ ${K`pHead`}) là lần ra được hết.</li>
<li>Tờ cuối cùng ghi "hết" ở chỗ tờ tiếp theo, tức ${K`pNext = nullptr`}.</li>
<li>Chèn thêm một tờ vào đầu? Viết tờ mới, ghi trên đó "tờ tiếp theo là tờ đầu cũ", rồi báo "tờ đầu giờ là tờ mới". <b>Không phải dời tờ nào cả</b>, chỉ đổi vài mũi tên.</li>
</ul>

<h3>3. Chương trình nhỏ nhất: tự tay nối 3 node</h3>
${C`
struct Node {
    int data;
    Node* pNext;
};

int main() {
    Node* a = new Node;  a->data = 7;
    Node* b = new Node;  b->data = 2;
    Node* c = new Node;  c->data = 9;
    a->pNext = b;
    b->pNext = c;
    c->pNext = nullptr;
    Node* pHead = a;

    for (Node* p = pHead; p != nullptr; p = p->pNext)
        cout << p->data << " ";
}`}
${lineNotes([
  ['struct Node { int data; Node* pNext; };', 'Một node gồm dữ liệu và một con trỏ tới <b>node cùng kiểu</b> (struct "tự trỏ").'],
  ['Node* a = new Node;', 'Tạo một node trên heap, a giữ địa chỉ của nó. Node mới tạo có pNext là rác, phải tự gán.'],
  ['a->data = 7;', '<b>a-&gt;data</b> = "đi theo con trỏ a, vào ô data" = <code>(*a).data</code>. Với con trỏ thì dùng -&gt;, với biến struct thì dùng dấu chấm.'],
  ['a->pNext = b;', 'Mũi tên từ node 7 sang node 2. Vẽ: [7]──▶[2].'],
  ['c->pNext = nullptr;', 'Node 9 là node cuối. <b>Bắt buộc</b>: thiếu dòng này thì vòng duyệt sẽ chạy vào vùng rác.'],
  ['Node* pHead = a;', 'Chỉ cần giữ địa chỉ node đầu. a, b, c chỉ là biến tạm, có thể bỏ.'],
  ['for (Node* p = pHead; p != nullptr; p = p->pNext)', 'Mẫu duyệt: dùng một con trỏ <b>p riêng</b> đi từ đầu; mỗi bước nhảy sang node kế (<code>p = p-&gt;pNext</code>); dừng khi p rơi ra khỏi node cuối (nullptr).'],
])}

<h3>4. Thêm vào đầu: chỉ đổi mũi tên, và thứ tự rất quan trọng</h3>
${C`
Node* d = new Node;
d->data = 5;
d->pNext = pHead;   // (1) node mới trỏ vào node đầu cũ
pHead = d;          // (2) cập nhật đầu danh sách`}
<p>Đảo thứ tự (2) trước (1) thì sao? ${K`pHead = d`} trước, rồi ${K`d->pNext = pHead`} khiến d trỏ vào <b>chính nó</b>, và cả danh sách cũ bị mất dấu. Quy tắc chung: <b>nối node mới vào phần còn lại trước, sửa con trỏ đang giữ danh sách sau</b>.</p>
${predict('Nối 3 node như mục 3, rồi thêm 5 vào đầu như mục 4, rồi duyệt in. Output là gì?', S`
struct Node {
    int data;
    Node* pNext;
};

int main() {
    Node* a = new Node;  a->data = 7;
    Node* b = new Node;  b->data = 2;
    Node* c = new Node;  c->data = 9;
    a->pNext = b;
    b->pNext = c;
    c->pNext = nullptr;
    Node* pHead = a;

    Node* d = new Node;
    d->data = 5;
    d->pNext = pHead;
    pHead = d;

    for (Node* p = pHead; p != nullptr; p = p->pNext)
        cout << p->data << " ";
    while (pHead != nullptr) { Node* t = pHead; pHead = pHead->pNext; delete t; }
}`, '5 7 2 9 ', 'Vòng while cuối chương trình là cách giải phóng cả danh sách: giữ node đầu vào t, dời pHead sang node kế, rồi mới delete t.')}

<h3>5. Bốn câu hỏi trước khi viết bất kỳ hàm DSLK nào</h3>
${steps([
  '<b>Danh sách rỗng</b> (pHead == nullptr) thì hàm có chạy đúng không? Có truy cập <code>pHead-&gt;...</code> khi pHead là nullptr không?',
  '<b>Chỉ có 1 node</b> thì sao?',
  'Thao tác có làm <b>đổi node đầu</b> không (thêm/xoá ở đầu, đảo ngược)? Nếu có, hàm phải nhận <code>Node*&amp; pHead</code> hoặc trả về đầu mới, nếu không main không thấy thay đổi.',
  'Ở <b>node cuối</b>: pNext đã là nullptr chưa? Có node nào bị bỏ rơi mà chưa delete không?',
])}
${mcq('Vì sao khi duyệt in, không nên viết <code>while (pHead != nullptr) { cout &lt;&lt; pHead-&gt;data; pHead = pHead-&gt;pNext; }</code> (trong main)?',
  ['Chạy chậm hơn', 'In xong thì pHead đã thành nullptr, mất địa chỉ đầu danh sách: không duyệt lại được, không delete được (rò rỉ)', 'Lỗi biên dịch', 'In sai thứ tự'], 1,
  'Luôn dùng một con trỏ tạm <code>p</code> để đi, giữ nguyên pHead.')}
`);

/* -------------------------- STACK / QUEUE -------------------------- */
ZERO.stackqueue = () => zero('stackqueue', R`
<h3>1. Hình dung</h3>
<ul>
<li><b>Stack (ngăn xếp)</b> giống một chồng đĩa: chỉ đặt thêm lên <b>trên cùng</b> và chỉ lấy ra cái <b>trên cùng</b>. Cái vào sau ra trước: <b>LIFO</b> (Last In, First Out). Trong đời thật có nút Undo, nút Back của trình duyệt, kiểm tra cặp ngoặc.</li>
<li><b>Queue (hàng đợi)</b> giống hàng người mua vé: người mới đứng vào <b>cuối hàng</b>, người được phục vụ là người <b>đầu hàng</b>. Vào trước ra trước: <b>FIFO</b> (First In, First Out). Trong đời thật có hàng đợi máy in, xử lý yêu cầu theo thứ tự.</li>
</ul>
<p>Điểm mấu chốt: stack và queue <b>không phải cấu trúc mới</b>. Chúng chỉ là một mảng hoặc một DSLK, bị <b>giới hạn</b> chỉ được thao tác ở đúng một hai vị trí. Giới hạn đó giúp code đơn giản và đúng ý đồ.</p>
<table class="t">
<tr><th></th><th>Thêm vào</th><th>Lấy ra</th><th>Xem không lấy</th><th>Kiểm tra</th></tr>
<tr><td>Stack</td><td>push (lên đỉnh)</td><td>pop (từ đỉnh)</td><td>top / peek</td><td>isEmpty</td></tr>
<tr><td>Queue</td><td>enqueue (vào cuối)</td><td>dequeue (từ đầu)</td><td>front</td><td>isEmpty</td></tr>
</table>

<h3>2. Stack nhỏ nhất bằng mảng</h3>
${C`
int st[100];
int top = 0;
st[top++] = 1;
st[top++] = 2;
st[top++] = 3;
cout << st[--top];
cout << st[top - 1];`}
${lineNotes([
  ['int top = 0;', '<b>top = số phần tử đang có</b>. Stack rỗng khi top == 0; phần tử trên đỉnh là st[top - 1].'],
  ['st[top++] = 1;', 'push: ghi vào ô st[top] <b>rồi mới</b> tăng top (top++ trả giá trị cũ). Ba lần push được [1, 2, 3], top = 3.'],
  ['cout << st[--top];', 'pop: giảm top <b>trước</b> (top = 2), rồi lấy st[2] = 3. Số 3 coi như đã bị lấy ra, dù vẫn còn nằm trong mảng.'],
  ['cout << st[top - 1];', 'peek: xem đỉnh là st[1] = 2, top không đổi.'],
])}
${predict('Đoạn code trên in ra gì?', S`
int st[100];
int top = 0;
st[top++] = 1;
st[top++] = 2;
st[top++] = 3;
cout << st[--top];
cout << st[top - 1];`, '32')}

<h3>3. Queue nhỏ nhất bằng mảng</h3>
${CN`
int q[100];
int head = 0, tail = 0;   // lấy ra ở head, thêm vào ở tail; rỗng khi head == tail
q[tail++] = 1;            // enqueue 1
q[tail++] = 2;            // enqueue 2
q[tail++] = 3;            // enqueue 3   → hàng: 1 2 3
cout << q[head++];        // dequeue → in 1 (người đến trước)   → hàng: 2 3`}
<p>Nhược điểm: head cứ tăng mãi, các ô đầu mảng bị bỏ phí. Cách sửa là <b>mảng vòng</b> (${K`% capacity`}) hoặc dùng DSLK. Cả hai đều có mô phỏng ở bên dưới.</p>

<h3>4. Quy tắc cốt lõi</h3>
${steps([
  `Đề <b>không cho</b> ${K`#include <stack>`} hay ${K`<queue>`}: phải tự cài đặt bằng mảng hoặc DSLK.`,
  `Trước khi pop/dequeue/top phải kiểm tra <b>rỗng</b>; với mảng, trước khi push phải kiểm tra <b>đầy</b>.`,
  `Stack bằng DSLK: push = thêm vào đầu, pop = xoá đầu (đều làm ở pHead nên nhanh). Queue bằng DSLK: enqueue = thêm vào cuối (giữ thêm con trỏ pTail), dequeue = xoá đầu.`,
])}
${mcq('Stack rỗng, thực hiện: push 1, push 2, push 3, pop, push 4, pop, pop. Các giá trị lấy ra theo thứ tự là?',
  ['1 2 3', '3 4 2', '3 2 4', '4 3 2'], 1,
  'Sau 3 lần push: [1 2 3]. pop → 3, còn [1 2]. push 4 → [1 2 4]. pop → 4. pop → 2. Còn lại [1].')}
${mcq('Queue rỗng: enqueue A, enqueue B, dequeue, enqueue C, dequeue. Phần tử nào còn lại trong hàng?',
  ['A', 'B', 'C', 'Hàng rỗng'], 2,
  'A, B vào; A ra (đến trước); C vào, hàng còn B C; B ra; còn lại C.')}
`);

/* ------------------------------ LƯU ĐỒ ------------------------------ */
const ZERO_FLOW_SPEC = {
  w: 470, h: 340,
  nodes: [
    { id: 's', type: 'term', x: 180, y: 26, w: 120, h: 36, text: 'Bắt đầu' },
    { id: 'in', type: 'io', x: 180, y: 92, w: 160, text: 'Nhập a, b' },
    { id: 'd', type: 'dec', x: 180, y: 174, w: 160, h: 62, text: 'a > b ?' },
    { id: 'oa', type: 'io', x: 380, y: 174, w: 140, text: 'Xuất a' },
    { id: 'ob', type: 'io', x: 180, y: 258, w: 140, text: 'Xuất b' },
    { id: 'e', type: 'term', x: 380, y: 310, w: 120, h: 36, text: 'Kết thúc' },
  ],
  edges: [
    { pts: ['s.b', 'in.t'] },
    { pts: ['in.b', 'd.t'] },
    { pts: ['d.r', 'oa.l'], label: 'Đúng', lx: 266, ly: 166 },
    { pts: ['d.b', 'ob.t'], label: 'Sai', lx: 188, ly: 222 },
    { pts: ['oa.b', 'e.t'] },
    { pts: ['ob.b', [180, 310], 'e.l'] },
  ],
};
ZERO.flowchart = () => zero('flowchart', R`
<h3>1. Thuật toán là gì</h3>
<p>Thuật toán là một <b>dãy bước rõ ràng, hữu hạn</b> để giải một bài toán, giống công thức nấu ăn: mỗi bước làm gì, theo thứ tự nào, khi nào thì dừng. <b>Lưu đồ</b> là cách vẽ thuật toán bằng hình, để người đọc thấy ngay luồng chạy mà chưa cần biết code.</p>

<h3>2. Năm loại khối, mỗi khối một việc</h3>
<table class="t">
<tr><th>Khối</th><th>Hình</th><th>Dùng cho</th><th>Ví dụ chữ bên trong</th></tr>
<tr><td>Bắt đầu / Kết thúc</td><td>Hình oval (bo tròn)</td><td>Điểm vào và điểm ra, mỗi lưu đồ có đúng 1 Bắt đầu</td><td>Bắt đầu</td></tr>
<tr><td>Nhập / Xuất</td><td>Hình bình hành</td><td>Đọc dữ liệu vào, in kết quả</td><td>Nhập n · Xuất tong</td></tr>
<tr><td>Xử lý</td><td>Hình chữ nhật</td><td>Gán, tính toán</td><td>tong = tong + i</td></tr>
<tr><td>Điều kiện</td><td>Hình thoi</td><td>Câu hỏi Đúng/Sai, <b>luôn có 2 mũi tên ra</b> ghi rõ Đúng và Sai</td><td>i &lt;= n ?</td></tr>
<tr><td>Luồng</td><td>Mũi tên</td><td>Bước tiếp theo là khối nào</td><td></td></tr>
</table>

<h3>3. Lưu đồ nhỏ nhất: in số lớn hơn trong hai số</h3>
<div class="zflow">${V.flow(ZERO_FLOW_SPEC)}</div>
<p>Đọc lưu đồ như đi đường: bắt đầu từ oval "Bắt đầu" và đi theo mũi tên. Tới hình thoi thì trả lời câu hỏi, rồi đi theo nhánh tương ứng. Thử với a = 3, b = 8: hỏi "3 &gt; 8 ?" được Sai, nên đi xuống và xuất 8. Cùng thuật toán đó viết bằng C++:</p>
${C`
int a, b;
cin >> a >> b;                // khối Nhập
if (a > b) cout << a;         // hình thoi + nhánh Đúng
else cout << b;               // nhánh Sai
`}

<h3>4. Vòng lặp trong lưu đồ</h3>
<p>Lưu đồ không có chữ "for" hay "while". Vòng lặp được vẽ bằng một <b>hình thoi</b> cộng một <b>mũi tên quay ngược lên</b> trên hình thoi đó: nhánh Đúng đi vào thân vòng lặp, chạy xong thì quay lại hỏi tiếp; nhánh Sai thoát ra ngoài. Mục "Mẫu cho if / while / do-while / for" bên dưới có hình cho từng loại.</p>

<h3>5. Quy tắc khi vẽ trong bài thi</h3>
${steps([
  'Viết các bước bằng lời trước (gạch đầu dòng), xong mới đổi từng bước thành khối.',
  'Mỗi khối một việc ngắn gọn. Biến dùng tên giống code (n, i, tong) để người chấm dễ đối chiếu.',
  'Mọi hình thoi phải ghi nhãn <b>Đúng / Sai</b> trên 2 mũi tên ra.',
  'Mọi nhánh cuối cùng đều phải dẫn tới "Kết thúc". Không để mũi tên nào bỏ lửng.',
  'Tự "chạy" lưu đồ với một bộ dữ liệu nhỏ để kiểm tra trước khi nộp.',
])}
${mcq('Lệnh <code>tong = tong + i</code> được vẽ bằng khối nào?', ['Hình bình hành', 'Hình chữ nhật', 'Hình thoi', 'Hình oval'], 1,
  'Gán / tính toán là khối <b>xử lý</b> (chữ nhật). Hình bình hành chỉ dành cho nhập/xuất.')}
`);

/* ------------------------------ KIỂU DỮ LIỆU, BIỂU THỨC ------------------------------ */
ZERO.basics = () => zero('basics', R`
<h3>1. Chương trình là một danh sách lệnh</h3>
<p>Máy tính chạy các lệnh trong ${K`main()`} <b>lần lượt từ trên xuống</b>, mỗi lệnh kết thúc bằng dấu ${K`;`}. Muốn nhớ một giá trị để dùng về sau, ta cất nó vào một <b>biến</b>.</p>

<h3>2. Hình dung: biến là một chiếc hộp có tên và có loại</h3>
<ul>
<li><b>Tên</b> để gọi hộp: ${K`tuoi`}, ${K`diemTB`}.</li>
<li><b>Kiểu</b> quyết định hộp chứa được gì và to bao nhiêu: ${K`int`} số nguyên (4 byte), ${K`double`} số thực, ${K`char`} một ký tự, ${K`bool`} đúng/sai, ${K`string`} một đoạn chữ.</li>
<li>Bỏ số thực vào hộp int thì <b>phần lẻ bị cắt mất</b> (không làm tròn): ${K`int x = 3.9;`} cho x = 3.</li>
</ul>

<h3>3. Chương trình nhỏ nhất</h3>
${C`
#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    int tong = a + b;
    cout << "Tong = " << tong << "\n";
    cout << a / b << " " << a % b << " " << (double)a / b;
    return 0;
}`}
${lineNotes([
  ['#include <iostream>', 'Nạp thư viện nhập/xuất (cin, cout).'],
  ['using namespace std;', 'Cho phép viết cout thay vì std::cout.'],
  ['int a, b;', 'Tạo 2 hộp số nguyên. Chưa gán thì bên trong là <b>rác</b>, đừng dùng trước khi gán.'],
  ['cin >> a >> b;', 'Đọc 2 số người dùng gõ (cách nhau bởi khoảng trắng hoặc Enter) vào a rồi b.'],
  ['int tong = a + b;', 'Tính rồi <b>gán</b> (=) vào hộp mới. Dấu = trong C++ là "cất vào", không phải "bằng nhau" (so sánh bằng là ==).'],
  ['cout << "Tong = " << tong << "\\n";', 'In chữ trong ngoặc kép nguyên văn, rồi in giá trị của tong, rồi xuống dòng.'],
  ['a / b', 'Hai số nguyên chia nhau thì ra <b>số nguyên</b>, phần thập phân bị bỏ: 7 / 2 = 3.'],
  ['a % b', 'Phép chia lấy <b>dư</b>: 7 % 2 = 1. Hay dùng để kiểm tra chẵn lẻ (n % 2 == 0) hay chia hết.'],
  ['(double)a / b', 'Ép a sang số thực trước khi chia, nên được phép chia thật: 3.5.'],
])}
${predict('Với a = 7, b = 2, hai dòng cout in ra gì?', S`
int a = 7, b = 2;
int tong = a + b;
cout << "Tong = " << tong << "\n";
cout << a / b << " " << a % b << " " << (double)a / b;`, 'Tong = 9\n3 1 3.5')}

<h3>4. Quy tắc cốt lõi</h3>
${steps([
  `Biểu thức được tính theo kiểu của các toán hạng: int với int ra int. Chỉ cần một bên là double thì kết quả là double: ${K`7 / 2.0 = 3.5`}.`,
  `${K`x++`} tăng x thêm 1. Viết riêng một dòng thì ${K`x++`} và ${K`++x`} như nhau; khác nhau khi dùng bên trong biểu thức (mục "Tăng/giảm" bên dưới).`,
  `Mỗi kiểu có giới hạn: int chứa được khoảng ±2,1 tỉ. Vượt quá là <b>tràn số</b> ra kết quả sai, khi đó dùng ${K`long long`}.`,
  `${K`cin >> s`} với string chỉ đọc tới khoảng trắng. Muốn đọc cả dòng dùng ${K`getline(cin, s)`}.`,
])}
${mcq('Sau lệnh <code>int x = 5 / 2 * 2.0;</code>, x bằng bao nhiêu?', ['5', '4', '4.0', '2'], 1,
  'Tính từ trái sang phải: 5 / 2 = <b>2</b> (chia nguyên), rồi 2 * 2.0 = 4.0. Cất vào int được x = 4.')}
`);

/* ------------------------------ RẼ NHÁNH ------------------------------ */
ZERO.branch = () => zero('branch', R`
<h3>1. Vấn đề: chương trình phải biết quyết định</h3>
<p>Từ trước tới giờ mọi lệnh đều chạy hết. Nhưng bài "xếp loại học lực" cần: điểm ≥ 8 thì in Giỏi, ngược lại thì in loại khác. Câu lệnh rẽ nhánh cho phép <b>chỉ chạy một phần code tuỳ điều kiện</b>.</p>

<h3>2. Hình dung: ngã rẽ có biển chỉ đường</h3>
<p>${K`if (điều kiện)`} là một ngã ba. Điều kiện là một câu hỏi chỉ có hai đáp án <b>đúng (true)</b> hoặc <b>sai (false)</b>, như ${K`diem >= 8`}, ${K`n % 2 == 0`}. Đúng thì rẽ vào khối ${K`{ }`} ngay sau if; sai thì rẽ vào ${K`else`} (nếu có), hoặc đi thẳng nếu không có else.</p>

<h3>3. Chương trình nhỏ nhất: xếp loại</h3>
${C`
double score;
cin >> score;
if (score >= 8) {
    cout << "Gioi";
} else if (score >= 6.5) {
    cout << "Kha";
} else if (score >= 5) {
    cout << "Trung binh";
} else {
    cout << "Yeu";
}`}
${lineNotes([
  ['if (score >= 8) { ... }', 'Hỏi câu đầu tiên. Đúng thì in Giỏi và <b>bỏ qua toàn bộ phần còn lại</b> của chuỗi.'],
  ['else if (score >= 6.5)', 'Chỉ được hỏi khi câu trước <b>sai</b>, nên tới đây đã chắc chắn score &lt; 8. Không cần viết lại score &lt; 8 &amp;&amp; score &gt;= 6.5.'],
  ['else { ... }', 'Tất cả các câu trên đều sai thì chạy vào đây.'],
])}
${predict('Người dùng nhập 7.5. In ra gì?', S`
double score = 7.5;
if (score >= 8) {
    cout << "Gioi";
} else if (score >= 6.5) {
    cout << "Kha";
} else if (score >= 5) {
    cout << "Trung binh";
} else {
    cout << "Yeu";
}`, 'Kha', '7.5 ≥ 6.5 cũng ≥ 5, nhưng chuỗi else-if dừng ở nhánh <b>đúng đầu tiên</b>, nên chỉ in Kha.')}

<h3>4. Quy tắc cốt lõi</h3>
${steps([
  `So sánh bằng là ${K`==`}. Viết ${K`if (x = 5)`} là <b>gán</b> 5 cho x, và điều kiện luôn đúng.`,
  `Kết hợp điều kiện: ${K`&&`} (và, cả hai đều đúng), ${K`||`} (hoặc, ít nhất một cái đúng), ${K`!`} (phủ định). Không viết ${K`5 <= x <= 10`} mà phải viết ${K`x >= 5 && x <= 10`}.`,
  `Luôn dùng ${K`{ }`} cho thân if, kể cả khi chỉ có 1 lệnh, để tránh nhầm lệnh nào thuộc if.`,
  `${K`switch`} dùng khi so một biến nguyên/ký tự với nhiều giá trị cụ thể (thực đơn 1, 2, 3...). Mỗi ${K`case`} phải kết thúc bằng ${K`break`}, nếu không sẽ chạy lan sang case dưới.`,
])}
${mcq('x = 1. Đoạn <code>if (x &gt; 5); cout &lt;&lt; "Lon";</code> in ra gì?', ['Không in gì', 'Lon', 'Lỗi biên dịch', '1'], 1,
  'Dấu <code>;</code> ngay sau if tạo một thân if <b>rỗng</b>. Lệnh cout đứng ngoài if nên luôn chạy. Đây là bẫy hay gặp trong dạng tìm lỗi.')}
`);

/* ------------------------------ VÒNG LẶP ------------------------------ */
ZERO.loop = () => zero('loop', R`
<h3>1. Vấn đề: lặp lại một việc nhiều lần</h3>
<p>In các số từ 1 tới 100? Viết 100 lệnh cout là không ổn, còn "từ 1 tới n" với n nhập lúc chạy thì không thể viết sẵn được. Vòng lặp cho phép viết <b>một lần</b> và chạy <b>nhiều lần</b>.</p>

<h3>2. Hình dung: chạy vòng quanh sân</h3>
<p>Trước mỗi vòng, bạn tự hỏi "đã đủ chưa?" (điều kiện). Chưa đủ thì chạy thêm một vòng (thân vòng lặp) và đếm thêm 1 (cập nhật). Đủ rồi thì dừng. Quên đếm thì câu trả lời mãi là "chưa đủ": đó là <b>vòng lặp vô hạn</b>.</p>

<h3>3. Chương trình nhỏ nhất: tổng 1 + 2 + ... + n</h3>
${C`
int n = 4;
int sum = 0;
int i;
for (i = 1; i <= n; i++) {
    sum += i;
}
cout << sum << " " << i;`}
${lineNotes([
  ['int sum = 0;', 'Biến "tích luỹ" phải được khởi tạo trước vòng lặp (tổng bắt đầu từ 0; tích bắt đầu từ 1).'],
  ['i = 1', '<b>Khởi tạo</b>: chạy đúng 1 lần, trước tất cả.'],
  ['i <= n', '<b>Điều kiện</b>: kiểm tra <b>trước mỗi vòng</b>. Sai là thoát ngay.'],
  ['sum += i;', '<b>Thân</b>: viết gọn của sum = sum + i.'],
  ['i++', '<b>Cập nhật</b>: chạy <b>sau</b> thân, rồi quay lại kiểm tra điều kiện.'],
  ['cout << ... << i;', 'Khi thoát, i là giá trị <b>đầu tiên làm điều kiện sai</b>: 5, không phải 4.'],
])}
<p>Lập <b>bảng trace</b> (ghi giá trị biến sau mỗi vòng) là cách chắc chắn nhất để đọc vòng lặp:</p>
<table class="t">
<tr><th>Vòng</th><th>i khi kiểm tra</th><th>i &lt;= 4 ?</th><th>sum sau thân</th></tr>
<tr><td>1</td><td>1</td><td>Đúng</td><td>1</td></tr>
<tr><td>2</td><td>2</td><td>Đúng</td><td>3</td></tr>
<tr><td>3</td><td>3</td><td>Đúng</td><td>6</td></tr>
<tr><td>4</td><td>4</td><td>Đúng</td><td>10</td></tr>
<tr><td>–</td><td>5</td><td>Sai → thoát</td><td>10</td></tr>
</table>
${predict('Đoạn code trên in ra gì?', S`
int n = 4;
int sum = 0;
int i;
for (i = 1; i <= n; i++) {
    sum += i;
}
cout << sum << " " << i;`, '10 5')}

<h3>4. Ba loại vòng lặp, chọn loại nào</h3>
<table class="t">
<tr><th>Loại</th><th>Kiểm tra điều kiện</th><th>Dùng khi</th></tr>
<tr><td>${K`for (khởi tạo; điều kiện; cập nhật)`}</td><td>Trước mỗi vòng</td><td>Biết trước số lần: duyệt i từ 0 tới n - 1</td></tr>
<tr><td>${K`while (điều kiện) { }`}</td><td>Trước mỗi vòng, có thể 0 lần</td><td>Lặp tới khi một điều gì đó xảy ra: tách chữ số khi n &gt; 0</td></tr>
<tr><td>${K`do { } while (điều kiện);`}</td><td><b>Sau</b> mỗi vòng, chạy ít nhất 1 lần</td><td>Nhập lại tới khi hợp lệ</td></tr>
</table>
${steps([
  'Biến trong điều kiện phải <b>thay đổi</b> trong thân vòng lặp, nếu không sẽ lặp vô hạn.',
  `${K`break`} thoát hẳn vòng lặp gần nhất; ${K`continue`} bỏ phần còn lại của vòng này và sang vòng sau.`,
  'Gặp câu đọc output có vòng lặp: lập bảng trace, đừng tính nhẩm.',
])}
${mcq('<code>int i = 10; while (i &lt; 5) i++;</code> chạy thân vòng lặp bao nhiêu lần?', ['0 lần', '1 lần', '5 lần', 'Vô hạn'], 0,
  'while kiểm tra trước: 10 &lt; 5 sai ngay từ đầu, nên không chạy lần nào. Nếu là do-while thì vẫn chạy 1 lần.')}
`);

/* ------------------------------ HÀM ------------------------------ */
ZERO.function = () => zero('function', R`
<h3>1. Vấn đề: code lặp lại và chương trình quá dài</h3>
<p>Cần kiểm tra số nguyên tố ở 3 chỗ khác nhau? Chép 3 lần đoạn code đó, sửa một lỗi thì phải sửa 3 nơi. <b>Hàm</b> cho phép đặt tên một đoạn code và gọi nó bất cứ khi nào cần. Đề thi cũng luôn cho sẵn "prototype" (dòng đầu của hàm) và yêu cầu bạn viết phần thân.</p>

<h3>2. Hình dung: máy xay sinh tố</h3>
<ul>
<li><b>Tham số</b> là nguyên liệu bỏ vào (đầu vào).</li>
<li><b>Thân hàm</b> là máy chạy (xử lý).</li>
<li><b>Giá trị trả về</b> (${K`return`}) là ly sinh tố đưa ra (đầu ra). Hàm không trả gì có kiểu ${K`void`}.</li>
<li><b>Gọi hàm</b> là bỏ nguyên liệu vào và bấm nút. Máy chỉ chạy khi được gọi.</li>
</ul>

<h3>3. Chương trình nhỏ nhất</h3>
${C`
int square(int x) {
    x = x * x;
    return x;
}

int main() {
    int a = 3;
    int b = square(a);
    cout << a << " " << b;
}`}
${lineNotes([
  ['int square(int x)', '<b>Kiểu trả về</b> (int), <b>tên hàm</b> (square), <b>danh sách tham số</b> (một int tên x).'],
  ['x = x * x;', 'x là biến <b>riêng</b> của hàm, được tạo mới mỗi lần gọi và nhận <b>bản sao</b> giá trị truyền vào.'],
  ['return x;', 'Trả kết quả về chỗ gọi và <b>kết thúc hàm ngay</b>; các lệnh phía sau return không chạy.'],
  ['int b = square(a);', 'Gọi hàm: giá trị của a (3) được chép vào x. Hàm trả về 9, cất vào b.'],
  ['cout << a', 'a vẫn là 3: hàm chỉ sửa bản sao x. Đây gọi là <b>truyền tham trị</b>.'],
])}
${predict('Chương trình trên in ra gì?', S`
int square(int x) {
    x = x * x;
    return x;
}

int main() {
    int a = 3;
    int b = square(a);
    cout << a << " " << b;
}`, '3 9')}

<h3>4. Muốn hàm sửa được biến bên ngoài</h3>
${CN`
void addOne(int& x) {   // & : x là TÊN KHÁC của biến được truyền vào (tham chiếu)
    x = x + 1;          // sửa x tức là sửa thẳng biến gốc
}
// int a = 3; addOne(a);   → a thành 4`}
<p>Bài 10 (Con trỏ) giải thích kỹ cơ chế này. Tạm nhớ: <b>có ${K`&`} sau kiểu thì sửa được biến gốc; không có thì chỉ là bản sao</b>.</p>

<h3>5. Quy tắc cốt lõi</h3>
${steps([
  'Hàm phải được <b>khai báo trước khi gọi</b>: hoặc viết cả hàm phía trên main, hoặc viết prototype (dòng đầu + ;) phía trên main.',
  `Hàm có kiểu trả về khác void thì <b>mọi đường đi</b> đều phải gặp ${K`return`}.`,
  'Biến khai báo trong hàm (kể cả tham số) chỉ tồn tại trong hàm đó; hàm kết thúc là biến biến mất.',
  'Đọc prototype của đề để biết: hàm nhận gì, có được sửa tham số không (có & hay không, có const không), phải trả về gì.',
])}
${mcq('<code>int sign(int n) { if (n &gt; 0) return 1; if (n &lt; 0) return -1; }</code> có vấn đề gì?', ['Không có vấn đề', 'Khi n = 0 hàm không gặp return nào: giá trị trả về không xác định', 'Lỗi vì có 2 return', 'Phải dùng else'], 1,
  'Nhiều return là hợp lệ, nhưng phải phủ <b>mọi trường hợp</b>. Thêm <code>return 0;</code> ở cuối.')}
`);

/* ------------------------------ MẢNG 1 CHIỀU ------------------------------ */
ZERO.array1d = () => zero('array1d', R`
<h3>1. Vấn đề: rất nhiều giá trị cùng loại</h3>
<p>Lưu điểm của 50 sinh viên bằng 50 biến ${K`d1, d2, ..., d50`}? Không thể viết vòng lặp qua chúng. <b>Mảng</b> là một biến chứa <b>nhiều ô cùng kiểu</b>, gọi từng ô bằng <b>số thứ tự</b>, nên vòng lặp đi qua được.</p>

<h3>2. Hình dung: dãy tủ khoá đánh số từ 0</h3>
<ul>
<li>${K`int a[5];`} tạo 5 ngăn tủ <b>liền nhau</b>: a[0], a[1], a[2], a[3], a[4]. Số trong [] gọi là <b>chỉ số</b> (index), <b>bắt đầu từ 0</b>, nên ngăn cuối là a[4], không có a[5].</li>
<li>Kích thước khai báo cố định (5). Thường khai báo dư, ví dụ ${K`int a[100];`}, rồi dùng thêm biến ${K`n`} để biết <b>đang dùng bao nhiêu ô</b>.</li>
</ul>

<h3>3. Chương trình nhỏ nhất: tìm số lớn nhất và vị trí của nó</h3>
${C`
int a[5] = {4, 7, 1, 9, 3};
int n = 5;
int maxVal = a[0], pos = 0;
for (int i = 1; i < n; i++) {
    if (a[i] > maxVal) {
        maxVal = a[i];
        pos = i;
    }
}
cout << maxVal << " " << pos;`}
${lineNotes([
  ['int a[5] = {4, 7, 1, 9, 3};', 'Khai báo và gán giá trị ban đầu: a[0] = 4, a[1] = 7, ..., a[4] = 3.'],
  ['int maxVal = a[0], pos = 0;', 'Giả sử phần tử đầu là lớn nhất. <b>Không khởi tạo bằng 0</b>, vì nếu mọi số đều âm thì kết quả sẽ sai.'],
  ['for (int i = 1; i < n; i++)', 'Mẫu duyệt mảng: i chạy từ 0 (ở đây từ 1 vì a[0] đã xét) tới <b>n - 1</b>. Điều kiện là <code>i &lt; n</code>, không phải <code>i &lt;= n</code>.'],
  ['if (a[i] > maxVal)', 'Gặp số lớn hơn thì cập nhật cả giá trị lẫn vị trí.'],
])}
${predict('Đoạn code trên in ra gì?', S`
int a[5] = {4, 7, 1, 9, 3};
int n = 5;
int maxVal = a[0], pos = 0;
for (int i = 1; i < n; i++) {
    if (a[i] > maxVal) {
        maxVal = a[i];
        pos = i;
    }
}
cout << maxVal << " " << pos;`, '9 3', 'Số 9 nằm ở chỉ số 3 (đếm từ 0).')}

<h3>4. Quy tắc cốt lõi</h3>
${steps([
  `Chỉ số hợp lệ là 0 tới n - 1. Truy cập a[n] hay a[-1] là <b>tràn mảng</b>: C++ không báo lỗi mà âm thầm đọc/ghi vào vùng nhớ khác.`,
  `Truyền mảng vào hàm phải truyền kèm số phần tử: ${K`void print(int a[], int n)`}. Hàm nhận được mảng gốc, sửa trong hàm là sửa luôn mảng ngoài.`,
  `Không gán cả mảng ${K`b = a;`} và không ${K`cout << a;`} cả mảng được: phải dùng vòng lặp qua từng phần tử.`,
  'Thêm hay xoá phần tử ở giữa mảng thì phải <b>dời</b> các phần tử phía sau và cập nhật n (mục "Thêm, xoá phần tử" có mô phỏng).',
])}
${mcq('Với <code>int a[5];</code>, chỉ số nào hợp lệ?', ['1 tới 5', '0 tới 5', '0 tới 4', '1 tới 4'], 2,
  'Mảng 5 phần tử đánh số từ 0, nên phần tử cuối là a[4].')}
`);

/* ------------------------------ MẢNG 2 CHIỀU ------------------------------ */
ZERO.array2d = () => zero('array2d', R`
<h3>1. Vấn đề: dữ liệu dạng bảng</h3>
<p>Điểm của 30 sinh viên ở 4 môn, bàn cờ 8×8, bản đồ nhiệt độ... là dữ liệu có <b>hàng và cột</b>. Mảng 2 chiều (ma trận) lưu đúng dạng đó.</p>

<h3>2. Hình dung: bảng tính hay rạp chiếu phim</h3>
<ul>
<li>${K`int a[3][4];`} là bảng <b>3 hàng, 4 cột</b>. Ô ${K`a[i][j]`} ở <b>hàng i, cột j</b>, cả hai đều đếm từ 0, giống "hàng C, ghế số 5" trong rạp.</li>
<li>Trong bộ nhớ, các hàng nằm nối đuôi nhau: hàng 0, rồi hàng 1, rồi hàng 2. Thực chất đây là "mảng của các mảng".</li>
</ul>

<h3>3. Chương trình nhỏ nhất: tổng một hàng và tổng một cột</h3>
${C`
int a[2][3] = {
    {1, 2, 3},
    {4, 5, 6}
};
int rows = 2, cols = 3;
int rowSum = 0, colSum = 0;
for (int j = 0; j < cols; j++) rowSum += a[1][j];
for (int i = 0; i < rows; i++) colSum += a[i][2];
cout << rowSum << " " << colSum;`}
${lineNotes([
  ['int a[2][3] = { {1, 2, 3}, {4, 5, 6} };', 'Mỗi cặp { } bên trong là một hàng. a[0][2] = 3, a[1][0] = 4.'],
  ['rowSum += a[1][j];', 'Tổng <b>hàng 1</b>: giữ i = 1 cố định, cho j chạy hết các cột: 4 + 5 + 6 = 15.'],
  ['colSum += a[i][2];', 'Tổng <b>cột 2</b>: giữ j = 2 cố định, cho i chạy hết các hàng: 3 + 6 = 9.'],
])}
${predict('Đoạn code trên in ra gì?', S`
int a[2][3] = {
    {1, 2, 3},
    {4, 5, 6}
};
int rows = 2, cols = 3;
int rowSum = 0, colSum = 0;
for (int j = 0; j < cols; j++) rowSum += a[1][j];
for (int i = 0; i < rows; i++) colSum += a[i][2];
cout << rowSum << " " << colSum;`, '15 9')}
<p>Duyệt <b>toàn bộ</b> bảng thì dùng hai vòng lặp lồng nhau: vòng ngoài đi qua từng hàng, vòng trong đi qua từng cột của hàng đó.</p>
${CN`
for (int i = 0; i < rows; i++) {
    for (int j = 0; j < cols; j++) cout << a[i][j] << " ";
    cout << "\n";               // hết một hàng thì xuống dòng
}`}

<h3>4. Quy tắc cốt lõi</h3>
${steps([
  `i là hàng (0 tới rows - 1), j là cột (0 tới cols - 1). Nhầm i với j là lỗi hay gặp nhất.`,
  `Truyền vào hàm phải ghi rõ <b>số cột</b>: ${K`void f(int a[][MAX], int rows, int cols)`}, với MAX là hằng số dùng khi khai báo.`,
  `Xét ô kề (trên, dưới, trái, phải) phải kiểm tra <b>biên</b> trước: ${K`i - 1 >= 0`}, ${K`j + 1 < cols`}... rồi mới truy cập.`,
])}
${mcq('Ma trận <code>int a[3][4]</code> lưu liên tiếp theo hàng. Ô <code>a[1][2]</code> là phần tử thứ mấy tính từ đầu (đếm từ 0)?', ['3', '5', '6', '7'], 2,
  'Trước nó có trọn hàng 0 (4 ô) và 2 ô của hàng 1, nên chỉ số là 1 × 4 + 2 = 6.')}
`);

/* ------------------------------ CHUỖI ------------------------------ */
ZERO.string = () => zero('string', R`
<h3>1. Hai loại chuỗi trong C++</h3>
<ul>
<li><b>Chuỗi C</b> (${K`char s[100]`}): một <b>mảng ký tự</b>, kết thúc bằng ký tự đặc biệt ${K`'\0'`} (mã 0). Đề hay yêu cầu "tự viết hàm xử lý chuỗi", tức là làm việc với loại này.</li>
<li><b>std::string</b> (${K`string s`}): kiểu tiện lợi của C++, tự quản lý độ dài, có ${K`s.length()`}, nối bằng ${K`+`}, so sánh bằng ${K`==`}.</li>
</ul>

<h3>2. Hình dung chuỗi C: dãy ô chữ có biển báo "hết"</h3>
<p>${K`char s[10] = "Hi";`} tạo 10 ô ký tự: <code>'H' 'i' '\0' ? ? ...</code>. Mảng dài 10 nhưng chuỗi chỉ dài 2. Máy biết chuỗi kết thúc ở đâu nhờ ô ${K`'\0'`}, nên <b>mọi hàm xử lý chuỗi C đều chạy tới khi gặp '\0'</b>. Vì vậy luôn phải chừa thêm 1 ô cho nó.</p>

<h3>3. Chương trình nhỏ nhất: độ dài và đổi sang chữ hoa</h3>
${C`
char s[] = "abc";
int len = 0;
while (s[len] != '\0') len++;
for (int i = 0; i < len; i++) {
    if (s[i] >= 'a' && s[i] <= 'z') s[i] = s[i] - 'a' + 'A';
}
cout << len << " " << strlen(s) << " " << sizeof(s) << " " << s;`}
${lineNotes([
  ['char s[] = "abc";', 'Không ghi kích thước thì máy tự đếm: 3 chữ + 1 ô \'\\0\' = <b>4 ô</b>.'],
  ["while (s[len] != '\\0') len++;", 'Tự đếm độ dài: đi tới khi gặp ô kết thúc. Đây chính là cách hàm strlen làm.'],
  ["s[i] >= 'a' && s[i] <= 'z'", 'Ký tự thực chất là một con số (mã ASCII). Chữ thường a..z nằm liền nhau trong bảng mã nên so sánh được.'],
  ["s[i] = s[i] - 'a' + 'A';", 'Lấy khoảng cách tới \'a\' rồi cộng vào \'A\': \'b\' cách \'a\' 1 bước nên thành \'B\'.'],
  ['strlen(s) / sizeof(s)', '<b>strlen</b> = số ký tự trước \'\\0\' (3). <b>sizeof</b> = số byte của cả mảng (4). Hay bị hỏi trong đề.'],
])}
${predict('Đoạn code trên in ra gì?', S`
char s[] = "abc";
int len = 0;
while (s[len] != '\0') len++;
for (int i = 0; i < len; i++) {
    if (s[i] >= 'a' && s[i] <= 'z') s[i] = s[i] - 'a' + 'A';
}
cout << len << " " << strlen(s) << " " << sizeof(s) << " " << s;`, '3 3 4 ABC')}

<h3>4. Quy tắc cốt lõi</h3>
${steps([
  `Mảng phải đủ chỗ cho cả ${K`'\0'`}: chuỗi "Hello" cần ${K`char s[6]`}.`,
  `Với chuỗi C không gán ${K`s = "abc";`} và không so sánh ${K`s == t`} được. Dùng ${K`strcpy(s, "abc")`} và ${K`strcmp(s, t) == 0`} (thư viện &lt;cstring&gt;).`,
  `Tự sửa chuỗi (xoá, chèn ký tự) thì nhớ dời luôn ô ${K`'\0'`}, hoặc đặt lại nó ở vị trí mới.`,
  `Nhập: ${K`cin >> s`} dừng ở khoảng trắng; đọc cả dòng có dấu cách dùng ${K`cin.getline(s, 100)`} (chuỗi C) hoặc ${K`getline(cin, str)`} (string).`,
])}
${mcq('<code>char name[5] = "Hello";</code> có vấn đề gì?', ['Không sao', 'Thiếu chỗ cho \'\\0\': "Hello" cần 6 ô', 'Phải dùng dấu nháy đơn', 'Phải khai báo string'], 1,
  '5 chữ + 1 ký tự kết thúc = 6. Trình biên dịch C++ sẽ báo lỗi dòng này.')}
`);
