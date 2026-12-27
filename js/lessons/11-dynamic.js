'use strict';

function heapView(f) {
  // f.stack: [{name,type,val,ptr}], f.blocks: [{id, label, vals, cls, freed}]
  return `<div style="display:flex;gap:28px;flex-wrap:wrap;align-items:flex-start">
    <div><div style="font-size:12px;font-weight:700;color:var(--muted)">STACK (biến cục bộ)</div>${V.mem(f.stack)}</div>
    <div style="flex:1;min-width:240px"><div style="font-size:12px;font-weight:700;color:var(--muted)">HEAP (cấp phát bằng new)</div>
    ${(f.blocks || []).length ? f.blocks.map(b => `<div style="opacity:${b.freed ? .35 : 1}">${V.arr(b.vals, { label: b.label, cls: b.cls || {} })}${b.freed ? '<div style="color:var(--bad);font-size:12px;margin-top:-8px">đã delete[] (vùng này không được dùng nữa)</div>' : ''}</div>`).join('') : '<p style="color:var(--muted)">(trống)</p>'}</div></div>`;
}

widget('matrix-alloc', el => Stepper(el, {
  title: 'Cấp phát và giải phóng ma trận động int**', tag: 'heap', hideVars: true,
  code: S`int** allocMatrix(int m, int n) {
    int** a = new int*[m];         // mảng m con trỏ (mỗi con trỏ = 1 hàng)
    for (int i = 0; i < m; i++)
        a[i] = new int[n];         // mỗi hàng là mảng n int
    return a;
}
void destroyMatrix(int**& a, int m) {
    for (int i = 0; i < m; i++)
        delete[] a[i];             // xoá từng hàng TRƯỚC
    delete[] a;                    // rồi mới xoá mảng con trỏ
    a = nullptr;
}`,
  inputs: [{ id: 'm', label: 'm =', value: '3', size: 3 }, { id: 'n', label: 'n =', value: '4', size: 3 }],
  build: v => {
    const m = V.parseInt1(v.m, 'm'), n = V.parseInt1(v.n, 'n');
    if (m < 1 || n < 1 || m > 5 || n > 6) throw '1 ≤ m ≤ 5, 1 ≤ n ≤ 6';
    const fr = []; const rows = []; const ptrs = Array(m).fill('?');
    const RA = i => 0x5000 + i * 0x40;
    const blocks = (freedRows, freedA) => [{ label: 'a @0x4000', vals: ptrs.slice(), cls: {}, freed: freedA }].concat(rows.map((r, i) => ({ label: `hàng ${i} @${V.hex(RA(i))}`, vals: r, freed: freedRows > i })));
    fr.push({ line: 2, msg: `new int*[${m}]: cấp mảng ${m} con trỏ trên heap (chưa trỏ đi đâu).`, stack: [{ name: 'a', type: 'int**', val: '0x4000', ptr: true }], blocks: blocks(0) });
    for (let i = 0; i < m; i++) {
      rows.push(Array(n).fill('?')); ptrs[i] = V.hex(RA(i)).replace('0x', '');
      fr.push({ line: 4, msg: `a[${i}] = new int[${n}]: hàng ${i} được cấp ở ${V.hex(RA(i))}. Các hàng <b>không nhất thiết liền nhau</b>.`, stack: [{ name: 'a', type: 'int**', val: '0x4000', ptr: true }, { name: 'i', val: i }], blocks: blocks(0) });
    }
    rows.forEach((r, i) => r.forEach((_, j) => { r[j] = i * n + j; }));
    fr.push({ line: 5, msg: 'Trả về a. Dùng như ma trận thường: a[i][j] = (a[i])[j]. (Đã điền giá trị minh hoạ.)', stack: [{ name: 'a', type: 'int**', val: '0x4000', ptr: true }], blocks: blocks(0) });
    for (let i = 0; i < m; i++) fr.push({ line: 9, msg: `delete[] a[${i}]: giải phóng hàng ${i}.`, stack: [{ name: 'a', type: 'int**', val: '0x4000', ptr: true }, { name: 'i', val: i }], blocks: blocks(i + 1) });
    fr.push({ line: 10, msg: 'delete[] a: giải phóng mảng con trỏ. Nếu làm bước này TRƯỚC thì mất địa chỉ các hàng → rò rỉ bộ nhớ.', stack: [{ name: 'a', type: 'int**', val: '0x4000 (treo!)', ptr: true }], blocks: blocks(m, true) });
    fr.push({ line: 11, msg: 'Gán a = nullptr để không ai dùng nhầm con trỏ treo. (a là int**& nên main cũng nhận nullptr.)', stack: [{ name: 'a', type: 'int**', val: 'nullptr', ptr: true }], blocks: [] });
    return fr;
  },
  render: heapView
}));

