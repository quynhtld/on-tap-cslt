'use strict';

/* Hiển thị bộ nhớ cho bài con trỏ.
 f.groups: [{label, vars:[{name,type,val,addr,ptr,cls}]}]
 f.arrays: [{name, base, size, vals, ptrs:{tên: idx}, cls:{idx:cls}}] */
function ptrView(f) {
  let h = '';
  (f.arrays || []).forEach(a => {
    h += `<div style="font-family:var(--mono);font-size:12px;color:var(--muted)">mảng ${a.name}: bắt đầu tại ${V.hex(a.base)}, mỗi ô ${a.size} byte</div>` +
      V.arr(a.vals, { ptrs: a.ptrs, cls: a.cls, label: a.name });
    h += `<div style="font-family:var(--mono);font-size:11px;color:var(--muted);margin:-6px 0 10px">${a.vals.map((_, i) => `${a.name}[${i}]@${V.hex(a.base + i * a.size).replace('0x', '')}`).join('  ')}</div>`;
  });
  h += V.frames(f.groups);
  return h;
}
// Tạo frame nhanh: mỗi bước truyền vào state đầy đủ
function ptrStepper(el, title, tag, code, steps) {
  Stepper(el, { title, tag, code, hideVars: true, build: () => steps, render: ptrView });
}

widget('ptr-basic', el => {
  const X = 0xA0, Y = 0xA4, P = 0xA8;
  const g = (x, y, p, cls) => [{ label: 'main()', vars: [{ name: 'x', type: 'int', val: x, addr: X, cls: cls === 'x' ? 'tgt' : '' }, { name: 'y', type: 'int', val: y, addr: Y, cls: cls === 'y' ? 'tgt' : '' }, { name: 'p', type: 'int*', val: p, addr: P, ptr: true, cls: 'hl' }] }];
  ptrStepper(el, 'Con trỏ cơ bản: & lấy địa chỉ, * truy cập ô được trỏ', 'xem ô nhớ', S`int x = 5, y = 3;
int* p = &x;      // p chứa địa chỉ của x
*p = 10;          // ô mà p trỏ tới (x) = 10
p = &y;           // p chuyển sang trỏ y
*p += 1;          // y = 4
cout << x << " " << y << " " << *p;`, [
    { line: 1, msg: 'x ở địa chỉ 0xA0, y ở 0xA4. p chưa khởi tạo (chứa rác — nguy hiểm nếu dùng!).', groups: g(5, 3, '???') },
    { line: 2, msg: '<code>&x</code> = địa chỉ của x = 0xA0. p = 0xA0, ta nói "p trỏ tới x" (viền xanh).', groups: g(5, 3, '0xA0', 'x') },
    { line: 3, msg: '<code>*p</code> nghĩa là "ô nhớ tại địa chỉ p" = x. Gán *p = 10 chính là gán x = 10.', groups: g(10, 3, '0xA0', 'x') },
    { line: 4, msg: 'Gán <b>bản thân</b> p (không có *): p = 0xA4, giờ p trỏ tới y. x không bị ảnh hưởng.', groups: g(10, 3, '0xA4', 'y') },
    { line: 5, msg: '*p += 1 → y = 4.', groups: g(10, 4, '0xA4', 'y') },
    { line: 6, msg: 'In ra: <b>10 4 4</b>', groups: g(10, 4, '0xA4', 'y') }
  ]);
});

