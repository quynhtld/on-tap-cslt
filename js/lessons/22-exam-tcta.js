'use strict';

widget('exam-timer', el => {
  el.classList.add('widget');
  el.innerHTML = `<div class="w-head">Làm thử như thi thật <span class="tag">120 phút</span></div>
  <div class="w-body" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
  <span class="t" style="font-family:var(--mono);font-size:28px;font-weight:700">120:00</span>
  <button class="go">Bắt đầu</button><button class="rs">Đặt lại</button>
  <span style="color:var(--muted);font-size:13px">Viết ra giấy, chỉ mở lời giải sau khi hết giờ. Thời gian gợi ý theo số điểm: 1 điểm ≈ 1 phút, còn ~20 phút để kiểm tra lại.</span></div>`;
  let left = 7200, timer = null;
  const t = el.querySelector('.t'), go = el.querySelector('.go');
  const show = () => { t.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); t.style.color = left <= 600 ? 'var(--bad)' : ''; };
  go.onclick = () => {
    if (timer) { clearInterval(timer); timer = null; go.textContent = 'Tiếp tục'; return; }
    go.textContent = 'Tạm dừng';
    timer = setInterval(() => { if (!el.isConnected) { clearInterval(timer); return; } left = Math.max(0, left - 1); show(); if (!left) { clearInterval(timer); timer = null; t.textContent = 'HẾT GIỜ'; } }, 1000);
  };
  el.querySelector('.rs').onclick = () => { clearInterval(timer); timer = null; left = 7200; go.textContent = 'Bắt đầu'; show(); };
});

