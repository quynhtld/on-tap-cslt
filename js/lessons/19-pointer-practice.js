'use strict';

/* Chuyên đề con trỏ: bài mới + gom bài cũ (pickQuiz lấy thẳng từ bài gốc, wc lấy từ ngân hàng viết code). */
const PP_WRITE = [
  ['w0', 'Khởi động: bài cũ viết lại bằng con trỏ', ['o-removex', 'o-sum2d', 'o-palin', 'o-words', 'o-sortstr', 'o-sortsv']],
  ['w1', 'Chặng 1: con trỏ và hàm', ['p-first', 'p-swap', 'p-minmax', 'p-sum', 'p-reverse', 'p-find', 'p-strlen', 'p-strcpy', 'p-pp', 'p-struct']],
  ['w2', 'Chặng 2: cấp phát động', ['d-evens', 'd-clone', 'd-append', 'd-removeneg', 'd-insert', 'd-matrix', 'd-transpose', 'd-copystr', 'd-crop']],
  ['w3', 'Chặng 3: danh sách liên kết', ['l-add', 'l-count', 'l-sorted', 'l-delete', 'l-reverse', 'l-prime', 'l-unique', 'l-partition', 'l-addtwo', 'l-merge', 'l-trim']],
  ['w4', 'Chặng 4: stack, queue và file', ['s-ll', 'q-ll', 't-dyn', 'b-points', 'b-load', 'b-list']]
];

function ppProgress(root) {
  const st = CodeStore.all();
  PP_WRITE.forEach(([id, , ids]) => {
    const el = root.querySelector(`[data-pp="${id}"]`);
    if (el) el.textContent = `${ids.filter(x => st[x] && st[x].ok).length}/${ids.length}`;
  });
}

