/* =========================================================
   00-codebank.js — ngân hàng bài VIẾT CODE (con trỏ và mọi thứ dựa trên con trỏ).
   Mỗi bài: t (tên), q (đề), sig (prototype), pre (cho sẵn), hints, sol, main + out (chạy thử),
   must: [regex, lời nhắc, true nếu KHÔNG được có] so trên code đã bỏ hết khoảng trắng.
   Dùng: ${wc('id')} trong bài học. Mọi lời giải đều được biên dịch và so output.
   ========================================================= */
'use strict';

const PRE_NODE = S`
struct Node {
    int data;
    Node* pNext;
};`;
// Hàm phụ cho main thử: dựng, in, xoá danh sách
const T_LL = S`
Node* tBuild(const int a[], int n) {
    Node* h = nullptr;
    for (int i = n - 1; i >= 0; i--) h = new Node{a[i], h};
    return h;
}
void tPrint(Node* h) {
    if (h == nullptr) cout << "(rong)";
    for (; h != nullptr; h = h->pNext) cout << h->data << " ";
    cout << endl;
}
void tFree(Node* h) {
    while (h != nullptr) { Node* t = h; h = h->pNext; delete t; }
}
`;
const T_ARR = S`
void tShow(const int* a, int n) {
    for (int i = 0; i < n; i++) cout << a[i] << " ";
    cout << endl;
}
`;