widget('removeneg', el => Stepper(el, {
  title: 'Cấp phát lại mảng: removeNegative (bản đã sửa, đề Ragnarok câu 3)', tag: 'int*& a', hideVars: true,
  code: S`void removeNegative(int*& a, int& n) {
    int m = 0;
    for (int i = 0; i < n; i++)
        if (a[i] >= 0) m++;           // 1) đếm số phần tử giữ lại
    int* b = new int[m];              // 2) cấp mảng mới vừa đủ
    int j = 0;
    for (int i = 0; i < n; i++)
        if (a[i] >= 0) b[j++] = a[i]; // 3) chép sang
    delete[] a;                       // 4) giải phóng mảng cũ
    a = b;                            // 5) a của main trỏ mảng mới
    n = m;
}`,
  inputs: [{ id: 'a', label: 'a =', value: '3, -1, 4, -5, -9, 2', size: 22 }],
  build: v => {
    const a = V.parseInts(v.a, 'a'); if (a.length > 10) throw 'Tối đa 10.';
    const fr = []; const n = a.length;
    const m = a.filter(x => x >= 0).length;
    const st = (aval, extra) => [{ name: 'a (= a của main)', type: 'int*&', val: aval, ptr: true }, { name: 'n', val: extra.n }].concat(extra.more || []);
    fr.push({ line: [2, 3, 4], msg: `Đếm được m = ${m} phần tử không âm.`, stack: st('0x6000', { n, more: [{ name: 'm', val: m }] }), blocks: [{ label: 'cũ @0x6000', vals: a, cls: Object.fromEntries(a.map((x, i) => [i, x < 0 ? 'c-bad' : 'c-ok'])) }] });
    const b = Array(m).fill('?');
    fr.push({ line: 5, msg: `new int[${m}] (dấu NGOẶC VUÔNG). Nếu viết new int(${m}) thì chỉ được 1 số nguyên có giá trị ${m}!`, stack: st('0x6000', { n, more: [{ name: 'b', type: 'int*', val: '0x7000', ptr: true }] }), blocks: [{ label: 'cũ @0x6000', vals: a }, { label: 'mới @0x7000', vals: b.slice() }] });
    let j = 0;
    a.forEach((x, i) => { if (x >= 0) { b[j++] = x; fr.push({ line: 8, msg: `a[${i}] = ${x} ≥ 0 → b[${j - 1}] = ${x}.`, stack: st('0x6000', { n, more: [{ name: 'b', type: 'int*', val: '0x7000', ptr: true }, { name: 'j', val: j }] }), blocks: [{ label: 'cũ @0x6000', vals: a, cls: { [i]: 'c-a' } }, { label: 'mới @0x7000', vals: b.slice(), cls: { [j - 1]: 'c-ok' } }] }); } });
    fr.push({ line: 9, msg: 'delete[] a (có []: vì cấp bằng new[]).', stack: st('0x6000 (treo)', { n, more: [{ name: 'b', type: 'int*', val: '0x7000', ptr: true }] }), blocks: [{ label: 'cũ @0x6000', vals: a, freed: true }, { label: 'mới @0x7000', vals: b.slice() }] });
    fr.push({ line: [10, 11], msg: `a = b, n = ${m}. Vì a là <b>tham chiếu tới con trỏ</b> nên con trỏ trong main được cập nhật. Nếu chỉ là int* a thì main vẫn giữ địa chỉ mảng cũ đã bị xoá.`, stack: st('0x7000', { n: m }), blocks: [{ label: 'mới @0x7000', vals: b.slice() }] });
    return fr;
  },
  render: heapView
}));