lesson({
  id: 'pointer-practice', group: 'Luyện tập', title: 'Chuyên đề con trỏ (tổng hợp)',
  lead: 'Mọi bài tập dính tới con trỏ gom về một chỗ: đọc output, tìm lỗi, và nhiều nhất là viết code. Có bài mới, có bài lấy từ các bài học và đề thi trước.',
  html: () => R`
${toc([['how', 'Cách dùng trang này'], ['sig', 'Chọn prototype: * hay *&'], ['five', 'Viết một hàm con trỏ từ trang giấy trắng'], ['old', 'Bài cũ dính tới con trỏ (bài 1–9)'], ['read', 'Phần A: đọc output'], ['bugs', 'Phần B: tìm và sửa lỗi'], ['w0', 'Phần C0: viết code, bài cũ viết lại bằng con trỏ'], ['w1', 'Phần C1: viết code, con trỏ và hàm'], ['w2', 'Phần C2: viết code, cấp phát động'], ['w3', 'Phần C3: viết code, danh sách liên kết'], ['w4', 'Phần C4: viết code, stack, queue, file'], ['say', 'Phần D: câu hỏi giải thích'], ['mini', 'Đề mini 45 phút']])}

${H2('how', 'Cách dùng trang này')}
<table class="t">
<tr><th>Nếu bạn...</th><th>Làm theo thứ tự</th></tr>
<tr><td>Còn mơ hồ ${K`*`} và ${K`&`}</td><td>Học lại phần "Học từ đầu" của <a href="#/pointer">bài Con trỏ</a>, làm các cụm Kiểm tra nhanh trong bài, rồi mới quay lại đây</td></tr>
<tr><td>Đọc hiểu được nhưng không tự viết được</td><td>Đọc hai mục kế tiếp, rồi làm C0 → C1 → C2 → C3</td></tr>
<tr><td>Chỉ còn ít thời gian</td><td>Ưu tiên: ${K`swapInt`}, ${K`append`}, ${K`removeNegative`}, ma trận động, ${K`addHead/addTail`}, ${K`deleteValue`}, đảo danh sách</td></tr>
</table>
<p>Tiến độ viết code (đánh dấu ô "đã tự viết được" ở cuối mỗi bài):</p>
<table class="t"><tr>${PP_WRITE.map(x => `<th>${x[1]}</th>`).join('')}</tr><tr>${PP_WRITE.map(x => `<td><b class="wc-n" data-pp="${x[0]}">0/${x[2].length}</b></td>`).join('')}</tr></table>
${tip('Luyện viết sao cho nhớ', 'Tự viết trước, bí thì mở <b>từng</b> gợi ý một. Xem lời giải xong thì bấm "Viết lại từ đầu" và viết lại không nhìn. Phải nhìn lại lời giải thì chưa đánh dấu xong. Đi thi là viết không có trình biên dịch, nên hãy tự vẽ hộp và mũi tên ra giấy trước khi chạy thử.')}

${H2('sig', 'Chọn prototype: * hay *&')}
<p>Phần lớn lỗi con trỏ nằm ngay ở dòng đầu của hàm. Hỏi: <b>sau khi hàm chạy xong, main cần thấy cái gì thay đổi?</b></p>
<table class="t">
<tr><th>Main cần thấy</th><th>Tham số</th><th>Trong hàm viết</th><th>Gọi</th></tr>
<tr><td>Không gì cả, chỉ đọc mảng</td><td>${K`const int* a, int n`}</td><td>${K`a[i]`}</td><td>${K`f(a, n)`}</td></tr>
<tr><td>Một biến int đổi</td><td>${K`int* p`} hoặc ${K`int& x`}</td><td>${K`*p = ...`} hoặc ${K`x = ...`}</td><td>${K`f(&x)`} hoặc ${K`f(x)`}</td></tr>
<tr><td>Các phần tử mảng đổi</td><td>${K`int* a, int n`}</td><td>${K`a[i] = ...`}</td><td>${K`f(a, n)`}</td></tr>
<tr><td>Chính con trỏ đổi (cấp lại mảng, đổi node đầu)</td><td>${K`int*& a`}, ${K`Node*& pHead`}</td><td>${K`a = b;`}</td><td>${K`f(a)`}</td></tr>
<tr><td>Ma trận động bị huỷ hoặc cấp lại</td><td>${K`int**& a`}</td><td>${K`a = nullptr;`}</td><td>${K`f(a)`}</td></tr>
<tr><td>Một mảng hoặc danh sách mới</td><td>kiểu trả về ${K`int*`}, ${K`Node*`}</td><td>${K`return b;`}</td><td>${K`int* b = f(a, n);`}</td></tr>
</table>
${mcq('Hàm xoá phần tử thứ pos của mảng động, cấp lại mảng vừa đủ. Prototype nào đúng?', [k('void removeAt(int* a, int n, int pos)'), k('void removeAt(int*& a, int& n, int pos)'), k('void removeAt(int* a, int& n, int pos)'), k('int removeAt(const int* a, int n, int pos)')], 1, 'Cả con trỏ a (trỏ sang mảng mới) lẫn n đều đổi, main phải thấy cả hai.')}
${mcq('Hàm tăng mọi phần tử của mảng động lên 1. Prototype gọn nhất mà đúng?', [k('void inc(int*& a, int& n)'), k('void inc(int* a, int n)'), k('void inc(const int* a, int n)'), k('void inc(int** a, int n)')], 1, 'Chỉ đổi các phần tử, con trỏ và n giữ nguyên, nên không cần &amp;.')}

${H2('five', 'Viết một hàm con trỏ từ trang giấy trắng')}
<p>Ví dụ: "xoá phần tử thứ pos của mảng động, cấp lại vừa đủ, trả false nếu pos sai".</p>
<ol class="steps">
<li><b>Prototype.</b> Tra bảng trên: a đổi, n đổi → ${K`bool removeAt(int*& a, int& n, int pos)`}.</li>
<li><b>Vẽ trước và sau.</b> Trước: a ──▶ [3 1 4 5], pos = 1. Sau: a ──▶ [3 4 5]. Mũi tên a đổi chỗ, vậy có một mảng mới và một mảng cũ phải xoá.</li>
<li><b>Trường hợp biên lên đầu hàm.</b> pos &lt; 0, pos ≥ n. Với danh sách liên kết: rỗng, một node, node đầu.</li>
<li><b>Viết từng bước bằng chú thích, rồi thay bằng code.</b> Cấp mới → chép phần trước → chép phần sau → xoá cũ → trỏ sang mới.</li>
<li><b>Soát.</b> Mỗi new có delete chưa? Có dùng gì sau khi delete không? Chỉ số có chạm n không? Chạy tay với 2–3 phần tử.</li>
</ol>
${sol('Kết quả sau 5 bước', C`
bool removeAt(int*& a, int& n, int pos) {
    if (pos < 0 || pos >= n) return false;          // biên
    int* b = new int[n - 1];                        // cấp mới
    for (int i = 0; i < pos; i++) b[i] = a[i];      // phần trước giữ chỗ
    for (int i = pos + 1; i < n; i++) b[i - 1] = a[i];  // phần sau lùi lên 1 ô
    delete[] a;                                     // xoá cũ
    a = b;                                          // trỏ sang mới
    n--;
    return true;
}`)}
${fill('Áp dụng: điền phần còn thiếu của hàm giữ lại các phần tử chẵn.', S`void keepEven(«int*&¦int* &» a, «int&¦int &» n) {
    int m = 0;
    for (int i = 0; i < n; i++)
        if (a[i] % 2 == 0) m++;
    int* b = «new int[m]»;
    int j = 0;
    for (int i = 0; i < n; i++)
        if (a[i] % 2 == 0) «b[j++]» = a[i];
    «delete[] a»;
    «a = b»;
    «n = m»;
}
int main() {
    int n = 5;
    int* a = new int[n]{1, 2, 3, 4, 6};
    keepEven(a, n);
    for (int i = 0; i < n; i++) cout << a[i] << " ";
    delete[] a;
}`, '', '2 4 6 ')}

${H2('old', 'Bài cũ dính tới con trỏ (bài 1–9)')}
<p>Con trỏ đã xuất hiện từ trước bài 10, chỉ là chưa gọi tên. Làm phần này trước để nối kiến thức cũ với kiến thức mới.</p>
<h3>Truyền tham số: bản sao, tham chiếu hay địa chỉ</h3>
<p>So sánh ba cách truyền: tham trị, con trỏ, tham chiếu.</p>
${W('swap3')}
${pickQuiz('function', 'int square(int x)')}
${pickQuiz('function', 'void f(int a[], int n, int k)')}
${pickQuiz('function', 'nhận được mảng mới cấp phát')}
${pickQuiz('struct', 'void reset(Student s)')}
${pickQuiz('struct', 'void move1(Point p)')}
${pickQuiz('bughunt', '2. Tìm giá trị lớn nhất')}
${pickQuiz('bughunt', '3. Xoá phần tử')}
<h3>Kiểm tra NULL trước khi dùng</h3>
${pickQuiz('basics', 'gây crash nếu')}
<h3>Mảng thật ra là con trỏ khi vào hàm</h3>
${pickQuiz('array1d', 'sizeof(a)')}
${pickQuiz('array2d', 'phần tử thứ mấy')}
${pickQuiz('array2d', '&a[0][0]')}
<h3>Chuỗi C: char* chạy trên mảng ký tự</h3>
${pickQuiz('string', 'char* p = s + 2')}
${pickQuiz('string', 'Đoạn sai của đề Ragnarok')}
${pickQuiz('string', 'strcmp(a, b) < 0')}
${pickQuiz('string', 'strcpy(s, "Hello")')}
${pickQuiz('bughunt', '7. Đảo ngược')}
${pickQuiz('bughunt', '8. Sao chép')}

${H2('read', 'Phần A: đọc output')}
<h3>Bài mới</h3>
${predict('A1. Hai con trỏ, một mảng', S`int a[5] = {5, 10, 15, 20, 25};
int* p = a + 1;
int* q = &a[4];
*p = *q - *p;
q--;
*q += q - p;
cout << *p << " " << *q << " " << q[1] << " " << p[-1] << endl;`, '15 22 25 5', '*p = 25 − 10 = 15. q lùi về a[3]. q − p = 3 − 1 = 2 nên a[3] = 22. p[−1] là a[0].')}
${predict('A2. Con trỏ chạy trên chuỗi', S`char s[] = "pointer";
char* p = s + 2;
*p = 'I';
cout << p << " " << *p << " " << *(p + 2) << " " << s << endl;
*(p + 3) = '\0';
cout << s << " " << strlen(p) << endl;`, "Inter I t poInter\npoInt 3", 'cout một char* in từ đó tới hết chuỗi. Đặt \'\\0\' ở s[5] làm chuỗi ngắn lại.')}
${predict('A3. Tham trị, tham chiếu, con trỏ trong cùng một hàm', S`void mix(int a, int& b, int* c) {
    a = b + *c;
    b = a;
    c = &b;
    *c += 1;
}
int main() {
    int x = 1, y = 2, z = 3;
    mix(x, y, &z);
    cout << x << " " << y << " " << z << endl;
    mix(z, x, &x);
    cout << x << " " << y << " " << z << endl;
}`, '1 6 3\n3 6 3', 'Lần 1: a = 5, y = 5, c quay sang y rồi y = 6. Lần 2: b và *c đều là x: a = 1 + 1 = 2, x = 2, rồi x = 3.')}
${predict('A4. Ma trận động: hai hàng dùng chung', S`int** a = new int*[3];
for (int i = 0; i < 3; i++) {
    a[i] = new int[2];
    a[i][0] = i;
    a[i][1] = i * 10;
}
int* t = a[0];
a[0] = a[2];
a[2] = t;
a[0][1]++;
cout << a[0][0] << " " << a[0][1] << " " << a[2][0] << " " << t[1] << endl;
for (int i = 0; i < 3; i++) delete[] a[i];
delete[] a;`, '2 21 0 0', 'Đổi chỗ hai hàng chỉ là đổi hai con trỏ, không chép phần tử nào.')}
${predict('A5. Cắt và nối danh sách', S`struct Node { int data; Node* pNext; };
int main() {
    Node d = {4, nullptr}, c = {3, &d}, b = {2, &c}, a = {1, &b};
    Node* p = &a;
    p->pNext->pNext = &d;
    c.pNext = &a;
    for (Node* q = &c; q != nullptr; q = q->pNext) cout << q->data << " ";
    cout << endl;
    Node** pp = &a.pNext;
    *pp = (*pp)->pNext;
    for (Node* q = &a; q != nullptr; q = q->pNext) cout << q->data << " ";
}`, '3 1 2 4\n1 4', 'b trỏ sang d, c trỏ về a: 3 → 1 → 2 → 4. pp là địa chỉ của ô a.pNext, nên gán *pp là đổi mũi tên của a, bỏ qua b.')}
${predict('A6. Con trỏ tới struct trong mảng', S`struct P { int x; int* link; };
int main() {
    P a[3] = {{1, nullptr}, {2, nullptr}, {3, nullptr}};
    a[0].link = &a[1].x;
    a[1].link = &a[2].x;
    a[2].link = a[0].link;
    *a[2].link = 50;
    P* p = a;
    p++;
    *p->link += p->x;
    cout << a[0].x << " " << a[1].x << " " << a[2].x << " " << *a[0].link;
}`, '1 50 53 50', 'a[2].link trỏ a[1].x nên a[1].x = 50. p là &amp;a[1], link của nó trỏ a[2].x: 3 + 50 = 53.')}

<h3>Gom từ bài học và đề thi</h3>
${pickQuiz('pointer', '*p++ = 10')}
${pickQuiz('pointer', '*p = *q;')}
${pickQuiz('pointer', 'void f(int *p, int *&q)')}
${pickQuiz('dynamic', 'b[2] = 7')}
${pickQuiz('linkedlist', 'head->pNext->pNext->data = 9')}
${pickQuiz('linkedlist', 'đứng sau')}
${pickQuiz('trace', 'change(int* p')}
${W('ptr-change')}
${pickQuiz('trace', 'process(int *p')}
${W('ptr-process')}
${pickQuiz('trace', 'Con trỏ 3 cấp')}
${pickQuiz('trace', 'Con trỏ chạy trên chuỗi')}
${pickQuiz('trace', 'Con trỏ + struct + DSLK')}
${pickQuiz('trace', 'Mảng động, tham chiếu')}
${pickQuiz('exam-senior', 'Câu 2a: chương trình in ra gì? (2 dòng)', 'Đề senior, Record of Ragnarok')}
${pickQuiz('exam-tcta', 'Câu 2c')}

${H2('bugs', 'Phần B: tìm và sửa lỗi')}
<h3>Bài mới</h3>
${bughunt({ q: 'B1. Hoán đổi hai con trỏ của main (không đổi dữ liệu). Tìm 2 lỗi.', code: S`void swapPtr(int** a, int** b) {
    int t = *a;
    *a = *b;
    b = &t;
}
// gọi: swapPtr(&p, &q);`, bugs: [
  { line: 2, why: '*a là một con trỏ int*, không cất được vào biến int.', fix: 'int* t = *a;' },
  { line: 4, why: 'Gán cho b chỉ đổi bản sao trong hàm. Phải ghi vào ô mà b trỏ tới.', fix: '*b = t;' }] })}