/* ==================== CON TRỎ ==================== */
WC['p-first'] = {
  t: 'Khởi động: điều khiển hai biến bằng một con trỏ',
  q: R`Viết ${K`main`}: khai báo ${K`x = 10`}, ${K`y = 20`} và <b>một</b> con trỏ ${K`p`}. Cho p trỏ x, tăng x thêm 5 <b>thông qua p</b>. Cho p trỏ y, nhân đôi y thông qua p. In x và y cách nhau một dấu cách.`,
  sig: 'int main()',
  hints: [R`Trỏ tới x: ${K`int* p = &x;`}. Khai báo có ${K`*`}, vế phải có ${K`&`}.`, R`"Thông qua p" nghĩa là vế trái phải có ${K`*p`}, ví dụ ${K`*p += 5;`}.`, R`Đổi hướng con trỏ thì <b>không</b> có dấu *: ${K`p = &y;`}.`],
  must: [[/int\*p(=&x)?;/, 'khai báo con trỏ <code>int* p</code>'], [/p=&y/, 'đổi hướng con trỏ sang y'], [/\*p(\+=|\*=|=)/, 'ghi giá trị qua <code>*p</code>'], [/[;{](x\+=|x=x|y\*=|y=y)/, 'không sửa trực tiếp x, y', true]],
  sol: S`int main() {
    int x = 10, y = 20;
    int* p = &x;
    *p += 5;          // x = 15
    p = &y;           // đổi hướng, không có dấu *
    *p *= 2;          // y = 40
    cout << x << " " << y << endl;
    return 0;
}`, main: '', out: '15 40' };

WC['p-swap'] = {
  t: 'Hoán đổi hai số bằng con trỏ',
  q: R`Viết hàm đổi giá trị hai biến của nơi gọi. Gọi bằng ${K`swapInt(&x, &y);`}`,
  sig: 'void swapInt(int* a, int* b)',
  hints: ['a và b là địa chỉ. Muốn đụng tới x, y thật thì phải có dấu * đằng trước.', R`Cần một biến <b>int thường</b> để giữ tạm: ${K`int t = *a;`}`, 'Ba dòng: cất *a vào t, chép *b vào *a, chép t vào *b.'],
  must: [[/int\w+=\*[ab];/, 'cất tạm một giá trị vào biến int thường'], [/\*a=\*b|\*b=\*a/, 'chép giá trị giữa hai ô được trỏ'], [/[;{](a=b|b=a);/, 'không gán <code>a = b</code> (chỉ đổi hướng bản sao con trỏ, main không thấy gì)', true]],
  sol: S`void swapInt(int* a, int* b) {
    int t = *a;
    *a = *b;
    *b = t;
}`, main: S`int main() {
    int x = 3, y = 8;
    swapInt(&x, &y);
    cout << x << " " << y << endl;
    return 0;
}`, out: '8 3' };

WC['p-minmax'] = {
  t: 'Trả về hai kết quả qua con trỏ',
  q: R`Tìm số nhỏ nhất và lớn nhất của mảng (n ≥ 1). Hàm chỉ ${K`return`} được một giá trị, nên trả kết quả vào hai ô mà ${K`pMin`}, ${K`pMax`} trỏ tới. Gọi: ${K`minMax(a, n, &lo, &hi);`}`,
  sig: 'void minMax(const int* a, int n, int* pMin, int* pMax)',
  hints: [R`Khởi tạo bằng phần tử đầu: ${K`*pMin = a[0];`} (có dấu *).`, 'Duyệt từ i = 1, so sánh a[i] với <code>*pMin</code> và <code>*pMax</code>.'],
  must: [[/\*pMin=/, 'ghi vào <code>*pMin</code>'], [/\*pMax=/, 'ghi vào <code>*pMax</code>'], [/for\(|while\(/, 'vòng lặp duyệt mảng'], [/\*p(Min|Max)=0;/, 'không khởi tạo bằng 0 (sai khi mảng toàn số âm)', true]],
  sol: S`void minMax(const int* a, int n, int* pMin, int* pMax) {
    *pMin = a[0];
    *pMax = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] < *pMin) *pMin = a[i];
        if (a[i] > *pMax) *pMax = a[i];
    }
}`, main: S`int main() {
    int a[5] = {-4, -9, -2, -7, -5};
    int lo, hi;
    minMax(a, 5, &lo, &hi);
    cout << lo << " " << hi << endl;
    return 0;
}`, out: '-9 -2' };

WC['p-sum'] = {
  t: 'Duyệt mảng bằng con trỏ, không dùng []',
  q: R`Tính tổng n phần tử. Yêu cầu: cho con trỏ <b>tự chạy</b> qua mảng, không dùng ${K`a[i]`}.`,
  sig: 'int sumArr(const int* a, int n)',
  hints: [R`Vị trí ngay sau phần tử cuối là ${K`a + n`}. Con trỏ chạy từ ${K`a`} tới trước ${K`a + n`}.`, R`Khung: ${K`for (const int* p = a; p < a + n; p++)`}.`, R`Mỗi bước cộng ${K`*p`} (giá trị), không phải p (địa chỉ).`],
  must: [[/a\+n/, 'mốc dừng <code>a + n</code>'], [/\*\w+(\+\+)?;|\+\*\w+/, 'lấy giá trị bằng dấu *'], [/\w\[/, 'không dùng <code>[]</code>', true]],
  sol: S`int sumArr(const int* a, int n) {
    int s = 0;
    for (const int* p = a; p < a + n; p++) {
        s += *p;
    }
    return s;
}`, main: S`int main() {
    int a[4] = {5, 1, 7, 2};
    cout << sumArr(a, 4) << " " << sumArr(a + 1, 2) << " " << sumArr(a, 0) << endl;
    return 0;
}`, out: '15 8 0', why: '<code>sumArr(a + 1, 2)</code> tính tổng 2 phần tử bắt đầu từ a[1]: hàm chỉ biết địa chỉ bắt đầu và số lượng.' };

WC['p-reverse'] = {
  t: 'Đảo mảng bằng hai con trỏ',
  q: R`Đảo ngược mảng tại chỗ bằng hai con trỏ đi từ hai đầu vào giữa.`,
  sig: 'void reverseArr(int* a, int n)',
  hints: [R`${K`int* l = a;`} và ${K`int* r = a + n - 1;`} (phần tử cuối, không phải a + n).`, R`Lặp khi ${K`l < r`}: đổi chỗ ${K`*l`} với ${K`*r`}, rồi ${K`l++`}, ${K`r--`}.`],
  must: [[/a\+n-1|&a\[n-1\]/, 'con trỏ phải bắt đầu ở phần tử cuối <code>a + n - 1</code>'], [/while\(|for\(/, 'vòng lặp'], [/\w<\w/, 'dừng khi hai con trỏ gặp nhau']],
  sol: S`void reverseArr(int* a, int n) {
    int* l = a;
    int* r = a + n - 1;
    while (l < r) {
        int t = *l;
        *l = *r;
        *r = t;
        l++;
        r--;
    }
}`, main: T_ARR + S`int main() {
    int a[5] = {1, 2, 3, 4, 5};
    reverseArr(a, 5);
    tShow(a, 5);
    reverseArr(a, 2);
    tShow(a, 5);
    return 0;
}`, out: '5 4 3 2 1\n4 5 3 2 1' };

WC['p-find'] = {
  t: 'Trả về con trỏ tới phần tử lớn nhất',
  q: R`Trả về <b>địa chỉ</b> của phần tử lớn nhất đầu tiên, hoặc ${K`nullptr`} nếu n ≤ 0. Nhờ trả về địa chỉ, nơi gọi có thể sửa luôn phần tử đó.`,
  sig: 'int* findMax(int* a, int n)',
  hints: [R`Trường hợp rỗng trước: ${K`if (n <= 0) return nullptr;`}`, R`Giữ một con trỏ tới phần tử tốt nhất: ${K`int* best = a;`}. So ${K`a[i] > *best`}.`, R`Tìm thấy lớn hơn thì ${K`best = &a[i];`} (đổi hướng, không phải ${K`*best = a[i]`}).`],
  must: [[/returnnullptr;/, 'trả <code>nullptr</code> khi mảng rỗng'], [/=&a\[\w+\]|=a\+\w+|=\w+;/, 'cập nhật con trỏ sang phần tử mới'], [/[;{)]\*best=/, 'không ghi vào <code>*best</code> (làm hỏng mảng)', true]],
  sol: S`int* findMax(int* a, int n) {
    if (n <= 0) return nullptr;
    int* best = a;
    for (int i = 1; i < n; i++) {
        if (a[i] > *best) best = &a[i];
    }
    return best;
}`, main: T_ARR + S`int main() {
    int a[5] = {3, 9, 4, 9, 1};
    int* p = findMax(a, 5);
    cout << *p << " o vi tri " << p - a << endl;
    *p = 0;
    tShow(a, 5);
    cout << (findMax(a, 0) == nullptr) << endl;
    return 0;
}`, out: '9 o vi tri 1\n3 0 4 9 1\n1' };

WC['p-strlen'] = {
  t: 'Tự viết strlen bằng con trỏ',
  q: R`Đếm số ký tự của chuỗi C (không tính ${K`'\0'`}). Không gọi ${K`strlen`}, không dùng ${K`[]`}.`,
  sig: 'int myStrlen(const char* s)',
  hints: [R`Cho con trỏ p chạy từ s tới khi ${K`*p == '\0'`}.`, R`Số ký tự = ${K`p - s`}: hiệu hai con trỏ là số phần tử giữa chúng.`],
  must: [[/'\\0'|while\(\*|;\*\w+;/, 'dừng ở ký tự kết thúc'], [/\+\+/, 'dời con trỏ'], [/strlen\(\w*\);|=strlen\(/, 'không gọi strlen có sẵn', true]],
  sol: S`int myStrlen(const char* s) {
    const char* p = s;
    while (*p != '\0') p++;
    return p - s;
}`, main: S`int main() {
    cout << myStrlen("con tro") << " " << myStrlen("") << endl;
    return 0;
}`, out: '7 0' };

WC['p-strcpy'] = {
  t: 'Tự viết strcpy bằng con trỏ',
  q: R`Chép chuỗi ${K`src`} sang ${K`dst`} (dst đủ chỗ), kể cả ký tự kết thúc. Không gọi ${K`strcpy`}.`,
  sig: 'void myStrcpy(char* dst, const char* src)',
  hints: [R`Lặp khi ${K`*src != '\0'`}: ${K`*dst = *src;`} rồi dời <b>cả hai</b> con trỏ.`, R`Ra khỏi vòng lặp, dst đang đứng ở ô kế tiếp: đặt ${K`*dst = '\0';`}. Quên dòng này là lỗi hay gặp nhất.`],
  must: [[/dst(\+\+)?=\*src|dst\[\w+\]=src\[/, 'chép từng ký tự'], [/'\\0'|\(\*dst\+\+=\*src\+\+\)/, "chép hoặc tự đặt <code>'\\0'</code> ở cuối"], [/[;{]dst=src/, 'không gán <code>dst = src</code> (chỉ đổi hướng con trỏ)', true]],
  sol: S`void myStrcpy(char* dst, const char* src) {
    while (*src != '\0') {
        *dst = *src;
        dst++;
        src++;
    }
    *dst = '\0';
}`, main: S`int main() {
    char b[20] = "xxxxxxxxxxxx";
    myStrcpy(b, "FITUS");
    cout << "[" << b << "] " << strlen(b) << endl;
    return 0;
}`, out: '[FITUS] 5' };

WC['p-pp'] = {
  t: 'Đổi hướng con trỏ của nơi gọi (con trỏ cấp 2)',
  q: R`Trong main có ${K`int* p`}. Viết hàm làm cho <b>chính p của main</b> trỏ tới phần tử âm đầu tiên của mảng; không có thì p = ${K`nullptr`}. Gọi: ${K`pointToNegative(a, n, &p);`}`,
  sig: 'void pointToNegative(int* a, int n, int** pp)',
  hints: [R`${K`pp`} là địa chỉ của p, nên ${K`*pp`} <b>chính là</b> p của main.`, R`Gán mặc định trước: ${K`*pp = nullptr;`}`, R`Thấy số âm: ${K`*pp = &a[i]; return;`}`],
  must: [[/\*pp=nullptr/, 'trường hợp không tìm thấy: <code>*pp = nullptr</code>'], [/\*pp=(&a\[|a\+)/, 'gán địa chỉ phần tử cho <code>*pp</code>'], [/<0/, 'điều kiện số âm'], [/[;{)]pp=/, 'không gán cho <code>pp</code> (chỉ đổi bản sao trong hàm)', true]],
  sol: S`void pointToNegative(int* a, int n, int** pp) {
    *pp = nullptr;
    for (int i = 0; i < n; i++) {
        if (a[i] < 0) {
            *pp = &a[i];
            return;
        }
    }
}`, main: S`int main() {
    int a[5] = {4, 2, -7, 1, -3};
    int* p = a;
    pointToNegative(a, 5, &p);
    cout << *p << " " << p - a << endl;
    pointToNegative(a, 2, &p);
    cout << (p == nullptr) << endl;
    return 0;
}`, out: '-7 2\n1', why: 'Viết bằng tham chiếu: <code>void pointToNegative(int* a, int n, int*&amp; p)</code>, trong hàm gán thẳng <code>p = &amp;a[i]</code>. Hai cách cùng tác dụng; đề hay dùng <code>int*&amp;</code>.' };

WC['p-struct'] = {
  t: 'Con trỏ tới struct và toán tử ->',
  q: R`Viết hai hàm. ${K`addGpa`}: cộng d vào gpa của sinh viên được trỏ, tối đa 10; con trỏ NULL thì không làm gì. ${K`best`}: trả về con trỏ tới sinh viên có gpa cao nhất, ${K`nullptr`} nếu n ≤ 0.`,
  pre: S`struct Student {
    char name[30];
    double gpa;
};`,
  sig: ['void addGpa(Student* s, double d)', 'Student* best(Student* a, int n)'],
  hints: [R`Kiểm tra trước khi dùng: ${K`if (s == nullptr) return;`}`, R`Con trỏ tới struct thì dùng ${K`->`}: ${K`s->gpa += d;`}`, R`Trong best: ${K`a[i]`} là một struct nên dùng dấu chấm, còn ${K`b`} là con trỏ nên dùng ${K`b->gpa`}.`],
  must: [[/s==nullptr|s!=nullptr|!s\)|if\(s\)/, 'kiểm tra con trỏ NULL'], [/s->gpa/, 'dùng <code>s-&gt;gpa</code>'], [/10/, 'chặn trên 10'], [/returnnullptr/, 'best trả nullptr khi rỗng']],
  sol: S`void addGpa(Student* s, double d) {
    if (s == nullptr) return;
    s->gpa += d;
    if (s->gpa > 10) s->gpa = 10;
}

Student* best(Student* a, int n) {
    if (n <= 0) return nullptr;
    Student* b = &a[0];
    for (int i = 1; i < n; i++) {
        if (a[i].gpa > b->gpa) b = &a[i];
    }
    return b;
}`, main: S`int main() {
    Student a[3] = {{"An", 7.5}, {"Binh", 9.5}, {"Chi", 8}};
    Student* p = best(a, 3);
    addGpa(p, 2);
    addGpa(nullptr, 1);
    addGpa(best(a, 1), 0.5);
    cout << p->name << " " << a[1].gpa << " " << a[0].gpa << endl;
    return 0;
}`, out: 'Binh 10 8' };

/* ==================== CẤP PHÁT ĐỘNG ==================== */
WC['d-evens'] = {
  t: 'Hàm tạo mảng động rồi trả về',
  q: R`Trả về mảng động gồm n số chẵn dương đầu tiên: 2, 4, 6, ... Nơi gọi sẽ ${K`delete[]`}. (Bản sai của hàm này là bài săn lỗi số 12.)`,
  sig: 'int* firstEvens(int n)',
  hints: [R`Mảng phải sống lâu hơn hàm nên nằm trên heap: ${K`int* a = new int[n];`} (ngoặc vuông).`, R`Ô thứ i chứa ${K`2 * (i + 1)`}.`, R`${K`return a;`}, và <b>không</b> delete trong hàm.`],
  must: [[/newint\[n\]/, 'cấp phát <code>new int[n]</code>'], [/return\w+;/, 'trả về con trỏ'], [/newint\(/, 'không dùng <code>new int(n)</code> (chỉ cấp 1 số)', true], [/delete/, 'không delete trước khi trả về', true]],
  sol: S`int* firstEvens(int n) {
    int* a = new int[n];
    for (int i = 0; i < n; i++) {
        a[i] = 2 * (i + 1);
    }
    return a;
}`, main: T_ARR + S`int main() {
    int* a = firstEvens(5);
    tShow(a, 5);
    delete[] a;
    return 0;
}`, out: '2 4 6 8 10' };

WC['d-clone'] = {
  t: 'Sao chép sâu một mảng',
  q: R`Trả về mảng động <b>mới</b> có nội dung giống a. Sửa bản sao không được làm đổi mảng gốc.`,
  sig: 'int* cloneArr(const int* a, int n)',
  hints: [R`${K`int* b = a;`} chỉ chép địa chỉ: hai con trỏ, một mảng. Cần cấp vùng nhớ mới.`, 'Cấp phát n ô, rồi chép từng phần tử bằng vòng lặp.'],
  must: [[/newint\[n\]/, 'cấp vùng nhớ mới'], [/\w\[\w\]=a\[\w\]|\*\w+(\+\+)?=\*/, 'chép từng phần tử'], [/return\w+;/, 'trả về mảng mới']],
  sol: S`int* cloneArr(const int* a, int n) {
    int* b = new int[n];
    for (int i = 0; i < n; i++) {
        b[i] = a[i];
    }
    return b;
}`, main: T_ARR + S`int main() {
    int a[3] = {1, 2, 3};
    int* b = cloneArr(a, 3);
    b[0] = 99;
    tShow(a, 3);
    tShow(b, 3);
    delete[] b;
    return 0;
}`, out: '1 2 3\n99 2 3' };

WC['d-append'] = {
  t: 'Thêm phần tử vào mảng động',
  q: R`Mảng a đang có đúng n ô. Thêm x vào cuối: cấp mảng mới n + 1 ô, chép sang, giải phóng mảng cũ, cập nhật a và n của main. Phải chạy đúng cả khi ${K`a == nullptr`}, n = 0.`,
  sig: 'void append(int*& a, int& n, int x)',
  hints: [R`Thứ tự cố định: <b>cấp mới → chép → xoá cũ → trỏ sang mới → cập nhật n</b>.`, R`${K`int* b = new int[n + 1];`}, chép n phần tử, rồi ${K`b[n] = x;`}`, R`${K`delete[] a; a = b; n++;`}. ${K`delete[] nullptr`} an toàn nên không cần xét riêng.`],
  must: [[/newint\[n\+1\]/, 'cấp <code>n + 1</code> ô'], [/delete\[\]a;/, 'giải phóng mảng cũ bằng <code>delete[]</code>'], [/;a=\w+;/, 'cho a trỏ sang mảng mới'], [/n\+\+|\+\+n|n\+=1|n=n\+1/, 'cập nhật n']],
  sol: S`void append(int*& a, int& n, int x) {
    int* b = new int[n + 1];
    for (int i = 0; i < n; i++) {
        b[i] = a[i];
    }
    b[n] = x;
    delete[] a;
    a = b;
    n++;
}`, main: T_ARR + S`int main() {
    int* a = nullptr;
    int n = 0;
    append(a, n, 5);
    append(a, n, 7);
    append(a, n, 9);
    cout << n << ": ";
    tShow(a, n);
    delete[] a;
    return 0;
}`, out: '3: 5 7 9' };

WC['d-removeneg'] = {
  t: 'Xoá số âm khỏi mảng động (Làng Code / Ragnarok câu 3)', src: 'từ đề senior',
  q: R`Xoá mọi số âm. Mảng mới phải có kích thước vừa đủ; a và n của main được cập nhật. Đề gốc cho code sai 4 chỗ, ở đây bạn tự viết bản đúng.`,
  sig: 'void removeNegative(int*& a, int& n)',
  hints: ['Lượt 1: đếm số phần tử giữ lại (m).', R`Lượt 2: cấp ${K`new int[m]`}, chép các số ≥ 0 bằng chỉ số riêng: ${K`b[j++] = a[i];`}`, 'Kết thúc: xoá mảng cũ, a = b, n = m.'],
  must: [[/newint\[\w+\]/, 'cấp mảng mới bằng ngoặc vuông'], [/\[\w\+\+\]=a\[|\w\+\+;/, 'chỉ số riêng cho mảng mới'], [/delete\[\]a;/, '<code>delete[]</code> mảng cũ'], [/;a=\w+;/, 'cập nhật a'], [/n=\w+;/, 'cập nhật n'], [/<=n/, 'không duyệt tới <code>i &lt;= n</code>', true]],
  sol: S`void removeNegative(int*& a, int& n) {
    int m = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] >= 0) m++;
    }
    int* b = new int[m];
    int j = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] >= 0) b[j++] = a[i];
    }
    delete[] a;
    a = b;
    n = m;
}`, main: T_ARR + S`int main() {
    int n = 6;
    int* a = new int[n]{3, -1, 4, -5, -9, 2};
    removeNegative(a, n);
    cout << n << ": ";
    tShow(a, n);
    delete[] a;
    return 0;
}`, out: '3: 3 4 2' };

WC['d-insert'] = {
  t: 'Chèn vào giữa mảng động',
  q: R`Chèn x vào vị trí pos (0 ≤ pos ≤ n). pos không hợp lệ thì trả false và không đổi gì. Cấp lại mảng n + 1 ô.`,
  sig: 'bool insertAt(int*& a, int& n, int pos, int x)',
  hints: ['Kiểm tra pos trước khi cấp phát, nếu không sẽ rò rỉ.', R`Phần trước pos giữ chỗ: ${K`b[i] = a[i]`}. Phần từ pos trở đi lùi 1 ô: ${K`b[i + 1] = a[i]`}.`],
  must: [[/pos<0/, 'chặn pos âm'], [/pos>n/, 'chặn pos &gt; n'], [/newint\[n\+1\]/, 'cấp n + 1 ô'], [/\[pos\]=x/, 'đặt x vào vị trí pos'], [/delete\[\]a;/, 'giải phóng mảng cũ']],
  sol: S`bool insertAt(int*& a, int& n, int pos, int x) {
    if (pos < 0 || pos > n) return false;
    int* b = new int[n + 1];
    for (int i = 0; i < pos; i++) b[i] = a[i];
    b[pos] = x;
    for (int i = pos; i < n; i++) b[i + 1] = a[i];
    delete[] a;
    a = b;
    n++;
    return true;
}`, main: T_ARR + S`int main() {
    int n = 3;
    int* a = new int[n]{1, 2, 3};
    insertAt(a, n, 1, 10);
    insertAt(a, n, 0, 20);
    insertAt(a, n, 5, 30);
    cout << insertAt(a, n, 9, 0) << " " << n << ": ";
    tShow(a, n);
    delete[] a;
    return 0;
}`, out: '0 6: 20 1 10 2 3 30' };

WC['d-matrix'] = {
  t: 'Cấp phát và giải phóng ma trận động',
  q: R`${K`allocMatrix`} trả về ma trận m × n toàn số 0. ${K`destroyMatrix`} giải phóng hết rồi gán a = nullptr.`,
  sig: ['int** allocMatrix(int m, int n)', 'void destroyMatrix(int**& a, int m)'],
  hints: [R`Hai tầng: ${K`int** a = new int*[m];`} (m con trỏ hàng), rồi mỗi hàng ${K`a[i] = new int[n];`}`, 'Vùng mới cấp chứa rác: phải tự gán 0 cho từng ô.', 'Xoá ngược lại với lúc tạo: từng hàng trước, mảng con trỏ sau.'],
  must: [[/newint\*\[m\]/, 'mảng m con trỏ hàng'], [/newint\[n\]/, 'mỗi hàng n số'], [/=0;/, 'gán 0'], [/delete\[\]a\[\w\];/, 'xoá từng hàng'], [/delete\[\]a;/, 'xoá mảng con trỏ'], [/a=nullptr/, 'gán nullptr']],
  sol: S`int** allocMatrix(int m, int n) {
    int** a = new int*[m];
    for (int i = 0; i < m; i++) {
        a[i] = new int[n];
        for (int j = 0; j < n; j++) a[i][j] = 0;
    }
    return a;
}

void destroyMatrix(int**& a, int m) {
    if (a == nullptr) return;
    for (int i = 0; i < m; i++) delete[] a[i];
    delete[] a;
    a = nullptr;
}`, main: S`int main() {
    int** a = allocMatrix(2, 3);
    a[1][2] = 5;
    for (int i = 0; i < 2; i++) {
        for (int j = 0; j < 3; j++) cout << a[i][j] << " ";
        cout << endl;
    }
    destroyMatrix(a, 2);
    cout << (a == nullptr) << endl;
    return 0;
}`, out: '0 0 0\n0 0 5\n1' };

WC['d-transpose'] = {
  t: 'Trả về ma trận chuyển vị',
  q: R`Trả về ma trận động <b>mới</b> là chuyển vị của a (m hàng, n cột): ${K`b[j][i] = a[i][j]`}. Không sửa a.`,
  sig: 'int** transpose(int** a, int m, int n)',
  hints: ['Ma trận mới có <b>n hàng, m cột</b>. Đảo hai số này là lỗi thường gặp.', 'Cấp phát xong mỗi hàng j của b thì điền luôn hàng đó.'],
  must: [[/newint\*\[n\]/, 'ma trận mới có n hàng'], [/newint\[m\]/, 'mỗi hàng m cột'], [/\w\[(\w)\]\[(\w)\]=a\[\2\]\[\1\]/, 'đảo hai chỉ số khi chép']],
  sol: S`int** transpose(int** a, int m, int n) {
    int** b = new int*[n];
    for (int j = 0; j < n; j++) {
        b[j] = new int[m];
        for (int i = 0; i < m; i++) b[j][i] = a[i][j];
    }
    return b;
}`, main: S`int main() {
    int r0[3] = {1, 2, 3}, r1[3] = {4, 5, 6};
    int* a[2] = {r0, r1};
    int** b = transpose(a, 2, 3);
    for (int i = 0; i < 3; i++) {
        cout << b[i][0] << " " << b[i][1] << endl;
        delete[] b[i];
    }
    delete[] b;
    return 0;
}`, out: '1 4\n2 5\n3 6' };

WC['d-crop'] = {
  t: 'Cắt ảnh (Làng Code câu 4b)', src: 'từ đề senior',
  q: R`Ảnh là ma trận động a (m × n), ô 0 là nền. Trả về ma trận động mới là khung nhỏ nhất chứa mọi ô khác 0, kích thước trả qua newM, newN. Ảnh toàn nền: newM = newN = 0, trả ${K`nullptr`}.`,
  sig: 'int** crop(int** a, int m, int n, int& newM, int& newN)',
  hints: [R`Tìm 4 biên top, bottom, left, right. Khởi tạo ${K`top = m, bottom = -1, left = n, right = -1`}.`, R`${K`bottom == -1`} nghĩa là không có ô nào khác 0.`, R`Chép: ${K`b[i][j] = a[top + i][left + j];`}`],
  must: [[/!=0/, 'xét ô khác 0'], [/returnnullptr/, 'ảnh toàn nền trả nullptr'], [/newint\*\[newM\]/, 'cấp newM hàng'], [/newint\[newN\]/, 'mỗi hàng newN cột']],
  sol: S`int** crop(int** a, int m, int n, int& newM, int& newN) {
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
    if (bottom == -1) {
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
}`, main: S`int main() {
    int r0[4] = {0, 0, 0, 0}, r1[4] = {0, 0, 7, 0}, r2[4] = {0, 8, 0, 0};
    int* a[3] = {r0, r1, r2};
    int h, w;
    int** b = crop(a, 3, 4, h, w);
    cout << h << " x " << w << endl;
    for (int i = 0; i < h; i++) {
        for (int j = 0; j < w; j++) cout << b[i][j] << " ";
        cout << endl;
        delete[] b[i];
    }
    delete[] b;
    b = crop(a, 1, 4, h, w);
    cout << h << " " << w << " " << (b == nullptr) << endl;
    return 0;
}`, out: '2 x 2\n0 7\n8 0\n0 0 1' };

WC['d-copystr'] = {
  t: 'Sao chép và nối chuỗi động',
  q: R`${K`copyString`} trả về bản sao động của s. ${K`concat`} trả về chuỗi động gồm a rồi tới b. Được dùng ${K`strlen`}, ${K`strcpy`}, ${K`strcat`}. Kích thước phải vừa đủ.`,
  sig: ['char* copyString(const char* s)', 'char* concat(const char* a, const char* b)'],
  hints: [R`Độ dài 5 cần 6 ô, vì còn ${K`'\0'`}: ${K`new char[strlen(s) + 1]`}.`, R`concat chỉ cần <b>một</b> ô cho '\0' chung: ${K`strlen(a) + strlen(b) + 1`}.`],
  must: [[/newchar\[strlen\(s\)\+1\]/, "chừa ô cho '\\0' trong copyString"], [/strlen\(a\)\+strlen\(b\)\+1/, 'đủ chỗ trong concat'], [/return\w+;/, 'trả về vùng mới']],
  sol: S`char* copyString(const char* s) {
    char* r = new char[strlen(s) + 1];
    strcpy(r, s);
    return r;
}

char* concat(const char* a, const char* b) {
    char* r = new char[strlen(a) + strlen(b) + 1];
    strcpy(r, a);
    strcat(r, b);
    return r;
}`, main: S`int main() {
    char* p = copyString("con");
    char* q = concat(p, " tro");
    p[0] = 'X';
    cout << p << "|" << q << "|" << strlen(q) << endl;
    delete[] p;
    delete[] q;
    return 0;
}`, out: 'Xon|con tro|7' };

/* ==================== FILE VĂN BẢN ==================== */
const PRE_ITEM = S`struct Item {
    char name[50];
    int qty;
    int price;
};`;
const T_ITEMFILE = S`void tMake(const char* s) {
    ofstream f("t_items.txt");
    f << s;
    f.close();
}
`;
WC['t-sum'] = {
  t: 'Đọc hết các số trong file',
  q: R`File chứa các số nguyên cách nhau bởi khoảng trắng hoặc xuống dòng, không biết trước số lượng. Đếm và tính tổng. Không mở được file thì trả false.`,
  sig: 'bool sumFile(const char* path, int& count, int& sum)',
  hints: ['Khung ba bước: mở và kiểm tra → vòng đọc → đóng.', R`Đưa phép đọc vào điều kiện: ${K`while (fin >> x)`}.`, 'Nhớ gán count = 0, sum = 0 trước khi cộng.'],
  must: [[/ifstream\w+\(path\)|\.open\(path\)/, 'mở file để đọc'], [/returnfalse/, 'báo lỗi khi không mở được'], [/while\(\w+>>\w+\)/, 'phép đọc nằm trong điều kiện while'], [/sum=0/, 'khởi tạo sum'], [/eof\(\)/, 'không dùng <code>eof()</code> làm điều kiện', true]],
  sol: S`bool sumFile(const char* path, int& count, int& sum) {
    ifstream fin(path);
    if (!fin.is_open()) return false;
    count = 0;
    sum = 0;
    int x;
    while (fin >> x) {
        count++;
        sum += x;
    }
    fin.close();
    return true;
}`, main: S`int main() {
    ofstream f("t_nums.txt");
    f << "4 8\n15\n16 23\n";
    f.close();
    int c, s;
    cout << sumFile("t_nums.txt", c, s) << " ";
    cout << c << " " << s << endl;
    cout << sumFile("khong_co_file.txt", c, s) << endl;
    return 0;
}`, out: '1 5 66\n0' };

WC['t-items'] = {
  t: 'Đọc dòng có dấu | vào mảng struct (dạng câu 1 TCTA)', src: 'dạng đề TCTA',
  q: R`Mỗi dòng: ${K`Ten hang|SoLuong|Gia`} (tên có dấu cách). Đọc vào mảng, tối đa maxN phần tử, trả về số phần tử đọc được (0 nếu không mở được file).`,
  pre: PRE_ITEM, sig: 'int readItems(const char* path, Item a[], int maxN)',
  hints: [R`Trường chuỗi đầu tiên đặt trong điều kiện: ${K`while (n < maxN && fin.getline(a[n].name, 50, '|'))`}`, R`Sau ${K`fin >> a[n].qty`} còn dấu | chưa đọc: ${K`fin.ignore();`}`, R`Sau trường cuối còn ký tự xuống dòng: ${K`fin.ignore(1000, '\n');`} rồi mới n++.`],
  must: [[/is_open\(\)|if\(!\w+\)/, 'kiểm tra mở file'], [/getline\(.*'\|'\)/, "đọc tên bằng getline tới <code>'|'</code>"], [/n<maxN/, 'không vượt quá maxN'], [/ignore\(\)|ignore\(1\)|get\(\)|>>\w+>>/, 'bỏ dấu | giữa hai số'], [/ignore\(\d+,'\\n'\)|ignore\(\);\w+\+\+/, 'bỏ ký tự xuống dòng'], [/eof\(\)/, 'không dùng eof()', true]],
  sol: S`int readItems(const char* path, Item a[], int maxN) {
    ifstream fin(path);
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
}`, main: T_ITEMFILE + S`int main() {
    tMake("But bi|10|5000\nVo o ly|3|12000\nThuoc ke|7|4000\n");
    Item a[10];
    int n = readItems("t_items.txt", a, 10);
    cout << n << endl;
    for (int i = 0; i < n; i++)
        cout << "[" << a[i].name << "] " << a[i].qty * a[i].price << endl;
    cout << readItems("t_items.txt", a, 2) << endl;
    return 0;
}`, out: '3\n[But bi] 50000\n[Vo o ly] 36000\n[Thuoc ke] 28000\n2' };

WC['t-dyn'] = {
  t: 'Đọc file vào mảng cấp phát động',
  q: R`Dòng đầu là số lượng n, sau đó n dòng ${K`Ten hang|SoLuong|Gia`}. Cấp phát động đúng n phần tử cho ${K`a`} của main. Không mở được file: a = nullptr, n = 0, trả false.`,
  pre: PRE_ITEM, sig: 'bool loadItems(const char* path, Item*& a, int& n)',
  hints: ['a phải là <code>Item*&amp;</code> vì hàm đổi chính con trỏ của main.', R`Bẫy: sau ${K`fin >> n`} phải ${K`fin.ignore(1000, '\n')`} trước getline đầu tiên.`, R`Biết n rồi thì dùng ${K`for`}, không cần ${K`while`}.`],
  must: [[/a=nullptr/, 'gán nullptr khi lỗi'], [/newItem\[n\]/, 'cấp phát <code>new Item[n]</code>'], [/>>n;\w+\.ignore\(/, 'ignore ngay sau khi đọc n'], [/getline\(/, 'đọc tên bằng getline']],
  sol: S`bool loadItems(const char* path, Item*& a, int& n) {
    a = nullptr;
    n = 0;
    ifstream fin(path);
    if (!fin.is_open()) return false;
    fin >> n;
    fin.ignore(1000, '\n');
    a = new Item[n];
    for (int i = 0; i < n; i++) {
        fin.getline(a[i].name, 50, '|');
        fin >> a[i].qty;
        fin.ignore();
        fin >> a[i].price;
        fin.ignore(1000, '\n');
    }
    fin.close();
    return true;
}`, main: T_ITEMFILE + S`int main() {
    tMake("2\nBut bi|10|5000\nVo o ly|3|12000\n");
    Item* a;
    int n;
    cout << loadItems("t_items.txt", a, n) << " " << n << endl;
    for (int i = 0; i < n; i++) cout << a[i].name << "-" << a[i].price << endl;
    delete[] a;
    cout << loadItems("khong_co.txt", a, n) << " " << (a == nullptr) << endl;
    return 0;
}`, out: '1 2\nBut bi-5000\nVo o ly-12000\n0 1' };

WC['t-two'] = {
  t: 'Không biết số lượng: đọc hai lượt',
  q: R`File chỉ chứa các số nguyên, không có số lượng ở đầu. Trả về mảng động vừa đủ và số lượng n. Không mở được file: trả ${K`nullptr`}, n = 0.`,
  sig: 'int* loadInts(const char* path, int& n)',
  hints: ['Lượt 1 chỉ đếm. Lượt 2 mới đọc vào mảng.', R`Giữa hai lượt: ${K`fin.clear();`} rồi ${K`fin.seekg(0);`}. Thiếu clear thì mọi lệnh đọc sau đều thất bại.`],
  must: [[/n=0/, 'khởi tạo n'], [/while\(\w+>>\w+\)/, 'lượt đếm'], [/clear\(\);\w+\.seekg\(0/, 'clear rồi seekg(0)'], [/newint\[n\]/, 'cấp phát vừa đủ'], [/return\w+;/, 'trả về mảng']],
  sol: S`int* loadInts(const char* path, int& n) {
    n = 0;
    ifstream fin(path);
    if (!fin.is_open()) return nullptr;
    int x;
    while (fin >> x) n++;
    fin.clear();
    fin.seekg(0);
    int* a = new int[n];
    for (int i = 0; i < n; i++) fin >> a[i];
    fin.close();
    return a;
}`, main: T_ARR + S`int main() {
    ofstream f("t_nums.txt");
    f << "4 8\n15 16\n";
    f.close();
    int n;
    int* a = loadInts("t_nums.txt", n);
    cout << n << ": ";
    tShow(a, n);
    delete[] a;
    return 0;
}`, out: '4: 4 8 15 16' };

WC['t-write'] = {
  t: 'Ghi các phần tử thoả điều kiện ra file',
  q: R`Ghi các mặt hàng có số lượng dưới ${K`limit`} ra file, mỗi dòng ${K`Ten hang|SoLuong|Gia`}. Trả về số dòng đã ghi, −1 nếu không mở được file.`,
  pre: PRE_ITEM, sig: 'int writeLow(const char* path, const Item* a, int n, int limit)',
  hints: [R`${K`ofstream fout(path);`} và kiểm tra ${K`is_open()`} như khi đọc.`, R`Dấu | là ký tự thường, tự in ra: ${K`<< "|" <<`}.`],
  must: [[/ofstream/, 'mở file để ghi'], [/return-1/, 'báo lỗi −1'], [/<limit/, 'điều kiện lọc'], [/\|/, 'in dấu |'], [/endl|\\n/, 'xuống dòng sau mỗi mặt hàng']],
  sol: S`int writeLow(const char* path, const Item* a, int n, int limit) {
    ofstream fout(path);
    if (!fout.is_open()) return -1;
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (a[i].qty < limit) {
            fout << a[i].name << "|" << a[i].qty << "|" << a[i].price << endl;
            count++;
        }
    }
    fout.close();
    return count;
}`, main: S`int main() {
    Item a[3] = {{"But bi", 10, 5000}, {"Vo o ly", 3, 12000}, {"Thuoc", 1, 4000}};
    cout << writeLow("t_low.txt", a, 3, 5) << endl;
    ifstream f("t_low.txt");
    string line;
    while (getline(f, line)) cout << line << endl;
    return 0;
}`, out: '2\nVo o ly|3|12000\nThuoc|1|4000' };

/* ==================== FILE NHỊ PHÂN ==================== */
const PRE_SV = S`struct Student {
    char name[30];
    double gpa;
};`;
const T_SVFILE = S`void tMake() {
    Student a[4] = {{"An", 7}, {"Binh", 8}, {"Chi", 9}, {"Dung", 6}};
    ofstream f("t_sv.bin", ios::binary);
    f.write((char*)a, sizeof(a));
    f.close();
}
`;
WC['b-save'] = {
  t: 'Ghi mảng struct ra file nhị phân',
  q: R`Ghi số lượng n (4 byte), tiếp theo là cả mảng a trong <b>một</b> lệnh write. Trả false nếu không mở được file.`,
  pre: PRE_SV, sig: 'bool saveAll(const char* path, const Student* a, int n)',
  hints: [R`Ghi n: ${K`fout.write((char*)&n, sizeof(int));`} có ${K`&`} vì n là biến thường.`, R`Ghi mảng: ${K`(char*)a`} <b>không</b> có &, vì a đã là địa chỉ. Kích thước là số <b>byte</b>: ${K`n * sizeof(Student)`}.`],
  must: [[/ios::binary/, 'mở với <code>ios::binary</code>'], [/write\(\((const)?char\*\)&n,sizeof\((int|n)\)\)/, 'ghi n'], [/write\(\((const)?char\*\)a,/, 'ghi mảng, không có &'], [/n\*sizeof\(Student\)|sizeof\(Student\)\*n/, 'kích thước tính bằng byte'], [/&a,/, 'không viết <code>&amp;a</code>: đó là địa chỉ của biến con trỏ', true]],
  sol: S`bool saveAll(const char* path, const Student* a, int n) {
    ofstream fout(path, ios::binary);
    if (!fout.is_open()) return false;
    fout.write((char*)&n, sizeof(int));
    fout.write((char*)a, n * sizeof(Student));
    fout.close();
    return true;
}`, main: S`int main() {
    Student a[2] = {{"An", 7.5}, {"Binh", 8}};
    cout << saveAll("t_sv2.bin", a, 2) << endl;
    ifstream f("t_sv2.bin", ios::binary);
    int n;
    Student b[2];
    f.read((char*)&n, 4);
    f.read((char*)b, sizeof(b));
    cout << n << " " << b[1].name << " " << b[0].gpa << endl;
    return 0;
}`, out: '1\n2 Binh 7.5' };

WC['b-points'] = {
  t: 'read_points (đề CNTN câu 2)', src: 'từ đề CNTN',
  q: R`File nhị phân: n (4 byte), rồi n điểm. Cấp phát động points của main, đọc với ít lần truy xuất file nhất. Lỗi mở file hoặc đọc thiếu: trả false, points = nullptr, không rò rỉ. (Đề gốc cố định tên GPS.DAT, ở đây thêm tham số path để dễ thử.)`,
  pre: S`struct Point {
    short x, y, z;
};`, sig: 'bool read_points(const char* path, Point*& points, int& count)',
  hints: ['Đúng 2 lệnh read: một cho n, một cho cả mảng.', R`${K`if (!fin.read(...))`} cho biết đọc thất bại.`, R`Đọc mảng thất bại thì phải ${K`delete[] points; points = nullptr;`} trước khi return false.`],
  must: [[/ios::binary/, 'mở nhị phân'], [/points=newPoint\[\w+\]/, 'cấp phát động'], [/\(char\*\)points,/, 'đọc cả mảng, không có &'], [/delete\[\]points/, 'giải phóng khi đọc lỗi'], [/points=nullptr/, 'gán nullptr khi lỗi'], [/count=/, 'trả về count']],
  sol: S`bool read_points(const char* path, Point*& points, int& count) {
    points = nullptr;
    count = 0;
    ifstream fin(path, ios::binary);
    if (!fin.is_open()) return false;
    int n;
    if (!fin.read((char*)&n, sizeof(int)) || n < 0) return false;
    points = new Point[n];
    if (!fin.read((char*)points, n * sizeof(Point))) {
        delete[] points;
        points = nullptr;
        return false;
    }
    count = n;
    fin.close();
    return true;
}`, main: S`void tMake(int n) {
    Point a[2] = {{1, 2, 3}, {4, 5, 6}};
    ofstream f("t_gps.dat", ios::binary);
    f.write((char*)&n, 4);
    f.write((char*)a, sizeof(a));
}
int main() {
    Point* p;
    int c;
    tMake(2);
    cout << read_points("t_gps.dat", p, c) << " " << c << " " << p[1].z << endl;
    delete[] p;
    tMake(5);
    cout << read_points("t_gps.dat", p, c) << " " << (p == nullptr) << endl;
    return 0;
}`, out: '1 2 6\n0 1', why: 'Lần thử thứ hai file ghi n = 5 nhưng chỉ có 2 điểm: đọc thiếu nên phải trả false.' };

WC['b-load'] = {
  t: 'Đọc cả file bản ghi vào mảng động',
  q: R`File chỉ gồm các bản ghi Student, <b>không</b> có số lượng ở đầu. Tính số bản ghi từ kích thước file, cấp phát, đọc một lần. Lỗi thì trả ${K`nullptr`}, n = 0.`,
  pre: PRE_SV, sig: 'Student* loadAll(const char* path, int& n)',
  hints: [R`Kích thước file: ${K`fin.seekg(0, ios::end);`} rồi ${K`fin.tellg()`}.`, R`n = kích thước / ${K`sizeof(Student)`}.`, R`Trước khi đọc phải quay về đầu: ${K`fin.seekg(0);`}`],
  must: [[/seekg\(0,ios::end\)/, 'nhảy tới cuối file'], [/tellg\(\)\/(\(int\))?sizeof\(Student\)|\/(\(int\))?sizeof\(Student\)/, 'chia cho sizeof'], [/seekg\(0(,ios::beg)?\)/, 'quay về đầu'], [/newStudent\[n\]/, 'cấp phát'], [/ios::binary/, 'ios::binary']],
  sol: S`Student* loadAll(const char* path, int& n) {
    n = 0;
    ifstream fin(path, ios::binary);
    if (!fin.is_open()) return nullptr;
    fin.seekg(0, ios::end);
    n = fin.tellg() / sizeof(Student);
    fin.seekg(0);
    Student* a = new Student[n];
    fin.read((char*)a, n * sizeof(Student));
    fin.close();
    return a;
}`, main: T_SVFILE + S`int main() {
    tMake();
    int n;
    Student* a = loadAll("t_sv.bin", n);
    cout << n << endl;
    for (int i = 0; i < n; i++) cout << a[i].name << " " << a[i].gpa << endl;
    delete[] a;
    return 0;
}`, out: '4\nAn 7\nBinh 8\nChi 9\nDung 6' };

WC['b-get'] = {
  t: 'Nhảy thẳng tới bản ghi thứ i',
  q: R`Đọc bản ghi thứ i (từ 0) mà không đọc các bản ghi trước nó. i âm, i vượt quá, hoặc không mở được file: trả false.`,
  pre: PRE_SV, sig: 'bool getRecord(const char* path, int i, Student& s)',
  hints: [R`Bản ghi i bắt đầu ở byte ${K`i * sizeof(Student)`}.`, 'i vượt quá thì lệnh read thất bại: dựa vào đó mà trả false.'],
  must: [[/i<0/, 'chặn i âm'], [/seekg\(.*sizeof\(Student\)/, 'seekg theo sizeof'], [/read\(\(char\*\)&s,sizeof\((Student|s)\)\)/, 'đọc đúng 1 bản ghi'], [/ios::binary/, 'ios::binary']],
  sol: S`bool getRecord(const char* path, int i, Student& s) {
    if (i < 0) return false;
    ifstream fin(path, ios::binary);
    if (!fin.is_open()) return false;
    fin.seekg(i * sizeof(Student));
    if (!fin.read((char*)&s, sizeof(Student))) return false;
    return true;
}`, main: T_SVFILE + S`int main() {
    tMake();
    Student s;
    if (getRecord("t_sv.bin", 2, s)) cout << s.name << endl;
    cout << getRecord("t_sv.bin", 4, s) << getRecord("t_sv.bin", -1, s) << endl;
    return 0;
}`, out: 'Chi\n00' };

WC['b-update'] = {
  t: 'Sửa tại chỗ một bản ghi (dạng Ragnarok 5c)', src: 'dạng đề senior',
  q: R`Cộng d vào gpa của sinh viên đầu tiên có tên ${K`name`}, sửa ngay trong file, không ghi lại cả file. Không tìm thấy thì trả false.`,
  pre: PRE_SV, sig: 'bool addGpa(const char* path, const char* name, double d)',
  hints: [R`Mở ${K`fstream f(path, ios::in | ios::out | ios::binary);`}. Dùng ofstream là xoá sạch file.`, R`Vừa đọc vừa đếm vị trí i. So tên bằng ${K`strcmp(...) == 0`}.`, R`Đọc xong con trỏ file đã qua bản ghi kế: phải ${K`f.seekp(i * sizeof(Student));`} rồi mới write.`],
  must: [[/fstream\w+\(path,ios::in\|ios::out\|ios::binary\)/, 'mở đọc + ghi + nhị phân'], [/strcmp\(/, 'so chuỗi bằng strcmp'], [/seekp\(/, 'quay lại vị trí bản ghi trước khi ghi'], [/write\(\(char\*\)&\w+,sizeof/, 'ghi đè 1 bản ghi'], [/ofstream/, 'không dùng ofstream', true]],
  sol: S`bool addGpa(const char* path, const char* name, double d) {
    fstream f(path, ios::in | ios::out | ios::binary);
    if (!f.is_open()) return false;
    Student s;
    int i = 0;
    while (f.read((char*)&s, sizeof(Student))) {
        if (strcmp(s.name, name) == 0) {
            s.gpa += d;
            f.seekp(i * sizeof(Student));
            f.write((char*)&s, sizeof(Student));
            f.close();
            return true;
        }
        i++;
    }
    f.close();
    return false;
}`, main: T_SVFILE + S`int main() {
    tMake();
    cout << addGpa("t_sv.bin", "Binh", 1.5) << addGpa("t_sv.bin", "Zed", 1) << endl;
    ifstream f("t_sv.bin", ios::binary);
    Student s;
    while (f.read((char*)&s, sizeof(s))) cout << s.name << " " << s.gpa << endl;
    return 0;
}`, out: '10\nAn 7\nBinh 9.5\nChi 9\nDung 6' };

WC['b-list'] = {
  t: 'Đọc file nhị phân vào DSLK',  src: 'dạng Đề 2 senior câu 6',
  q: R`File nhị phân chỉ gồm các số int. Đọc vào danh sách liên kết <b>đúng thứ tự trong file</b>, trả về node đầu (nullptr nếu lỗi hoặc file rỗng).`,
  pre: PRE_NODE, sig: 'Node* loadList(const char* path)',
  hints: ['Đúng thứ tự nghĩa là thêm cuối. Giữ hai con trỏ head, tail để không phải đi lại từ đầu.', R`${K`while (fin.read((char*)&x, sizeof(int)))`} → tạo node → nối.`, R`Nối: ${K`if (head == nullptr) head = p; else tail->pNext = p;`} rồi ${K`tail = p;`}`],
  must: [[/while\(\w+\.read\(/, 'read trong điều kiện while'], [/newNode/, 'tạo node mới'], [/pNext=nullptr|newNode\{/, 'node mới có pNext = nullptr'], [/head==nullptr|!head/, 'xét danh sách rỗng'], [/tail=/, 'dời tail']],
  sol: S`Node* loadList(const char* path) {
    ifstream fin(path, ios::binary);
    if (!fin.is_open()) return nullptr;
    Node* head = nullptr;
    Node* tail = nullptr;
    int x;
    while (fin.read((char*)&x, sizeof(int))) {
        Node* p = new Node;
        p->data = x;
        p->pNext = nullptr;
        if (head == nullptr) head = p;
        else tail->pNext = p;
        tail = p;
    }
    fin.close();
    return head;
}`, main: T_LL + S`int main() {
    int a[4] = {6, 2, 8, 5};
    ofstream f("t_int.bin", ios::binary);
    f.write((char*)a, sizeof(a));
    f.close();
    Node* h = loadList("t_int.bin");
    tPrint(h);
    tFree(h);
    return 0;
}`, out: '6 2 8 5' };

/* ==================== DANH SÁCH LIÊN KẾT ==================== */
const tMainLL = (arr, call) => T_LL + `int main() {
    int a[] = {${arr}};
    Node* h = tBuild(a, sizeof(a) / sizeof(int));
${call.split('\n').map(l => '    ' + l).join('\n')}
    tFree(h);
    return 0;
}`;

WC['l-add'] = {
  t: 'createNode, addHead, addTail',
  q: R`Ba hàm nền của mọi bài DSLK, cần viết được mà không phải nghĩ. ${K`addTail`} phải đúng cả khi danh sách rỗng.`,
  pre: PRE_NODE, sig: ['Node* createNode(int x)', 'void addHead(Node*& pHead, int x)', 'void addTail(Node*& pHead, int x)'],
  hints: [R`createNode: new, gán data, gán ${K`pNext = nullptr`}, trả về p.`, R`addHead: nối node mới vào phần cũ <b>trước</b> (${K`p->pNext = pHead`}), rồi mới ${K`pHead = p`}.`, R`addTail: rỗng thì pHead = p. Không rỗng thì đi tới node cuối: ${K`while (last->pNext != nullptr)`}.`],
  must: [[/newNode/, 'tạo node bằng new'], [/pNext=nullptr/, 'gán pNext = nullptr'], [/\w+->pNext=pHead;pHead=/, 'addHead nối trước, dời pHead sau'], [/pHead==nullptr|!pHead/, 'addTail xét danh sách rỗng'], [/while\(\w+->pNext(!=nullptr)?\)|for\(.*->pNext!=nullptr;/, 'đi tới node cuối']],
  sol: S`Node* createNode(int x) {
    Node* p = new Node;
    p->data = x;
    p->pNext = nullptr;
    return p;
}

void addHead(Node*& pHead, int x) {
    Node* p = createNode(x);
    p->pNext = pHead;
    pHead = p;
}

void addTail(Node*& pHead, int x) {
    Node* p = createNode(x);
    if (pHead == nullptr) {
        pHead = p;
        return;
    }
    Node* last = pHead;
    while (last->pNext != nullptr) last = last->pNext;
    last->pNext = p;
}`, main: T_LL + S`int main() {
    Node* h = nullptr;
    addTail(h, 2);
    addTail(h, 3);
    addHead(h, 1);
    addTail(h, 4);
    tPrint(h);
    tFree(h);
    return 0;
}`, out: '1 2 3 4' };

WC['l-count'] = {
  t: 'Duyệt: đếm và tìm',
  q: R`${K`countX`} đếm số node có data == x. ${K`findX`} trả về con trỏ tới node đầu tiên có data == x, không có thì ${K`nullptr`}.`,
  pre: PRE_NODE, sig: ['int countX(Node* pHead, int x)', 'Node* findX(Node* pHead, int x)'],
  hints: [R`Mẫu duyệt: ${K`for (Node* p = pHead; p != nullptr; p = p->pNext)`}`, 'findX: gặp là return p ngay; ra khỏi vòng lặp mới return nullptr.'],
  must: [[/p=p->pNext|=\w+->pNext/, 'dời con trỏ sang node kế'], [/->data==x/, 'so sánh data'], [/returnnullptr/, 'không tìm thấy trả nullptr'], [/while\(\w+->pNext/, 'không dừng ở node cuối khi đếm (sẽ bỏ sót nó)', true]],
  sol: S`int countX(Node* pHead, int x) {
    int count = 0;
    for (Node* p = pHead; p != nullptr; p = p->pNext) {
        if (p->data == x) count++;
    }
    return count;
}

Node* findX(Node* pHead, int x) {
    for (Node* p = pHead; p != nullptr; p = p->pNext) {
        if (p->data == x) return p;
    }
    return nullptr;
}`, main: tMainLL('5, 7, 5, 9, 5', `cout << countX(h, 5) << " " << countX(h, 1) << endl;
cout << findX(h, 7)->pNext->data << " " << (findX(h, 8) == nullptr) << endl;
cout << countX(nullptr, 5) << endl;`), out: '3 0\n5 1\n0' };

WC['l-sorted'] = {
  t: 'Chèn vào danh sách đã sắp tăng',
  q: R`Danh sách đang tăng dần. Chèn x sao cho vẫn tăng dần. Danh sách có thể rỗng.`,
  pre: PRE_NODE, sig: 'void insertSorted(Node*& pHead, int x)',
  hints: [R`Trường hợp 1, x đứng đầu: ${K`pHead == nullptr || x <= pHead->data`}.`, R`Trường hợp 2: tìm p là node <b>đứng trước</b> chỗ chèn: ${K`while (p->pNext != nullptr && p->pNext->data < x) p = p->pNext;`}`, R`Nối node mới vào phần sau trước: ${K`q->pNext = p->pNext; p->pNext = q;`}`],
  must: [[/newNode/, 'tạo node'], [/pHead==nullptr\|\||!pHead\|\|/, 'xét rỗng TRƯỚC khi đọc pHead-&gt;data'], [/->pNext!=nullptr&&\w+->pNext->data/, 'kiểm tra pNext khác NULL trước khi đọc data'], [/(\w+)->pNext=(\w+)->pNext;\2->pNext=\1/, 'nối phần sau trước, phần trước sau']],
  sol: S`void insertSorted(Node*& pHead, int x) {
    Node* q = new Node;
    q->data = x;
    if (pHead == nullptr || x <= pHead->data) {
        q->pNext = pHead;
        pHead = q;
        return;
    }
    Node* p = pHead;
    while (p->pNext != nullptr && p->pNext->data < x) {
        p = p->pNext;
    }
    q->pNext = p->pNext;
    p->pNext = q;
}`, main: T_LL + S`int main() {
    Node* h = nullptr;
    int a[5] = {5, 2, 9, 7, 1};
    for (int i = 0; i < 5; i++) insertSorted(h, a[i]);
    tPrint(h);
    tFree(h);
    return 0;
}`, out: '1 2 5 7 9' };

WC['l-delete'] = {
  t: 'Xoá mọi node có giá trị X (đề CQ câu 2b)', src: 'từ đề CQ',
  q: R`Xoá và giải phóng <b>tất cả</b> node có data == X, kể cả ở đầu và nằm liền nhau.`,
  pre: PRE_NODE, sig: 'void deleteValue(Node*& pHead, int X)',
  hints: [R`Phần 1, xoá ở đầu bằng <b>while</b>: ${K`while (pHead != nullptr && pHead->data == X)`}.`, 'Mỗi lần xoá: giữ node vào biến tạm, dời con trỏ, rồi mới delete.', R`Phần 2, dùng prev và cur: xoá thì ${K`prev->pNext = cur->pNext; delete cur; cur = prev->pNext;`}, không xoá thì dời cả hai.`],
  must: [[/while\(pHead!=nullptr&&pHead->data==X\)|\w+==nullptr\)pHead=|while\(\w+(!=nullptr)?\)/, 'xoá ở đầu bằng vòng lặp'], [/->pNext=\w+->pNext|->pNext=\w+;/, 'bắc cầu qua node bị xoá'], [/delete\w+;/, 'giải phóng node'], [/delete(\w+);\1=\1->pNext/, 'không đọc node sau khi đã delete', true]],
  sol: S`void deleteValue(Node*& pHead, int X) {
    while (pHead != nullptr && pHead->data == X) {
        Node* p = pHead;
        pHead = pHead->pNext;
        delete p;
    }
    if (pHead == nullptr) return;
    Node* prev = pHead;
    Node* cur = pHead->pNext;
    while (cur != nullptr) {
        if (cur->data == X) {
            prev->pNext = cur->pNext;
            delete cur;
            cur = prev->pNext;
        } else {
            prev = cur;
            cur = cur->pNext;
        }
    }
}`, main: tMainLL('3, 3, 1, 3, 3, 2, 3', `deleteValue(h, 3);
tPrint(h);
deleteValue(h, 9);
deleteValue(h, 1);
deleteValue(h, 2);
tPrint(h);
deleteValue(h, 2);`), out: '1 2\n(rong)' };

WC['l-prime'] = {
  t: 'removePrime (đề TCTA câu 4b)', src: 'từ đề TCTA',
  q: R`Xoá mọi node chứa số nguyên tố. Danh sách được bọc trong struct List nên dùng ${K`mylist.pHead`}. Tự viết thêm hàm ${K`isPrime`}.`,
  pre: PRE_NODE + S`
struct List {
    Node* pHead;
};`, sig: ['bool isPrime(int x)', 'void removePrime(List& mylist)'],
  hints: [R`isPrime: ${K`x < 2`} trả false; thử ước i với ${K`i * i <= x`}.`, 'Khung xoá giống hệt deleteValue, chỉ thay điều kiện.', R`Cách một con trỏ: xét node <b>sau</b> p. Xoá xong thì không dời p.`],
  must: [[/x<2|x<=1/, 'số nhỏ hơn 2 không nguyên tố'], [/while\(mylist\.pHead!=nullptr&&isPrime/, 'xoá các node đầu bằng while'], [/isPrime\(\w+(->pNext)?->data\)/, 'dùng isPrime trên data'], [/delete\w+;/, 'giải phóng node']],
  sol: S`bool isPrime(int x) {
    if (x < 2) return false;
    for (int i = 2; i * i <= x; i++) {
        if (x % i == 0) return false;
    }
    return true;
}

void removePrime(List& mylist) {
    while (mylist.pHead != nullptr && isPrime(mylist.pHead->data)) {
        Node* del = mylist.pHead;
        mylist.pHead = del->pNext;
        delete del;
    }
    if (mylist.pHead == nullptr) return;
    Node* p = mylist.pHead;
    while (p->pNext != nullptr) {
        if (isPrime(p->pNext->data)) {
            Node* del = p->pNext;
            p->pNext = del->pNext;
            delete del;
        } else {
            p = p->pNext;
        }
    }
}`, main: T_LL + S`int main() {
    int a[8] = {2, 3, 5, 4, 7, 11, 6, 13};
    List L = {tBuild(a, 8)};
    removePrime(L);
    tPrint(L.pHead);
    tFree(L.pHead);
    L.pHead = tBuild(a, 3);
    removePrime(L);
    tPrint(L.pHead);
    return 0;
}`, out: '4 6\n(rong)' };

WC['l-reverse'] = {
  t: 'Đảo ngược và giải phóng danh sách',
  q: R`${K`reverseList`} đảo chiều các mũi tên, không tạo node mới. ${K`freeList`} giải phóng hết và đưa pHead về nullptr.`,
  pre: PRE_NODE, sig: ['void reverseList(Node*& pHead)', 'void freeList(Node*& pHead)'],
  hints: ['Đảo: ba con trỏ prev, cur, next. prev bắt đầu là nullptr.', R`Mỗi bước 4 dòng: ${K`next = cur->pNext; cur->pNext = prev; prev = cur; cur = next;`}`, 'Xong vòng lặp, cur là nullptr, đầu mới là prev.'],
  must: [[/=nullptr;/, 'khởi tạo prev = nullptr'], [/(\w+)=(\w+)->pNext;\2->pNext=/, 'giữ node kế trước khi đổi mũi tên'], [/pHead=\w+;/, 'cập nhật pHead'], [/delete\w+;/, 'giải phóng từng node']],
  sol: S`void reverseList(Node*& pHead) {
    Node* prev = nullptr;
    Node* cur = pHead;
    while (cur != nullptr) {
        Node* next = cur->pNext;
        cur->pNext = prev;
        prev = cur;
        cur = next;
    }
    pHead = prev;
}

void freeList(Node*& pHead) {
    while (pHead != nullptr) {
        Node* p = pHead;
        pHead = pHead->pNext;
        delete p;
    }
}`, main: T_LL + S`int main() {
    int a[4] = {1, 2, 3, 4};
    Node* h = tBuild(a, 4);
    reverseList(h);
    tPrint(h);
    freeList(h);
    reverseList(h);
    tPrint(h);
    return 0;
}`, out: '4 3 2 1\n(rong)' };

WC['l-unique'] = {
  t: 'countUniqueCode (đề TCTA câu 4a)', src: 'từ đề TCTA',
  q: R`Đếm số giá trị xuất hiện <b>đúng một lần</b> trong danh sách.`,
  pre: PRE_NODE + S`
struct List {
    Node* pHead;
};`, sig: 'int countUniqueCode(List mylist)',
  hints: ['Với mỗi node p, dùng node q duyệt lại <b>cả</b> danh sách để đếm tần số của p-&gt;data.', 'Nhớ đặt lại bộ đếm về 0 cho mỗi p.'],
  must: [[/(for|while)\(.*(for|while)\(/, 'hai vòng duyệt lồng nhau'], [/->data==\w+->data/, 'so data hai node'], [/==1/, 'chỉ đếm tần số bằng 1']],
  sol: S`int countUniqueCode(List mylist) {
    int count = 0;
    for (Node* p = mylist.pHead; p != nullptr; p = p->pNext) {
        int freq = 0;
        for (Node* q = mylist.pHead; q != nullptr; q = q->pNext) {
            if (q->data == p->data) freq++;
        }
        if (freq == 1) count++;
    }
    return count;
}`, main: T_LL + S`int main() {
    int a[8] = {4, 7, 4, 9, 2, 9, 10, 3};
    List L = {tBuild(a, 8)};
    cout << countUniqueCode(L) << endl;
    tFree(L.pHead);
    L.pHead = nullptr;
    cout << countUniqueCode(L) << endl;
    return 0;
}`, out: '4\n0' };

WC['l-partition'] = {
  t: 'Phân hoạch danh sách quanh x (Đề 2 senior câu 4)', src: 'từ đề senior',
  q: R`Đưa các node &lt; x lên trước, các node ≥ x ra sau, giữ nguyên thứ tự tương đối. Không tạo node mới. Trả về đầu mới.`,
  pre: PRE_NODE, sig: 'Node* partitionList(Node* head, int x)',
  hints: ['Tách thành hai danh sách, mỗi danh sách có head và tail riêng, rồi nối lại.', R`Lấy từng node ra: ${K`Node* p = head; head = head->pNext; p->pNext = nullptr;`}`, 'Cuối hàm: danh sách nhỏ rỗng thì trả danh sách lớn, không thì nối tail của nhỏ vào head của lớn.'],
  must: [[/->data<x|->data>=x/, 'so sánh với x'], [/pNext=nullptr/, 'cắt node khỏi danh sách cũ (tránh vòng lặp vô hạn)'], [/==nullptr\)return|!\w+\)return|==nullptr\)\{?return/, 'xét trường hợp không có node nhỏ hơn x'], [/newNode/, 'không tạo node mới', true]],
  sol: S`Node* partitionList(Node* head, int x) {
    Node *lessHead = nullptr, *lessTail = nullptr;
    Node *geHead = nullptr, *geTail = nullptr;
    while (head != nullptr) {
        Node* p = head;
        head = head->pNext;
        p->pNext = nullptr;
        if (p->data < x) {
            if (lessHead == nullptr) lessHead = p;
            else lessTail->pNext = p;
            lessTail = p;
        } else {
            if (geHead == nullptr) geHead = p;
            else geTail->pNext = p;
            geTail = p;
        }
    }
    if (lessHead == nullptr) return geHead;
    lessTail->pNext = geHead;
    return lessHead;
}`, main: tMainLL('1, 4, 3, 2, 5, 2', `h = partitionList(h, 3);
tPrint(h);
h = partitionList(h, 0);
tPrint(h);`), out: '1 2 2 4 3 5\n1 2 2 4 3 5' };

WC['l-addtwo'] = {
  t: 'Cộng hai số lưu ngược (Đề 1 senior câu 4)', src: 'từ đề senior',
  q: R`Mỗi node là một chữ số, node đầu là hàng đơn vị. Trả về danh sách mới là tổng. VD 2 → 4 → 3 cộng 5 → 6 → 4 được 7 → 0 → 8.`,
  pre: PRE_NODE, sig: 'Node* addTwoNumbers(Node* l1, Node* l2)',
  hints: ['Lặp khi còn l1, <b>hoặc</b> còn l2, <b>hoặc</b> còn nhớ.', R`${K`sum = carry + (l1) + (l2)`}; chữ số là ${K`sum % 10`}, nhớ là ${K`sum / 10`}.`, 'Thêm cuối vào danh sách kết quả bằng head/tail.'],
  must: [[/\|\|/, 'lặp khi còn ít nhất một nguồn'], [/%10/, 'chữ số = sum % 10'], [/\/10/, 'nhớ = sum / 10'], [/newNode/, 'tạo node kết quả'], [/pNext=nullptr|newNode\{/, 'node mới có pNext = nullptr']],
  sol: S`Node* addTwoNumbers(Node* l1, Node* l2) {
    Node* head = nullptr;
    Node* tail = nullptr;
    int carry = 0;
    while (l1 != nullptr || l2 != nullptr || carry != 0) {
        int sum = carry;
        if (l1 != nullptr) {
            sum += l1->data;
            l1 = l1->pNext;
        }
        if (l2 != nullptr) {
            sum += l2->data;
            l2 = l2->pNext;
        }
        carry = sum / 10;
        Node* p = new Node;
        p->data = sum % 10;
        p->pNext = nullptr;
        if (head == nullptr) head = p;
        else tail->pNext = p;
        tail = p;
    }
    return head;
}`, main: T_LL + S`void tTry(Node* a, Node* b) {
    Node* c = addTwoNumbers(a, b);
    tPrint(c);
    tFree(a); tFree(b); tFree(c);
}
int main() {
    int a[3] = {2, 4, 3}, b[3] = {5, 6, 4}, c[2] = {9, 9}, d[1] = {1};
    tTry(tBuild(a, 3), tBuild(b, 3));
    tTry(tBuild(c, 2), tBuild(d, 1));
    return 0;
}`, out: '7 0 8\n0 0 1' };

WC['l-merge'] = {
  t: 'Trộn hai danh sách thành tăng ngặt (Ragnarok câu 7)', src: 'từ đề senior',
  q: R`pA, pB sắp không giảm. Trộn thành danh sách <b>tăng ngặt</b>, dùng lại node, node trùng phải delete. Xong thì pA = pB = nullptr.`,
  pre: PRE_NODE, sig: 'Node* mergeUnique(Node*& pA, Node*& pB)',
  hints: ['Mỗi bước rút node nhỏ hơn trong hai node đầu.', R`Chọn pA khi: ${K`pB == nullptr || (pA != nullptr && pA->data <= pB->data)`}.`, 'So node vừa rút với tail của kết quả: trùng thì delete, không thì nối vào.'],
  must: [[/while\(.*\|\|/, 'lặp khi còn ít nhất một danh sách'], [/pA=\w+->pNext/, 'dời pA'], [/pB=\w+->pNext/, 'dời pB'], [/delete\w+;/, 'giải phóng node trùng'], [/newNode/, 'không tạo node mới', true]],
  sol: S`Node* mergeUnique(Node*& pA, Node*& pB) {
    Node *head = nullptr, *tail = nullptr;
    while (pA != nullptr || pB != nullptr) {
        Node* p;
        if (pB == nullptr || (pA != nullptr && pA->data <= pB->data)) {
            p = pA;
            pA = pA->pNext;
        } else {
            p = pB;
            pB = pB->pNext;
        }
        if (tail != nullptr && tail->data == p->data) {
            delete p;
        } else {
            p->pNext = nullptr;
            if (head == nullptr) head = p;
            else tail->pNext = p;
            tail = p;
        }
    }
    return head;
}`, main: T_LL + S`int main() {
    int a[4] = {1, 3, 3, 7}, b[4] = {1, 2, 7, 9};
    Node* pA = tBuild(a, 4);
    Node* pB = tBuild(b, 4);
    Node* h = mergeUnique(pA, pB);
    tPrint(h);
    cout << (pA == nullptr) << (pB == nullptr) << endl;
    tFree(h);
    return 0;
}`, out: '1 2 3 7 9\n11' };

WC['l-trim'] = {
  t: 'trim_spaces trên DSLK ký tự (CNTN câu 5)', src: 'từ đề CNTN',
  q: R`Xoá khoảng trắng ở đầu và cuối, giữa các từ chỉ giữ một dấu cách. Danh sách có thể rỗng hoặc toàn dấu cách.`,
  pre: S`struct Node {
    char data;
    Node* next;
};
struct List {
    Node* head;
};`, sig: 'void trim_spaces(List &L)',
  hints: ['Chia ba bước: xoá cách ở đầu, gộp cách liền nhau, xoá một cách còn sót ở cuối.', 'Bước 2 giống xoá trùng liền kề: p là cách và node sau p cũng là cách thì xoá node sau.', 'Bước 3: sau bước 2 chỉ còn tối đa một dấu cách ở cuối. Tìm node đứng trước node cuối.'],
  must: [[/while\(L\.head!=nullptr&&L\.head->data==''\)|L\.head->data==''/, 'xoá cách ở đầu'], [/->next->data==''/, 'xét node kế là dấu cách'], [/delete\w+(->next)?;/, 'giải phóng node'], [/next=nullptr/, 'cắt đuôi danh sách']],
  sol: S`void trim_spaces(List &L) {
    while (L.head != nullptr && L.head->data == ' ') {
        Node* del = L.head;
        L.head = del->next;
        delete del;
    }
    if (L.head == nullptr) return;

    Node* p = L.head;
    while (p->next != nullptr) {
        if (p->data == ' ' && p->next->data == ' ') {
            Node* del = p->next;
            p->next = del->next;
            delete del;
        } else {
            p = p->next;
        }
    }
    if (L.head->next == nullptr) return;

    Node* prev = L.head;
    while (prev->next->next != nullptr) prev = prev->next;
    if (prev->next->data == ' ') {
        delete prev->next;
        prev->next = nullptr;
    }
}`, main: S`void tTry(const char* s) {
    List L = {nullptr};
    for (int i = strlen(s) - 1; i >= 0; i--) L.head = new Node{s[i], L.head};
    trim_spaces(L);
    cout << "[";
    while (L.head != nullptr) {
        cout << L.head->data;
        Node* t = L.head;
        L.head = t->next;
        delete t;
    }
    cout << "]" << endl;
}
int main() {
    tTry("   AB   C   ");
    tTry("    ");
    tTry("X");
    return 0;
}`, out: '[AB C]\n[]\n[X]' };

/* ==================== STACK, QUEUE ==================== */
WC['s-arr'] = {
  t: 'Stack bằng mảng: push và pop',
  q: R`${K`top`} là số phần tử đang có. push trả false khi đầy, pop trả false khi rỗng, giá trị lấy ra đặt vào x.`,
  pre: S`const int MAX_SIZE = 3;
struct Stack {
    int data[MAX_SIZE];
    int top;
};`, sig: ['bool push(Stack& s, int x)', 'bool pop(Stack& s, int& x)'],
  hints: ['Ô trống tiếp theo là data[top], phần tử đỉnh là data[top - 1].', R`push: ghi rồi tăng (${K`data[top++] = x`}). pop: giảm rồi đọc (${K`x = data[--top]`}).`],
  must: [[/top==MAX_SIZE|top>=MAX_SIZE/, 'kiểm tra đầy'], [/top==0|top<=0/, 'kiểm tra rỗng'], [/top\+\+|top\+=1/, 'tăng top khi push'], [/--s\.top|top--|top-1/, 'giảm top khi pop'], [/\[s\.top--\]/, 'không đọc <code>data[top--]</code> (lệch 1 ô)', true]],
  sol: S`bool push(Stack& s, int x) {
    if (s.top == MAX_SIZE) return false;
    s.data[s.top++] = x;
    return true;
}

bool pop(Stack& s, int& x) {
    if (s.top == 0) return false;
    x = s.data[--s.top];
    return true;
}`, main: S`int main() {
    Stack s;
    s.top = 0;
    int x;
    for (int i = 1; i <= 4; i++) cout << push(s, i * 10);
    cout << endl;
    while (pop(s, x)) cout << x << " ";
    cout << endl;
    return 0;
}`, out: '1110\n30 20 10' };

WC['s-ll'] = {
  t: 'Stack bằng danh sách liên kết',
  q: R`Đỉnh stack là node đầu. Viết push và pop, pop phải giải phóng node.`,
  pre: PRE_NODE + S`
struct LStack {
    Node* top;
};`, sig: ['void push(LStack& s, int x)', 'bool pop(LStack& s, int& x)'],
  hints: ['push chính là addHead, pop chính là xoá node đầu.', 'pop: lấy data ra x trước khi delete.'],
  must: [[/newNode/, 'tạo node'], [/->pNext=s\.top;s\.top=/, 'nối vào đỉnh cũ rồi dời top'], [/s\.top==nullptr|!s\.top/, 'kiểm tra rỗng'], [/x=\w+(\.top)?->data/, 'lấy dữ liệu ra x'], [/delete\w+;/, 'giải phóng node']],
  sol: S`void push(LStack& s, int x) {
    Node* p = new Node;
    p->data = x;
    p->pNext = s.top;
    s.top = p;
}

bool pop(LStack& s, int& x) {
    if (s.top == nullptr) return false;
    Node* p = s.top;
    x = p->data;
    s.top = p->pNext;
    delete p;
    return true;
}`, main: S`int main() {
    LStack s = {nullptr};
    int x;
    push(s, 1); push(s, 2); push(s, 3);
    pop(s, x);
    cout << x << endl;
    push(s, 4);
    while (pop(s, x)) cout << x << " ";
    cout << endl;
    return 0;
}`, out: '3\n4 2 1' };

WC['q-ll'] = {
  t: 'Queue bằng danh sách liên kết',
  q: R`enqueue thêm cuối (dùng tail), dequeue lấy ở đầu. Phải dùng lại được sau khi hàng đợi vừa rỗng.`,
  pre: PRE_NODE + S`
struct LQueue {
    Node* head;
    Node* tail;
};`, sig: ['void enqueue(LQueue& q, int x)', 'bool dequeue(LQueue& q, int& x)'],
  hints: ['enqueue: hàng rỗng thì head và tail cùng trỏ node mới.', R`dequeue: lấy node cuối cùng ra thì head thành nullptr, <b>tail cũng phải về nullptr</b>.`],
  must: [[/pNext=nullptr|newNode\{/, 'node mới có pNext = nullptr'], [/q\.tail->pNext=/, 'nối vào sau tail'], [/q\.tail=nullptr/, 'đưa tail về nullptr khi hàng vừa rỗng'], [/delete\w+;/, 'giải phóng node']],
  sol: S`void enqueue(LQueue& q, int x) {
    Node* p = new Node;
    p->data = x;
    p->pNext = nullptr;
    if (q.head == nullptr) {
        q.head = p;
        q.tail = p;
    } else {
        q.tail->pNext = p;
        q.tail = p;
    }
}

bool dequeue(LQueue& q, int& x) {
    if (q.head == nullptr) return false;
    Node* p = q.head;
    x = p->data;
    q.head = p->pNext;
    if (q.head == nullptr) q.tail = nullptr;
    delete p;
    return true;
}`, main: S`int main() {
    LQueue q = {nullptr, nullptr};
    int x;
    enqueue(q, 1); enqueue(q, 2);
    while (dequeue(q, x)) cout << x << " ";
    cout << (q.tail == nullptr) << endl;
    enqueue(q, 7); enqueue(q, 8);
    while (dequeue(q, x)) cout << x << " ";
    cout << endl;
    return 0;
}`, out: '1 2 1\n7 8' };

WC['s-brackets'] = {
  t: 'Kiểm tra ngoặc bằng stack',
  q: R`Trả true nếu các ngoặc ${K`( ) [ ] { }`} trong chuỗi khớp cặp và đúng thứ tự. Tự dùng một mảng char làm stack (chuỗi dài không quá 1000).`,
  sig: 'bool isBalanced(const char* s)',
  hints: ['Gặp ngoặc mở thì push. Gặp ngoặc đóng thì stack phải khác rỗng và đỉnh phải là ngoặc mở tương ứng.', 'Hết chuỗi mà stack còn phần tử là thiếu ngoặc đóng.'],
  must: [[/char\w+\[1\d{3}\]/, 'mảng char làm stack'], [/top==0|top<=0/, 'ngoặc đóng khi stack rỗng'], [/returntop==0|if\(top[!>]/, 'cuối cùng stack phải rỗng']],
  sol: S`bool isBalanced(const char* s) {
    char st[1000];
    int top = 0;
    for (const char* p = s; *p != '\0'; p++) {
        if (*p == '(' || *p == '[' || *p == '{') {
            st[top++] = *p;
        } else if (*p == ')' || *p == ']' || *p == '}') {
            if (top == 0) return false;
            char open = st[--top];
            if (*p == ')' && open != '(') return false;
            if (*p == ']' && open != '[') return false;
            if (*p == '}' && open != '{') return false;
        }
    }
    return top == 0;
}`, main: S`int main() {
    cout << isBalanced("a[(b+c)*2]") << isBalanced("([)]")
         << isBalanced("((") << isBalanced(")") << isBalanced("") << endl;
    return 0;
}`, out: '10001' };

/* ==================== ĐỀ MINI ==================== */
WC['e-filter'] = {
  t: 'Đề mini câu 3: lọc mảng ra mảng động mới',
  q: R`Trả về mảng động chứa <b>địa chỉ</b> của các phần tử lớn hơn x trong a (không chép giá trị), số lượng trả qua m. Nhờ vậy nơi gọi sửa được phần tử gốc qua kết quả. Không có phần tử nào thì trả ${K`nullptr`}.`,
  sig: 'int** filterAbove(int* a, int n, int x, int& m)',
  hints: [R`Mảng các con trỏ int: ${K`int** r = new int*[m];`}`, 'Hai lượt: đếm m, cấp phát, rồi điền.', R`Mỗi ô nhận một địa chỉ: ${K`r[j++] = &a[i];`}`],
  must: [[/m=0/, 'khởi tạo m'], [/returnnullptr/, 'không có phần tử nào'], [/newint\*\[\w+\]/, 'cấp mảng con trỏ'], [/=&a\[\w+\]|=a\+\w+/, 'lưu địa chỉ phần tử']],
  sol: S`int** filterAbove(int* a, int n, int x, int& m) {
    m = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] > x) m++;
    }
    if (m == 0) return nullptr;
    int** r = new int*[m];
    int j = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] > x) r[j++] = &a[i];
    }
    return r;
}`, main: T_ARR + S`int main() {
    int a[5] = {4, 9, 1, 8, 3};
    int m;
    int** r = filterAbove(a, 5, 3, m);
    cout << m << endl;
    for (int i = 0; i < m; i++) *r[i] = 0;
    tShow(a, 5);
    delete[] r;
    cout << (filterAbove(a, 5, 100, m) == nullptr) << endl;
    return 0;
}`, out: '3\n0 0 1 0 3\n1', why: 'Chỉ <code>delete[] r</code>, không delete từng <code>r[i]</code>: chúng trỏ vào mảng a có sẵn, không phải vùng do new cấp.' };

WC['e-split'] = {
  t: 'Đề mini câu 4: tách danh sách sinh viên',
  q: R`Chuyển mọi sinh viên có gpa &lt; 5 từ L sang danh sách trả về (dùng lại node, giữ thứ tự). L chỉ còn sinh viên gpa ≥ 5.`,
  pre: S`struct SV {
    char name[30];
    double gpa;
};
struct Node {
    SV data;
    Node* pNext;
};
struct List {
    Node* pHead;
};`, sig: 'List splitFailed(List& L)',
  hints: [R`Dữ liệu trong node là struct: ${K`p->data.gpa`} (mũi tên tới node, rồi dấu chấm vào SV).`, 'Giống bài phân hoạch: hai danh sách head/tail, rút từng node ra rồi thêm vào đúng danh sách.', R`Nhớ ${K`p->pNext = nullptr`} khi rút, và gán lại ${K`L.pHead`} ở cuối.`],
  must: [[/->data\.gpa/, 'truy cập <code>p-&gt;data.gpa</code>'], [/pNext=nullptr|pNext=\w+->pNext/, 'tách node khỏi danh sách cũ'], [/L\.pHead=/, 'cập nhật L'], [/return\w+;/, 'trả về danh sách mới'], [/newNode/, 'không tạo node mới', true]],
  sol: S`List splitFailed(List& L) {
    List fail = {nullptr};
    Node* failTail = nullptr;
    Node* okHead = nullptr;
    Node* okTail = nullptr;
    Node* cur = L.pHead;
    while (cur != nullptr) {
        Node* p = cur;
        cur = cur->pNext;
        p->pNext = nullptr;
        if (p->data.gpa < 5) {
            if (fail.pHead == nullptr) fail.pHead = p;
            else failTail->pNext = p;
            failTail = p;
        } else {
            if (okHead == nullptr) okHead = p;
            else okTail->pNext = p;
            okTail = p;
        }
    }
    L.pHead = okHead;
    return fail;
}`, main: S`void tShowFree(List& L) {
    while (L.pHead != nullptr) {
        Node* t = L.pHead;
        cout << t->data.name << " ";
        L.pHead = t->pNext;
        delete t;
    }
    cout << "." << endl;
}
int main() {
    List L = {nullptr};
    L.pHead = new Node{{"Dung", 3.5}, L.pHead};
    L.pHead = new Node{{"Chi", 9}, L.pHead};
    L.pHead = new Node{{"Binh", 8}, L.pHead};
    L.pHead = new Node{{"An", 4}, L.pHead};
    List f = splitFailed(L);
    tShowFree(L);
    tShowFree(f);
    return 0;
}`, out: 'Binh Chi .\nAn Dung .' };

/* ==================== BÀI CŨ (bài 5–9) VIẾT LẠI BẰNG CON TRỎ ==================== */
WC['o-removex'] = {
  t: 'Xoá mọi phần tử bằng x (bài Mảng 1 chiều)', src: 'từ bài 6',
  q: R`Mảng tĩnh a có n phần tử. Giữ lại các phần tử khác x, dồn về đầu mảng, trả về số phần tử còn lại. Dùng hai con trỏ: một để đọc, một để ghi. Không dùng ${K`[]`}.`,
  sig: 'int removeX(int* a, int n, int x)',
  hints: ['Cả hai con trỏ xuất phát từ a. Con trỏ đọc luôn tiến, con trỏ ghi chỉ tiến khi vừa ghi.', R`${K`if (*r != x) { *w = *r; w++; }`}`, R`Số phần tử còn lại là ${K`w - a`}.`],
  must: [[/!=x/, 'điều kiện giữ lại'], [/\*\w+(\+\+)?=\*\w+/, 'chép qua con trỏ'], [/return\w+(-a)?;/, 'trả về số phần tử còn lại'], [/\w\[/, 'không dùng <code>[]</code>', true]],
  sol: S`int removeX(int* a, int n, int x) {
    int* w = a;
    for (int* r = a; r < a + n; r++) {
        if (*r != x) {
            *w = *r;
            w++;
        }
    }
    return w - a;
}`, main: T_ARR + S`int main() {
    int a[6] = {3, 5, 3, 3, 7, 3};
    int n = removeX(a, 6, 3);
    cout << n << ": ";
    tShow(a, n);
    cout << removeX(a, n, 100) << endl;
    return 0;
}`, out: '2: 5 7\n2' };

WC['o-sum2d'] = {
  t: 'Tính tổng ma trận bằng một con trỏ (bài Mảng 2 chiều)', src: 'từ bài 7',
  q: R`Ma trận tĩnh ${K`int a[2][3]`} nằm liên tiếp theo từng hàng, nên một ${K`int*`} đi được hết. Viết hàm tính tổng, và hàm trả về con trỏ tới ô (i, j) của ma trận có n cột. Gọi: ${K`sumGrid(&a[0][0], 2, 3)`}.`,
  sig: ['int sumGrid(const int* p, int m, int n)', 'int* cellAt(int* p, int n, int i, int j)'],
  hints: [R`Có tất cả ${K`m * n`} phần tử nằm liền nhau.`, R`Ô (i, j) đứng sau i hàng đầy đủ và j ô: ${K`p + i * n + j`}.`],
  must: [[/m\*n|n\*m/, 'duyệt đủ m × n phần tử'], [/i\*n\+j|n\*i\+j|j\+i\*n/, 'công thức vị trí ô (i, j)']],
  sol: S`int sumGrid(const int* p, int m, int n) {
    int s = 0;
    for (int k = 0; k < m * n; k++) {
        s += *(p + k);
    }
    return s;
}

int* cellAt(int* p, int n, int i, int j) {
    return p + i * n + j;
}`, main: S`int main() {
    int a[2][3] = {{1, 2, 3}, {4, 5, 6}};
    cout << sumGrid(&a[0][0], 2, 3) << endl;
    *cellAt(&a[0][0], 3, 1, 2) = 60;
    cout << a[1][2] << " " << *cellAt(&a[0][0], 3, 0, 1) << endl;
    return 0;
}`, out: '21\n60 2' };

WC['o-palin'] = {
  t: 'Kiểm tra chuỗi đối xứng bằng hai con trỏ (bài Chuỗi)', src: 'từ bài 8',
  q: R`Trả true nếu chuỗi đọc xuôi và ngược giống nhau. Chuỗi rỗng coi là đối xứng. Được dùng ${K`strlen`}.`,
  sig: 'bool isPalindrome(const char* s)',
  hints: [R`Con trỏ trái ở s, con trỏ phải ở ${K`s + strlen(s) - 1`} (ký tự cuối, không phải '\0').`, 'Khác nhau thì trả false ngay. Đi hết mà không khác thì trả true.'],
  must: [[/strlen\(s\)-1/, 'con trỏ phải đứng ở ký tự cuối'], [/\*\w+!=\*\w+|\*\w+==\*\w+/, 'so sánh hai ký tự được trỏ'], [/returnfalse/, 'trả false khi khác nhau'], [/returntrue/, 'trả true ở cuối']],
  sol: S`bool isPalindrome(const char* s) {
    const char* l = s;
    const char* r = s + strlen(s) - 1;
    while (l < r) {
        if (*l != *r) return false;
        l++;
        r--;
    }
    return true;
}`, main: S`int main() {
    cout << isPalindrome("radar") << isPalindrome("abba")
         << isPalindrome("abca") << isPalindrome("x") << isPalindrome("") << endl;
    return 0;
}`, out: '11011' };

WC['o-words'] = {
  t: 'Đếm từ bằng con trỏ (bài Chuỗi, săn lỗi số 9)', src: 'từ bài 8',
  q: R`Đếm số từ trong chuỗi. Các từ cách nhau bởi một hoặc nhiều dấu cách, đầu và cuối cũng có thể có dấu cách. Dùng con trỏ chạy trên chuỗi, không dùng ${K`[]`}.`,
  sig: 'int countWords(const char* s)',
  hints: ['Một từ bắt đầu ở ký tự khác dấu cách mà ngay trước nó không ở trong từ nào.', R`Biến ${K`bool inWord = false;`} nhớ trạng thái. Gặp dấu cách thì về false.`],
  must: [[/!='\\0'|while\(\*|;\*\w+;/, 'dừng ở cuối chuỗi'], [/=false/, 'ban đầu chưa ở trong từ nào'], [/\*\w+(==|!=)''/, 'xét dấu cách qua con trỏ'], [/\w\[/, 'không dùng <code>[]</code>', true]],
  sol: S`int countWords(const char* s) {
    int count = 0;
    bool inWord = false;
    for (const char* p = s; *p != '\0'; p++) {
        if (*p == ' ') {
            inWord = false;
        } else if (!inWord) {
            inWord = true;
            count++;
        }
    }
    return count;
}`, main: S`int main() {
    cout << countWords("  hoc   con tro  ") << " " << countWords("") << " " << countWords("   ") << endl;
    return 0;
}`, out: '3 0 0' };

WC['o-sortstr'] = {
  t: 'Sắp xếp mảng con trỏ chuỗi (TCTA câu 2c)', src: 'từ bài 8, đề TCTA',
  q: R`Sắp các chuỗi <b>giảm dần theo độ dài</b> bằng cách đổi chỗ con trỏ, không chép ký tự nào. Trong đề là đoạn code cho sẵn để đọc, ở đây bạn tự viết.`,
  sig: 'void sortByLength(const char* s[], int n)',
  hints: [R`${K`s[i]`} là một ${K`const char*`}. So bằng ${K`strlen(s[i])`}.`, R`Biến tạm phải cùng kiểu với phần tử: ${K`const char* t = s[i];`}`],
  must: [[/strlen\(s\[\w+\]\)/, 'so sánh bằng strlen'], [/constchar\*\w+=s\[/, 'biến tạm kiểu <code>const char*</code>'], [/s\[[^\]]+\]=s\[/, 'đổi chỗ con trỏ'], [/strcpy/, 'không dùng strcpy (chuỗi hằng không ghi được)', true]],
  sol: S`void sortByLength(const char* s[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = i + 1; j < n; j++) {
            if (strlen(s[i]) < strlen(s[j])) {
                const char* t = s[i];
                s[i] = s[j];
                s[j] = t;
            }
        }
    }
}`, main: S`int main() {
    const char* s[4] = {"C++", "Hello World", "FITUS", "Final Exam"};
    sortByLength(s, 4);
    for (int i = 0; i < 4; i++) cout << s[i] << endl;
    return 0;
}`, out: 'Hello World\nFinal Exam\nFITUS\nC++' };

WC['o-sortsv'] = {
  t: 'Sắp mảng con trỏ tới struct (bài Struct)', src: 'từ bài 9',
  q: R`${K`p[i]`} trỏ tới sinh viên thứ i. Sắp mảng con trỏ để gpa giảm dần, mảng sinh viên gốc phải giữ nguyên thứ tự.`,
  pre: PRE_SV, sig: 'void sortPtrs(Student* p[], int n)',
  hints: [R`${K`p[i]`} là con trỏ nên viết ${K`p[i]->gpa`}.`, R`Đổi chỗ hai con trỏ: ${K`Student* t = p[i]; p[i] = p[j]; p[j] = t;`}. Viết ${K`*p[i] = *p[j]`} là chép cả struct, làm đổi mảng gốc.`],
  must: [[/p\[[^\]]+\]->gpa/, 'so sánh qua <code>p[i]-&gt;gpa</code>'], [/Student\*\w+=p\[/, 'biến tạm kiểu <code>Student*</code>'], [/\*p\[[^\]]+\]=/, 'không ghi vào <code>*p[i]</code> (làm đổi mảng gốc)', true]],
  sol: S`void sortPtrs(Student* p[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = i + 1; j < n; j++) {
            if (p[i]->gpa < p[j]->gpa) {
                Student* t = p[i];
                p[i] = p[j];
                p[j] = t;
            }
        }
    }
}`, main: S`int main() {
    Student a[3] = {{"An", 7}, {"Binh", 9}, {"Chi", 8}};
    Student* p[3] = {&a[0], &a[1], &a[2]};
    sortPtrs(p, 3);
    for (int i = 0; i < 3; i++) cout << p[i]->name << " ";
    cout << endl;
    for (int i = 0; i < 3; i++) cout << a[i].name << " ";
    cout << endl;
    return 0;
}`, out: 'Binh Chi An\nAn Binh Chi' };
