/* =========================================================
   00-checks.js — cụm "Kiểm tra nhanh" ngay sau từng mục kiến thức, từ bài Con trỏ trở đi.
   CK['bài:mục'] = () => [câu, câu, ...]. Trong bài gọi ${ck('bài:mục')}.
   Mỗi cụm đi từ nhận diện → điền code → viết code.
   ========================================================= */
'use strict';

/* ==================== 10. CON TRỎ ==================== */
CK['pointer:mem'] = () => [
  mcq(R`x nằm ở địa chỉ 0xA0 và chứa 5. Sau ${K`int* p = &x;`}, biến p chứa gì?`, ['5', '0xA0', 'Bản sao của x', 'Địa chỉ của p'], 1, 'Giá trị của con trỏ là một địa chỉ. Số 5 nằm ở x, muốn lấy phải viết <code>*p</code>.'),
  mcq(R`Trên máy 64-bit, ${K`char* c; double* d;`} thì ${K`sizeof(c)`} và ${K`sizeof(d)`} là?`, ['1 và 8', '8 và 8', '4 và 8', '1 và 4'], 1, 'Địa chỉ nào cũng dài 8 byte, bất kể nó trỏ tới kiểu gì.'),
  fill('Điền để p trỏ tới x, rồi đổi x thành 9 thông qua p.', S`int x = 5;
int* p = «&x»;
«*p» = 9;
cout << x;`, '', '9'),
];
CK['pointer:op'] = () => [
  mcq(R`Dòng nào khai báo một <b>tham chiếu</b> (không phải lấy địa chỉ)?`, [k('int* p = &x;'), k('int& r = x;'), k('cout << &x;'), k('f(&x);')], 1, 'Dấu &amp; đứng ngay sau tên kiểu trong khai báo thì là tham chiếu. Ba dòng kia đều lấy địa chỉ của x.'),
  predict('In ra gì?', S`int a = 3, b = 8;
int* p = &a;
int& r = b;
r = *p;
p = &b;
*p += 10;
cout << a << " " << b << " " << r;`, '3 13 13', 'r là tên khác của b, nên r = *p làm b = 3. Sau đó p trỏ b, b = 13. r chính là b nên cũng in 13.'),
  fill(R`Điền kiểu hoặc biểu thức cho đúng.`, S`double d = 2.5;
«double*» p = &d;      // kiểu của con trỏ trỏ tới d
double copy = «*p»;    // lấy giá trị d qua p
double* q = «p¦&d»;       // q trỏ cùng chỗ với p
*q = 4;
cout << d << " " << copy;`, 'copy là một bản sao riêng nên không đổi khi *q = 4.', '4 2.5'),
  wc('p-first'),
];
CK['pointer:arith'] = () => [
  mcq(R`${K`int* p`} đang chứa 0x100. Sau ${K`p += 3`}, p chứa gì?`, ['0x103', '0x10C', '0x112', '0x130'], 1, 'Mỗi bước nhảy sizeof(int) = 4 byte: 3 × 4 = 12 = 0xC.'),
  predict('In ra gì? Phân biệt *p++ với (*p)++', S`int a[4] = {10, 20, 30, 40};
int* p = a;
int x = *p++;
int y = (*p)++;
int z = *(p + 1);
cout << x << " " << y << " " << z << " " << a[1] << " " << p - a;`, '10 20 30 21 1', '<code>*p++</code>: lấy 10 rồi dời p sang a[1]. <code>(*p)++</code>: lấy 20 rồi tăng a[1] thành 21, p đứng yên.'),
  fill('Con trỏ chạy từ đầu tới hết mảng, in từng phần tử.', S`int a[3] = {1, 2, 3};
for (int* p = «a¦&a[0]»; p < «a + 3¦&a[3]»; «p++¦++p¦p += 1»)
    cout << «*p» << " ";`, '', '1 2 3 '),
  wc('p-sum'),
];
CK['pointer:arr'] = () => [
  mcq(R`${K`int a[10]; int* p = a;`} Dòng nào <b>lỗi biên dịch</b>?`, [k('p = a + 2;'), k('a = p;'), k('p[3] = 7;'), k('*(a + 1) = 5;')], 1, 'Tên mảng không gán lại được.'),
  predict('Mảng truyền vào hàm thành con trỏ. In ra gì?', S`void f(int* a) {
    a[0] = 100;
    a = a + 1;
    a[0] = 200;
}
int main() {
    int a[3] = {1, 2, 3};
    f(a);
    cout << a[0] << " " << a[1] << " " << a[2] << endl;
    f(a + 1);
    cout << a[0] << " " << a[1] << " " << a[2] << endl;
}`, '100 200 3\n100 100 200', 'Gán <code>a = a + 1</code> trong hàm chỉ dời bản sao con trỏ. Lần gọi thứ hai, phần tử 0 của hàm là a[1] của main.'),
  fill(R`Viết lại các biểu thức không dùng ${K`[]`} (dùng ${K`*`} và ${K`+`}).`, S`int a[5] = {2, 4, 6, 8, 10};
int* p = a;
int x = «*(p + 3)¦*(a + 3)¦*(3 + p)»;      // p[3]
int* q = «p + 2¦a + 2»;         // &p[2]
cout << x << " " << *q;`, '', '8 6'),
  wc('p-reverse'),
];
CK['pointer:pp'] = () => [
  mcq(R`${K`int x = 1; int* p = &x; int** pp = &p;`} Biểu thức nào <b>bằng 1</b>?`, [k('*pp'), k('**pp'), k('&p'), k('pp')], 1, '*pp là p (một địa chỉ). Đi thêm một mũi tên nữa mới tới x.'),
  predict('In ra gì?', S`int a = 1, b = 2;
int* p = &a;
int* q = &b;
int** pp = &p;
**pp = 5;
*pp = q;
**pp = 7;
cout << a << " " << b << " " << *p;`, '5 7 7', '<code>**pp = 5</code> sửa a. <code>*pp = q</code> làm p trỏ b. <code>**pp = 7</code> lúc này sửa b.'),
  fill('Dùng pp để cho p trỏ sang b rồi tăng b thêm 1.', S`int a = 1, b = 5;
int* p = &a;
int** pp = «&p»;
«*pp» = &b;       // đổi hướng p
«**pp» += 1;      // tăng b
cout << *p << " " << b;`, '', '6 6'),
  wc('p-pp'),
];
CK['pointer:fn'] = () => [
  mcq(R`Hàm cần làm cho con trỏ ${K`Node* pHead`} của main trỏ sang chỗ khác. Prototype nào <b>không</b> làm được?`, [k('void f(Node*& pHead)'), k('void f(Node** pHead)'), k('void f(Node* pHead)'), 'Cả ba đều làm được'], 2, 'Con trỏ truyền tham trị: hàm chỉ đổi được bản sao của nó. Dữ liệu trong node thì vẫn sửa được.'),
  predict('Sửa *p hay sửa p? In ra gì?', S`int g = 50;
void f(int* p) { *p = 1; p = &g; *p = 60; }
void h(int*& p) { *p = 2; p = &g; *p = 70; }
int main() {
    int x = 10;
    int* p = &x;
    f(p);
    cout << x << " " << *p << " " << g << endl;
    h(p);
    cout << x << " " << *p << " " << g << endl;
}`, '1 1 60\n2 70 70', 'Sau f, p của main vẫn trỏ x. Sau h, p của main đã trỏ g.'),
  fill('Hoàn thành hàm chia lấy cả thương và dư, và lời gọi hàm.', S`void divide(int a, int b, int* q, int* r) {
    «*q» = a / b;
    «*r» = a % b;
}
int main() {
    int q, r;
    divide(17, 5, «&q», «&r»);
    cout << q << " " << r;
}`, '', '3 2'),
  wc('p-swap'), wc('p-minmax'), wc('p-find'),
];
CK['pointer:const'] = () => [
  mcq(R`${K`const int* p = &x;`} Dòng nào hợp lệ?`, [k('*p = 5;'), k('p = &y;'), k('(*p)++;'), k('p[0] = 1;')], 1, 'Đọc từ phải sang: p là con trỏ tới int hằng. Không sửa được ô được trỏ, còn hướng của p thì đổi được.'),
  mcq(R`Vì sao hàm chỉ đọc mảng nên khai báo ${K`const int* a`}?`, ['Chạy nhanh hơn', 'Trình biên dịch chặn việc lỡ sửa mảng, và nhận được cả mảng hằng', 'Để mảng được sao chép', 'Bắt buộc mới biên dịch được'], 1, 'Đề hay cho prototype có const. Nếu bạn lỡ gán vào phần tử thì sẽ lỗi biên dịch.'),
  wc('p-strlen'), wc('p-strcpy'),
];
CK['pointer:danger'] = () => [
  mcq(R`${K`int* p = new int(5); int* q = p; delete p; cout << *q;`} Lỗi gì?`, ['Rò rỉ bộ nhớ', 'q là con trỏ treo: vùng nhớ đã bị trả lại', 'q là nullptr', 'Không lỗi, in 5'], 1, 'p và q cùng trỏ một ô. delete p là trả ô đó, nên q cũng trở thành treo.'),
  bughunt({ q: 'Hàm trả về con trỏ tới số chẵn đầu tiên trong mảng, không có thì nullptr. Tìm 2 lỗi.', code: S`int* firstEven(int* a, int n) {
    int found;
    for (int i = 0; i < n; i++) {
        found = a[i];
        if (found % 2 == 0)
            return &found;
    }
    return 0 - 1;
}`, bugs: [
    { line: 6, why: 'Trả địa chỉ của biến cục bộ: found biến mất khi hàm kết thúc. Phải trả địa chỉ của chính phần tử trong mảng.', fix: 'return &a[i];' },
    { line: 8, why: 'Hàm trả về con trỏ, không trả về −1 được (lỗi biên dịch). "Không có" biểu diễn bằng nullptr.', fix: 'return nullptr;' }] }),
  fill('Thêm phần bảo vệ để hàm không crash khi nhận con trỏ NULL.', S`int getOr(int* p, int def) {
    if (p == «nullptr¦0») return «def»;
    return «*p»;
}
int main() {
    int x = 4;
    cout << getOr(&x, -1) << " " << getOr(nullptr, -1);
}`, '', '4 -1'),
  wc('p-struct'),
];