lesson({
  id: 'exam-tcta', group: 'Đề thi', title: 'Đề TCTA năm trước (lớp mình)',
  lead: 'Đề thi cuối kỳ chương trình Tăng cường tiếng Anh (bản sinh viên chép lại). 5 câu, 100 điểm, chủ yếu là viết code theo prototype có sẵn. Mỗi câu: đề → các bước phân tích → visualizer → lời giải đã chạy thử bằng g++.',
  html: () => R`
${W('exam-timer')}
${warn('Lưu ý của đề', 'Phải đúng prototype đã cho; không đổi kiểu dữ liệu và tên tham số. Không tuân thủ sẽ không được chấm điểm.')}
${toc([['c1', 'Câu 1 (20đ): file + struct'], ['c2', 'Câu 2 (15đ): mảng con trỏ chuỗi'], ['c3', 'Câu 3 (25đ): ma trận'], ['c4', 'Câu 4 (20đ): DSLK'], ['c5', 'Câu 5 (20đ): mảng 1 chiều'], ['learn', 'Rút ra gì cho đề năm nay']])}

${H2('c1', 'Câu 1 (20 điểm) — FITMart')}
<div class="problem">
<p>Công ty bán lẻ <b>FITMart</b> lưu thông tin sản phẩm trong tập tin ${K`products.txt`}. Mỗi sản phẩm nằm trên một dòng theo định dạng ${K`<Mã>|<Tên>|<Danh mục>|<Giá>|<Số lượng>`}.</p>
<p><b>a. (5đ)</b> Định nghĩa struct ${K`Product`} để lưu thông tin sản phẩm.</p>
<p><b>b. (10đ)</b> Viết hàm đọc toàn bộ sản phẩm từ tập tin và lưu vào mảng.</p>
${CN`int readProducts(const char* infile, Product products[], int maxSize);`}
<p><b>c. (5đ)</b> Viết hàm tìm các sản phẩm có giá cao nhất và ghi ra tập tin.</p>
${CN`void saveHighestProducts(const char* outfile, Product products[], int n);`}
</div>
<ol class="steps">
<li><b>Chọn kiểu cho từng trường.</b> Mã, tên, danh mục: chuỗi → ${K`char[]`} (vì prototype dùng ${K`const char*`} và chương trình C-style; ${K`string`} cũng được nhưng ${K`char[]`} an toàn khi sau này ghi file nhị phân). Giá có thể lớn (15 000 000) và có thể lẻ → ${K`double`}. Số lượng → ${K`int`}.</li>
<li><b>Đọc:</b> 3 trường chuỗi dùng ${K`getline(..., '|')`}; giá dùng ${K`>>`} rồi ${K`ignore()`} bỏ dấu |; số lượng dùng ${K`>>`} rồi ${K`ignore(1000, '\n')`}. Dừng khi hết file hoặc đủ ${K`maxSize`}. Trả về số sản phẩm đọc được.</li>
<li><b>Ghi:</b> "các sản phẩm" (số nhiều) → có thể có nhiều sản phẩm cùng giá cao nhất. Duyệt 2 lượt: lượt 1 tìm max, lượt 2 ghi mọi sản phẩm có giá == max. Đề không nói format ghi → ghi cùng format với file đọc vào, và nói rõ trong bài.</li>
<li><b>Trường hợp biên:</b> mở file thất bại, n = 0, giá lớn bị in dạng ${K`1.5e+07`} (dùng ${K`fixed`}).</li>
</ol>
<p>Visualizer từng lệnh đọc ở bài <a href="#/textfile">File văn bản</a>:</p>
${W('fs-products')}
${sol('Lời giải câu 1', C`
struct Product {
    char code[20];
    char name[100];
    char category[50];
    double price;
    int quantity;
};

int readProducts(const char* infile, Product products[], int maxSize) {
    ifstream fin(infile);
    if (!fin.is_open()) {
        return 0;
    }
    int n = 0;
    while (n < maxSize && fin.getline(products[n].code, 20, '|')) {
        fin.getline(products[n].name, 100, '|');
        fin.getline(products[n].category, 50, '|');
        fin >> products[n].price;
        fin.ignore();                 // bỏ dấu '|'
        fin >> products[n].quantity;
        fin.ignore(1000, '\n');       // bỏ ký tự xuống dòng
        n++;
    }
    fin.close();
    return n;
}

void saveHighestProducts(const char* outfile, Product products[], int n) {
    ofstream fout(outfile);
    if (!fout.is_open() || n <= 0) {
        return;
    }
    fout << fixed;
    fout.precision(2);
    double maxPrice = products[0].price;
    for (int i = 1; i < n; i++) {
        if (products[i].price > maxPrice) {
            maxPrice = products[i].price;
        }
    }
    for (int i = 0; i < n; i++) {
        if (products[i].price == maxPrice) {
            fout << products[i].code << "|" << products[i].name << "|"
                 << products[i].category << "|" << products[i].price << "|"
                 << products[i].quantity << endl;
        }
    }
    fout.close();
}`)}
${note('Chạy thử', R`File có 4 dòng (P01 Bút bi 5000, P02 Laptop Dell 15000000, P03 Chuột 250000, P04 Laptop HP 15000000) → ${K`readProducts`} trả về 4; file kết quả có 2 dòng: ${K`P02|Laptop Dell|Dien tu|15000000.00|5`} và ${K`P04|Laptop HP|Dien tu|15000000.00|2`}.`)}

${H2('c2', 'Câu 2 (15 điểm) — mảng con trỏ chuỗi')}
<div class="problem">
${CN`const char* mypointers[] = {"Hello World", "C++", "FITUS", "Final Exam"};`}
<p><b>a. (5đ)</b> Phép gán ${K`mypointers[0] = mypointers[1];`} có hợp lệ không? Giải thích.</p>
<p><b>b. (5đ)</b> Phép gán ${K`mypointers[0][0] = 'h';`} có hợp lệ không? Giải thích.</p>
<p><b>c. (5đ)</b> Cho biết kết quả in ra màn hình của đoạn mã (sắp xếp theo strlen, xem bên dưới).</p>
</div>
<ol class="steps">
<li><b>Đọc kiểu từ phải sang trái:</b> ${K`mypointers`} là mảng 4 phần tử, mỗi phần tử là ${K`const char*`} = con trỏ tới ký tự <b>hằng</b>. Bản thân con trỏ không hằng (không có ${K`const`} sau dấu ${K`*`}).</li>
<li>a: gán con trỏ cho con trỏ → đổi chỗ con trỏ trỏ tới, được phép.</li>
<li>b: ${K`mypointers[0][0]`} là ký tự kiểu ${K`const char`} → không được sửa.</li>
<li>c: lập bảng theo từng lượt i, chỉ đổi chỗ <b>con trỏ</b>, chuỗi không di chuyển.</li>
</ol>
${sol('Lời giải câu 2a, 2b', R`<p><b>a. Hợp lệ.</b> ${K`mypointers[0]`} có kiểu ${K`const char*`}: ${K`const`} chỉ áp dụng cho ký tự được trỏ tới, còn con trỏ thì gán lại được. Sau phép gán, ${K`mypointers[0]`} và ${K`mypointers[1]`} cùng trỏ tới chuỗi "C++" (chuỗi "Hello World" vẫn còn trong bộ nhớ nhưng không còn con trỏ nào trỏ tới). Không có chuỗi nào bị sao chép.</p>
<p><b>b. Không hợp lệ (lỗi biên dịch).</b> ${K`mypointers[0][0]`} có kiểu ${K`const char`}, gán vào nó là sửa một đối tượng hằng → trình biên dịch báo lỗi "assignment of read-only location". Thêm nữa, "Hello World" là chuỗi hằng (string literal) nằm trong vùng nhớ chỉ đọc; dù có ép kiểu bỏ const thì việc sửa vẫn là hành vi không xác định (thường crash).</p>
<p>Muốn sửa được: dùng mảng ký tự ${K`char s[] = "Hello World"; s[0] = 'h';`} (mảng là bản sao trên stack).</p>`)}
${predict('Câu 2c: kết quả in ra?', S`const char* mypointers[] = {"Hello World", "C++", "FITUS", "Final Exam"};
for (int i = 0; i < 4; i++) {
    for (int j = i; j < 4; j++) {
        if (strlen(mypointers[i]) < strlen(mypointers[j])) {
            const char* tmp = mypointers[i];
            mypointers[i] = mypointers[j];
            mypointers[j] = tmp;
        }
    }
}
for (int i = 0; i < 4; i++)
    cout << mypointers[i] << endl;`, 'Hello World\nFinal Exam\nFITUS\nC++', 'Độ dài: Hello World = 11, C++ = 3, FITUS = 5, Final Exam = 10. Đây là selection sort giảm dần theo độ dài. i = 0: không có chuỗi nào dài hơn 11 → giữ. i = 1: so "C++" (3) với FITUS (5) → đổi; rồi FITUS (5) với Final Exam (10) → đổi. Sau i = 1: [Hello World, Final Exam, C++, FITUS]. i = 2: C++ (3) &lt; FITUS (5) → đổi. Kết quả giảm dần theo độ dài.')}
${tip('Cách trình bày câu demo', 'Kẻ bảng: cột i, j, so sánh độ dài, có đổi không, trạng thái mảng sau bước. Giám khảo chấm cả lập luận, không chỉ đáp án cuối.')}

${H2('c3', 'Câu 3 (25 điểm) — hotspot và ma trận con lớn nhất')}
<div class="problem">
<p>Cho ma trận số nguyên A kích thước nRow × nCol. Ô (i, j) là <b>hotspot</b> nếu không nằm trên biên và có giá trị lớn hơn bốn ô kề trên, dưới, trái, phải.</p>
<p><b>a. (15đ)</b> Viết hàm đếm số hotspot.</p>
${CN`int countHotspots(const int A[][MAXCOL], int nRow, int nCol);`}
<p><b>b. (10đ)</b> Viết hàm tìm ma trận con hình chữ nhật có tổng lớn nhất. r1, c1 là chỉ số hàng, cột của góc trái trên; r2, c2 là góc phải dưới.</p>
${CN`int maxSubmatrixSum(const int A[][MAXCOL], int nRow, int nCol, int &r1, int &c1, int &r2, int &c2);`}
</div>
<ol class="steps">
<li>a: "không nằm trên biên" → i chạy từ 1 đến nRow - 2, j từ 1 đến nCol - 2. Vì vậy không bao giờ truy cập ngoài ma trận khi xét 4 ô kề. "Lớn hơn" là so sánh nghiêm ngặt ${K`>`}.</li>
<li>b: ma trận con xác định bởi 4 số (top, left, bottom, right). Cách đơn giản nhất: 4 vòng lặp chọn góc + 2 vòng tính tổng = O(n⁶), đúng nhưng chậm. Tốt hơn: <b>tổng tiền tố 2 chiều</b> để tính tổng mỗi hình chữ nhật trong O(1) → O(n⁴).</li>
<li>Khởi tạo ${K`best = A[0][0]`} (không phải 0) để đúng khi toàn số âm. Hàm trả về tổng, 4 tọa độ trả qua tham chiếu.</li>
</ol>
${W('hotspot')}
${W('maxsub')}
${sol('Lời giải câu 3', C`
int countHotspots(const int A[][MAXCOL], int nRow, int nCol) {
    int count = 0;
    for (int i = 1; i < nRow - 1; i++) {
        for (int j = 1; j < nCol - 1; j++) {
            if (A[i][j] > A[i - 1][j] && A[i][j] > A[i + 1][j] &&
                A[i][j] > A[i][j - 1] && A[i][j] > A[i][j + 1]) {
                count++;
            }
        }
    }
    return count;
}

// P[i][j] = tổng các phần tử A[0..i-1][0..j-1]
// Tổng (r1..r2, c1..c2) = P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]
int maxSubmatrixSum(const int A[][MAXCOL], int nRow, int nCol,
                    int &r1, int &c1, int &r2, int &c2) {
    static int P[MAXCOL + 1][MAXCOL + 1];   // static để không tràn stack
    for (int i = 0; i <= nRow; i++) {
        for (int j = 0; j <= nCol; j++) {
            if (i == 0 || j == 0) {
                P[i][j] = 0;
            } else {
                P[i][j] = A[i - 1][j - 1] + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];
            }
        }
    }
    int best = A[0][0];
    r1 = c1 = r2 = c2 = 0;
    for (int top = 0; top < nRow; top++) {
        for (int left = 0; left < nCol; left++) {
            for (int bottom = top; bottom < nRow; bottom++) {
                for (int right = left; right < nCol; right++) {
                    int sum = P[bottom + 1][right + 1] - P[top][right + 1]
                            - P[bottom + 1][left] + P[top][left];
                    if (sum > best) {
                        best = sum;
                        r1 = top; c1 = left; r2 = bottom; c2 = right;
                    }
                }
            }
        }
    }
    return best;
}`)}
${note('Nếu không nhớ tổng tiền tố', R`Viết bản 6 vòng lặp (chọn 4 góc, cộng trực tiếp) vẫn đúng và được điểm phần lớn. Một cách trung gian dễ nhớ: tổng tiền tố theo <b>từng hàng</b> ${K`rowSum[i][j] = A[i][0] + ... + A[i][j-1]`}, rồi tổng hình chữ nhật = cộng ${K`rowSum[i][right+1] - rowSum[i][left]`} qua các hàng → O(n⁵).`)}

${H2('c4', 'Câu 4 (20 điểm) — DSLK')}
<div class="problem">
${CN`
struct Node {
    int data;
    Node* pNext;
};
struct List {
    Node* pHead;
};`}
<p><b>a. (10đ)</b> Viết hàm đếm số giá trị xuất hiện đúng một lần. ${K`int countUniqueCode(List mylist);`}</p>
<p><b>b. (10đ)</b> Viết hàm xoá tất cả các node chứa số nguyên tố. ${K`void removePrime(List& mylist);`}</p>
</div>
<ol class="steps">
<li>a: với mỗi node p, duyệt lại cả danh sách đếm số node có cùng data. Đếm p nếu tần số đúng bằng 1. (List truyền tham trị cũng được vì chỉ đọc.)</li>
<li>b: tách hàm phụ ${K`isPrime`} (nhớ x &lt; 2 không là nguyên tố). Xoá node đầu bằng vòng ${K`while`} (vì có thể nhiều node đầu liên tiếp là số nguyên tố), sau đó xét node đứng sau một con trỏ p. Xoá xong không dời p.</li>
<li>Test: danh sách rỗng; toàn số nguyên tố (2 3 5 → rỗng); số nguyên tố liền nhau ở giữa (4 7 11 6); số nguyên tố ở cuối.</li>
</ol>
${W('ll-unique')}
${W('ll-prime')}
${sol('Lời giải câu 4', C`
int countUniqueCode(List mylist) {
    int count = 0;
    for (Node* p = mylist.pHead; p != nullptr; p = p->pNext) {
        int freq = 0;
        for (Node* q = mylist.pHead; q != nullptr; q = q->pNext) {
            if (q->data == p->data) {
                freq++;
            }
        }
        if (freq == 1) {
            count++;
        }
    }
    return count;
}

bool isPrime(int x) {
    if (x < 2) {
        return false;
    }
    for (int i = 2; i * i <= x; i++) {
        if (x % i == 0) {
            return false;
        }
    }
    return true;
}

void removePrime(List& mylist) {
    while (mylist.pHead != nullptr && isPrime(mylist.pHead->data)) {
        Node* del = mylist.pHead;
        mylist.pHead = mylist.pHead->pNext;
        delete del;
    }
    if (mylist.pHead == nullptr) {
        return;
    }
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
}`)}
${note('Chạy thử', R`Danh sách 4 7 4 9 2 9 10 3: ${K`countUniqueCode`} = 4 (7, 2, 10, 3); sau ${K`removePrime`} còn 4 4 9 9 10. Danh sách 2 3 5 4 7 11 6 13 → còn 4 6.`)}

${H2('c5', 'Câu 5 (20 điểm) — mảng 1 chiều')}
<div class="problem">
<p><b>a. (10đ)</b> Viết hàm đếm số giá trị phân biệt xuất hiện đúng k lần.</p>
${CN`int countCodesAppearKTimes(const int arr[], int n, int k);`}
<p><b>b. (10đ)</b> Cho mảng số nguyên a. Nối các phần tử của mảng thành một số n. Tách n từ trái sang phải: nếu 2 chữ số tạo thành số trong [1; 26] thì tách 2 chữ số, ngược lại tách 1 chữ số. Quy ước 1 → a, 2 → b, ..., 26 → z. Lưu kết quả vào mảng ${K`char results[]`}.</p>
${CN`int decode(const int a[], int n, char results[]);`}
</div>
<ol class="steps">
<li>a: "giá trị phân biệt" → mỗi giá trị chỉ được đếm 1 lần dù xuất hiện nhiều lần. Kỹ thuật: chỉ xử lý arr[i] nếu nó chưa xuất hiện ở vị trí trước i; khi đó đếm tần số từ i tới cuối.</li>
<li>b: bước 1 — nối các số thành chuỗi chữ số (${K`to_string`} trong ${K`<string>`}, hoặc tự tách chữ số từng số). Không nối thành số ${K`int`} vì có thể tràn (VD 1, 23, 45, 2, 6 → 1234526 vẫn vừa, nhưng mảng dài thì tràn).</li>
<li>Bước 2 — duyệt chuỗi bằng chỉ số i: nếu còn ít nhất 2 chữ số và chữ số đầu khác '0' và số 2 chữ số ∈ [1, 26] → lấy 2, i += 2; ngược lại lấy 1, i += 1. Thêm ${K`'\0'`} ở cuối, trả về số ký tự.</li>
<li>Chỗ đề chưa rõ: chữ số 0 đứng một mình không ứng với chữ cái nào → bỏ qua (nêu rõ giả định trong bài làm). "07" không tính là 7 hai chữ số.</li>
</ol>
${W('freqk')}
${W('decode')}
${sol('Lời giải câu 5', C`
int countCodesAppearKTimes(const int arr[], int n, int k) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        bool seenBefore = false;        // arr[i] đã xuất hiện ở trước chưa?
        for (int j = 0; j < i; j++) {
            if (arr[j] == arr[i]) {
                seenBefore = true;
                break;
            }
        }
        if (seenBefore) {
            continue;
        }
        int freq = 0;
        for (int j = i; j < n; j++) {
            if (arr[j] == arr[i]) {
                freq++;
            }
        }
        if (freq == k) {
            count++;
        }
    }
    return count;
}