${bughunt({ q: 'B2. Chèn x vào ngay sau node đầu tiên có data == key. Tìm 3 lỗi.', code: S`bool insertAfter(Node* pHead, int key, int x) {
    Node* p = pHead;
    while (p->data != key)
        p = p->pNext;
    if (p == nullptr) return false;
    Node* q = new Node;
    q->data = x;
    p->pNext = q;
    q->pNext = p->pNext;
    return true;
}`, bugs: [
  { line: 3, why: 'Danh sách rỗng hoặc không có key thì p thành nullptr mà vẫn đọc p->data.', fix: 'while (p != nullptr && p->data != key)' },
  { line: 8, why: 'Nối trước vào q làm mất phần sau danh sách. Hai dòng 8 và 9 phải đổi chỗ.', fix: 'q->pNext = p->pNext;' },
  { line: 9, why: 'Lúc này p->pNext đã là q nên q tự trỏ vào mình: duyệt sẽ lặp vô hạn.', fix: 'p->pNext = q;' }],
  explain: '<p>Hàm không cần <code>Node*&amp;</code> vì không bao giờ đổi node đầu.</p>' })}
<h3>Gom từ bài học và trang săn lỗi</h3>
${pickQuiz('dynamic', 'cấp phát ma trận m × n toàn số 0')}
${pickQuiz('bughunt', '10. ★')}
${pickQuiz('bughunt', '11. ')}
${pickQuiz('bughunt', '12. ')}
${pickQuiz('bughunt', '15. ★')}
${pickQuiz('bughunt', '16. ')}
${pickQuiz('bughunt', '17. ')}
${pickQuiz('bughunt', '13. ')}
${pickQuiz('bughunt', '14. ')}
${pickQuiz('binfile', 'cộng điểm cho bản ghi idx')}
${pickQuiz('stackqueue', 'Hàm dequeue')}