/* ==================== 11. CẤP PHÁT ĐỘNG ==================== */
CK['dynamic:why'] = () => [
  mcq('Biến nào còn tồn tại sau khi hàm kết thúc?', [R`${K`int a[5];`} trong hàm`, 'Tham số của hàm', R`Vùng do ${K`new int[5]`} cấp trong hàm`, R`Con trỏ cục bộ ${K`int* p`}`], 2, 'Vùng heap còn đó, nhưng con trỏ cục bộ p thì mất. Không trả p về thì không ai còn biết địa chỉ: rò rỉ.'),
  mcq(R`Trong hàm có ${K`int* p = new int[5];`}. p và 5 số int nằm ở đâu?`, ['Cả hai trên stack', 'p trên stack, 5 số trên heap', 'p trên heap, 5 số trên stack', 'Cả hai trên heap'], 1, 'p chỉ là biến cục bộ 8 byte giữ địa chỉ của vùng heap.'),
];
CK['dynamic:syn'] = () => [
  predict('Ngoặc tròn hay ngoặc vuông? In ra gì?', S`int* p = new int(4);
int* a = new int[4];
for (int i = 0; i < 4; i++) a[i] = *p + i;
*p = a[3];
cout << *p << " " << a[0];
delete p;
delete[] a;`, '7 4', 'p trỏ tới một số có giá trị 4. a là mảng 4 số: 4 5 6 7.'),
  fill('Cấp phát, dùng rồi giải phóng cho đúng cặp.', S`int n = 3;
double* a = «new double[n]¦new double[3]»;
double* x = new double(1.5);
a[2] = *x * 2;
cout << a[2];
«delete[] a»;
«delete x»;`, 'new[] đi với delete[], new đi với delete.', '3'),
  mcq(R`${K`int* p = new int[10]; p = new int[20]; delete[] p;`} Có vấn đề gì?`, ['Không', 'Mất địa chỉ của 10 ô đầu: rò rỉ', 'delete[] hai lần', 'Lỗi biên dịch'], 1, 'Phải delete[] p trước khi gán sang vùng khác.'),
];
CK['dynamic:arr1'] = () => [
  wc('d-evens'), wc('d-clone'),
  mcq(R`${K`int* b = a;`} (a là mảng động). Sau đó ${K`delete[] a; delete[] b;`}. Chuyện gì xảy ra?`, ['Đúng, hai mảng được giải phóng', 'Giải phóng một vùng hai lần: crash', 'b vẫn dùng được', 'Rò rỉ'], 1, 'Gán con trỏ không tạo mảng mới. Chỉ có một vùng nhớ nên chỉ một lần delete[].'),
  wc('d-removeneg'),
];
CK['dynamic:grow'] = () => [
  mcq('Thứ tự đúng khi cấp lại mảng lớn hơn?', ['Xoá cũ → cấp mới → chép', 'Cấp mới → chép → xoá cũ → trỏ sang mới', 'Trỏ sang mới → xoá cũ → chép', 'Cấp mới → xoá cũ → chép'], 1, 'Phải còn mảng cũ để chép, nên xoá sau khi chép.'),
  fill('Hoàn thành hàm nhân đôi sức chứa.', S`void doubleCap(int*& a, int n, int& cap) {
    int* b = new int«[cap * 2]¦[2 * cap]»;
    for (int i = 0; i < n; i++) «b[i] = a[i]»;
    «delete[] a»;
    a = «b»;
    cap *= 2;
}
int main() {
    int cap = 2;
    int* a = new int[cap]{7, 8};
    doubleCap(a, 2, cap);
    a[3] = 9;
    cout << a[0] << a[1] << a[3] << " " << cap;
    delete[] a;
}`, '', '789 4'),
  wc('d-append'), wc('d-insert'),
];
CK['dynamic:arr2'] = () => [
  mcq(R`${K`int** a`} là ma trận động. ${K`a[1]`} có kiểu gì?`, [k('int'), k('int*'), k('int**'), k('int[]')], 1, 'a[1] là con trỏ tới hàng 1. a[1][2] mới là một số int.'),
  fill('Cấp phát ma trận "bậc thang": hàng i có i + 1 cột.', S`int n = 3;
int** a = new «int*»[n];
for (int i = 0; i < n; i++) {
    a[i] = new int[«i + 1»];
    for (int j = 0; j <= i; j++) a[i][j] = i + j;
}
cout << a[2][2] << a[1][0];
for (int i = 0; i < n; i++) «delete[] a[i]»;
«delete[] a»;`, 'Vì mỗi hàng cấp riêng nên độ dài các hàng có thể khác nhau.', '41'),
  wc('d-matrix'), wc('d-transpose'),
];
CK['dynamic:str'] = () => [
  mcq(R`${K`char* r = new char[strlen(s)]; strcpy(r, s);`} sai ở đâu?`, ['Không sai', R`Thiếu 1 ô cho ${K`'\0'`}: strcpy ghi tràn`, 'Phải dùng delete', 'strcpy không dùng với vùng động'], 1, "strlen không tính '\\0' nhưng strcpy có chép nó."),
  wc('d-copystr'),
];
CK['dynamic:err'] = () => [
  bughunt({ q: 'Hàm trả về mảng động chứa n số đầu của a, xếp ngược. Tìm 3 lỗi.', code: S`int* reversed(const int* a, int n) {
    int* b = new int(n);
    for (int i = 0; i < n; i++)
        b[i] = a[n - i];
    delete[] b;
    return b;
}`, bugs: [
    { line: 2, why: 'new int(n) chỉ cấp một số có giá trị n.', fix: 'int* b = new int[n];' },
    { line: 4, why: 'i = 0 đọc a[n], ngoài mảng. Phần tử cuối là a[n - 1].', fix: 'b[i] = a[n - 1 - i];' },
    { line: 5, why: 'Giải phóng rồi trả về: nơi gọi nhận con trỏ treo.', fix: '(bỏ dòng này)' }] }),
  mcq(R`${K`void clear(int* a, int& n) { delete[] a; a = nullptr; n = 0; }`} Sau khi gọi, con trỏ của main thế nào?`, ['Là nullptr', 'Vẫn giữ địa chỉ cũ (treo), vì a là bản sao', 'Trỏ tới mảng rỗng', 'Lỗi biên dịch'], 1, 'Cần <code>int*&amp; a</code> thì phép gán nullptr mới tới được main.'),
];