lesson({
  id: 'dynamic', group: 'Con trỏ & bộ nhớ', title: '11. Cấp phát động (new / delete)',
  lead: 'Cấp phát động cho phép tạo mảng có kích thước biết lúc chạy. Đề CNTN, Ragnarok, Làng Code đều yêu cầu "cấp phát động" và có câu tìm lỗi về new/delete.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['why', 'Stack và heap'], ['syn', 'Cú pháp new / delete'], ['arr1', 'Mảng động 1 chiều'], ['grow', 'Mảng tự tăng kích thước'], ['arr2', 'Ma trận động int**'], ['str', 'Chuỗi động'], ['err', 'Lỗi hay gặp (dạng tìm lỗi)'], ['q', 'Luyện tập']])}
${ZERO.dynamic()}
${H2('why', 'Stack và heap')}
<table class="t">
<tr><th></th><th>Stack</th><th>Heap</th></tr>
<tr><td>Chứa gì</td><td>Biến cục bộ, tham số hàm</td><td>Vùng cấp bằng ${K`new`}</td></tr>
<tr><td>Khi nào bị huỷ</td><td>Tự động khi ra khỏi hàm / khối</td><td>Chỉ khi gọi ${K`delete`} / ${K`delete[]`} (hoặc chương trình kết thúc)</td></tr>
<tr><td>Kích thước</td><td>Phải biết lúc biên dịch (mảng tĩnh), stack nhỏ (vài MB)</td><td>Tuỳ ý lúc chạy, lớn</td></tr>
</table>

${ck('dynamic:why')}

${H2('syn', 'Cú pháp new / delete')}
${C`
int* p = new int;          // 1 số nguyên (giá trị rác)
int* q = new int(5);       // 1 số nguyên, giá trị 5    <-- ngoặc TRÒN
int* a = new int[n];       // mảng n số nguyên           <-- ngoặc VUÔNG
Node* node = new Node;     // 1 struct
node->data = 3; node->pNext = nullptr;

delete p;                  // giải phóng 1 phần tử  (cấp bằng new)
delete q;
delete[] a;                // giải phóng mảng       (cấp bằng new[])
a = nullptr;               // nên làm: tránh con trỏ treo
delete nullptr;            // an toàn, không làm gì`}
${warn('Quy tắc cặp đôi', R`${K`new`} ↔ ${K`delete`}, ${K`new[]`} ↔ ${K`delete[]`}. Trộn lẫn (cấp new[] mà xoá delete) là lỗi — câu tìm lỗi đề Ragnarok dòng 9.`)}

${ck('dynamic:syn')}

${H2('arr1', 'Mảng động 1 chiều')}
${C`
int n;
cin >> n;
int* a = new int[n];               // kích thước n biết lúc chạy
for (int i = 0; i < n; i++) cin >> a[i];   // dùng y như mảng thường
// ...
delete[] a;

// Hàm trả mảng động: 2 cách viết (đề dùng cả hai)
int* createArray(int n);                         // cách 1: trả về con trỏ
bool readPoints(Point* &points, int &count);     // cách 2: tham chiếu tới con trỏ`}
${W('removeneg')}

${ck('dynamic:arr1')}

${H2('grow', 'Mảng tự tăng kích thước')}
<p>Khi không biết trước số phần tử (đọc file không có số lượng ở đầu), có hai cách: <b>đọc 2 lần</b> (lần 1 đếm, cấp phát, lần 2 đọc thật — dùng trong lời giải loadWarriors), hoặc <b>tăng gấp đôi</b> khi đầy:</p>
${C`
void append(int*& a, int& n, int& capacity, int x) {
    if (n == capacity) {                       // đầy: cấp vùng mới gấp đôi
        int newCap = (capacity == 0) ? 4 : capacity * 2;
        int* b = new int[newCap];
        for (int i = 0; i < n; i++) b[i] = a[i];
        delete[] a;
        a = b;
        capacity = newCap;
    }
    a[n++] = x;
}
// dùng: int* a = nullptr; int n = 0, cap = 0;  append(a, n, cap, 5); ...`}

${ck('dynamic:grow')}

${H2('arr2', 'Ma trận động int**')}
${W('matrix-alloc')}
${C`
// Truyền ma trận động: KHÔNG cần ghi số cột như mảng tĩnh
int sumMatrix(int** a, int m, int n) {
    int s = 0;
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) s += a[i][j];
    return s;
}
// Hàm trả về ma trận con mới (VD crop, largestMagicSquare):
int** b = new int*[newM];
for (int i = 0; i < newM; i++) {
    b[i] = new int[newN];
    for (int j = 0; j < newN; j++) b[i][j] = a[top + i][left + j];
}
return b;`}

${ck('dynamic:arr2')}

${H2('str', 'Chuỗi động')}
${C`
char* copyString(const char* s) {
    char* r = new char[strlen(s) + 1];   // +1 cho '\0'  (quên +1 là lỗi kinh điển)
    strcpy(r, s);
    return r;
}
// Mảng các chuỗi động
char** names = new char*[n];
for (int i = 0; i < n; i++) names[i] = copyString(buffer);
// giải phóng: delete[] từng names[i], rồi delete[] names`}

${ck('dynamic:str')}

${H2('err', 'Lỗi hay gặp (dạng tìm lỗi)')}
<table class="t">
<tr><th>Code sai</th><th>Hậu quả</th><th>Sửa</th></tr>
<tr><td>${K`int* b = new int(m);`}</td><td>Chỉ cấp 1 int; ghi b[1], b[2]... tràn heap</td><td>${K`new int[m]`}</td></tr>
<tr><td>${K`delete a;`} với mảng</td><td>Hành vi không xác định</td><td>${K`delete[] a;`}</td></tr>
<tr><td>${K`void f(int* a) { ... a = b; }`}</td><td>Nơi gọi không nhận mảng mới, còn giữ con trỏ treo</td><td>${K`int*& a`}</td></tr>
<tr><td>${K`delete[] m;`} với ma trận</td><td>Rò rỉ các hàng</td><td>Xoá từng ${K`m[i]`} trước</td></tr>
<tr><td>${K`new char[strlen(s)]`}</td><td>Thiếu chỗ cho '\0'</td><td>${K`strlen(s) + 1`}</td></tr>
<tr><td>Dùng sau khi delete</td><td>Đọc rác / crash</td><td>Lưu thông tin cần thiết trước khi delete</td></tr>
<tr><td>Cấp phát trong vòng lặp không giải phóng</td><td>Rò rỉ bộ nhớ</td><td>Mỗi new có một delete tương ứng</td></tr>
</table>

${ck('dynamic:err')}

${H2('q', 'Luyện tập')}
${bughunt({ q: 'Hàm sau định cấp phát ma trận m × n toàn số 0 rồi trả về. Tìm 3 lỗi.', code: S`int** zeros(int m, int n) {
    int** a = new int*[n];
    for (int i = 0; i < m; i++) {
        a[i] = new int(n);
        for (int j = 0; j < n; j++)
            a[i][j] = 0;
    }
    delete[] a;
    return a;
}`, bugs: [
  { line: 2, why: 'Mảng con trỏ phải có m phần tử (m hàng), không phải n.', fix: 'int** a = new int*[m];' },
  { line: 4, why: 'new int(n) chỉ cấp 1 số nguyên có giá trị n; cần mảng n phần tử.', fix: 'a[i] = new int[n];' },
  { line: 8, why: 'Giải phóng a rồi trả về → nơi gọi nhận con trỏ treo.', fix: '(xoá dòng này)' }] })}
${mcq('Đoạn nào giải phóng đúng <code>Node* p = new Node;</code> và <code>int* a = new int[10];</code>?', ['<code>delete[] p; delete a;</code>', '<code>delete p; delete[] a;</code>', '<code>delete p; delete a;</code>', '<code>free(p); free(a);</code>'], 1, 'new ↔ delete, new[] ↔ delete[]. free chỉ dùng với malloc.')}
${predict('In ra gì?', S`int* a = new int[3];
for (int i = 0; i < 3; i++) a[i] = i * i;
int* b = a;
b[2] = 7;
int* c = new int(a[2]);
cout << a[2] << " " << *c << " " << (b == a) << endl;
delete c;
delete[] a;`, '7 7 1', 'b = a chỉ sao chép địa chỉ (không sao chép mảng) nên b[2] = 7 là sửa a[2]. new int(7) cấp 1 số có giá trị 7.')}
`
});
