'use strict';

// Tính layout struct theo quy tắc căn lề thông thường (x86-64)
function structLayout(src) {
  const SIZE = { char: 1, bool: 1, short: 2, int: 4, float: 4, double: 8, 'long long': 8, long: 8 };
  const fields = [];
  src.split(/[;\n]/).map(s => s.trim()).filter(Boolean).forEach(decl => {
    const m = decl.match(/^(unsigned\s+)?(long long|char|bool|short|int|float|double|long)\s*(\*?)\s*([A-Za-z_]\w*)\s*(?:\[\s*(\d+)\s*\])?$/);
    if (!m) throw `Không hiểu khai báo: "${decl}". Dùng dạng: int x; char name[20]; double *p;`;
    const isPtr = m[3] === '*';
    const el = isPtr ? 8 : SIZE[m[2]];
    const count = m[5] ? +m[5] : 1;
    fields.push({ name: m[4], type: (m[1] || '') + m[2] + (isPtr ? '*' : ''), size: el * count, align: el, count });
  });
  if (!fields.length) throw 'Chưa có thành viên nào.';
  let off = 0, maxAlign = 1;
  const bytes = [];
  fields.forEach((f, gi) => {
    const pad = (f.align - off % f.align) % f.align;
    for (let i = 0; i < pad; i++) bytes.push({ h: '', g: 'pad', t: 'padding' });
    off += pad;
    f.offset = off;
    for (let i = 0; i < f.size; i++) bytes.push({ h: i === 0 ? f.name.slice(0, 4) : '', g: gi % 5, t: `${f.name} (${f.type})` });
    off += f.size;
    if (f.align > maxAlign) maxAlign = f.align;
  });
  const tail = (maxAlign - off % maxAlign) % maxAlign;
  for (let i = 0; i < tail; i++) bytes.push({ h: '', g: 'pad', t: 'padding cuối' });
  return { fields, bytes, size: off + tail, tail };
}

widget('layout', el => {
  el.classList.add('widget');
  const presets = {
    'Point (đề CNTN)': 'short x; short y; short z;',
    'Fighter (đề Ragnarok)': 'char id[9]; char name[50]; double power;',
    'Ví dụ padding': 'char c; int x; char d; double y;',
    'Sắp xếp lại cho gọn': 'double y; int x; char c; char d;',
    'Node DSLK': 'int data; int *pNext;'
  };
  el.innerHTML = `<div class="w-head">sizeof(struct) và padding <span class="tag">gõ struct của bạn</span></div>
    <div class="w-input"><select class="pre">${Object.keys(presets).map(k => `<option>${k}</option>`).join('')}</select>
    <input type="text" class="src" size="50" value="${presets['Ví dụ padding']}"><button class="primary go">Tính</button></div>
    <div class="w-body out"></div>`;
  const out = el.querySelector('.out'), src = el.querySelector('.src');
  el.querySelector('.pre').value = 'Ví dụ padding';
  const go = () => {
    try {
      const L = structLayout(src.value);
      if (L.size > 200) { out.innerHTML = `sizeof = <b>${L.size}</b> byte (quá dài để vẽ).`; return; }
      out.innerHTML = `<p><b>sizeof = ${L.size} byte</b> (tổng kích thước các thành viên = ${L.fields.reduce((s, f) => s + f.size, 0)}).</p>
      ${V.bytes(L.bytes)}
      <table class="t"><tr><th>Thành viên</th><th>Kiểu</th><th>Offset</th><th>Kích thước</th></tr>${L.fields.map(f => `<tr><td>${esc(f.name)}</td><td>${esc(f.type)}${f.count > 1 ? `[${f.count}]` : ''}</td><td>${f.offset}</td><td>${f.size}</td></tr>`).join('')}</table>
      <p style="font-size:14px;color:var(--muted)">Ô gạch chéo = padding. Quy tắc: mỗi thành viên bắt đầu ở offset chia hết cho kích thước kiểu của nó (char 1, short 2, int/float 4, double/con trỏ 8); tổng kích thước làm tròn lên bội của căn lề lớn nhất.</p>`;
    } catch (e) { out.innerHTML = `<span style="color:var(--bad)">${esc(e)}</span>`; }
  };
  el.querySelector('.pre').onchange = e => { src.value = presets[e.target.value]; go(); };
  el.querySelector('.go').onclick = go;
  src.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  go();
});

