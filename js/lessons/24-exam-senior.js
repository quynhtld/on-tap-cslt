'use strict';
// FILE NÀY ĐƯỢC SINH TỰ ĐỘNG: code lời giải chép nguyên từ code/de_senior.cpp và code/de_senior_extra.cpp (đã chạy thử bằng g++).

listWidget('ll-partition', {
  title: 'Phân hoạch DSLK quanh x (Đề 2 câu 4)', list: '1, 4, 3, 2, 5, 2', x: true, xDefault: '3', head: 'head', fixed: true,
  code: S`Node* partitionList(Node* head, int x) {
    Node *lessHead = nullptr, *lessTail = nullptr;
    Node *geHead = nullptr, *geTail = nullptr;
    while (head != nullptr) {
        Node* p = head;
        head = head->next;
        p->next = nullptr;                // tách p ra
        if (p->data < x) {
            if (lessHead == nullptr) lessHead = p; else lessTail->next = p;
            lessTail = p;
        } else {
            if (geHead == nullptr) geHead = p; else geTail->next = p;
            geTail = p;
        }
    }
    if (lessHead == nullptr) return geHead;
    lessTail->next = geHead;              // nối 2 nửa
    return lessHead;
}`,
  gen: (s, x) => {
    const H = s.headName;
    s.ptrs.lessHead = null; s.ptrs.lessTail = null; s.ptrs.geHead = null; s.ptrs.geTail = null;
    s.snap([2, 3], 'Hai danh sách rỗng: nhóm &lt; x và nhóm ≥ x. Các node giữ nguyên vị trí theo địa chỉ, chỉ mũi tên thay đổi.');
    while (s.ptrs[H] !== null) {
      const p = s.ptrs[H]; s.ptrs.p = p;
      s.ptrs[H] = s.nodes[p].next; s.nodes[p].next = null;
      s.snap([5, 6, 7], `Tách node ${s.nodes[p].data} ra khỏi danh sách cũ.`, { cls: { [p]: 'hl' } });
      const L = s.nodes[p].data < x;
      const hd = L ? 'lessHead' : 'geHead', tl = L ? 'lessTail' : 'geTail';
      if (s.ptrs[hd] === null) s.ptrs[hd] = p; else s.nodes[s.ptrs[tl]].next = p;
      s.ptrs[tl] = p;
      s.snap(L ? [8, 9, 10] : [11, 12, 13], `${s.nodes[p].data} ${L ? '&lt;' : '≥'} ${x} → nối vào cuối nhóm ${L ? '&lt; x' : '≥ x'}.`, { cls: { [p]: L ? 'new' : 'hl' } });
    }
    delete s.ptrs.p;
    if (s.ptrs.lessHead === null) { s.ptrs[H] = s.ptrs.geHead; s.snap(16, 'Không có node &lt; x.'); return; }
    s.nodes[s.ptrs.lessTail].next = s.ptrs.geHead;
    s.ptrs[H] = s.ptrs.lessHead;
    s.snap([17, 18], 'Nối cuối nhóm &lt; x với đầu nhóm ≥ x. Kết quả: ' + s.values().join(' → '));
  }
});

widget('ll-merge', el => Stepper(el, {
  title: 'Trộn 2 DSLK không giảm thành tăng ngặt (Ragnarok câu 7)', tag: 'dùng lại node',
  code: S`Node* mergeUnique(Node*& pA, Node*& pB) {
    Node *head = nullptr, *tail = nullptr;
    while (pA != nullptr || pB != nullptr) {
        Node* p;
        if (pB == nullptr || (pA != nullptr && pA->data <= pB->data)) {
            p = pA; pA = pA->pNext;
        } else {
            p = pB; pB = pB->pNext;
        }
        if (tail != nullptr && tail->data == p->data) {
            delete p;                     // trùng với node cuối kết quả
        } else {
            p->pNext = nullptr;
            if (head == nullptr) head = p; else tail->pNext = p;
            tail = p;
        }
    }
    return head;
}`,
  inputs: [{ id: 'a', label: 'pA =', value: '1, 3, 3, 7', size: 14 }, { id: 'b', label: 'pB =', value: '1, 2, 7, 9', size: 14 }],
  build: v => {
    const A = v.a.trim() ? V.parseInts(v.a, 'pA') : [], B = v.b.trim() ? V.parseInts(v.b, 'pB') : [];
    if (A.length + B.length > 10) throw 'Tổng tối đa 10 node.';
    const s = new ListSim(A, { head: 'pA' });
    let prev = null; s.ptrs.pB = null;
    B.forEach(x => { const a = s.alloc(x); if (prev === null) s.ptrs.pB = a; else s.nodes[prev].next = a; prev = a; });
    s.ptrs.head = null; s.ptrs.tail = null;
    s.snap(2, 'Bắt đầu. pA là hàng trên, pB nối tiếp; head/tail là danh sách kết quả.');
    while (s.ptrs.pA !== null || s.ptrs.pB !== null) {
      const fromA = s.ptrs.pB === null || (s.ptrs.pA !== null && s.nodes[s.ptrs.pA].data <= s.nodes[s.ptrs.pB].data);
      const p = fromA ? s.ptrs.pA : s.ptrs.pB;
      if (fromA) s.ptrs.pA = s.nodes[p].next; else s.ptrs.pB = s.nodes[p].next;
      s.ptrs.p = p;
      s.snap(fromA ? [5, 6] : [7, 8], `Lấy node nhỏ hơn: ${s.nodes[p].data} từ ${fromA ? 'pA' : 'pB'}.`, { cls: { [p]: 'hl' } });
      if (s.ptrs.tail !== null && s.nodes[s.ptrs.tail].data === s.nodes[p].data) {
        s.free(p); delete s.ptrs.p; s.snap([10, 11], 'Trùng với node cuối kết quả → delete.');
      } else {
        s.nodes[p].next = null;
        if (s.ptrs.head === null) s.ptrs.head = p; else s.nodes[s.ptrs.tail].next = p;
        s.ptrs.tail = p; delete s.ptrs.p;
        s.snap([13, 14, 15], `Nối ${s.nodes[p].data} vào cuối kết quả.`, { cls: { [p]: 'new' } });
      }
    }
    s.snap(18, 'pA = pB = NULL. Kết quả: ' + (function () { const o = []; let q = s.ptrs.head; while (q !== null) { o.push(s.nodes[q].data); q = s.nodes[q].next; } return o.join(' → '); })());
    return s.frames;
  },
  render: f => V.list(f, { head: 'head', fixed: true })
}));