widget('ptr-change', el => {
  const A = 0xA0, B = 0xA4, PA = 0xA8, PB = 0xB0, PP = 0xB8;
  const main = (a, b, hl) => ({ label: 'main()', vars: [
    { name: 'a', type: 'int', val: a, addr: A, cls: hl === 'a' ? 'hl' : '' },
    { name: 'b', type: 'int', val: b, addr: B, cls: hl === 'b' ? 'hl' : '' },
    { name: 'pa', type: 'int*', val: '0xA0 →a', addr: PA, ptr: true },
    { name: 'pb', type: 'int*', val: '0xA4 →b', addr: PB, ptr: true },
    { name: 'pp', type: 'int**', val: '0xB0 →pb', addr: PP, ptr: true }] });
  const fn = { label: 'change()', vars: [
    { name: 'p', type: 'int*', val: '0xA0 →a', addr: 0x80, ptr: true },
    { name: 'q', type: 'int&', val: '≡ b', ptr: true },
    { name: 'r', type: 'int**', val: '0xB0 →pb', addr: 0x88, ptr: true }] };
  ptrStepper(el, 'Đề 1 senior, câu 1.2: change(int* p, int &q, int **r)', 'con trỏ 2 cấp', S`void change(int* p, int &q, int **r) {
    *p = *p + q;
    q = q + **r;
    **r = **r + *p;
}
int main() {
    int a = 4, b = 7;
    int *pa = &a;
    int *pb = &b;
    int **pp = &pb;
    change(pa, b, pp);
    *pa = *pb + a;
    **pp = b + a;
    cout << a << " " << b << endl;
}`, [
    { line: 7, msg: 'a = 4, b = 7.', groups: [main(4, 7)] },
    { line: [8, 9, 10], msg: 'pa trỏ a, pb trỏ b, pp trỏ <b>pb</b> (con trỏ tới con trỏ). Vì vậy <code>*pp</code> = pb, <code>**pp</code> = *pb = b.', groups: [main(4, 7)] },
    { line: 11, msg: 'Gọi change: p = bản sao của pa (trỏ a); q là <b>tham chiếu</b> = chính b; r = bản sao của pp (trỏ pb).', groups: [main(4, 7), fn] },
    { line: 2, msg: '*p là a, q là b: a = 4 + 7 = <b>11</b>.', groups: [main(11, 7, 'a'), fn] },
    { line: 3, msg: '**r = *(*r) = *pb = b = 7. q = q + **r → b = 7 + 7 = <b>14</b>.', groups: [main(11, 14, 'b'), fn] },
    { line: 4, msg: '**r là b, *p là a: b = 14 + 11 = <b>25</b>.', groups: [main(11, 25, 'b'), fn] },
    { line: 12, msg: 'Về main: a = 11, b = 25. *pa = *pb + a → a = 25 + 11 = <b>36</b>.', groups: [main(36, 25, 'a')] },
    { line: 13, msg: '**pp là b: b = b + a = 25 + 36 = <b>61</b>.', groups: [main(36, 61, 'b')] },
    { line: 14, msg: 'In ra: <b>36 61</b>', groups: [main(36, 61)] }
  ]);
});

