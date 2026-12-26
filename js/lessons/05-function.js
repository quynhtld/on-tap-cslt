'use strict';

widget('swap3', el => Stepper(el, {
  title: 'Truyền tham trị, tham chiếu, con trỏ', tag: 'xem 2 khung stack',
  code: S`void swapVal(int a, int b) {      // tham trị: a, b là BẢN SAO
    int t = a; a = b; b = t;
}
void swapRef(int &a, int &b) {    // tham chiếu: a, b là TÊN KHÁC của x, y
    int t = a; a = b; b = t;
}
void swapPtr(int *a, int *b) {    // con trỏ: a, b chứa ĐỊA CHỈ của x, y
    int t = *a; *a = *b; *b = t;
}
int main() {
    int x = 1, y = 2;
    swapVal(x, y);    // x = 1, y = 2
    swapRef(x, y);    // x = 2, y = 1
    swapPtr(&x, &y);  // x = 1, y = 2
}`,
  hideVars: true,
  build: () => {
    const fr = [];
    const X = 0x7F10, Y = 0x7F14;
    const st = (line, msg, x, y, fn) => fr.push({ line, msg, x, y, fn: fn ? V.clone(fn) : null });
    st(11, 'Trong main: x = 1 (địa chỉ 0x7F10), y = 2 (0x7F14).', 1, 2);
    st(1, '<b>swapVal(x, y)</b>: tạo khung mới, a và b là <b>biến mới</b> (địa chỉ khác), được <b>sao chép</b> giá trị 1, 2.', 1, 2, { name: 'swapVal', vars: [{ name: 'a', val: 1, addr: 0x7E00 }, { name: 'b', val: 2, addr: 0x7E04 }] });
    st(2, 'Hoán đổi a và b <b>trong khung của swapVal</b>.', 1, 2, { name: 'swapVal', vars: [{ name: 'a', val: 2, addr: 0x7E00, cls: 'hl' }, { name: 'b', val: 1, addr: 0x7E04, cls: 'hl' }, { name: 't', val: 1, addr: 0x7E08 }] });
    st(12, 'Hàm kết thúc, khung bị huỷ. <b>x, y không đổi</b>.', 1, 2);
    st(4, '<b>swapRef(x, y)</b>: a, b <b>không phải biến mới</b>, chúng là tên gọi khác của x, y (cùng địa chỉ).', 1, 2, { name: 'swapRef', vars: [{ name: 'a (= x)', val: '→ x', addr: X, ptr: true }, { name: 'b (= y)', val: '→ y', addr: Y, ptr: true }] });
    st(5, 'Đổi a, b chính là đổi x, y.', 2, 1, { name: 'swapRef', vars: [{ name: 'a (= x)', val: '→ x', addr: X, ptr: true }, { name: 'b (= y)', val: '→ y', addr: Y, ptr: true }, { name: 't', val: 1, addr: 0x7E08 }] });
    st(13, 'Sau swapRef: <b>x = 2, y = 1</b>.', 2, 1);
    st(7, '<b>swapPtr(&amp;x, &amp;y)</b>: a, b là con trỏ (biến mới) chứa địa chỉ của x, y.', 2, 1, { name: 'swapPtr', vars: [{ name: 'a', type: 'int*', val: V.hex(X), addr: 0x7E00, ptr: true }, { name: 'b', type: 'int*', val: V.hex(Y), addr: 0x7E08, ptr: true }] });
    st(8, '<code>*a</code> là "ô mà a trỏ tới" = x. Đổi *a, *b → đổi x, y.', 1, 2, { name: 'swapPtr', vars: [{ name: 'a', type: 'int*', val: V.hex(X), addr: 0x7E00, ptr: true }, { name: 'b', type: 'int*', val: V.hex(Y), addr: 0x7E08, ptr: true }, { name: 't', val: 2, addr: 0x7E10 }] });
    st(14, 'Sau swapPtr: x = 1, y = 2.', 1, 2);
    return fr;
  },
  render: f => {
    const groups = [{ label: 'main()', vars: [{ name: 'x', type: 'int', val: f.x, addr: X_ADDR, cls: f.fn && f.fn.name !== 'swapVal' ? 'tgt' : '' }, { name: 'y', type: 'int', val: f.y, addr: X_ADDR + 4, cls: f.fn && f.fn.name !== 'swapVal' ? 'tgt' : '' }] }];
    if (f.fn) groups.push({ label: f.fn.name + '()', vars: f.fn.vars });
    return V.frames(groups);
  }
}));
const X_ADDR = 0x7F10;