lesson({
  id: 'struct', group: 'Mảng, chuỗi, struct', title: '9. Struct (kiểu cấu trúc)',
  lead: 'Struct gom nhiều thông tin của một đối tượng vào một kiểu. Câu đầu đề TCTA là "Định nghĩa struct Product" (5 điểm cho không, nếu chọn kiểu đúng).',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['def', 'Định nghĩa & sử dụng'], ['design', 'Thiết kế struct từ đề bài'], ['arr', 'Mảng struct, truyền vào hàm'], ['ptr', 'Con trỏ tới struct: toán tử ->'], ['sort', 'Sắp xếp theo nhiều tiêu chí'], ['size', 'sizeof và padding'], ['q', 'Luyện tập']])}
${ZERO.struct()}
${H2('def', 'Định nghĩa & sử dụng')}
${C`
struct Fraction {          // tên struct: PascalCase
    int num;               // thành viên (member / field)
    int denom;
};                         // NHỚ dấu ; sau }

int main() {
    Fraction f1;                   // khai báo biến
    f1.num = 1;                    // truy cập bằng dấu chấm
    f1.denom = 2;
    Fraction f2 = {3, 4};          // khởi tạo theo thứ tự thành viên
    Fraction f3 = f2;              // gán struct: sao chép TỪNG thành viên (được phép)
    // if (f2 == f3)               // LỖI: không so sánh struct bằng == được, phải so từng thành viên
    cout << f2.num << "/" << f2.denom;
}`}
<ul>
<li>Gán ${K`a = b`} giữa hai struct cùng kiểu được phép, kể cả khi struct chứa mảng ${K`char name[50]`} (mảng được sao chép).</li>
<li>Struct có thể chứa struct khác, mảng, con trỏ: ${K`struct List { Node* pHead; };`}</li>
<li>Hàm có thể trả về struct: ${K`Student findLowestDRL(Student a[], int n)`}.</li>
</ul>

${H2('design', 'Thiết kế struct từ đề bài')}
<p>Đề TCTA: mỗi sản phẩm có ${K`<Mã>|<Tên>|<Danh mục>|<Giá>|<Số lượng>`}. Chọn kiểu cho từng trường:</p>
${C`
struct Product {
    char code[20];       // mã: chuỗi (có thể có chữ: "P01") -> không dùng int
    char name[100];      // tên có khoảng trắng -> chuỗi, đủ dài
    char category[50];
    double price;        // giá: số thực (hoặc long long nếu chắc chắn là số nguyên lớn)
    int quantity;        // số lượng: số nguyên
};`}
${tip('Mẹo chọn kiểu', R`<ul><li>Mã, MSSV, số điện thoại: <b>chuỗi</b> (có thể bắt đầu bằng 0, có chữ, không dùng để tính toán).</li>
<li>Tên, lớp, danh mục: chuỗi ${K`char[]`} (dễ đọc bằng ${K`getline(..., '|')`} và ghi file nhị phân được) hoặc ${K`string`}.</li>
<li>Điểm, giá, GPA: ${K`double`}. Số lượng, năm, điểm rèn luyện: ${K`int`}.</li>
<li>Đề cho kích thước byte (VD "số nguyên 2 byte") → chọn đúng kiểu (${K`short`}), vì sẽ đọc file nhị phân.</li>
<li>Chuỗi có độ dài tối đa L → mảng ${K`char[L + 1]`} (đề Ragnarok: id 8 ký tự → ${K`char id[9]`}).</li></ul>`)}