/* ==================== 12. FILE VĂN BẢN ==================== */
CK['textfile:basic'] = () => [
  fill('Mở file đọc, kiểm tra, đọc một số.', S`int readFirst(const char* path) {
    «ifstream» fin(«path»);
    if («!fin.is_open()¦!fin¦fin.is_open() == false») return -1;
    int x;
    «fin >> x»;
    fin.close();
    return x;
}
int main() {
    ofstream f("t_a.txt"); f << 42; f.close();
    cout << readFirst("t_a.txt") << " " << readFirst("khong_co.txt");
}`, '', '42 -1'),
  mcq(R`Muốn thêm một dòng vào cuối file đang có dữ liệu, mở thế nào?`, [k('ofstream f("a.txt");'), k('ofstream f("a.txt", ios::app);'), k('ifstream f("a.txt");'), k('ofstream f("a.txt", ios::binary);')], 1, 'Không có ios::app thì nội dung cũ bị xoá sạch.'),
];
CK['textfile:read'] = () => [
  predict('Trộn >> với getline. In ra gì?', S`ofstream f("t_b.txt");
f << "5\nNguyen An\n";
f.close();
ifstream fin("t_b.txt");
int n;
string a, b;
fin >> n;
getline(fin, a);
getline(fin, b);
cout << n << " [" << a << "] [" << b << "]";`, '5 [] [Nguyen An]', 'Sau >> n còn ký tự xuống dòng, getline đầu tiên đọc ra chuỗi rỗng. Thêm <code>fin.ignore(1000, \'\\n\')</code> sau >> n.'),
  wc('t-sum'),
];
CK['textfile:delim'] = () => [
  fill(R`Đọc dòng ${K`Nguyen An|20|8.5`} (tên, tuổi, điểm).`, S`ofstream f("t_c.txt");
f << "Nguyen An|20|8.5\n";
f.close();
ifstream fin("t_c.txt");
char name[50];
int age;
double score;
fin.«getline(name, 50, '|')»;
fin >> age;
«fin.ignore()¦fin.ignore(1)¦fin.get()»;               // bỏ dấu |
fin >> «score»;
cout << name << "/" << age << "/" << score;`, '', 'Nguyen An/20/8.5'),
  wc('t-items'),
];
CK['textfile:eof'] = () => [
  mcq('File có 3 số. Vòng lặp nào xử lý đúng 3 lần?', [k('while (!fin.eof()) { fin >> x; count++; }') + ' (file kết thúc bằng xuống dòng)', k('while (fin >> x) count++;'), k('while (fin.eof()) { fin >> x; count++; }'), k('do { fin >> x; count++; } while (fin);')], 1, 'Phép đọc phải nằm trong điều kiện: đọc được thì mới xử lý. A và D đều đếm thành 4.'),
];
CK['textfile:count'] = () => [wc('t-dyn'), wc('t-two')];
CK['textfile:write'] = () => [
  predict('Định dạng số thực. In ra gì (2 dòng)?', S`double p = 15000000;
cout << p << endl;
cout << fixed;
cout.precision(1);
cout << p << " " << 2.0 << endl;`, '1.5e+07\n15000000.0 2.0', 'Không có fixed, số lớn bị in dạng mũ.'),
  wc('t-write'),
];