lesson({
  id: 'exam-senior', group: 'Đề thi', title: 'Đề ôn tập của senior (4 đề)',
  lead: 'Bốn đề do các anh chị khoá trên soạn: Đề 01, Đề 02 (100 phút), "Làng Nghề Code Thủ Công" và "Record of Ragnarok" (100 phút, 10 điểm, có lưu đồ + tìm lỗi + demo — rất sát cấu trúc 3 dạng câu hỏi năm nay). Đề được tóm tắt lại; lời giải là code đã chạy đúng với mọi ví dụ trong đề.',
  html: () => R`
${toc([['d1', 'Đề 01'], ['d2', 'Đề 02'], ['lc', 'Làng Nghề Code Thủ Công'], ['rr', 'Record of Ragnarok']])}
${tip('Cách dùng trang này', 'Đọc đề, tự làm ra giấy (hoặc gõ vào máy và chạy thử), rồi mới mở lời giải. Với câu demo/tìm lỗi, gõ đáp án vào ô kiểm tra. Hai đề cuối có cấu trúc giống đề năm nay nhất: lưu đồ, đọc code, tìm lỗi, viết hàm.')}

<h2 id="d1">ĐỀ 01</h2>
<h3>Câu 1.1: Tính tổng (không dùng pow)</h3>
<div class="problem"><p>S(n) = (1² + 1)/(1·2) − (2² + 2)/(2·3) + (3² + 3)/(3·4) − ... + (−1)<sup>n+1</sup> · (n² + n)/(n(n + 1)). Viết ${K`double tinhTong(int n);`}</p></div>
<ol class="steps"><li>Dấu xen kẽ: dùng biến ${K`sign`} đổi dấu mỗi vòng (${K`sign = -sign`}) thay cho ${K`pow(-1, i + 1)`}.</li>
<li>Để ý: (i² + i)/(i(i + 1)) = 1 với mọi i ≥ 1, nên S(n) = 1 nếu n lẻ, 0 nếu n chẵn. Vẫn nên viết vòng lặp đúng như đề hỏi, và ghi nhận xét này (giám khảo đánh giá cao).</li>
<li>Ép ${K`double`} trước khi nhân để tránh chia nguyên và tràn ${K`int`} khi n lớn.</li></ol>
${sol('Lời giải 1.1', C`// S(n) = (1^2+1)/(1*2) - (2^2+2)/(2*3) + ... + (-1)^(n+1) * (n^2+n)/(n(n+1))
double tinhTong(int n) {
    double sum = 0;
    int sign = 1;                         // (-1)^(i+1): +, -, +, ... (khong dung pow)
    for (int i = 1; i <= n; i++) {
        double numerator = (double)i * i + i;
        double denominator = (double)i * (i + 1);
        sum += sign * numerator / denominator;
        sign = -sign;
    }
    return sum;
}`)}
<h3>Câu 1.2: Xác định kết quả và giải thích</h3>
${predict('Đề 01 câu 1.2: chương trình in ra gì?', S`#include <iostream>
using namespace std;
void change(int* p, int &q, int **r) {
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
}`, '36 61', 'Trong change: p trỏ a, q là b, **r cũng là b. *p = 4 + 7 = 11 (a = 11); q = 7 + 7 = 14 (b = 14); **r = 14 + 11 = 25 (b = 25). Trong main: *pa = *pb + a = 25 + 11 = 36 (a = 36); **pp = b + a = 25 + 36 = 61 (b = 61).')}
${W('ptr-change')}

<h3>Câu 2: Cửa sổ trượt</h3>
<div class="problem"><p>Mảng nums gồm n phần tử, cửa sổ kích thước k (1 ≤ k ≤ n) trượt từ trái sang phải. ${K`void maxSlidingWindow(int nums[], int n, int k, int result[]);`} result có n − k + 1 phần tử, result[i] là max của cửa sổ thứ i. VD nums = [1, 3, −1, −3, 5, 3, 6, 7], k = 3 → [3, 3, 5, 5, 6, 7].</p></div>
<ol class="steps"><li>Cửa sổ thứ i gồm nums[i..i + k − 1]; i chạy từ 0 tới n − k (điều kiện ${K`i + k <= n`}).</li><li>Với mỗi cửa sổ, tìm max như bình thường. O(n·k) là đủ cho bài thi.</li></ol>
${sol('Lời giải câu 2', C`void maxSlidingWindow(int nums[], int n, int k, int result[]) {
    for (int i = 0; i + k <= n; i++) {
        int mx = nums[i];
        for (int j = i + 1; j < i + k; j++) {
            if (nums[j] > mx) {
                mx = nums[j];
            }
        }
        result[i] = mx;
    }
}`)}

<h3>Câu 3: Ma phương con lớn nhất</h3>
<div class="problem"><p>Ma phương: ma trận vuông có tổng mọi hàng bằng nhau, tổng mọi cột bằng nhau, tổng đường chéo chính bằng đường chéo phụ. Cho ma trận dương a (m × n), viết ${K`int** largestMagicSquare(int **a, int m, int n, int &size);`} trả về bản sao (cấp phát động) của ma trận con vuông lớn nhất là ma phương; size = cạnh. Không có → size = 0, trả về nullptr.</p></div>
<ol class="steps"><li>Thử kích thước s từ lớn (min(m, n)) xuống nhỏ; gặp ma phương đầu tiên thì đó là lớn nhất → dừng ngay.</li>
<li>Hàm phụ ${K`isMagic(a, r, c, s)`}: lấy tổng hàng đầu làm chuẩn, so mọi hàng, mọi cột, 2 đường chéo với chuẩn (định nghĩa chuẩn của ma phương: tất cả cùng một tổng).</li>
<li>Mọi ô 1 × 1 đều là ma phương, nên với ma trận khác rỗng luôn có kết quả.</li></ol>
${sol('Lời giải câu 3', C`bool isMagic(int **a, int r, int c, int size) {
    int target = 0;
    for (int j = 0; j < size; j++) target += a[r][c + j];      // tong hang dau
    for (int i = 0; i < size; i++) {
        int rowSum = 0, colSum = 0;
        for (int j = 0; j < size; j++) {
            rowSum += a[r + i][c + j];
            colSum += a[r + j][c + i];
        }
        if (rowSum != target || colSum != target) return false;
    }
    int d1 = 0, d2 = 0;
    for (int i = 0; i < size; i++) {
        d1 += a[r + i][c + i];
        d2 += a[r + i][c + size - 1 - i];
    }
    return d1 == target && d2 == target;
}

int** largestMagicSquare(int **a, int m, int n, int &size) {
    int maxSize = (m < n) ? m : n;
    for (int s = maxSize; s >= 1; s--) {               // thu kich thuoc tu lon den nho
        for (int r = 0; r + s <= m; r++) {
            for (int c = 0; c + s <= n; c++) {
                if (isMagic(a, r, c, s)) {
                    size = s;
                    int **res = new int*[s];
                    for (int i = 0; i < s; i++) {
                        res[i] = new int[s];
                        for (int j = 0; j < s; j++) res[i][j] = a[r + i][c + j];
                    }
                    return res;
                }
            }
        }
    }
    size = 0;
    return nullptr;
}`)}

<h3>Câu 4: Cộng 2 số lưu ngược trên DSLK</h3>
<div class="problem"><p>Mỗi node chứa 1 chữ số, node đầu là hàng đơn vị. l1 = 2 → 4 → 3 (342), l2 = 5 → 6 → 4 (465), tổng 807 → 7 → 0 → 8. Viết ${K`Node* addTwoNumbers(Node* l1, Node* l2);`} (struct Node có ${K`data`}, ${K`next`}).</p></div>
<ol class="steps"><li>Cộng như cộng tay: từng cặp chữ số + nhớ. Chữ số kết quả = sum % 10, nhớ = sum / 10.</li><li>Lặp khi còn l1 <b>hoặc</b> l2 <b>hoặc</b> còn nhớ (VD 5 + 5 = 10 → 0 → 1).</li><li>Thêm cuối danh sách kết quả bằng head/tail.</li></ol>
${sol('Lời giải câu 4', C`struct Node {
    int data;
    Node* next;
};
Node* addTwoNumbers(Node* l1, Node* l2) {
    Node* head = nullptr;
    Node* tail = nullptr;
    int carry = 0;
    while (l1 != nullptr || l2 != nullptr || carry != 0) {
        int sum = carry;
        if (l1 != nullptr) { sum += l1->data; l1 = l1->next; }
        if (l2 != nullptr) { sum += l2->data; l2 = l2->next; }
        Node* p = new Node;
        p->data = sum % 10;
        p->next = nullptr;
        carry = sum / 10;
        if (head == nullptr) head = p; else tail->next = p;
        tail = p;
    }
    return head;
}`)}

<h3>Câu 5: students.txt</h3>
<div class="problem"><p>Mỗi dòng ${K`Tên|Lớp|MSSV|GPA|DRL`}, VD ${K`Nguyen Van A|CTT1|23120011|3.2|85`}. 5.1 struct Student (name[100], lop[20], mssv[20], gpa, drl). 5.2 ${K`int readStudents(Student a[], const char* filename);`} 5.3 In số SV có GPA ≥ 3.2 theo từng lớp ("CTT1: 12 sinh vien"). 5.4 ${K`Student findLowestDRL(Student a[], int n);`} (nhiều SV cùng thấp nhất: lấy người đầu tiên). 5.5 Sắp xếp GPA giảm, cùng GPA thì DRL giảm, vẫn bằng thì MSSV tăng (từ điển); ghi ranking.txt cùng format.</p></div>
<ol class="steps"><li>5.2: mẫu getline '|' ×3, >> gpa, ignore, >> drl, ignore '\n'.</li>
<li>5.3: thống kê theo nhóm không có map → với mỗi i, nếu lớp của i chưa xuất hiện ở vị trí trước thì đếm trên cả mảng. (Hoặc mảng tên lớp + mảng đếm.)</li>
<li>5.4: dùng ${K`<`} (không phải ${K`<=`}) để giữ người đầu tiên.</li>
<li>5.5: viết hàm so sánh nhiều khoá ${K`comesBefore(x, y)`} rồi dùng trong selection sort — xem bài <a href="#/struct">Struct</a>.</li></ol>
${sol('Lời giải câu 5', C`struct Student {
    char name[100];
    char lop[20];
    char mssv[20];
    double gpa;
    int drl;
};
int readStudents(Student a[], const char* filename) {
    ifstream fin(filename);
    if (!fin.is_open()) return 0;
    int n = 0;
    while (fin.getline(a[n].name, 100, '|')) {
        fin.getline(a[n].lop, 20, '|');
        fin.getline(a[n].mssv, 20, '|');
        fin >> a[n].gpa;
        fin.ignore();                 // '|'
        fin >> a[n].drl;
        fin.ignore(1000, '\n');
        n++;
    }
    fin.close();
    return n;
}
// 5.3: so SV co GPA >= 3.2 theo tung lop
void countGoodByClass(Student a[], int n) {
    for (int i = 0; i < n; i++) {
        bool printed = false;                    // lop nay da in o vi tri truoc chua?
        for (int j = 0; j < i; j++) {
            if (strcmp(a[j].lop, a[i].lop) == 0) { printed = true; break; }
        }
        if (printed) continue;
        int cnt = 0;
        for (int j = i; j < n; j++) {
            if (strcmp(a[j].lop, a[i].lop) == 0 && a[j].gpa >= 3.2) cnt++;
        }
        cout << a[i].lop << ": " << cnt << " sinh vien" << endl;
    }
}
Student findLowestDRL(Student a[], int n) {
    int idx = 0;
    for (int i = 1; i < n; i++) {
        if (a[i].drl < a[idx].drl) idx = i;      // dung < (khong <=) de lay SV dau tien
    }
    return a[idx];
}
// true neu x phai dung TRUOC y
bool comesBefore(const Student &x, const Student &y) {
    if (x.gpa != y.gpa) return x.gpa > y.gpa;
    if (x.drl != y.drl) return x.drl > y.drl;
    return strcmp(x.mssv, y.mssv) < 0;
}
void sortAndSave(Student a[], int n, const char* filename) {
    for (int i = 0; i < n - 1; i++) {            // selection sort
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (comesBefore(a[j], a[best])) best = j;
        }
        Student tmp = a[i]; a[i] = a[best]; a[best] = tmp;
    }
    ofstream fout(filename);
    for (int i = 0; i < n; i++) {
        fout << a[i].name << "|" << a[i].lop << "|" << a[i].mssv << "|"
             << a[i].gpa << "|" << a[i].drl << endl;
    }
    fout.close();
}`)}

<h3>Câu 6: students.bin và leaveSchool.bin</h3>
<div class="problem"><p>Dữ liệu giống câu 5 nhưng lưu nhị phân. 6.1 Đọc students.bin. 6.2 Xoá khỏi students.bin những SV có trong leaveSchool.bin.</p></div>
${sol('Lời giải câu 6', C`int readStudentsBin(Student a[], const char* filename) {
    ifstream fin(filename, ios::binary);
    if (!fin.is_open()) return 0;
    int n = 0;
    while (fin.read((char*)&a[n], sizeof(Student))) n++;
    fin.close();
    return n;
}
// Cau 6.2: xoa SV thoi hoc khoi students.bin
void removeLeftStudents(const char* studentFile, const char* leaveFile) {
    static Student a[1000], b[1000];
    int n = readStudentsBin(a, studentFile);
    int m = readStudentsBin(b, leaveFile);
    ofstream fout(studentFile, ios::binary);     // ghi de lai toan bo file
    for (int i = 0; i < n; i++) {
        bool left = false;
        for (int j = 0; j < m; j++) {
            if (strcmp(a[i].mssv, b[j].mssv) == 0) { left = true; break; }
        }
        if (!left) fout.write((char*)&a[i], sizeof(Student));
    }
    fout.close();
}`)}

<h2 id="d2">ĐỀ 02</h2>
<h3>Câu 1.1: Kim tự tháp rỗng</h3>
<div class="problem"><p>${K`void hollowPyramid(int h);`} vẽ kim tự tháp rỗng chiều cao h ≥ 3. VD h = 6: hàng cuối 11 dấu *.</p></div>
${CN`
     *
    * *
   *   *
  *     *
 *       *
***********`}
${W('pyramid')}
${sol('Lời giải 1.1', C`void hollowPyramid(int h) {
    for (int i = 1; i <= h; i++) {
        for (int s = 0; s < h - i; s++) cout << ' ';
        for (int j = 1; j <= 2 * i - 1; j++) {
            if (j == 1 || j == 2 * i - 1 || i == h) cout << '*';
            else cout << ' ';
        }
        cout << endl;
    }
}`)}
<h3>Câu 1.2: Xác định output</h3>
${predict('Đề 02 câu 1.2: chương trình in ra gì?', S`#include <iostream>
using namespace std;
void process(int *p, int a[], int n) {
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
    return 0;
}`, '2 5 3 6 3', 'p trỏ a[3]. *p = 5 + 1 = 6 → a[3] = 6. a[2] = 6 + 2 = 8. p = &a[a[0]] = &a[2] (chỉ đổi bản sao p trong hàm, q trong main không đổi). *p = a[2] − a[1] = 8 − 5 = 3 → a[2] = 3. Mảng: 2 5 3 6 3.')}
${W('ptr-process')}

<h3>Câu 2: Mảng con có tổng lớn thứ k</h3>
<div class="problem"><p>${K`int* kthLargestSubarray(int a[], int n, int k, int &subSize);`} trả về (cấp phát động) một mảng con liên tiếp có tổng lớn thứ k; k lớn hơn số mảng con → subSize = 0, nullptr. VD a = [1, −2, 3], k = 2 → tổng lớn thứ 2 là 2 → [1, −2, 3].</p></div>
<ol class="steps"><li>Có n(n + 1)/2 mảng con. Liệt kê tất cả: với mỗi đầu i, cộng dồn tới j → lưu (tổng, i, j) vào 3 mảng song song.</li>
<li>"Lớn thứ k" = phần tử thứ k sau khi sắp giảm dần (đếm cả các tổng trùng nhau). Chỉ cần k lượt selection sort.</li>
<li>Chép a[i..j] sang mảng mới; giải phóng các mảng tạm.</li></ol>
${sol('Lời giải câu 2', C`int* kthLargestSubarray(int a[], int n, int k, int &subSize) {
    int total = n * (n + 1) / 2;                 // so mang con
    if (k < 1 || k > total) {
        subSize = 0;
        return nullptr;
    }
    int *sums = new int[total], *starts = new int[total], *ends = new int[total];
    int m = 0;
    for (int i = 0; i < n; i++) {
        int s = 0;
        for (int j = i; j < n; j++) {
            s += a[j];
            sums[m] = s; starts[m] = i; ends[m] = j;
            m++;
        }
    }
    // selection sort giam dan, chi can k vong dau
    for (int i = 0; i < k; i++) {
        int best = i;
        for (int j = i + 1; j < total; j++) {
            if (sums[j] > sums[best]) best = j;
        }
        int t;
        t = sums[i]; sums[i] = sums[best]; sums[best] = t;
        t = starts[i]; starts[i] = starts[best]; starts[best] = t;
        t = ends[i]; ends[i] = ends[best]; ends[best] = t;
    }
    subSize = ends[k - 1] - starts[k - 1] + 1;
    int *res = new int[subSize];
    for (int i = 0; i < subSize; i++) res[i] = a[starts[k - 1] + i];
    delete[] sums; delete[] starts; delete[] ends;
    return res;
}`)}

<h3>Câu 3: Ma trận con lớn nhất có thứ tự xoắn ốc tăng dần</h3>
<div class="problem"><p>Cho ma trận dương m × n. Tìm ma trận con (hình chữ nhật liên tiếp) có diện tích lớn nhất sao cho khi duyệt theo xoắn ốc (trên trái→phải, phải trên→dưới, dưới phải→trái, trái dưới→trên, rồi vào vòng trong) các giá trị tăng dần. ${K`int** largestIncreasingSpiral(int **a, int m, int n, int &rows, int &cols);`} Không có → nullptr, rows = cols = 0.</p></div>
<ol class="steps"><li>Hàm phụ duyệt xoắn ốc một vùng [r1..r2] × [c1..c2] với 4 biên top/bottom/left/right co dần (giống bài <a href="#/array2d">in xoắn ốc</a>), so mỗi ô với ô vừa duyệt trước.</li>
<li>Chú ý vùng chỉ còn 1 hàng hoặc 1 cột: không duyệt cạnh dưới / cạnh trái nữa (tránh đi lại ô đã duyệt).</li>
<li>Thử mọi (r1, c1, r2, c2), chỉ kiểm tra khi diện tích lớn hơn kết quả hiện có. Mọi ô 1 × 1 đều hợp lệ.</li></ol>
${W('spiral')}
${sol('Lời giải câu 3', C`// Duyet xoan oc ma tran con [r1..r2] x [c1..c2], kiem tra day thu duoc tang ngat
bool isIncreasingSpiral(int **a, int r1, int c1, int r2, int c2) {
    bool hasPrev = false;
    int prev = 0;
    int top = r1, bottom = r2, left = c1, right = c2;
    while (top <= bottom && left <= right) {
        // moi buoc: dua tung o vao "check"
        for (int j = left; j <= right; j++) {                       // tren: trai -> phai
            if (hasPrev && a[top][j] <= prev) return false;
            prev = a[top][j]; hasPrev = true;
        }
        for (int i = top + 1; i <= bottom; i++) {                   // phai: tren -> duoi
            if (a[i][right] <= prev) return false;
            prev = a[i][right];
        }
        if (top < bottom) {
            for (int j = right - 1; j >= left; j--) {               // duoi: phai -> trai
                if (a[bottom][j] <= prev) return false;
                prev = a[bottom][j];
            }
        }
        if (left < right) {
            for (int i = bottom - 1; i > top; i--) {                // trai: duoi -> tren
                if (a[i][left] <= prev) return false;
                prev = a[i][left];
            }
        }
        top++; bottom--; left++; right--;
    }
    return true;
}

int** largestIncreasingSpiral(int **a, int m, int n, int &rows, int &cols) {
    int bestArea = 0, bR1 = 0, bC1 = 0;
    rows = cols = 0;
    for (int r1 = 0; r1 < m; r1++)
        for (int c1 = 0; c1 < n; c1++)
            for (int r2 = r1; r2 < m; r2++)
                for (int c2 = c1; c2 < n; c2++) {
                    int area = (r2 - r1 + 1) * (c2 - c1 + 1);
                    if (area > bestArea && isIncreasingSpiral(a, r1, c1, r2, c2)) {
                        bestArea = area;
                        bR1 = r1; bC1 = c1;
                        rows = r2 - r1 + 1;
                        cols = c2 - c1 + 1;
                    }
                }
    if (bestArea == 0) return nullptr;    // chi xay ra khi m = 0 hoac n = 0
    int **res = new int*[rows];
    for (int i = 0; i < rows; i++) {
        res[i] = new int[cols];
        for (int j = 0; j < cols; j++) res[i][j] = a[bR1 + i][bC1 + j];
    }
    return res;
}
`)}
${note('Chạy thử', 'Ma trận 3 × 4 {1 2 3 4 / 10 11 12 5 / 9 8 7 6} → cả ma trận (3 × 4). Ma trận như hình minh hoạ (1..12 theo hàng) → xoắn ốc 1 2 3 4 8 12 11 10 ... không tăng, kết quả là một hàng 1 × 4.')}

<h3>Câu 4: Phân hoạch DSLK</h3>
<div class="problem"><p>${K`Node* partitionList(Node* head, int x);`} node &lt; x đứng trước, node ≥ x đứng sau, giữ thứ tự tương đối. VD 1 → 4 → 3 → 2 → 5 → 2, x = 3 → 1 → 2 → 2 → 4 → 3 → 5.</p></div>
${W('ll-partition')}
${sol('Lời giải câu 4', C`Node* partitionList(Node* head, int x) {
    Node *lessHead = nullptr, *lessTail = nullptr;
    Node *geHead = nullptr, *geTail = nullptr;
    while (head != nullptr) {
        Node* p = head;
        head = head->next;
        p->next = nullptr;                       // tach p ra
        if (p->data < x) {
            if (lessHead == nullptr) lessHead = p; else lessTail->next = p;
            lessTail = p;
        } else {
            if (geHead == nullptr) geHead = p; else geTail->next = p;
            geTail = p;
        }
    }
    if (lessHead == nullptr) return geHead;
    lessTail->next = geHead;                     // noi 2 nua
    return lessHead;
}`)}

<h3>Câu 5: bill.txt</h3>
<div class="problem"><p>Mỗi dòng ${K`Tên món|số lượng|đơn giá`}, VD Capuchino|2|45000, MatchaLatte|1|40000, BacXiu|3|30000, TraSua|2|35000, Capuchino|1|45000. 5.1 ${K`int totalRevenue(const char* filename);`} 5.2 Tổng số lượng từng món ("Capuchino: 3 ly"). 5.3 Món doanh thu cao nhất ("Capuchino (135000 VND)"). 5.4 Liệt kê món bán ≥ 2 ly (Tên|SL|Đơn giá|Doanh thu). 5.5 Sắp xếp theo doanh thu giảm dần, ghi output.txt.</p></div>
<ol class="steps"><li>Đọc vào mảng Item (getline '|', >> qty, ignore, >> price, ignore '\n').</li><li>5.2 – 5.5 đều cần <b>gộp các dòng cùng tên</b> trước: viết ${K`groupItems`} một lần, dùng lại cho các câu sau.</li><li>Doanh thu = qty × price; ví dụ tổng = 335000.</li></ol>
${sol('Lời giải câu 5', C`struct Item {
    char name[50];
    int qty;
    int price;
};
int readBill(const char* filename, Item a[], int maxN) {
    ifstream fin(filename);
    if (!fin.is_open()) return 0;
    int n = 0;
    while (n < maxN && fin.getline(a[n].name, 50, '|')) {
        fin >> a[n].qty;
        fin.ignore();
        fin >> a[n].price;
        fin.ignore(1000, '\n');
        n++;
    }
    fin.close();
    return n;
}
int totalRevenue(const char* filename) {
    Item a[1000];
    int n = readBill(filename, a, 1000);
    int total = 0;
    for (int i = 0; i < n; i++) total += a[i].qty * a[i].price;
    return total;
}
// Gop cac dong cung ten mon -> mang mon khong trung (dung cho 5.2 - 5.5)
int groupItems(Item a[], int n, Item g[]) {
    int m = 0;
    for (int i = 0; i < n; i++) {
        int pos = -1;
        for (int j = 0; j < m; j++) {
            if (strcmp(g[j].name, a[i].name) == 0) { pos = j; break; }
        }
        if (pos == -1) {
            g[m] = a[i];
            m++;
        } else {
            g[pos].qty += a[i].qty;
        }
    }
    return m;
}
void sortByRevenueDesc(Item g[], int m) {
    for (int i = 0; i < m - 1; i++) {
        for (int j = 0; j < m - 1 - i; j++) {    // bubble sort
            if (g[j].qty * g[j].price < g[j + 1].qty * g[j + 1].price) {
                Item t = g[j]; g[j] = g[j + 1]; g[j + 1] = t;
            }
        }
    }
}`)}

<h3>Câu 6: bill.bin + đổi tên Camel</h3>
<div class="problem"><p>6.1 ${K`Node* readFile(const char *filename);`} đọc bill.bin vào DSLK (tự khai báo Node). 6.2 Đổi tên món từ Camel sang dạng thường: CaPheMuoi → ca phe muoi, ghi lại vào bill.bin.</p></div>
<ol class="steps"><li>6.1: ${K`while (fin.read((char*)&item, sizeof(Item)))`} → tạo node, thêm cuối.</li><li>6.2: chữ hoa (trừ ký tự đầu) → chèn dấu cách trước; mọi chữ hoa đổi thành thường (+32). Ghi đè từng bản ghi: đọc, sửa, ${K`seekp`} về vị trí cũ, ghi.</li></ol>
${sol('Lời giải 6.2 (xử lý chuỗi)', C`void camelToNormal(char s[]) {
    char res[100];
    int k = 0;
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] >= 'A' && s[i] <= 'Z') {
            if (k > 0) res[k++] = ' ';           // chu hoa (tru dau chuoi) -> them khoang trang
            res[k++] = s[i] + ('a' - 'A');       // doi thanh chu thuong
        } else {
            res[k++] = s[i];
        }
    }
    res[k] = '\0';
    strcpy(s, res);
}`)}
${C`
// 6.1 và phần ghi lại file của 6.2 (mẫu)
struct BNode { Item data; BNode* next; };
BNode* readFile(const char* filename) {
    ifstream fin(filename, ios::binary);
    if (!fin.is_open()) return nullptr;
    BNode *head = nullptr, *tail = nullptr;
    Item it;
    while (fin.read((char*)&it, sizeof(Item))) {
        BNode* p = new BNode;
        p->data = it;
        p->next = nullptr;
        if (head == nullptr) head = p; else tail->next = p;
        tail = p;
    }
    fin.close();
    return head;
}
void normalizeFile(const char* filename) {
    fstream f(filename, ios::in | ios::out | ios::binary);
    Item it;
    long long pos = 0;
    while (f.seekg(pos), f.read((char*)&it, sizeof(Item))) {
        camelToNormal(it.name);
        f.seekp(pos);
        f.write((char*)&it, sizeof(Item));
        pos += sizeof(Item);
    }
    f.close();
}`}

<h2 id="lc">LÀNG NGHỀ CODE THỦ CÔNG</h2>
<p>Đề có cốt truyện (Quân, cụ Pointer, app làng Code bị AI viết hỏng). Phần dưới chỉ giữ yêu cầu kỹ thuật.</p>
<h3>Câu 1 (1,5đ): "Sửa tiếp đi" — lưu đồ</h3>
<div class="problem"><p>App có n lỗi. AI sửa từng lỗi, cứ sửa xong k lỗi thì phát sinh thêm 1 lỗi mới (lỗi mới cũng phải sửa và cũng được đếm). Tính tổng số lỗi phải sửa. VD n = 9, k = 3: 9 + 3 + 1 = 13.<br>a) Vẽ lưu đồ: nhập n, k; n &lt; 0 hoặc k &lt; 2 thì báo lỗi; ngược lại xuất tổng. b) ${K`int countFixes(int n, int k);`} c) Tính với (n, k) = (0, 3), (4, 5), (7, 2), (15, 4).</p></div>
${W('flow-fix')}
${sol('Lời giải câu 1', R`${C`int countFixes(int n, int k) {
    int total = 0;
    int errors = n;     // so loi dang cho sua
    int leftover = 0;   // so loi da sua nhung chua du k de phat sinh loi moi
    while (errors > 0) {
        total += errors;
        int done = errors + leftover;
        errors = done / k;
        leftover = done % k;
    }
    return total;
}`}
<p><b>Giải thích:</b> "cứ sửa xong k lỗi" tính dồn qua các đợt: số lỗi đã sửa mà chưa đủ k (leftover) được cộng vào đợt sau, giống bài đổi vỏ chai. VD n = 4, k = 5: sửa 4 lỗi, chưa đủ 5 → không phát sinh, tổng 4.</p>
<table class="t"><tr><th>n, k</th><th>0, 3</th><th>4, 5</th><th>7, 2</th><th>15, 4</th></tr><tr><td>Tổng lỗi</td><td>0</td><td>4</td><td>13</td><td>19</td></tr></table>
<p>(7, 2): sửa 7 → sinh 3 (dư 1 lỗi đã sửa chưa đủ cặp); sửa 3, cộng dư 1 = 4 → sinh 2; sửa 2 → sinh 1; sửa 1 → dư 1, không sinh nữa. Tổng 7 + 3 + 2 + 1 = 13. (15, 4): 15 → 3 dư 3 → 3 + 3 = 6 → 1 dư 2 → 1 + 2 = 3 → 0: tổng 15 + 3 + 1 = 19.</p>`)}
<h3>Câu 2 (1,5đ): Đọc trước, sửa sau</h3>
${predict('Câu 2a: chương trình in ra gì? (Quân đoán askAI tốn 4 lượt vì có 4 chỗ gọi)', S`#include <iostream>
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
    int x = 3, y = 3, m = 0, n = 0;
    while (--x) m++;
    while (y--) n++;
    cout << x << " " << m << endl;
    cout << y << " " << n << endl;
    return 0;
}`, '3 2\n0 2\n-1 3', 'Đánh giá ngắn mạch: dòng 1 b &gt; 0 sai → không gọi askAI. Dòng 2 a &gt; 0 đúng → không gọi. Dòng 3 gọi askAI(0) = false nên phải gọi tiếp askAI(3) = true → p += 2. Vậy p = 3, used = 2. while (--x): giảm trước rồi kiểm tra → x = 2, 1 (m = 2), tới 0 thì dừng. while (y--): kiểm tra rồi mới giảm → chạy với 3, 2, 1 (n = 3), lần kiểm tra 0 sai nhưng y vẫn bị giảm thành −1.')}
${predict('Câu 2b: con trỏ 3 cấp — ghi kết quả (1) đến (6), mỗi dòng một số', S`int a[5] = {10, 20, 30, 40, 50};
int* p = a;
int** pp = &p;
int*** ppp = &pp;
int x = *a / 10 + 1;
*pp += x;
cout << p[1] << endl;
cout << ***ppp + x << endl;
(**ppp)++;
cout << *(p - x) << endl;
***ppp = *(a + 1) + x;
cout << a[3] << endl;
cout << p - a << endl;
cout << **pp + *(*pp + 1) << endl;`, '40\n32\n20\n22\n3\n72', 'x = 10/10 + 1 = 2. *pp là p → p = a + 2. (1) p[1] = a[3] = 40. (2) ***ppp = *p = 30, + 2 = 32. (**ppp)++ là p++ → p = a + 3. (3) *(p − 2) = a[1] = 20. ***ppp = *p = a[3] = 20 + 2 = 22. (4) a[3] = 22. (5) p − a = 3. (6) **pp + *(*pp + 1) = a[3] + a[4] = 22 + 50 = 72.')}
${W('ptr-ppp')}
<h3>Câu 3 (1đ): removeAll — 4 lỗi</h3>
<p>Câu này có ở trang <a href="#/bughunt">Tìm và sửa lỗi</a> (bài 15) để bạn bấm chọn dòng. Lời giải:</p>
${sol('Lời giải câu 3', C`void removeAll(Node*& pHead, int x) {          // loi 1: phai truyen tham chieu
    Node* pre = nullptr;
    Node* cur = pHead;
    while (cur != nullptr) {                     // loi 2: cur->pNext bo sot node cuoi + crash khi rong
        if (cur->data == x) {
            Node* p = cur;
            cur = cur->pNext;
            if (pre == nullptr) pHead = cur;
            else pre->pNext = cur;               // loi 3: phai noi pre->pNext, khong phai doi pre
            delete p;                            // loi 4: xoa node p (node can xoa), khong phai cur
        } else {
            pre = cur;
            cur = cur->pNext;
        }
    }
}`)}
<h3>Câu 4 (1,5đ): Cắt ảnh</h3>
<div class="problem"><p>Ảnh là ma trận động a (m dòng, n cột), ô 0 là nền trắng. a) ${K`void destroyMatrix(int**& a, int m);`} giải phóng và gán nullptr. b) ${K`int** crop(int** a, int m, int n, int& newM, int& newN);`} trả về bản sao ma trận con nhỏ nhất chứa mọi ô khác 0; ảnh toàn nền → newM = newN = 0, nullptr. VD 5 × 6 → 3 × 4.</p></div>
<ol class="steps"><li>Tìm 4 biên: hàng nhỏ nhất/lớn nhất và cột nhỏ nhất/lớn nhất có ô khác 0. Khởi tạo top = m, bottom = −1... để biết "không có ô nào".</li><li>Cấp phát newM dòng, mỗi dòng newN cột, chép. Không sửa a.</li></ol>
${sol('Lời giải câu 4', C`void destroyMatrix(int**& a, int m) {
    if (a == nullptr) return;
    for (int i = 0; i < m; i++) delete[] a[i];
    delete[] a;
    a = nullptr;
}
int** crop(int** a, int m, int n, int& newM, int& newN) {
    int top = m, bottom = -1, left = n, right = -1;
    for (int i = 0; i < m; i++) {
        for (int j = 0; j < n; j++) {
            if (a[i][j] != 0) {
                if (i < top) top = i;
                if (i > bottom) bottom = i;
                if (j < left) left = j;
                if (j > right) right = j;
            }
        }
    }
    if (bottom == -1) {                          // toan nen trang
        newM = newN = 0;
        return nullptr;
    }
    newM = bottom - top + 1;
    newN = right - left + 1;
    int** b = new int*[newM];
    for (int i = 0; i < newM; i++) {
        b[i] = new int[newN];
        for (int j = 0; j < newN; j++) b[i][j] = a[top + i][left + j];
    }
    return b;
}`)}
<h3>Câu 5 (2,5đ): Nhật ký VILLAGE.bin</h3>
<div class="problem"><p>Mỗi thao tác là một bản ghi nối vào cuối file. Thêm khách: 'T' (1 byte) | mã (int 4 byte) | L (1 byte) | tên (L byte, không có '\0') | kích thước bản ghi = 8 + L (short 2 byte). Xoá khách: 'X' | mã (4 byte) | 7 (short). Nhật ký kết thúc bằng một loạt bản ghi X liên tiếp (AI xoá nhầm); ngay trước loạt đó là một bản ghi T. Customer { int id; char name[51]; }.<br>a) ${K`int countTailDeletes(const char* path);`} đi ngược từ cuối, phần trước loạt X chỉ được đọc tối đa 1 bản ghi; file rỗng → 0; không mở được → −1. b) ${K`Customer* recover(const char* path, int& n);`} thực hiện lại các thao tác từ đầu, bỏ qua loạt X cuối, trả về mảng động theo thứ tự thêm. c) ${K`void sortCustomers(Customer a[], int n);`} tăng theo tên, trùng tên thì tăng theo mã.<br>VD 8 bản ghi T11 Lan, T12 Binh, X11, T15 An, T13 Hoa, X12, X15, X13 → a) 3; b) 12 Binh, 15 An, 13 Hoa; c) 15 An, 12 Binh, 13 Hoa.</p></div>
${W('bin-village')}
${sol('Lời giải câu 5', C`struct Customer {
    int id;
    char name[51];
};
// Tra ve vi tri byte bat dau cua loat ban ghi xoa cuoi; dem so ban ghi xoa vao cnt
long long findTailStart(ifstream &fin, int &cnt) {
    fin.seekg(0, ios::end);
    long long pos = fin.tellg();
    cnt = 0;
    while (pos > 0) {
        short size;
        fin.seekg(pos - 2);                      // 2 byte cuoi cua ban ghi = kich thuoc
        fin.read((char*)&size, sizeof(short));
        fin.seekg(pos - size);                   // nhay ve dau ban ghi
        char type;
        fin.read(&type, 1);
        if (type != 'X') break;                  // gap ban ghi 'T' -> dung
        cnt++;
        pos -= size;
    }
    return pos;
}
int countTailDeletes(const char* path) {
    ifstream fin(path, ios::binary);
    if (!fin.is_open()) return -1;
    int cnt;
    findTailStart(fin, cnt);
    fin.close();
    return cnt;
}
Customer* recover(const char* path, int& n) {
    n = 0;
    ifstream fin(path, ios::binary);
    if (!fin.is_open()) return nullptr;
    int cnt;
    long long tailStart = findTailStart(fin, cnt);
    Customer* a = new Customer[tailStart / 7 + 1];   // moi ban ghi >= 7 byte -> du cho
    fin.clear();
    fin.seekg(0);
    while (fin.tellg() < tailStart) {
        char type;
        int id;
        short size;
        fin.read(&type, 1);
        fin.read((char*)&id, sizeof(int));
        if (type == 'T') {
            unsigned char len;
            fin.read((char*)&len, 1);
            a[n].id = id;
            fin.read(a[n].name, len);
            a[n].name[len] = '\0';               // file khong luu '\0' -> tu them
            n++;
        } else {                                 // 'X': xoa khach id, giu thu tu
            for (int i = 0; i < n; i++) {
                if (a[i].id == id) {
                    for (int j = i; j < n - 1; j++) a[j] = a[j + 1];
                    n--;
                    break;
                }
            }
        }
        fin.read((char*)&size, sizeof(short));
    }
    fin.close();
    return a;
}
void sortCustomers(Customer a[], int n) {
    for (int i = 1; i < n; i++) {                // insertion sort
        Customer key = a[i];
        int j = i - 1;
        while (j >= 0 && (strcmp(a[j].name, key.name) > 0 ||
                          (strcmp(a[j].name, key.name) == 0 && a[j].id > key.id))) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}`)}
<h3>Câu 6 (2đ): Sổ công</h3>
<div class="problem"><p>a) File văn bản, mỗi dòng là một ngày gồm các số nguyên khác 0 cách nhau đúng 1 dấu cách. ${K`Node* loadWork(const char* path);`} trả về DSLK bắt đầu bằng 0, kết thúc bằng 0, giữa 2 ngày có đúng một 0. File rỗng → một node 0; không mở được → nullptr. VD "-5 3 -2 / 4 / -1 -6" → 0 −5 3 −2 0 4 0 −1 −6 0.<br>b) ${K`void sumDays(Node*& pHead);`} mỗi ngày chỉ còn một node chứa tổng, bỏ hết vạch 0; không cấp phát node mới, node thừa phải giải phóng. VD → −4 4 −7. c) ${K`void destroyList(Node*& pHead);`}</p></div>
<ol class="steps"><li>a: không biết trước số số mỗi dòng → ${K`getline`} cả dòng rồi tự tách số (gặp '-' hoặc chữ số thì gom). Cuối mỗi dòng có số thì thêm 0.</li>
<li>b: giữ node đầu của mỗi ngày làm "node tổng", cộng dồn và xoá các node còn lại của ngày, xoá vạch 0; nối các node tổng thành danh sách mới.</li></ol>
${sol('Lời giải câu 6', C`void appendNode(Node*& head, Node*& tail, int x) {
    Node* p = new Node;
    p->data = x;
    p->pNext = nullptr;
    if (head == nullptr) head = p; else tail->pNext = p;
    tail = p;
}
Node* loadWork(const char* path) {
    ifstream fin(path);
    if (!fin.is_open()) return nullptr;
    Node *head = nullptr, *tail = nullptr;
    appendNode(head, tail, 0);
    string line;
    while (getline(fin, line)) {
        bool hasNumber = false;
        int i = 0, len = line.length();
        while (i < len) {
            if (line[i] == '-' || (line[i] >= '0' && line[i] <= '9')) {
                int sign = 1;
                if (line[i] == '-') { sign = -1; i++; }
                int value = 0;
                while (i < len && line[i] >= '0' && line[i] <= '9') {
                    value = value * 10 + (line[i] - '0');
                    i++;
                }
                appendNode(head, tail, sign * value);
                hasNumber = true;
            } else {
                i++;                             // bo qua ' ' va '\r'
            }
        }
        if (hasNumber) appendNode(head, tail, 0);    // vach ngan cuoi ngay
    }
    fin.close();
    return head;
}
void sumDays(Node*& pHead) {
    Node *newHead = nullptr, *newTail = nullptr;
    Node* sep = pHead;                           // vach 0 dau ngay
    while (sep != nullptr && sep->pNext != nullptr) {
        Node* hold = sep->pNext;                 // node dau ngay giu tong
        Node* q = hold->pNext;
        while (q->data != 0) {                   // cong don va xoa cac node con lai trong ngay
            hold->data += q->data;
            Node* del = q;
            q = q->pNext;
            delete del;
        }
        delete sep;                              // xoa vach ngan
        hold->pNext = nullptr;
        if (newHead == nullptr) newHead = hold; else newTail->pNext = hold;
        newTail = hold;
        sep = q;                                 // q la vach 0 cua ngay ke tiep
    }
    delete sep;                                  // vach 0 cuoi cung
    pHead = newHead;
}
void destroyList(Node*& pHead) {
    while (pHead != nullptr) {
        Node* next = pHead->pNext;               // luu next TRUOC khi delete
        delete pHead;
        pHead = next;
    }
}`)}

<h2 id="rr">RECORD OF RAGNAROK</h2>
<h3>Câu 1 (1,5đ): Đội hình bậc thang — lưu đồ</h3>
<div class="problem"><p>Xếp n người thành hàng thứ i có đúng i người (1, 2, 3...); không đủ cho hàng kế thì dừng, số còn lại là người dư. VD n = 7 → 3 hàng, dư 1.<br>a) Lưu đồ: nhập n; n âm thì báo lỗi; ngược lại xuất số hàng và số dư. b) ${K`int countRows(int n, int& rest);`} với 0 ≤ n ≤ 2 147 483 647, <b>không được tràn số</b>. c) Tính với n = 0, 6, 9, 12.</p></div>
${W('flow-rows')}
${sol('Lời giải câu 1', R`${C`int countRows(int n, int& rest) {
    int rows = 0;
    while (n >= rows + 1) {
        rows++;
        n -= rows;
    }
    rest = n;
    return rows;
}`}
<p><b>Vì sao không tràn:</b> cách hay viết là cộng dồn ${K`sum += i`} rồi so với n; khi n gần 2³¹ − 1 thì sum có thể vượt int. Cách trên <b>trừ dần</b> n nên giá trị chỉ giảm. (Với n = 2 147 483 647: 65535 hàng, dư 32767.)</p>
<table class="t"><tr><th>n</th><th>0</th><th>6</th><th>9</th><th>12</th></tr><tr><td>Số hàng</td><td>0</td><td>3</td><td>3</td><td>4</td></tr><tr><td>Người dư</td><td>0</td><td>0</td><td>3</td><td>2</td></tr></table>`)}
<h3>Câu 2 (1,5đ): Hợp thể với Valkyrie</h3>
${predict('Câu 2a: chương trình in ra gì? (2 dòng)', S`#include <iostream>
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
}`, '1 4 6 10\n6 8 2', 'x = d[0] = 1 (i thành 1), y = d[2] = 2 (i thành 2). Trong hàm: a = 2 (bản sao), b là y → y = 2 + 2 = 4; *p = z = 6. p = &g và q = &g trỏ g <b>toàn cục</b> (= 7) — g = 10 trong main là biến khác che khuất. (*p)++ → g toàn cục = 8. Vì p truyền tham trị nên p của main vẫn trỏ z; q truyền tham chiếu nên q của main giờ trỏ g toàn cục. Dòng 1: 1 4 6 10. Dòng 2: *p = z = 6, *q = 8, i = 2.')}
${predict('Câu 2b: đoạn đảo chuỗi Valkyrie in ra gì? (3 dòng)', S`char s[20] = "Valkyrie";
char t[20] = "";
int n = strlen(s);
for (int i = 0; i <= n; i++)
    t[i] = s[n - i];