widget('ptr-process', el => {
  const BASE = 0x200;
  const arr = (vals, ptrs, cls) => ({ name: 'a', base: BASE, size: 4, vals, ptrs, cls: cls || {} });
  const main = { label: 'main()', vars: [{ name: 'q', type: 'int*', val: '0x20C →a[3]', addr: 0x220, ptr: true }] };
  const fn = (pv) => ({ label: 'process()', vars: [{ name: 'p', type: 'int*', val: pv, addr: 0x180, ptr: true, cls: 'hl' }, { name: 'a', type: 'int*', val: '0x200', addr: 0x188, ptr: true }, { name: 'n', type: 'int', val: 5, addr: 0x190 }] });
  ptrStepper(el, 'Đề 2 senior, câu 1.2: process(int *p, int a[], int n)', 'mảng + con trỏ', S`void process(int *p, int a[], int n) {
    *p = a[1] + a[2];
    a[2] = *p + a[0];
    p = &a[a[0]];
    *p = a[2] - a[1];
}
int main() {
    int a[5] = {2, 5, 1, 4, 3};
    int *q = &a[3];
    process(q, a, 5);
    cout << a[0] << " " << a[1] << " " << a[2] << " "
         << a[3] << " " << a[4] << endl;
}`, [
    { line: 8, msg: 'Mảng a nằm liên tiếp từ 0x200.', arrays: [arr([2, 5, 1, 4, 3], {})], groups: [] },
    { line: 9, msg: 'q = &a[3] = 0x20C.', arrays: [arr([2, 5, 1, 4, 3], { q: 3 })], groups: [main] },
    { line: 10, msg: 'Gọi process: p là <b>bản sao</b> của q (trỏ a[3]); tham số a là con trỏ tới a[0] của main → sửa a[i] trong hàm là sửa mảng của main.', arrays: [arr([2, 5, 1, 4, 3], { p: 3 })], groups: [main, fn('0x20C →a[3]')] },
    { line: 2, msg: '*p (= a[3]) = a[1] + a[2] = 5 + 1 = <b>6</b>.', arrays: [arr([2, 5, 1, 6, 3], { p: 3 }, { 3: 'c-a' })], groups: [main, fn('0x20C →a[3]')] },
    { line: 3, msg: 'a[2] = *p + a[0] = 6 + 2 = <b>8</b>.', arrays: [arr([2, 5, 8, 6, 3], { p: 3 }, { 2: 'c-a' })], groups: [main, fn('0x20C →a[3]')] },
    { line: 4, msg: 'a[0] = 2 → p = &a[2] = 0x208. Chỉ p (bản sao) đổi, q của main vẫn trỏ a[3].', arrays: [arr([2, 5, 8, 6, 3], { p: 2 })], groups: [main, fn('0x208 →a[2]')] },
    { line: 5, msg: '*p (= a[2]) = a[2] - a[1] = 8 - 5 = <b>3</b>.', arrays: [arr([2, 5, 3, 6, 3], { p: 2 }, { 2: 'c-a' })], groups: [main, fn('0x208 →a[2]')] },
    { line: [11, 12], msg: 'In ra: <b>2 5 3 6 3</b>', arrays: [arr([2, 5, 3, 6, 3], { q: 3 })], groups: [main] }
  ]);
});

widget('ptr-ppp', el => {
  const BASE = 0x300;
  const arr = (vals, pidx, cls) => ({ name: 'a', base: BASE, size: 4, vals, ptrs: { p: pidx }, cls: cls || {} });
  const g = (pidx, x) => [{ label: 'main()', vars: [
    { name: 'p', type: 'int*', val: V.hex(BASE + 4 * pidx) + ` →a[${pidx}]`, addr: 0x318, ptr: true, cls: 'hl' },
    { name: 'pp', type: 'int**', val: '0x318 →p', addr: 0x320, ptr: true },
    { name: 'ppp', type: 'int***', val: '0x320 →pp', addr: 0x328, ptr: true },
    { name: 'x', type: 'int', val: x === undefined ? '?' : x, addr: 0x330 }] }];
  ptrStepper(el, 'Đề Làng Code, câu 2b: con trỏ 3 cấp', 'vẽ hình ra là thấy', S`int a[5] = {10, 20, 30, 40, 50};
int* p = a;
int** pp = &p;
int*** ppp = &pp;
int x = *a / 10 + 1;
*pp += x;
cout << p[1] << endl;               // (1)
cout << ***ppp + x << endl;         // (2)
(**ppp)++;
cout << *(p - x) << endl;           // (3)
***ppp = *(a + 1) + x;
cout << a[3] << endl;               // (4)
cout << p - a << endl;              // (5)
cout << **pp + *(*pp + 1) << endl;  // (6)`, [
    { line: [1, 2, 3, 4], msg: 'Quy tắc đọc: <code>*pp</code> = p, <code>**pp</code> = *p; <code>*ppp</code> = pp, <code>**ppp</code> = p, <code>***ppp</code> = *p.', arrays: [arr([10, 20, 30, 40, 50], 0)], groups: g(0) },
    { line: 5, msg: '*a = a[0] = 10 → x = 10 / 10 + 1 = 2.', arrays: [arr([10, 20, 30, 40, 50], 0)], groups: g(0, 2) },
    { line: 6, msg: '*pp chính là p → p += 2: p dời 2 phần tử (8 byte), trỏ a[2].', arrays: [arr([10, 20, 30, 40, 50], 2)], groups: g(2, 2) },
    { line: 7, msg: '(1) p[1] = *(p + 1) = a[3] = <b>40</b>', arrays: [arr([10, 20, 30, 40, 50], 2, { 3: 'c-a' })], groups: g(2, 2) },
    { line: 8, msg: '(2) ***ppp = *p = a[2] = 30 → 30 + 2 = <b>32</b>', arrays: [arr([10, 20, 30, 40, 50], 2, { 2: 'c-a' })], groups: g(2, 2) },
    { line: 9, msg: '**ppp là p → p++: p trỏ a[3].', arrays: [arr([10, 20, 30, 40, 50], 3)], groups: g(3, 2) },
    { line: 10, msg: '(3) *(p - 2) = a[1] = <b>20</b>', arrays: [arr([10, 20, 30, 40, 50], 3, { 1: 'c-a' })], groups: g(3, 2) },
    { line: 11, msg: '***ppp là *p = a[3]. *(a + 1) = a[1] = 20 → a[3] = 20 + 2 = 22.', arrays: [arr([10, 20, 30, 22, 50], 3, { 3: 'c-a' })], groups: g(3, 2) },
    { line: 12, msg: '(4) a[3] = <b>22</b>', arrays: [arr([10, 20, 30, 22, 50], 3, { 3: 'c-a' })], groups: g(3, 2) },
    { line: 13, msg: '(5) p - a = số <b>phần tử</b> giữa hai địa chỉ (không phải số byte) = <b>3</b>', arrays: [arr([10, 20, 30, 22, 50], 3)], groups: g(3, 2) },
    { line: 14, msg: '(6) **pp = *p = 22; *pp + 1 = p + 1 → *(p + 1) = a[4] = 50. Tổng <b>72</b>', arrays: [arr([10, 20, 30, 22, 50], 3, { 3: 'c-a', 4: 'c-b' })], groups: g(3, 2) }
  ]);
});