/* ==================== 13. FILE NHỊ PHÂN ==================== */
CK['binfile:rw'] = () => [
  mcq(R`${K`Student* a`} là mảng động n phần tử. Lệnh ghi cả mảng đúng là?`, [k('fout.write((char*)&a, n * sizeof(Student));'), k('fout.write((char*)a, n * sizeof(Student));'), k('fout.write((char*)a, n);'), k('fout.write(a, sizeof(a));')], 1, '&amp;a là địa chỉ của biến con trỏ. sizeof(a) chỉ là 8 vì a là con trỏ.'),
  fill('Ghi một số int rồi đọc lại.', S`int x = 77, y = 0;
ofstream fout("t_x.bin", «ios::binary»);
fout.write(«(char*)&x», sizeof(int));
fout.close();
ifstream fin("t_x.bin", ios::binary);
fin.read((char*)«&y», «sizeof(int)¦4¦sizeof(y)»);
cout << y;`, '', '77'),
  wc('b-save'),
];
CK['binfile:seek'] = () => [
  fill('Tính số bản ghi mà không đọc dữ liệu.', S`struct R { int a; double b; };
int countRec(const char* path) {
    ifstream fin(path, ios::binary);
    if (!fin.is_open()) return -1;
    fin.seekg(0, «ios::end»);
    return «fin.tellg()» / «sizeof(R)»;
}
int main() {
    R a[3] = {{1, 1}, {2, 2}, {3, 3}};
    ofstream f("t_r.bin", ios::binary);
    f.write((char*)a, sizeof(a));
    f.close();
    cout << countRec("t_r.bin");
}`, '', '3'),
  wc('b-get'),
];
CK['binfile:gps'] = () => [
  mcq(R`File có header n (4 byte) rồi các Point 6 byte. Điểm thứ i (từ 0) bắt đầu ở byte nào?`, ['6i', '4 + 6i', '4i + 6', '10i'], 1, 'Bỏ qua 4 byte header rồi mới tới mảng.'),
  wc('b-points'),
];
CK['binfile:rec'] = () => [wc('b-load'), wc('b-list')];
CK['binfile:upd'] = () => [
  mcq(R`Đang ở bản ghi i, vừa ${K`f.read`} xong. Ghi đè lại chính bản ghi đó cần gì?`, ['Ghi luôn', R`${K`f.seekp(i * sizeof(T))`} rồi ghi`, 'Đóng và mở lại bằng ofstream', R`${K`f.seekp(0)`} rồi ghi`], 1, 'Sau khi đọc, vị trí đã ở bản ghi i + 1.'),
  wc('b-update'),
];
CK['binfile:rules'] = () => [
  mcq('Struct nào ghi được bằng write rồi đọc lại đúng ở lần chạy sau?', [k('struct A { char* name; int x; };'), k('struct A { char name[20]; int x; };'), k('struct A { string name; int x; };'), k('struct A { int x; A* pNext; };')], 1, 'Ba struct kia chứa con trỏ (string cũng có con trỏ bên trong): file chỉ lưu địa chỉ, lần chạy sau địa chỉ đó vô nghĩa.'),
];