${PP_WRITE.map(([id, title, ids], i) => H2(id, `Phần C${i}: viết code. ${title}`) + ids.map(wc).join('')).join('\n')}

${H2('say', 'Phần D: câu hỏi giải thích')}
<p>Dạng này chấm bằng lập luận. Tự nói thành lời hoặc viết ra giấy trước khi mở lời giải.</p>
<p><b>D1 (CQ câu 1b).</b> Nêu các điểm khác biệt giữa ${K`int *p`} và ${K`int a[10]`}.</p>
${pickQuiz('exam-cq', 'Lời giải câu 1b')}
<p><b>D2 (TCTA câu 2a, 2b).</b> Với ${K`const char* mypointers[] = {"Hello World", "C++", "FITUS", "Final Exam"};`}, hai phép gán ${K`mypointers[0] = mypointers[1];`} và ${K`mypointers[0][0] = 'h';`} có hợp lệ không?</p>
${pickQuiz('exam-tcta', 'Lời giải câu 2a, 2b')}
<p><b>D3 (CQ câu 2c).</b> Danh sách 23 → … → … → 2026 ở các địa chỉ 0xFA10, 0xFA20, 0xFA30, 0xFA40. Chạy ${K`deleteValue(head, 2026)`}, ghi giá trị các con trỏ sau mỗi lệnh.</p>
${pickQuiz('exam-cq', 'Lời giải câu 2c')}