int decode(const int a[], int n, char results[]) {
    string digits = "";
    for (int i = 0; i < n; i++) {
        digits += to_string(a[i]);
    }
    int len = digits.length();
    int count = 0;
    int i = 0;
    while (i < len) {
        int one = digits[i] - '0';
        if (i + 1 < len && digits[i] != '0') {
            int two = one * 10 + (digits[i + 1] - '0');
            if (two >= 1 && two <= 26) {
                results[count++] = 'a' + two - 1;
                i += 2;
                continue;
            }
        }
        if (one >= 1) {                 // chữ số 0 đứng một mình: bỏ qua
            results[count++] = 'a' + one - 1;
        }
        i++;
    }
    results[count] = '\0';
    return count;
}`)}
${note('Chạy thử', R`{1, 2, 2, 3, 3, 3, 4, 4, 5}: k = 2 → 2 (giá trị 2 và 4); k = 1 → 2 (1 và 5). decode({1, 23, 45, 2, 6}): "1234526" → 12 | 3 | 4 | 5 | 26 → "lcdez", trả về 5.`)}

${H2('learn', 'Rút ra gì cho đề năm nay')}
<ul>
<li>Đề TCTA <b>gần như toàn viết code</b>, có prototype sẵn. Phần "giải thích" (câu 2a, 2b) và "cho biết kết quả" (2c) chiếm 15 điểm. Đề năm nay theo thông báo có thêm dạng tìm lỗi → luyện ở trang <a href="#/bughunt">Tìm và sửa lỗi</a>.</li>
<li>Câu 1 luôn là <b>file văn bản + struct</b>: thuộc lòng mẫu getline / >> / ignore.</li>
<li>Ma trận và mảng 1 chiều: đề thích "đếm thoả điều kiện", "tìm max", "đếm tần số", và một câu thuật toán có ý tưởng (ma trận con, decode).</li>
<li>DSLK: luôn có một hàm <b>xoá theo điều kiện</b>. Cẩn thận node đầu và các node liên tiếp.</li>
<li>Viết hàm phụ (${K`isPrime`}, ${K`createNode`}...) khi cần, đặt tên theo convention: camelCase, bool dạng câu hỏi.</li>
</ul>
`
});