/* ==================== 14. DANH SÁCH LIÊN KẾT ==================== */
const LL_MINI = S`struct Node { int data; Node* pNext; };
int main() {
    Node* c = new Node{3, nullptr};
    Node* b = new Node{2, c};
    Node* a = new Node{1, b};
`;
CK['linkedlist:decl'] = () => [
  mcq(R`p là ${K`Node*`}. Cách viết nào <b>tương đương</b> ${K`p->data`}?`, [k('*p.data'), k('(*p).data'), k('p.data'), k('&p.data')], 1, 'Phải có ngoặc: dấu chấm được tính trước dấu *.'),
  predict('Đi theo mũi tên. In ra gì?', LL_MINI + S`    a->pNext->data = 20;
    a->pNext->pNext->data += a->data;
    cout << b->data << " " << c->data << " " << (c->pNext == nullptr);
    delete a; delete b; delete c;
}`, '20 4 1', 'a-&gt;pNext là b, a-&gt;pNext-&gt;pNext là c.'),
  fill('Hoàn thành createNode.', S`struct Node { int data; Node* pNext; };
Node* createNode(int x) {
    Node* p = «new Node»;
    «p->data¦(*p).data» = x;
    p->pNext = «nullptr»;
    return «p»;
}
int main() {
    Node* p = createNode(8);
    cout << p->data << (p->pNext == nullptr);
    delete p;
}`, '', '81'),
];
CK['linkedlist:trav'] = () => [
  mcq('Muốn đứng lại ở <b>node cuối</b> (danh sách khác rỗng), điều kiện lặp là?', [k('while (p != nullptr) p = p->pNext;'), k('while (p->pNext != nullptr) p = p->pNext;'), k('while (p->data != 0) p = p->pNext;'), k('while (p) p = p->pNext;')], 1, 'A và D đi quá node cuối, dừng lại khi p đã là nullptr.'),
  fill('Tìm giá trị lớn nhất của danh sách (khác rỗng).', S`struct Node { int data; Node* pNext; };
int maxList(Node* pHead) {
    int best = «pHead->data»;
    for (Node* p = pHead; «p != nullptr¦p»; «p = p->pNext»)
        if (p->data > best) best = «p->data»;
    return best;
}
int main() {
    Node c = {-5, nullptr}, b = {-2, &c}, a = {-9, &b};
    cout << maxList(&a);
}`, 'Khởi tạo bằng node đầu, không phải 0, vì danh sách có thể toàn số âm.', '-2'),
  wc('l-count'),
];
CK['linkedlist:ins'] = () => [
  mcq(R`Chèn q vào sau p. Thứ tự đúng?`, [k('p->pNext = q; q->pNext = p->pNext;'), k('q->pNext = p->pNext; p->pNext = q;'), k('q = p->pNext; p = q;'), k('p->pNext = q->pNext; q->pNext = p;')], 1, 'A làm q trỏ vào chính nó và mất phần sau của danh sách.'),
  wc('l-add'), wc('l-sorted'),
];
CK['linkedlist:del'] = () => [
  fill('Xoá node đầu.', S`struct Node { int data; Node* pNext; };
void removeHead(«Node*&¦Node* &» pHead) {
    if («pHead == nullptr¦!pHead») return;
    Node* t = pHead;
    pHead = «pHead->pNext¦t->pNext»;
    «delete t»;
}
int main() {
    Node* h = new Node{1, new Node{2, nullptr}};
    removeHead(h);
    cout << h->data;
    removeHead(h);
    removeHead(h);
    cout << (h == nullptr);
}`, 'Hàm đổi node đầu nên phải nhận tham chiếu tới con trỏ.', '21'),
  mcq(R`Danh sách 3 → 3 → 5. Xoá các số 3 ở đầu bằng ${K`if`} thay vì ${K`while`} thì còn lại gì (chỉ tính phần xử lý node đầu)?`, ['5', '3 → 5', '3 → 3 → 5', 'Rỗng'], 1, 'if chỉ xoá một node. Node đầu mới vẫn là 3.'),
  wc('l-delete'), wc('l-prime'),
];
CK['linkedlist:rev'] = () => [
  predict('Đảo hai node đầu bằng tay. In ra gì?', LL_MINI + S`    Node* h = a;
    a->pNext = b->pNext;
    b->pNext = a;
    h = b;
    for (Node* p = h; p != nullptr; p = p->pNext) cout << p->data << " ";
    delete a; delete b; delete c;
}`, '2 1 3', 'a trỏ sang c, b trỏ về a, đầu mới là b.'),
  wc('l-reverse'),
];
CK['linkedlist:pat'] = () => [wc('l-unique'), wc('l-partition')];