widget('fact', el => Stepper(el, {
  title: 'Đệ quy và call stack: factorial', tag: 'đổi n',
  code: S`int factorial(int n) {
    if (n <= 1)
        return 1;              // điểm dừng
    return n * factorial(n - 1);
}
int main() {
    cout << factorial(4);
}`,
  inputs: [{ id: 'n', label: 'n =', value: '4', size: 4 }],
  hideVars: true,
  build: v => {
    const n = V.parseInt1(v.n, 'n');
    if (n < 0 || n > 8) throw 'Chọn 0 ≤ n ≤ 8';
    const fr = []; const stack = [];
    fr.push({ line: 7, msg: `main gọi factorial(${n}).`, stack: [] });
    function rec(k) {
      stack.push({ n: k, ret: '?' });
      fr.push({ line: 1, msg: `Vào factorial(${k}): một <b>khung mới</b> được đẩy lên stack, có biến n = ${k} riêng.`, stack: V.clone(stack) });
      fr.push({ line: 2, msg: `n = ${k} ≤ 1 ? ${k <= 1 ? 'Đúng' : 'Sai'}`, stack: V.clone(stack) });
      let r;
      if (k <= 1) { r = 1; stack[stack.length - 1].ret = 1; fr.push({ line: 3, msg: 'Điểm dừng: trả về 1.', stack: V.clone(stack) }); }
      else {
        fr.push({ line: 4, msg: `Cần factorial(${k - 1}) trước khi nhân với ${k} → gọi tiếp (khung hiện tại <b>chờ</b>).`, stack: V.clone(stack) });
        const sub = rec(k - 1);
        r = k * sub;
        stack[stack.length - 1].ret = r;
        fr.push({ line: 4, msg: `factorial(${k - 1}) trả về ${sub} → ${k} * ${sub} = ${r}.`, stack: V.clone(stack) });
      }
      stack.pop();
      fr.push({ line: k === n ? 7 : 4, msg: `factorial(${k}) kết thúc, khung bị lấy ra khỏi stack, trả ${r} cho nơi gọi.`, stack: V.clone(stack) });
      return r;
    }
    const r = rec(n);
    fr.push({ line: 7, msg: `In ra <b>${r}</b>.`, stack: [] });
    return fr;
  },
  render: f => `<div style="display:flex;flex-direction:column-reverse;gap:4px;max-width:340px">
    <div style="font-family:var(--mono);padding:4px 10px;border:1px solid var(--node-line);border-radius:4px">main()</div>
    ${f.stack.map((s, i) => `<div style="font-family:var(--mono);padding:4px 10px;border:1px solid var(--node-line);border-radius:4px;background:${i === f.stack.length - 1 ? 'var(--hl-a);color:var(--on-hl)' : 'var(--node)'}">factorial(n = ${s.n}) ${s.ret !== '?' ? '→ trả ' + s.ret : ''}</div>`).join('')}
    </div><p style="font-size:12px;color:var(--muted)">Call stack: khung trên cùng (vàng) là hàm đang chạy.</p>`
}));