cout << sizeof(s) << " " << strlen(s) << " " << strlen(t) << endl;
cout << "[" << t << "]" << endl;
cout << t + 1 << endl;`, '20 8 0\n[]\neiryklaV', 'i = 0: t[0] = s[8] = \'\\0\' → t là chuỗi rỗng ngay từ đầu, strlen(t) = 0, in "[]". Các ký tự còn lại nằm từ t[1]: t[1..8] = "eiryklaV", nên t + 1 in "eiryklaV". Sửa: for (int i = 0; i &lt; n; i++) t[i] = s[n - 1 - i]; t[n] = \'\\0\';')}
${W('reverse')}
<h3>Câu 3 (1đ): removeNegative — 4 lỗi</h3>
<p>Có ở trang <a href="#/bughunt">Tìm và sửa lỗi</a> (bài 10) và visualizer ở bài <a href="#/dynamic">Bộ nhớ động</a>.</p>
${sol('Lời giải câu 3', C`void removeNegative(int*& a, int& n) {         // loi 1: int*& de main nhan mang moi
    int m = 0;
    for (int i = 0; i < n; i++)                  // loi 2: i <= n doc tran mang
        if (a[i] >= 0) m++;
    int* b = new int[m];                         // loi 3: new int(m) chi cap 1 int co gia tri m
    int j = 0;
    for (int i = 0; i < n; i++)
        if (a[i] >= 0) b[j++] = a[i];
    delete[] a;                                  // loi 4: mang cap bang new[] phai delete[]
    a = b;
    n = m;
}`)}
<h3>Câu 4 (1,5đ): Lữ Bố gặp Thor</h3>
<div class="problem"><p>Sân đấu là ma trận ký tự (m, n ≤ 100, ${K`#define MAX 100`}): 'T' Thor (đúng 1 ô), 'L' hình nhân, '#' cột đá, '.' trống. Thor ném búa theo 8 hướng; búa bay qua ô trống, dừng ở vật đầu tiên hoặc khi ra khỏi sân. Vật đầu tiên là 'L' thì trúng. a) ${K`void findThor(char a[][MAX], int m, int n, int& x, int& y);`} b) ${K`int countHits(char a[][MAX], int m, int n);`} VD trong đề có 3 hình nhân bị trúng.</p></div>
<ol class="steps"><li>8 hướng = 2 mảng ${K`DX[8]`}, ${K`DY[8]`} thay vì viết 8 đoạn code giống nhau.</li><li>Với mỗi hướng: bước từ ô cạnh Thor, đi tiếp khi còn trong sân và là '.'; dừng lại thì kiểm tra ô đó (nếu còn trong sân) có phải 'L'.</li></ol>
${W('thor')}
${sol('Lời giải câu 4', C`void findThor(char a[][MAX], int m, int n, int& x, int& y) {
    x = y = -1;
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++)
            if (a[i][j] == 'T') { x = i; y = j; return; }
}
int countHits(char a[][MAX], int m, int n) {
    const int DX[8] = {-1, -1, -1, 0, 0, 1, 1, 1};
    const int DY[8] = {-1, 0, 1, -1, 1, -1, 0, 1};
    int x, y;
    findThor(a, m, n, x, y);
    int hits = 0;
    for (int d = 0; d < 8; d++) {
        int i = x + DX[d], j = y + DY[d];
        while (i >= 0 && i < m && j >= 0 && j < n && a[i][j] == '.') {
            i += DX[d];
            j += DY[d];
        }
        if (i >= 0 && i < m && j >= 0 && j < n && a[i][j] == 'L') hits++;
    }
    return hits;
}`)}
<h3>Câu 5 (2đ): FIGHTERS.bin</h3>
<div class="problem"><p>File chỉ gồm các bản ghi ${K`Fighter { char id[9]; char name[50]; double power; }`} sắp tăng theo id, không có header. <b>Không được đọc cả file vào RAM</b> (mỗi lúc chỉ giữ 1 bản ghi). a) ${K`int countFighters(const char* path);`} không đọc bản ghi nào; không mở được → −1. b) ${K`int findFighter(const char* path, const char* id);`} trả về số thứ tự (từ 0) hoặc −1. c) ${K`bool addPower(const char* path, const char* id, double bonus);`} cộng bonus ngay trong file, không ghi lại các bản ghi khác, dùng lại hàm câu b.</p></div>
<ol class="steps"><li>sizeof(Fighter): id[9] + name[50] chiếm 59 byte; power là double cần bắt đầu ở bội của 8 nên có 5 byte đệm, power nằm ở offset 64 → tổng <b>72</b> byte. Khi code luôn dùng ${K`sizeof(Fighter)`}, đừng tự ghi số.</li>
<li>a: kích thước file / sizeof. b: file đã sắp → <b>tìm kiếm nhị phân</b> bằng seekg. c: fstream in|out, seekg + read, sửa, seekp + write.</li></ol>
${W('bin-seek')}
${sol('Lời giải câu 5', C`struct Fighter {
    char id[9];
    char name[50];
    double power;
};
int countFighters(const char* path) {
    ifstream fin(path, ios::binary);
    if (!fin.is_open()) return -1;
    fin.seekg(0, ios::end);
    int cnt = fin.tellg() / sizeof(Fighter);     // kich thuoc file / kich thuoc 1 ban ghi
    fin.close();
    return cnt;
}
int findFighter(const char* path, const char* id) {
    int n = countFighters(path);
    if (n < 0) return -1;
    ifstream fin(path, ios::binary);
    int lo = 0, hi = n - 1;
    Fighter f;
    while (lo <= hi) {                           // tim kiem nhi phan tren file
        int mid = (lo + hi) / 2;
        fin.seekg((long long)mid * sizeof(Fighter));
        fin.read((char*)&f, sizeof(Fighter));
        int c = strcmp(f.id, id);
        if (c == 0) { fin.close(); return mid; }
        if (c < 0) lo = mid + 1; else hi = mid - 1;
    }
    fin.close();
    return -1;
}
bool addPower(const char* path, const char* id, double bonus) {
    int idx = findFighter(path, id);
    if (idx == -1) return false;
    fstream f(path, ios::in | ios::out | ios::binary);
    if (!f.is_open()) return false;
    Fighter x;
    f.seekg((long long)idx * sizeof(Fighter));
    f.read((char*)&x, sizeof(Fighter));
    x.power += bonus;
    f.seekp((long long)idx * sizeof(Fighter));   // quay lai dung cho do ghi de
    f.write((char*)&x, sizeof(Fighter));
    f.close();
    return true;
}`)}
<h3>Câu 6 (1,5đ): Danh sách ra trận</h3>
<div class="problem"><p>File văn bản, mỗi dòng ${K`mã|tên|phe,sức mạnh,số trận thắng`}, phe là Nguoi hoặc Than. Warrior { char id[10], name[50], side[10]; double power; int wins; }. a) ${K`Warrior* loadWarriors(const char* path, int& n);`} vào mảng động. b) ${K`bool saveTeam(const char* path, Warrior a[], int n, int k);`} ghi k đấu sĩ phe Nguoi mạnh nhất dạng ${K`thứ hạng|tên|sức mạnh`}; bằng sức mạnh thì thắng nhiều hơn đứng trước, vẫn bằng thì mã nhỏ hơn đứng trước. VD k = 3 → 1|Adam|9.8, 2|Sasaki Kojiro|9.5, 3|Lu Bo|9.5.</p></div>
<ol class="steps"><li>a: không biết số dòng → đọc 2 lần: đếm dòng, cấp phát, ${K`clear()`} + ${K`seekg(0)`}, đọc thật. Phân cách hỗn hợp '|' rồi ','.</li><li>b: dồn phe Nguoi lên đầu mảng (được phép đổi thứ tự a), sắp xếp với hàm so sánh 3 khoá, ghi min(k, m) người.</li></ol>
${sol('Lời giải câu 6', C`struct Warrior {
    char id[10], name[50], side[10];
    double power;
    int wins;
};
Warrior* loadWarriors(const char* path, int& n) {
    n = 0;
    ifstream fin(path);
    if (!fin.is_open()) return nullptr;
    string line;
    while (getline(fin, line)) n++;              // lan 1: dem so dong
    Warrior* a = new Warrior[n];
    fin.clear();                                 // xoa co EOF truoc khi seekg
    fin.seekg(0);
    for (int i = 0; i < n; i++) {                // lan 2: doc that
        fin.getline(a[i].id, 10, '|');
        fin.getline(a[i].name, 50, '|');
        fin.getline(a[i].side, 10, ',');
        fin >> a[i].power;
        fin.ignore();                            // ','
        fin >> a[i].wins;
        fin.ignore(1000, '\n');
    }
    fin.close();
    return a;
}
bool stronger(const Warrior& x, const Warrior& y) {
    if (x.power != y.power) return x.power > y.power;
    if (x.wins != y.wins) return x.wins > y.wins;
    return strcmp(x.id, y.id) < 0;
}
bool saveTeam(const char* path, Warrior a[], int n, int k) {
    ofstream fout(path);
    if (!fout.is_open()) return false;
    // dua cac dau si phe Nguoi len dau mang
    int m = 0;
    for (int i = 0; i < n; i++) {
        if (strcmp(a[i].side, "Nguoi") == 0) {
            Warrior t = a[m]; a[m] = a[i]; a[i] = t;
            m++;
        }
    }
    for (int i = 0; i < m - 1; i++) {            // sap xep m phan tu dau
        int best = i;
        for (int j = i + 1; j < m; j++)
            if (stronger(a[j], a[best])) best = j;
        Warrior t = a[i]; a[i] = a[best]; a[best] = t;
    }
    for (int i = 0; i < m && i < k; i++) {
        fout << i + 1 << "|" << a[i].name << "|" << a[i].power << endl;
    }
    fout.close();
    return true;
}`)}
<h3>Câu 7 (1đ): Trộn 2 danh sách</h3>
<div class="problem"><p>pA, pB sắp không giảm (có thể rỗng, có thể trùng). ${K`Node* mergeUnique(Node*& pA, Node*& pB);`} trộn thành danh sách tăng ngặt, dùng lại node, node trùng phải giải phóng, sau khi trộn pA = pB = nullptr. VD 1 3 3 7 + 1 2 7 9 → 1 2 3 7 9.</p></div>
${W('ll-merge')}
${sol('Lời giải câu 7', C`Node* mergeUnique(Node*& pA, Node*& pB) {
    Node *head = nullptr, *tail = nullptr;
    while (pA != nullptr || pB != nullptr) {
        Node* p;
        // lay node nho hon trong 2 dau danh sach
        if (pB == nullptr || (pA != nullptr && pA->data <= pB->data)) {
            p = pA; pA = pA->pNext;
        } else {
            p = pB; pB = pB->pNext;
        }
        if (tail != nullptr && tail->data == p->data) {
            delete p;                            // trung voi node cuoi ket qua -> giai phong
        } else {
            p->pNext = nullptr;
            if (head == nullptr) head = p; else tail->pNext = p;
            tail = p;
        }
    }
    return head;                                 // luc nay pA == pB == nullptr
}`)}
`
});