${H2('mini', 'Đề mini 45 phút')}
<p>Bấm giờ, viết ra giấy trước, rồi mới gõ vào để soát. Gợi ý thời gian: câu 1 mất 7 phút, câu 2 mất 8 phút, câu 3 và 4 mỗi câu 15 phút.</p>
${predict('Đề mini câu 1. In ra gì?', S`int g = 3;
void f(int*& p, int* q, int** r) {
    *p += *q;
    p = q;
    *p *= 2;
    q = &g;
    *q += 1;
    *r = &g;
}
int main() {
    int a = 1, b = 2;
    int* x = &a;
    int* y = &b;
    int* z = &a;
    f(x, y, &z);
    cout << a << " " << b << " " << g << endl;
    cout << *x << " " << *y << " " << *z << endl;
}`, '3 4 4\n4 4 4', 'a = 1 + 2 = 3. x (tham chiếu) quay sang b, b = 4. q là bản sao nên y vẫn trỏ b. g = 4. z được đổi qua *r, trỏ g.')}
${bughunt({ q: 'Đề mini câu 2. Hàm gộp hai mảng động thành một mảng mới, giải phóng hai mảng cũ. Tìm 4 lỗi.', code: S`int* join(int*& a, int n, int*& b, int m) {
    int* c = new int[n];
    for (int i = 0; i < n; i++)
        c[i] = a[i];
    for (int i = 0; i <= m; i++)
        c[i] = b[i];
    delete[] a;
    delete b;
    a = b = nullptr;
    return c;
}`, bugs: [
  { line: 2, why: 'Mảng mới phải chứa đủ n + m phần tử.', fix: 'int* c = new int[n + m];' },
  { line: 5, why: 'i <= m đọc b[m], ngoài mảng.', fix: 'for (int i = 0; i < m; i++)' },
  { line: 6, why: 'Ghi đè lên phần của a. Phần của b bắt đầu từ ô n.', fix: 'c[n + i] = b[i];' },
  { line: 8, why: 'b là mảng cấp bằng new[].', fix: 'delete[] b;' }] })}
${wc('e-filter')}
${wc('e-split')}
`,
  mount(root) {
    ppProgress(root);
  }
});
document.addEventListener('wc-progress', () => ppProgress(document));
