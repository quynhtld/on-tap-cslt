'use strict';

const blk = (title, body) => `<div class="blk"><h4>${title}</h4>${body}</div>`;

lesson({
  id: 'cheatsheet', group: 'Ôn nhanh', title: 'Tóm tắt để chép vào giấy A4', noProgress: true,
  lead: 'Đề cho mang 1 tờ A4 viết tay 2 mặt. Trang này gom những thứ dễ quên nhất, xếp theo chủ đề. Bấm Ctrl + P để in (thanh bên tự ẩn), hoặc dùng làm khung để tự chép tay. Đừng chép code dài: chép mẫu và các bẫy.',
  html: () => R`
<p class="noprint"><button onclick="window.print()">In trang này (Ctrl + P)</button></p>
<div class="cheat">
${blk('Thư viện được dùng', R`${K`iostream fstream string cstring cmath`} + ${K`using namespace std;`}<br>KHÔNG có: iomanip (dùng ${K`cout << fixed; cout.precision(2);`}), algorithm (tự viết sort, swap, max), vector, sstream, cstdlib (dùng ${K`stoi stod to_string`} của &lt;string&gt;, ${K`abs`} của &lt;cmath&gt;).`)}
${blk('Kiểu, toán tử', R`int 4B (±2.1e9), long long 8B, short 2B, char 1B, float 4B, double 8B, bool 1B, con trỏ 8B (64-bit).<br>
${K`7 / 2 = 3`}, ${K`7 % 2 = 1`}, ${K`-7 / 2 = -3`}, ${K`-7 % 2 = -1`}, ${K`7 / 2.0 = 3.5`}, ${K`(double)a / b`}.<br>
Ưu tiên: ${K`! ++ --`} &gt; ${K`* / %`} &gt; ${K`+ -`} &gt; ${K`< <= > >=`} &gt; ${K`== !=`} &gt; ${K`&&`} &gt; ${K`||`} &gt; ${K`?:`} &gt; ${K`= += ...`}<br>
${K`&&`}/${K`||`} ngắn mạch: vế phải có thể không chạy. ${K`x++`} trả giá trị cũ, ${K`++x`} giá trị mới.`)}
${blk('Nhập xuất', R`${K`cin >> x;`} bỏ khoảng trắng, dừng trước khoảng trắng.<br>${K`cin >> n; cin.ignore(1000, '\n'); getline(cin, s);`} — thiếu ignore thì getline đọc chuỗi rỗng.<br>${K`cin.getline(cs, 100);`} cho ${K`char cs[100]`}.<br>${K`cout << fixed; cout.precision(1);`} → 2.0 / 3.5`)}
${blk('Rẽ nhánh, lặp', R`${K`else`} đi với ${K`if`} gần nhất chưa có else. ${K`if (x = 5)`} luôn đúng (gán!). ${K`if (...);`} thân rỗng.<br>switch: chỉ số nguyên/char, thiếu ${K`break`} thì rơi xuống case dưới.<br>${K`while (--x)`}: giảm rồi kiểm tra. ${K`while (x--)`}: kiểm tra rồi giảm (thoát xong x = −1).<br>do-while chạy ít nhất 1 lần. ${K`break`} thoát vòng gần nhất, ${K`continue`} sang lượt sau (với for: vẫn chạy i++).`)}
${blk('Lưu đồ', R`Oval: bắt đầu/kết thúc. Hình bình hành: nhập/xuất. Chữ nhật: xử lý (gán, tính). Hình thoi: điều kiện, 2 nhánh Đúng/Sai. Mũi tên: thứ tự. Vòng lặp = thoi + mũi tên quay ngược lên trên. Ghi rõ nhãn Đ/S, mỗi khối một việc.`)}
${blk('Hàm', R`Tham trị ${K`f(int a)`}: bản sao. Tham chiếu ${K`f(int &a)`}: đổi được biến gốc. Con trỏ ${K`f(int *p)`}: đổi ${K`*p`} được, đổi ${K`p`} không ảnh hưởng ngoài. Muốn đổi con trỏ của main: ${K`int*& p`}.<br>Mảng truyền vào hàm luôn như con trỏ: ${K`sizeof(a)`} trong hàm = 8. Không trả về địa chỉ biến cục bộ. Mọi nhánh của hàm có kiểu trả về phải ${K`return`}.`)}
${blk('Mảng 1 chiều — mẫu', CN`
// xoá vị trí k
for (int i = k; i < n - 1; i++) a[i] = a[i + 1];
n--;
// chèn x vào k: dời từ CUỐI
for (int i = n; i > k; i--) a[i] = a[i - 1];
a[k] = x; n++;
// max: khởi tạo a[0], không phải 0
// đếm phân biệt: chỉ xét a[i] nếu không có j < i với a[j] == a[i]`)}
${blk('Sắp xếp', CN`
// selection
for (int i = 0; i < n - 1; i++) {
    int m = i;
    for (int j = i + 1; j < n; j++) if (a[j] < a[m]) m = j;
    int t = a[i]; a[i] = a[m]; a[m] = t;
}
// insertion
for (int i = 1; i < n; i++) {
    int key = a[i], j = i - 1;
    while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
    a[j + 1] = key;
}
// nhiều khoá: viết bool comesBefore(x, y) rồi thay a[j] < a[m]`)}
${blk('Ma trận', R`${K`int a[MAX][MAX]`}, tham số ${K`int a[][MAX]`} (phải ghi số cột). Biên: ${K`i == 0 || i == m-1 || j == 0 || j == n-1`}. Chéo chính ${K`i == j`}, chéo phụ ${K`i + j == n - 1`}. 8 hướng: ${K`DX[] = {-1,-1,-1,0,0,1,1,1}`}, ${K`DY[] = {-1,0,1,-1,1,-1,0,1}`}.<br>Tổng tiền tố: ${K`P[i+1][j+1] = a[i][j] + P[i][j+1] + P[i+1][j] - P[i][j]`}; tổng vùng = ${K`P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]`}.`)}
${blk('Chuỗi C (cstring)', R`${K`strlen`} (không tính '\0'), ${K`strcpy(d, s)`}, ${K`strcat(d, s)`}, ${K`strcmp(a, b)`} (&lt;0, 0, &gt;0 — KHÔNG dùng ==), ${K`strncpy`}, ${K`strchr(s, c)`}, ${K`strstr(s, t)`}, ${K`strtok(s, " ")`} rồi ${K`strtok(nullptr, " ")`}.<br>Mảng phải có chỗ cho '\0': chuỗi n ký tự cần ${K`char[n + 1]`}. Hoa↔thường: ±32 (${K`'a' - 'A'`}). Chữ số → số: ${K`c - '0'`}.<br>${K`const char* p = "abc"; p[0] = 'x';`} LỖI (chuỗi hằng). ${K`char s[] = "abc";`} sửa được.`)}
${blk('std::string', R`${K`s.length() s[i] s + t s.substr(pos, len) s.find(t)`} (không thấy: ${K`string::npos`}) ${K`s.insert(pos, t) s.erase(pos, len) s.c_str()`}, ${K`getline(fin, s, '|')`}, ${K`to_string(x) stoi(s) stod(s)`}, so sánh bằng ${K`== <`} được.`)}
${blk('Struct', R`${K`struct Product { char code[20]; double price; };`} nhớ dấu ; cuối. Truy cập ${K`p.price`}, qua con trỏ ${K`ptr->price`} = ${K`(*ptr).price`}. Gán struct = copy toàn bộ (kể cả mảng char bên trong). Truyền ${K`const Product &p`} cho nhanh.<br>Padding: mỗi trường bắt đầu ở bội kích thước của nó; tổng là bội của trường lớn nhất. ${K`{char; int; char}`} = 12, ${K`{int; char; char}`} = 8, ${K`{char[9]; char[50]; double}`} = 72.`)}
${blk('Con trỏ', R`${K`int *p = &x;`} ${K`*p`} là x. ${K`p + i`} = địa chỉ + i·sizeof(*p). ${K`a[i] == *(a + i)`}, ${K`&a[i] == a + i`}. Hiệu 2 con trỏ = số phần tử.<br>${K`const int *p`}: không sửa *p. ${K`int *const p`}: không đổi p. Đọc từ phải sang trái.<br>Mảng vs con trỏ: sizeof khác; tên mảng không gán / ++ được; con trỏ cần trỏ vào vùng có sẵn.<br>Demo: vẽ ô nhớ + địa chỉ, mỗi lệnh gạch giá trị cũ.`)}
${blk('Bộ nhớ động', CN`
int* a = new int[n];      delete[] a;   a = nullptr;
int* x = new int(5);      delete x;     // 1 số có giá trị 5!
int** m = new int*[rows];
for (i...) m[i] = new int[cols];
for (i...) delete[] m[i];               // xoá dòng TRƯỚC
delete[] m;
// đổi kích thước: new mảng mới, chép, delete[] cũ, gán lại (int*& a)`)}
${blk('File văn bản', CN`
ifstream fin("in.txt");  if (!fin.is_open()) return 0;
ofstream fout("out.txt");          // ios::app để ghi nối
while (n < MAX && fin.getline(a[n].name, 50, '|')) {
    fin >> a[n].price;  fin.ignore();          // bỏ '|'
    fin >> a[n].qty;    fin.ignore(1000, '\n');
    n++;
}
while (fin >> u >> c >> p >> c >> s)   // "10:100:2.0", char c
while (getline(fin, line)) n++;        // đếm dòng
fin.clear(); fin.seekg(0);             // đọc lại từ đầu
// SAI: while (!fin.eof()) -> thừa 1 lần`)}
${blk('File nhị phân', CN`
ofstream f("a.bin", ios::binary);
f.write((char*)&x, sizeof(x));
f.write((char*)arr, n * sizeof(T));    // số BYTE
ifstream g("a.bin", ios::binary);
while (g.read((char*)&t, sizeof(T))) ...
g.seekg(0, ios::end); n = g.tellg() / sizeof(T);
g.seekg(i * sizeof(T));                // bản ghi i
fstream h(p, ios::in | ios::out | ios::binary); // sửa tại chỗ
h.seekg(pos); h.read(...); h.seekp(pos); h.write(...);
// không ghi string / con trỏ vào file nhị phân
// little-endian: 258 -> 02 01 00 00`)}
${blk('DSLK', CN`
struct Node { int data; Node* pNext; };
// thêm đầu: p->pNext = pHead; pHead = p;
// thêm cuối: tìm cur->pNext == nullptr; cur->pNext = p
// xoá tất cả x:
while (pHead && pHead->data == x) { Node* d = pHead; pHead = pHead->pNext; delete d; }
for (Node* p = pHead; p && p->pNext; )
    if (p->pNext->data == x) { Node* d = p->pNext; p->pNext = d->pNext; delete d; }
    else p = p->pNext;
// đảo: next = cur->pNext; cur->pNext = prev; prev = cur; cur = next;
// giải phóng: lưu next TRƯỚC khi delete`)}
${blk('DSLK — kiểm tra', R`Đổi node đầu → tham số ${K`Node*&`}. Node mới: ${K`pNext = nullptr`}. Test: rỗng, 1 node, xử lý ở đầu, ở cuối, nhiều node liền nhau. Không dùng pHead để đi. Xoá xong không dời con trỏ.`)}
${blk('Stack / Queue', R`Stack LIFO: mảng ${K`data[top++] = x`} / ${K`x = data[--top]`}; DSLK: push = thêm đầu, pop = xoá đầu. Queue FIFO: DSLK enqueue = thêm cuối (tail), dequeue = xoá đầu (lấy phần tử cuối cùng thì tail = nullptr); mảng vòng: vị trí ${K`(front + count) % CAP`}, ${K`front = (front + 1) % CAP`}. Luôn kiểm tra rỗng/đầy. Ứng dụng: ngoặc, hậu tố (pop b trước rồi a), đảo, nhị phân.`)}
${blk('Checklist tìm lỗi', R`Chỉ số (≤ n, i+1), khởi tạo (sum, max), chia nguyên, thiếu &, thiếu return, '\0', strcmp, delete vs delete[], dùng sau delete, thứ tự giải phóng 2D, NULL/node đầu trong DSLK, eof(), thiếu ignore, thiếu ios::binary, ofstream xoá file. Ghi: <b>dòng – lỗi – hậu quả – sửa</b>.`)}
${blk('Convention (lab-book HCMUS)', R`camelCase cho biến/hàm (${K`countPrimes`}), bool dạng câu hỏi (${K`isPrime`}, ${K`hasNext`}), mảng số nhiều (${K`products`}), struct PascalCase (${K`Product`}), hằng UPPER_SNAKE (${K`MAX_SIZE`}). Dấu cách quanh toán tử, thụt lề đều, ngoặc nhất quán, chú thích ngắn.`)}
</div>
`
});