${H2('arr', 'Mảng struct, truyền vào hàm')}
${C`
const int MAX_PRODUCTS = 1000;
Product products[MAX_PRODUCTS];
int n = 0;
products[0].price = 5000;
cout << products[i].name;                 // phần tử thứ i, rồi lấy thành viên

void printProduct(const Product &p) {     // const &: không sao chép, không cho sửa
    cout << p.code << " - " << p.name << endl;
}
void increasePrice(Product &p, double percent) {   // & để sửa được
    p.price *= (1 + percent / 100);
}
double totalValue(const Product a[], int n) {
    double total = 0;
    for (int i = 0; i < n; i++) total += a[i].price * a[i].quantity;
    return total;
}`}

${H2('ptr', 'Con trỏ tới struct: toán tử ->')}
${C`
Product p;
Product* ptr = &p;
(*ptr).price = 10;     // phải có ngoặc vì . ưu tiên cao hơn *
ptr->price = 10;       // cách viết gọn, tương đương
Node* cur = pHead;
cur->data;             // dùng liên tục trong DSLK
cur->pNext->data;      // data của node kế tiếp`}

${H2('sort', 'Sắp xếp theo nhiều tiêu chí')}
<p>Đề hay yêu cầu "sắp GPA giảm dần, nếu bằng nhau thì DRL giảm dần, nếu vẫn bằng thì MSSV tăng dần". Viết <b>một hàm so sánh</b> rồi dùng nó trong thuật toán sắp xếp:</p>
${C`
// true nếu x phải đứng TRƯỚC y
bool comesBefore(const Student &x, const Student &y) {
    if (x.gpa != y.gpa) return x.gpa > y.gpa;          // tiêu chí 1: giảm dần
    if (x.drl != y.drl) return x.drl > y.drl;          // tiêu chí 2: giảm dần
    return strcmp(x.mssv, y.mssv) < 0;                 // tiêu chí 3: tăng dần theo từ điển
}
void sortStudents(Student a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++)
            if (comesBefore(a[j], a[best])) best = j;
        Student tmp = a[i];  a[i] = a[best];  a[best] = tmp;   // hoán đổi cả struct
    }
}`}

${H2('size', 'sizeof và padding')}
<p>Trình biên dịch có thể chèn byte trống (padding) giữa các thành viên để căn lề. Điều này quan trọng khi <b>đọc/ghi file nhị phân</b> và khi tính số bản ghi = kích thước file / ${K`sizeof(struct)`}.</p>
${W('layout')}
${note('Với file nhị phân', R`Nếu file được ghi bằng ${K`write((char*)&x, sizeof(X))`} thì đọc lại bằng cùng struct sẽ khớp (cả padding). Nhưng nếu đề mô tả từng trường theo byte (VD: "n: 4 byte, x: 2 byte, y: 2 byte...") thì layout struct phải khớp mô tả, hoặc đọc <b>từng trường</b> riêng.`)}

${H2('q', 'Luyện tập')}
${predict('In ra gì?', S`#include <iostream>
using namespace std;
struct Point {
    int x, y;
};
void move1(Point p) { p.x += 10; }
void move2(Point &p) { p.y += 10; }
int main() {
    Point a = {1, 2};
    Point b = a;
    b.x = 5;
    move1(a);
    move2(a);
    Point* q = &b;
    q->y = 7;
    cout << a.x << " " << a.y << " " << b.x << " " << b.y << endl;
    return 0;
}`, '1 12 5 7', 'b là bản sao của a nên đổi b không ảnh hưởng a. move1 nhận bản sao → a.x không đổi; move2 nhận tham chiếu → a.y = 12. q trỏ b nên b.y = 7.')}
${mcq('Để lưu điểm GPA hệ 4 của sinh viên, nên chọn kiểu nào?', ['int', 'char[5]', 'double', 'bool'], 2, 'GPA là số thực (3.2, 3.85...) và cần so sánh, tính trung bình.')}
${mcq('<code>struct A { char c; int x; };</code> có sizeof thường là bao nhiêu?', ['5', '8', '4', '1'], 1, 'c chiếm offset 0, x phải bắt đầu ở offset chia hết cho 4 → 3 byte padding. 1 + 3 + 4 = 8.')}
`
});
