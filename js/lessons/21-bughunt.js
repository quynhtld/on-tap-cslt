'use strict';

lesson({
  id: 'bughunt', group: 'Luyện tập', title: 'Luyện tìm và sửa lỗi',
  lead: 'Bấm vào các dòng bạn cho là sai, bấm Kiểm tra, rồi xem lời giải. Đề thường nói rõ "có k lỗi ở k dòng khác nhau". Khi làm bài: ghi số dòng, chỉ ra lỗi, viết lại dòng đúng.',
  html: () => R`
${note('Quy trình 4 bước khi tìm lỗi', R`<ol>
<li><b>Đọc đề bài / prototype</b>: hàm phải làm gì, có cần đổi biến của main (cần &) không, trả về gì.</li>
<li><b>Quét theo checklist</b> (bên dưới), mỗi dòng hỏi: chỉ số? điều kiện? khởi tạo? con trỏ NULL? cấp phát/giải phóng?</li>
<li><b>Chạy tay với 1 ví dụ nhỏ</b> (2–3 phần tử) và một trường hợp biên (rỗng, 1 phần tử, phần tử cần xử lý ở đầu/cuối).</li>
<li><b>Sửa tối thiểu</b>: giữ ý tưởng của code gốc, chỉ đổi dòng sai.</li></ol>`)}
<table class="t">
<tr><th>Nhóm</th><th>Lỗi điển hình</th></tr>
<tr><td>Vòng lặp, chỉ số</td><td>${K`<=`} thay cho ${K`<`}; bắt đầu từ 1; ${K`a[i+1]`} khi i = n-1; dời phần tử sai chiều; quên ${K`n--`}</td></tr>
<tr><td>Khởi tạo</td><td>${K`sum`}, ${K`count`} không gán 0; ${K`max = 0`} với mảng toàn số âm; ${K`max`} khởi tạo trước khi biết n > 0</td></tr>
<tr><td>Kiểu và phép tính</td><td>Chia nguyên ${K`sum / n`}; tràn ${K`int`}; ${K`=`} thay ${K`==`}; ${K`;`} sau ${K`if`}/${K`for`}</td></tr>
<tr><td>Hàm</td><td>Thiếu ${K`&`} khi cần đổi biến; thiếu ${K`return`} ở một nhánh; trả về địa chỉ biến cục bộ</td></tr>
<tr><td>Chuỗi C</td><td>Quên ${K`'\0'`}; mảng thiếu 1 ô cho ${K`'\0'`}; so sánh bằng ${K`==`}; ${K`strlen`} trong điều kiện khi đang sửa chuỗi</td></tr>
<tr><td>Con trỏ / bộ nhớ</td><td>Dùng sau ${K`delete`}; ${K`delete`} thay ${K`delete[]`}; giải phóng 2D sai thứ tự; rò rỉ khi cấp phát lại</td></tr>
<tr><td>DSLK</td><td>Không xử lý NULL/node đầu; ${K`pre = cur`} thay ${K`pre->pNext = cur`}; delete nhầm node; mất phần sau khi chèn</td></tr>
<tr><td>File</td><td>Không kiểm tra mở file; ${K`while (!eof())`}; thiếu ${K`ignore`}; thiếu ${K`ios::binary`}; ${K`ofstream`} để sửa file</td></tr>
</table>

<h2>Mảng và vòng lặp</h2>
${bughunt({ q: '1. Tính trung bình cộng các số dương trong mảng (trả về 0 nếu không có). Có 3 lỗi.', code: S`double avgPositive(int a[], int n) {
    int sum, count = 0;
    for (int i = 1; i <= n; i++) {
        if (a[i] > 0) {
            sum += a[i];
            count++;
        }
    }
    if (count == 0) return 0;
    return sum / count;
}`, bugs: [
  { line: 2, why: 'sum chưa khởi tạo (giá trị rác).', fix: 'int sum = 0, count = 0;' },
  { line: 3, why: 'Chỉ số mảng từ 0 đến n-1: bỏ sót a[0] và truy cập a[n] ngoài mảng.', fix: 'for (int i = 0; i < n; i++) {' },
  { line: 10, why: 'int / int là chia nguyên: 7 / 2 = 3, mất phần thập phân.', fix: 'return (double)sum / count;' }] })}

${bughunt({ q: '2. Tìm giá trị lớn nhất và vị trí của nó (n ≥ 1, mảng có thể toàn số âm). Có 2 lỗi.', code: S`void findMax(int a[], int n, int maxVal, int &pos) {
    maxVal = 0;
    pos = 0;
    for (int i = 1; i < n; i++)
        if (a[i] > maxVal) {
            maxVal = a[i];
            pos = i;
        }
}`, bugs: [
  { line: 1, why: 'maxVal truyền tham trị nên main không nhận được kết quả.', fix: 'void findMax(int a[], int n, int &maxVal, int &pos) {' },
  { line: 2, why: 'Khởi tạo 0 sai khi mảng toàn số âm (kết quả 0 không có trong mảng, và pos = 0 không đúng). Khởi tạo bằng phần tử đầu.', fix: 'maxVal = a[0];' }] })}

${bughunt({ q: '3. Xoá phần tử tại vị trí pos (0 ≤ pos < n). Có 3 lỗi.', code: S`void deleteAt(int a[], int n, int pos) {
    if (pos < 0 || pos > n) return;
    for (int i = pos; i < n; i++)
        a[i] = a[i + 1];
}`, bugs: [
  { line: 1, why: 'n phải giảm sau khi xoá → cần tham chiếu.', fix: 'void deleteAt(int a[], int &n, int pos) {' },
  { line: 2, why: 'pos == n cũng không hợp lệ.', fix: 'if (pos < 0 || pos >= n) return;' },
  { line: 4, why: 'Khi i = n-1, a[i + 1] = a[n] đọc ngoài mảng; và thiếu n-- sau vòng lặp. Sửa vòng lặp đến n-1 rồi giảm n.', fix: 'for (i = pos; i < n - 1; i++) a[i] = a[i + 1];  n--;' }] })}

${bughunt({ q: '4. Chèn x vào vị trí pos (mảng còn chỗ, n là số phần tử hiện có). Có 2 lỗi.', code: S`void insertAt(int a[], int &n, int pos, int x) {
    for (int i = pos; i < n; i++)
        a[i + 1] = a[i];
    a[pos] = x;
    n++;
}`, bugs: [
  { line: 2, why: 'Dời từ trái sang phải sẽ chép a[pos] đè lên tất cả các ô sau. Phải dời từ CUỐI về.', fix: 'for (int i = n; i > pos; i--)' },
  { line: 3, why: 'Đi kèm với vòng lặp ngược: ô i nhận giá trị ô i-1.', fix: 'a[i] = a[i - 1];' }] })}

${bughunt({ q: '5. Sắp xếp tăng dần bằng bubble sort. Có 2 lỗi.', code: S`void bubbleSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - i; j++)
            if (a[j] > a[j + 1]) {
                a[j] = a[j + 1];
                a[j + 1] = a[j];
            }
}`, bugs: [
  { line: 3, why: 'Khi i = 0, j chạy tới n-1 → a[j + 1] = a[n] ngoài mảng.', fix: 'for (int j = 0; j < n - 1 - i; j++)' },
  { line: 5, why: 'Hoán đổi không dùng biến tạm: sau dòng 5 cả hai ô cùng giá trị a[j + 1].', fix: 'int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;  (dòng 6 bỏ)' }] })}

${bughunt({ q: '6. Đếm số phần tử là số nguyên tố. Có 3 lỗi.', code: S`bool isPrime(int x) {
    for (int i = 2; i < x; i++)
        if (x % i == 0) return false;
        else return true;
}
int countPrimes(int a[], int n) {
    int count = 0;
    for (int i = 0; i < n; i++)
        if (isPrime(a[i])) count++;
    return count;
}`, bugs: [
  { line: 2, why: 'Không loại x < 2 (0, 1, số âm bị coi là nguyên tố, vì vòng lặp không chạy và hàm không return gì). Thêm kiểm tra trước vòng lặp.', fix: 'if (x < 2) return false;  for (int i = 2; i * i <= x; i++)' },
  { line: 4, why: '"else return true" kết luận ngay sau ước đầu tiên (9 % 2 ≠ 0 → true, sai). Chỉ kết luận nguyên tố khi đã thử hết.', fix: '(xoá else; đặt return true; sau vòng lặp)' },
  { line: 5, why: 'Thiếu return ở cuối hàm (x = 2, 3: vòng lặp không chạy → trả về rác).', fix: 'return true; }' }] })}

<h2>Chuỗi</h2>
${bughunt({ q: '7. Đảo ngược chuỗi C tại chỗ. Có 2 lỗi.', code: S`void reverseStr(char s[]) {
    int n = strlen(s);
    for (int i = 0; i <= n / 2; i++) {
        char t = s[i];
        s[i] = s[n - i];
        s[n - i] = t;
    }
}`, bugs: [
  { line: 3, why: 'Với n chẵn, i = n/2 hoán đổi lần nữa làm đảo lại cặp giữa. Chỉ cần i < n / 2.', fix: 'for (int i = 0; i < n / 2; i++) {' },
  { line: 5, why: 's[n - i] với i = 0 là s[n] = \'\\0\' → ký tự kết thúc chuỗi bị đưa lên đầu (chuỗi thành rỗng). Phần tử đối xứng là n - 1 - i.', fix: 's[i] = s[n - 1 - i];  s[n - 1 - i] = t;' }] })}

${bughunt({ q: '8. Sao chép chuỗi src sang một vùng nhớ mới và trả về. Có 3 lỗi.', code: S`char* myStrdup(const char* src) {
    int n = strlen(src);
    char* dst = new char[n];
    for (int i = 0; i < n; i++)
        dst[i] = src[i];
    return dst;
}
int main() {
    char* s = myStrdup("FIT");
    cout << s << endl;
    delete s;
}`, bugs: [
  { line: 3, why: 'Thiếu 1 ô cho \'\\0\'.', fix: 'char* dst = new char[n + 1];' },
  { line: 6, why: 'Chưa đặt ký tự kết thúc → cout in tràn qua rác.', fix: 'dst[n] = \'\\0\'; return dst;' },
  { line: 11, why: 'Cấp phát bằng new[] phải giải phóng bằng delete[].', fix: 'delete[] s;' }] })}

${bughunt({ q: '9. Đếm số từ trong chuỗi (từ cách nhau bởi một hoặc nhiều dấu cách, có thể có dấu cách ở đầu/cuối). Có 2 lỗi.', code: S`int countWords(const char s[]) {
    int count = 0;
    bool inWord = true;
    for (int i = 0; s[i] != '\0'; i++) {
        if (s[i] == ' ') inWord = false;
        else if (inWord) {
            inWord = true;      // bắt đầu một từ mới
            count++;
        }
    }
    return count;
}`, bugs: [
  { line: 3, why: 'Ban đầu chưa ở trong từ nào. Với true, từ đầu tiên không được đếm.', fix: 'bool inWord = false;' },
  { line: 6, why: 'Chỉ đếm khi gặp ký tự khác cách mà TRƯỚC ĐÓ chưa ở trong từ. Điều kiện bị ngược: với inWord = false sẽ không bao giờ đếm.', fix: 'else if (!inWord) {' }] })}

<h2>Con trỏ và bộ nhớ động</h2>
${bughunt({ q: '10. ★ Làng Code 3: Hàm removeNegative xoá các số âm khỏi mảng động, cập nhật n (mảng mới đúng kích thước). Có 4 lỗi.', code: S`void removeNegative(int* a, int &n) {
    int cnt = 0;
    for (int i = 0; i <= n; i++)
        if (a[i] >= 0) cnt++;
    int* b = new int(cnt);
    int k = 0;
    for (int i = 0; i < n; i++)
        if (a[i] >= 0) b[k++] = a[i];
    delete a;
    a = b;
    n = cnt;
}`, bugs: [
  { line: 1, why: 'a truyền tham trị: gán a = b ở dòng 10 không ảnh hưởng main (main giữ con trỏ đã bị xoá).', fix: 'void removeNegative(int*& a, int &n) {' },
  { line: 3, why: 'i <= n đọc a[n] ngoài mảng.', fix: 'for (int i = 0; i < n; i++)' },
  { line: 5, why: 'new int(cnt) cấp 1 số nguyên có giá trị cnt, không phải mảng cnt phần tử.', fix: 'int* b = new int[cnt];' },
  { line: 9, why: 'Mảng cấp bằng new[] phải giải phóng bằng delete[].', fix: 'delete[] a;' }] })}

${bughunt({ q: '11. Cấp phát và giải phóng ma trận động rows × cols. Có 2 lỗi.', code: S`int** createMatrix(int rows, int cols) {
    int** m = new int*[cols];
    for (int i = 0; i < rows; i++)
        m[i] = new int[cols];
    return m;
}
void destroyMatrix(int** m, int rows) {
    delete[] m;
    for (int i = 0; i < rows; i++)
        delete[] m[i];
}`, bugs: [
  { line: 2, why: 'Mảng con trỏ dòng phải có rows phần tử (sai khi rows > cols).', fix: 'int** m = new int*[rows];' },
  { line: 8, why: 'Xoá mảng con trỏ dòng TRƯỚC, sau đó vòng lặp đọc m[i] từ vùng nhớ đã giải phóng. Thứ tự đúng: xoá từng dòng trước, cuối cùng mới delete[] m (chuyển dòng 8 xuống sau vòng lặp).', fix: 'for (...) delete[] m[i];  delete[] m;' }] })}

${bughunt({ q: '12. Trả về mảng gồm n số chẵn đầu tiên (2, 4, 6...). Có 2 lỗi.', code: S`int* firstEvens(int n) {
    int a[100];
    for (int i = 0; i < n; i++)
        a[i] = 2 * i;
    return a;
}`, bugs: [
  { line: 2, why: 'Trả về địa chỉ mảng cục bộ: mảng bị huỷ khi hàm kết thúc → con trỏ treo. Phải cấp phát động.', fix: 'int* a = new int[n];' },
  { line: 4, why: '2 * i bắt đầu từ 0, không phải 2.', fix: 'a[i] = 2 * (i + 1);' }] })}

<h2>Struct và file</h2>
${bughunt({ q: '13. Đọc file "N" ở dòng đầu, sau đó N dòng "Ten Sach|Gia". Có 3 lỗi.', code: S`struct Book { char title[100]; int price; };
int readBooks(const char* path, Book* &books) {
    ifstream fin(path);
    if (!fin.is_open()) return 0;
    int n;
    fin >> n;
    books = new Book[n];
    for (int i = 0; i < n; i++) {
        fin >> books[i].title;
        fin >> books[i].price;
        fin.ignore(1000, '\n');
    }
    return n;
}`, bugs: [
  { line: 6, why: 'Sau >> n, ký tự \'\\n\' còn trong bộ đệm: getline đầu tiên sẽ đọc chuỗi rỗng. Cần ignore.', fix: 'fin >> n;  fin.ignore(1000, \'\\n\');' },
  { line: 9, why: '>> dừng ở khoảng trắng (tên sách có dấu cách) và không dừng ở \'|\'.', fix: 'fin.getline(books[i].title, 100, \'|\');' },
  { line: 13, why: 'Không đóng file (nên có fin.close()). Đây là lỗi nhỏ nhất trong 3 lỗi.', fix: 'fin.close(); return n;' }] })}

${bughunt({ q: '14. Ghi mảng struct ra file nhị phân rồi đọc lại. Struct: <code>struct S { char name[20]; double gpa; };</code>. Có 3 lỗi.', code: S`void save(const char* path, S a[], int n) {
    ofstream fout(path);
    fout.write((char*)a, n);
    fout.close();
}
int load(const char* path, S a[]) {
    ifstream fin(path, ios::binary);
    int n = 0;
    while (fin.read((char*)&a[n], sizeof(S))) n++;
    return n;
}`, bugs: [
  { line: 2, why: 'Thiếu ios::binary.', fix: 'ofstream fout(path, ios::binary);' },
  { line: 3, why: 'Tham số thứ 2 của write là số BYTE, không phải số phần tử.', fix: 'fout.write((char*)a, n * sizeof(S));' },
  { line: 8, why: 'Không kiểm tra mở file thành công (nên thêm trước dòng này).', fix: 'if (!fin.is_open()) return 0; int n = 0;' }] })}

<h2>Danh sách liên kết</h2>
${bughunt({ q: '15. ★ Làng Code 4: removeAll xoá mọi node có data == x. Có 4 lỗi.', code: S`void removeAll(Node* pHead, int x) {
    Node* pre = nullptr;
    Node* cur = pHead;
    while (cur->pNext != nullptr) {
        if (cur->data == x) {
            Node* p = cur;
            cur = cur->pNext;
            if (pre == nullptr) pHead = cur;
            else pre = cur;
            delete cur;
        } else {
            pre = cur;
            cur = cur->pNext;
        }
    }
}`, bugs: [
  { line: 1, why: 'Cần Node*& để cập nhật pHead của main khi xoá node đầu.', fix: 'void removeAll(Node*& pHead, int x) {' },
  { line: 4, why: 'Bỏ sót node cuối và crash khi danh sách rỗng.', fix: 'while (cur != nullptr) {' },
  { line: 9, why: 'Phải nối node trước với node sau.', fix: 'else pre->pNext = cur;' },
  { line: 10, why: 'Xoá nhầm node kế (cur) thay vì node cần xoá (p).', fix: 'delete p;' }] })}

${bughunt({ q: '16. Thêm node vào cuối danh sách. Có 3 lỗi.', code: S`void addTail(Node* &pHead, int x) {
    Node* p = new Node;
    p->data = x;
    Node* cur = pHead;
    while (cur != nullptr)
        cur = cur->pNext;
    cur->pNext = p;
}`, bugs: [
  { line: 3, why: 'Không gán p->pNext = nullptr → node cuối trỏ rác.', fix: 'p->data = x;  p->pNext = nullptr;' },
  { line: 4, why: 'Không xử lý danh sách rỗng (pHead == nullptr thì phải gán pHead = p và return).', fix: 'if (pHead == nullptr) { pHead = p; return; }  Node* cur = pHead;' },
  { line: 5, why: 'Vòng lặp chạy tới khi cur == NULL rồi dòng 7 truy cập NULL->pNext. Phải dừng ở node cuối.', fix: 'while (cur->pNext != nullptr)' }] })}

${bughunt({ q: '17. Đếm số node và giải phóng danh sách. Có 2 lỗi.', code: S`int freeAndCount(Node* &pHead) {
    int count = 0;
    while (pHead != nullptr) {
        delete pHead;
        pHead = pHead->pNext;
        count++;
    }
    return count;
}`, bugs: [
  { line: 4, why: 'Phải lưu node kế tiếp trước khi delete.', fix: 'Node* next = pHead->pNext;  delete pHead;' },
  { line: 5, why: 'Đọc pHead->pNext sau khi đã delete pHead (dùng vùng nhớ đã giải phóng).', fix: 'pHead = next;' }] })}

${bughunt({ q: '18. Stack bằng mảng: push và pop. Có 3 lỗi.', code: S`const int MAX_SIZE = 100;
struct Stack { int data[MAX_SIZE]; int top; };   // top = số phần tử
bool push(Stack s, int x) {
    if (s.top > MAX_SIZE) return false;
    s.data[s.top++] = x;
    return true;
}
bool pop(Stack &s, int &x) {
    if (s.top == 0) return false;
    x = s.data[s.top--];
    return true;
}`, bugs: [
  { line: 3, why: 'Truyền tham trị: push thay đổi bản sao, stack gốc không đổi.', fix: 'bool push(Stack &s, int x) {' },
  { line: 4, why: 'Đầy khi top == MAX_SIZE (khi đó data[top] đã ngoài mảng).', fix: 'if (s.top >= MAX_SIZE) return false;' },
  { line: 10, why: 'Phần tử đỉnh ở data[top - 1]: phải giảm top trước rồi mới đọc.', fix: 'x = s.data[--s.top];' }] })}
`
});