/* ==================== 15. STACK, QUEUE ==================== */
CK['stackqueue:stackarr'] = () => [
  mcq(R`top là số phần tử. Stack đang có 5 phần tử, đỉnh nằm ở đâu?`, [k('data[5]'), k('data[4]'), k('data[0]'), k('data[6]')], 1, 'data[top] là ô trống tiếp theo, đỉnh là data[top - 1].'),
  wc('s-arr'),
];
CK['stackqueue:stackll'] = () => [
  mcq('Vì sao stack bằng DSLK lại push/pop ở <b>đầu</b> danh sách?', ['Vì đề yêu cầu', 'Vì thêm/xoá ở đầu chỉ đổi vài con trỏ, còn pop ở cuối phải đi tìm node kế cuối', 'Vì cuối danh sách không ghi được', 'Để in ra đúng thứ tự'], 1, ''),
  wc('s-ll'),
];
CK['stackqueue:queue'] = () => [
  wc('q-ll'),
  fill('Mảng vòng 5 ô: dời chỉ số và quay về 0 khi hết mảng.', S`int q[5], head = 0, count = 0;
for (int i = 1; i <= 4; i++) { q[(head + count) % 5] = i; count++; }
head = «(head + 1) % 5»;  count--;     // dequeue 1 phần tử
head = (head + 1) % 5;  count--;
for (int i = 5; i <= 7; i++) { q[«(head + count) % 5»] = i; count++; }
for (int i = 0; i < count; i++) cout << q[«(head + i) % 5»] << " ";`, '', '3 4 5 6 7 '),
];
CK['stackqueue:app'] = () => [wc('s-brackets')];