lesson({
  id: 'pointer', group: 'Con trỏ & bộ nhớ', title: '10. Con trỏ',
  lead: 'Con trỏ là biến chứa địa chỉ của biến khác. Đây là chủ đề hay ra nhất ở dạng "đọc output" và "giải thích". Học bằng cách vẽ hộp và mũi tên.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['mem', 'Bộ nhớ và địa chỉ'], ['op', 'Hai toán tử & và *'], ['arith', 'Số học con trỏ'], ['arr', 'Con trỏ và mảng (CQ câu 1b)'], ['pp', 'Con trỏ cấp 2, cấp 3'], ['fn', 'Con trỏ làm tham số'], ['const', 'const và con trỏ'], ['danger', 'Con trỏ nguy hiểm'], ['q', 'Luyện tập']])}
${ZERO.pointer()}
${H2('mem', 'Bộ nhớ và địa chỉ')}
<p>Bộ nhớ là một dãy byte được đánh số (địa chỉ). Mỗi biến chiếm một số byte liên tiếp; địa chỉ của biến là địa chỉ byte đầu tiên. Con trỏ ${K`int* p`} là một biến (8 byte trên máy 64-bit) mà <b>giá trị là một địa chỉ</b>.</p>
${W('ptr-basic')}

${ck('pointer:mem')}

${H2('op', 'Hai toán tử & và *')}
<table class="t">
<tr><th>Ở đâu</th><th>${K`&`}</th><th>${K`*`}</th></tr>
<tr><td>Trong khai báo</td><td>${K`int &r = x;`} → r là <b>tham chiếu</b> (tên khác) của x</td><td>${K`int *p;`} → p là <b>con trỏ</b> tới int</td></tr>
<tr><td>Trong biểu thức</td><td>${K`&x`} → <b>địa chỉ</b> của x</td><td>${K`*p`} → <b>ô nhớ</b> mà p trỏ tới (dereference)</td></tr>
</table>
<p>${K`*`} và ${K`&`} triệt tiêu nhau: ${K`*&x`} là x. ${K`int* a, b;`} chỉ có a là con trỏ, b là int!</p>

${ck('pointer:op')}

${H2('arith', 'Số học con trỏ')}
${C`
int a[5] = {10, 20, 30, 40, 50};
int *p = a;          // tên mảng = địa chỉ phần tử đầu: p = &a[0]
p + 1;               // địa chỉ a[1]: tăng sizeof(int) = 4 byte, KHÔNG phải 1 byte
*(p + 2);            // a[2] = 30.   p[i] chính là *(p + i)
p++;                 // p trỏ a[1]
int *q = &a[4];
q - p;               // 3: số PHẦN TỬ giữa hai con trỏ (cùng mảng)
*p++;                // = *(p++): đọc *p rồi tăng p
(*p)++;              // tăng giá trị được trỏ
p < q;               // so sánh vị trí trong mảng`}

${ck('pointer:arith')}

${H2('arr', 'Con trỏ và mảng: giống và khác (CQ câu 1b)')}
<table class="t">
<tr><th></th><th>${K`int a[10];`}</th><th>${K`int *p;`}</th></tr>
<tr><td>Bản chất</td><td>Một vùng 10 int liên tiếp (40 byte) được cấp sẵn</td><td>Một biến 8 byte chứa địa chỉ; tự nó không có vùng nhớ để chứa dữ liệu</td></tr>
<tr><td>sizeof</td><td>40 (cả mảng)</td><td>8 (kích thước con trỏ)</td></tr>
<tr><td>Gán lại</td><td>Không: ${K`a = p;`} lỗi (tên mảng như hằng con trỏ)</td><td>Được: ${K`p = a;`} ${K`p = new int[n];`} ${K`p++`}</td></tr>
<tr><td>Kích thước</td><td>Cố định lúc biên dịch</td><td>Trỏ tới vùng có kích thước tuỳ ý (cấp phát động lúc chạy)</td></tr>
<tr><td>Vùng nhớ</td><td>Tự huỷ khi ra khỏi phạm vi (stack)</td><td>Vùng ${K`new`} phải tự ${K`delete[]`} (heap)</td></tr>
<tr><td>${K`&a`} vs ${K`&p`}</td><td>${K`&a`} có cùng giá trị với ${K`a`} (kiểu ${K`int(*)[10]`})</td><td>${K`&p`} là địa chỉ của chính biến p (khác giá trị p)</td></tr>
<tr><td><b>Giống nhau</b></td><td colspan="2">Cùng cú pháp truy cập ${K`a[i]`} ≡ ${K`*(a + i)`}, ${K`p[i]`} ≡ ${K`*(p + i)`}. Khi truyền mảng vào hàm, mảng biến thành con trỏ.</td></tr>
</table>

${ck('pointer:arr')}

${H2('pp', 'Con trỏ cấp 2, cấp 3')}
<p>${K`int** pp = &p;`}: pp chứa địa chỉ của con trỏ p. Cách đọc: mỗi dấu ${K`*`} là "đi theo một mũi tên".</p>
${W('ptr-ppp')}

${ck('pointer:pp')}

${H2('fn', 'Con trỏ làm tham số')}
<p>Hai bài đọc output dưới đây nằm trong đề senior. Chú ý: tham số con trỏ là <b>bản sao</b>; sửa ${K`*p`} ảnh hưởng nơi gọi, nhưng gán ${K`p = ...`} thì không.</p>
${W('ptr-change')}
${W('ptr-process')}

${ck('pointer:fn')}

${H2('const', 'const và con trỏ')}
<table class="t">
<tr><th>Khai báo</th><th>Đổi giá trị được trỏ (*p = ...)?</th><th>Đổi con trỏ (p = ...)?</th></tr>
<tr><td>${K`int *p`}</td><td>Được</td><td>Được</td></tr>
<tr><td>${K`const int *p`} (= ${K`int const *p`})</td><td><b>Không</b></td><td>Được</td></tr>
<tr><td>${K`int * const p = &x`}</td><td>Được</td><td><b>Không</b></td></tr>
<tr><td>${K`const int * const p = &x`}</td><td>Không</td><td>Không</td></tr>
</table>
<p>Mẹo đọc: đọc từ phải sang trái. ${K`const char* s`}: "s là con trỏ tới char hằng". Đó là lý do ${K`mypointers[0] = mypointers[1]`} hợp lệ nhưng ${K`mypointers[0][0] = 'h'`} thì không (xem bài <a href="#/string">Chuỗi</a>).</p>

${ck('pointer:const')}

${H2('danger', 'Con trỏ nguy hiểm')}
<table class="t">
<tr><th>Loại</th><th>Ví dụ</th><th>Hậu quả</th></tr>
<tr><td>Chưa khởi tạo (wild)</td><td>${K`int *p; *p = 5;`}</td><td>Ghi vào địa chỉ rác → crash/hỏng dữ liệu. Luôn khởi tạo ${K`= nullptr`}</td></tr>
<tr><td>NULL</td><td>${K`Node* p = nullptr; p->data`}</td><td>Crash (segmentation fault). Kiểm tra ${K`p != nullptr`} trước</td></tr>
<tr><td>Treo (dangling)</td><td>${K`delete p; cout << *p;`} hoặc trả về địa chỉ biến cục bộ</td><td>Dùng vùng nhớ đã bị huỷ → kết quả không xác định</td></tr>
<tr><td>Rò rỉ (leak)</td><td>${K`p = new int[10]; p = new int[20];`}</td><td>Mất địa chỉ vùng đầu, không giải phóng được</td></tr>
</table>
${C`
int* bad() {
    int x = 5;
    return &x;        // SAI: x bị huỷ khi hàm kết thúc
}
int* good(int n) {
    int* p = new int[n];
    return p;         // ĐÚNG: vùng heap tồn tại tới khi delete[]
}`}

${ck('pointer:danger')}

${H2('q', 'Luyện tập')}
${predict('In ra gì?', S`int a[4] = {1, 2, 3, 4};
int *p = a + 1;
*p++ = 10;
(*p)++;
p[1] += 5;
cout << a[0] << " " << a[1] << " " << a[2] << " " << a[3] << " " << *p << endl;`, '1 10 4 9 4', '*p++ = 10: gán a[1] = 10 rồi p trỏ a[2]. (*p)++ → a[2] = 4. p[1] = a[3] = 9. *p = a[2] = 4.')}
${predict('In ra gì?', S`int x = 1, y = 2;
int *p = &x, *q = &y;
*p = *q;
p = q;
*p = 5;
cout << x << " " << y << " " << (p == q) << endl;`, '2 5 1', '*p = *q: x = 2 (copy giá trị). p = q: p cũng trỏ y. *p = 5 → y = 5.')}
${predict('In ra gì?', S`#include <iostream>
using namespace std;
void f(int *p, int *&q) {
    p++;
    q++;
    *p = *p * 10;
}
int main() {
    int a[3] = {1, 2, 3};
    int *p = a, *q = a;
    f(p, q);
    cout << *p << " " << *q << " " << a[1] << endl;
    return 0;
}`, '1 20 20', 'p truyền tham trị nên p của main vẫn trỏ a[0]. q truyền tham chiếu nên q của main trỏ a[1]. Trong f, p (bản sao) trỏ a[1] → a[1] = 20.')}
${mcq('<code>int a[5]; int *p = a;</code> Câu nào SAI?', ['<code>p[2]</code> và <code>*(a + 2)</code> là cùng một ô', '<code>sizeof(a) == sizeof(p)</code>', '<code>p++</code> hợp lệ', '<code>a++</code> không hợp lệ'], 1, 'sizeof(a) = 20 (cả mảng), sizeof(p) = 8 (con trỏ).')}
`
});