lesson({
  id: 'function', group: 'Kiến thức nền', title: '5. Hàm',
  lead: 'Đề thi cho prototype và yêu cầu viết thân hàm, nên phải đọc hiểu prototype: tham trị, tham chiếu &, con trỏ *, const, mảng làm tham số.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['def', 'Khai báo & định nghĩa'], ['param', 'Ba cách truyền tham số'], ['arr', 'Truyền mảng'], ['proto', 'Đọc prototype của đề'], ['scope', 'Phạm vi: biến cục bộ, toàn cục'], ['rec', 'Đệ quy'], ['q', 'Luyện tập']])}
${ZERO.function()}
${H2('def', 'Khai báo & định nghĩa')}
${C`
// Khai báo (prototype) - đặt trên main để main biết hàm tồn tại
double average(int a[], int n);

int main() {
    int a[3] = {1, 2, 4};
    cout << average(a, 3);   // gọi hàm
}

// Định nghĩa (thân hàm)
double average(int a[], int n) {     // kiểu trả về, tên, danh sách tham số
    if (n == 0) return 0;            // return: thoát hàm ngay và trả giá trị
    int sum = 0;
    for (int i = 0; i < n; i++) sum += a[i];
    return (double)sum / n;
}`}
<ul>
<li>Hàm ${K`void`} không trả giá trị; dùng ${K`return;`} để thoát sớm.</li>
<li>Hàm có kiểu trả về khác void <b>phải return ở mọi nhánh</b>, nếu không kết quả là rác.</li>
<li>Muốn "trả về" nhiều giá trị: dùng tham số tham chiếu (VD ${K`int &r1, int &c1`} trong đề TCTA câu 3b) hoặc trả về struct.</li>
</ul>

${H2('param', 'Ba cách truyền tham số')}
${W('swap3')}
<table class="t">
<tr><th>Cách</th><th>Khai báo</th><th>Gọi</th><th>Hàm đổi được biến của nơi gọi?</th></tr>
<tr><td>Tham trị</td><td>${K`void f(int x)`}</td><td>${K`f(a)`}</td><td>Không (x là bản sao)</td></tr>
<tr><td>Tham chiếu</td><td>${K`void f(int &x)`}</td><td>${K`f(a)`}</td><td>Có (x chính là a)</td></tr>
<tr><td>Con trỏ</td><td>${K`void f(int *x)`}</td><td>${K`f(&a)`}</td><td>Có, qua ${K`*x`}. Nhưng gán ${K`x = ...`} thì chỉ đổi bản sao con trỏ</td></tr>
<tr><td>Tham chiếu tới con trỏ</td><td>${K`void f(int *&p)`}</td><td>${K`f(p)`}</td><td>Đổi được <b>cả con trỏ p</b> (cho p trỏ chỗ khác, cấp phát mới)</td></tr>
<tr><td>const tham chiếu</td><td>${K`void f(const Student &s)`}</td><td>${K`f(s)`}</td><td>Không (không sao chép, không cho sửa - dùng cho struct lớn)</td></tr>
</table>
${warn('Câu hỏi kinh điển', R`Tại sao ${K`void removeAll(Node* pHead, int x)`} xoá node đầu xong thì main bị lỗi? Vì ${K`pHead`} là <b>bản sao</b> của con trỏ head trong main. Gán ${K`pHead = cur`} chỉ đổi bản sao; head của main vẫn trỏ vào node đã bị delete. Sửa: ${K`Node*& pHead`}. Tương tự với ${K`int* a`} khi cấp phát lại mảng → ${K`int*& a`}.`)}

${H2('arr', 'Truyền mảng')}
${C`
void printArray(const int a[], int n);   // a[] trong tham số thực chất là con trỏ int*
void fill(int a[], int n) {
    for (int i = 0; i < n; i++) a[i] = 0; // SỬA ĐƯỢC mảng gốc (vì a trỏ tới mảng gốc)
}
int countHotspots(const int A[][MAXCOL], int nRow, int nCol); // mảng 2D: phải ghi số cột`}
<ul>
<li>Mảng <b>không bị sao chép</b> khi truyền: hàm nhận địa chỉ phần tử đầu, nên sửa ${K`a[i]`} trong hàm là sửa mảng gốc. Không cần ${K`&`}.</li>
<li>Vì vậy phải truyền kèm số phần tử ${K`n`}: trong hàm, ${K`sizeof(a)`} chỉ là kích thước con trỏ (8), không phải cả mảng.</li>
<li>${K`const int a[]`}: hứa không sửa mảng; nếu lỡ gán ${K`a[i] = ...`} sẽ lỗi biên dịch.</li>
</ul>

${H2('proto', 'Đọc prototype của đề')}
<table class="t">
<tr><th>Prototype (đề cho)</th><th>Nghĩa là</th></tr>
<tr><td>${K`int readProducts(const char* infile, Product products[], int maxSize)`}</td><td>Nhận tên file (chuỗi C, không sửa), mảng để <b>đổ dữ liệu vào</b>, sức chứa tối đa. Trả về số phần tử đọc được.</td></tr>
<tr><td>${K`void removePrime(List& mylist)`}</td><td>Hàm sẽ sửa danh sách (có thể đổi pHead) → truyền tham chiếu</td></tr>
<tr><td>${K`int countUniqueCode(List mylist)`}</td><td>Chỉ đọc danh sách. (Truyền tham trị struct List = sao chép con trỏ pHead, các node vẫn dùng chung)</td></tr>
<tr><td>${K`bool read_points(Point* &points, int &count)`}</td><td>Hàm sẽ <b>cấp phát</b> mảng và gán cho points của nơi gọi, gán số lượng cho count</td></tr>
<tr><td>${K`int** crop(int** a, int m, int n, int& newM, int& newN)`}</td><td>Trả về ma trận động mới; kích thước trả qua tham chiếu</td></tr>
<tr><td>${K`int decode(const int a[], int n, char results[])`}</td><td>Ghi kết quả vào mảng results có sẵn; trả về số ký tự</td></tr>
</table>

${H2('scope', 'Phạm vi: biến cục bộ, toàn cục')}
${C`
int g = 7;                 // biến toàn cục
void upgrade() {
    g++;                   // dùng g toàn cục
}
int main() {
    int g = 10;            // biến cục bộ cùng tên CHE biến toàn cục trong main
    upgrade();             // tăng g toàn cục thành 8
    cout << g;             // in 10 (g cục bộ), muốn in g toàn cục: ::g
}`}
<p>Đây chính là bẫy trong câu 2a đề Ragnarok: hàm ${K`upgrade`} gán ${K`q = &g`} là trỏ tới <b>g toàn cục</b>, còn ${K`g`} in trong main là g cục bộ = 10.</p>

${H2('rec', 'Đệ quy')}
<p>Hàm gọi lại chính nó. Bắt buộc có <b>điểm dừng</b>, mỗi lần gọi phải tiến gần tới điểm dừng. Mỗi lần gọi có một khung biến riêng trên stack.</p>
${W('fact')}

${H2('q', 'Luyện tập')}
${predict('In ra gì? (câu 2a đề Ragnarok)', S`#include <iostream>
using namespace std;
int g = 7;
void upgrade(int a, int& b, int* p, int*& q) {
    a += 1;
    b += a;
    *p = *p * 2;
    p = &g;
    q = &g;
    (*p)++;
}
int main() {
    int d[4] = {1, 5, 2, 8};
    int i = 0;
    int x = d[i++];
    int y = d[++i];
    int z = 3, g = 10;
    int* p = &z;
    int* q = &z;
    upgrade(x, y, p, q);
    cout << x << " " << y << " " << z << " " << g << endl;
    cout << *p << " " << *q << " " << i << endl;
    return 0;
}`, '1 4 6 10\n6 8 2', R`<ul><li>x = d[0] = 1 (i = 1), y = d[2] = 2 (i = 2).</li>
<li>a là bản sao của x: a = 2, x vẫn 1. b là y: y = 2 + 2 = 4.</li>
<li>p (bản sao) trỏ z: z = 6. Gán p = &g chỉ đổi bản sao. q là tham chiếu tới q của main: q của main giờ trỏ <b>g toàn cục</b>.</li>
<li>(*p)++: p (bản sao) đang trỏ g toàn cục → g toàn cục = 8.</li>
<li>Dòng 1: x=1, y=4, z=6, g (cục bộ) = 10. Dòng 2: *p (p của main vẫn trỏ z) = 6, *q = g toàn cục = 8, i = 2.</li></ul>
Vì sao p, q không còn trỏ cùng chỗ: q truyền <b>tham chiếu</b> (${K`int*&`}) nên bị đổi, p truyền <b>tham trị</b> nên không đổi.`)}
${predict('In ra gì?', S`#include <iostream>
using namespace std;
void f(int a[], int n, int k) {
    for (int i = 0; i < n; i++) a[i] += k;
    k = 0;
    n = 1;
}
int main() {
    int a[3] = {1, 2, 3};
    int n = 3, k = 10;
    f(a, n, k);
    cout << a[0] << " " << a[2] << " " << n << " " << k << endl;
    return 0;
}`, '11 13 3 10', 'Mảng được sửa trực tiếp (hàm nhận địa chỉ). n và k là tham trị nên gán trong hàm không ảnh hưởng main.')}
${mcq('Hàm nào cho phép <code>main</code> nhận được mảng mới cấp phát?', ['<code>void make(int a, int n)</code>', '<code>void make(int* a, int n) { a = new int[n]; }</code>', '<code>void make(int*&amp; a, int n) { a = new int[n]; }</code>', '<code>void make(int a[], int n) { a = new int[n]; }</code>'], 2, 'Chỉ có <code>int*&amp;</code> mới đổi được con trỏ của nơi gọi. B và D gán vào bản sao, còn gây rò rỉ bộ nhớ. Cách khác: trả về con trỏ <code>int* make(int n)</code>.')}
`
});
