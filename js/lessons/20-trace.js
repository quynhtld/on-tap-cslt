'use strict';

lesson({
  id: 'trace', group: 'Luyện tập', title: 'Luyện đọc output (demo thuật toán)',
  lead: 'Tự lập bảng trace trên giấy trước, gõ output vào ô, rồi bấm Kiểm tra. Mọi đáp án ở đây đã được chạy thật bằng g++. Các câu có ★ là câu lấy từ đề.',
  html: () => R`
${note('Phương pháp', R`<ol><li>Vẽ ô nhớ cho mỗi biến (ghi địa chỉ giả định nếu có con trỏ: 0x100, 0x104...).</li><li>Mỗi lệnh gán: gạch giá trị cũ, ghi giá trị mới.</li><li>Gọi hàm: vẽ khung mới. Tham trị = ô mới copy giá trị; tham chiếu = mũi tên tới ô cũ.</li><li>Ghi output ngay khi gặp ${K`cout`}, để ý ${K`endl`} và dấu cách.</li></ol>Các câu ★ có visualizer từng bước ở bài <a href="#/pointer">Con trỏ</a> và <a href="#/function">Hàm</a>.`)}

<h2>Mức 1: biểu thức, vòng lặp</h2>
${predict('1. Vòng lặp và chia nguyên', S`int s = 0, i;
for (i = 1; i < 20; i *= 3)
    s += i / 2;
cout << s << " " << i << endl;`, '5 27', 'i = 1, 3, 9 (lần sau i = 27 ≥ 20 thì dừng). s = 1/2 + 3/2 + 9/2 = 0 + 1 + 4 = 5 (chia nguyên). Sau vòng lặp i = 27.')}
${predict('2. ★ while(--x) và while(y--) (Làng Code 2a)', S`int x = 3, y = 3, m = 0, n = 0;
while (--x) m++;
while (y--) n++;
cout << x << " " << m << endl;
cout << y << " " << n << endl;`, '0 2\n-1 3', '')}
${predict('3. switch thiếu break', S`int k = 2, r = 0;
for (int t = 0; t < 3; t++) {
    switch (k + t) {
        case 2: r += 1;
        case 3: r += 10; break;
        case 4: r += 100;
        default: r += 1000;
    }
}
cout << r << endl;`, '1121', 't = 0: k+t = 2 → +1, rơi xuống +10, break (r = 11). t = 1: 3 → +10 (21). t = 2: 4 → +100, rơi xuống default +1000 (1121).')}
${predict('4. Vòng lặp lồng + break', S`int count = 0;
for (int i = 1; i <= 4; i++) {
    for (int j = 1; j <= 4; j++) {
        if (j > i) break;
        if ((i + j) % 2 == 0) continue;
        count++;
    }
}
cout << count << endl;`, '4', 'Chỉ xét j ≤ i (break khi j > i), đếm cặp có i + j lẻ: (2,1), (3,2), (4,1), (4,3) → 4.')}

<h2>Mức 2: hàm, mảng, chuỗi</h2>
${predict('5. Tham trị vs tham chiếu', S`#include <iostream>
using namespace std;
int f(int a, int &b) {
    a = a * 2;
    b = b + a;
    return a + b;
}
int main() {
    int x = 3, y = 4;
    int z = f(x, y);
    int w = f(y, x);
    cout << x << " " << y << " " << z << " " << w << endl;
    return 0;
}`, '23 10 16 43', 'Lần 1: a = 6, y = 4 + 6 = 10, z = 16. Lần 2: f(y, x): a = 20, x = 3 + 20 = 23, w = 43.')}
${predict('6. Đệ quy', S`#include <iostream>
using namespace std;
int g(int n) {
    if (n <= 0) return 0;
    if (n % 2 == 0) return n + g(n - 1);
    return g(n - 2);
}
int main() {
    cout << g(6) << " " << g(5) << endl;
    return 0;
}`, '6 0', 'g(6) = 6 + g(5); g(5) = g(3) = g(1) = g(-1) = 0. Vậy g(6) = 6.')}
${predict('7. Mảng và chỉ số tăng', S`int a[6] = {5, 3, 1, 0, 2, 4};
int i = 0, steps = 0;
while (a[i] != 3 && steps < 10) {
    i = a[i];
    steps++;
}
cout << i << " " << steps << endl;`, '1 4', 'i đi theo giá trị trong mảng: 0 → a[0] = 5 → a[5] = 4 → a[4] = 2 → a[2] = 1; a[1] = 3 thì dừng. 4 bước, i = 1.')}
${predict('8. ★ Mảng con trỏ chuỗi (TCTA 2c)', S`const char* mypointers[] = {"Hello World", "C++", "FITUS", "Final Exam"};
for (int i = 0; i < 4; i++)
    for (int j = i; j < 4; j++)
        if (strlen(mypointers[i]) < strlen(mypointers[j])) {
            const char* tmp = mypointers[i];
            mypointers[i] = mypointers[j];
            mypointers[j] = tmp;
        }
for (int i = 0; i < 4; i++)
    cout << mypointers[i] << endl;`, 'Hello World\nFinal Exam\nFITUS\nC++', 'Sắp xếp giảm dần theo độ dài.')}
${predict('9. Chuỗi C', S`char s[] = "programming";
int cnt = 0;
for (int i = 0; s[i] != '\0'; i++)
    if (s[i] == 'm' || s[i] == 'g') {
        s[i] = s[i] - 32;
        cnt++;
    }
cout << s << " " << cnt << " " << s + 7 << endl;`, 'proGraMMinG 4 MinG', "Đổi 'g', 'm' thành hoa (trừ 32). s + 7 là chuỗi bắt đầu từ ký tự thứ 7.")}

<h2>Mức 3: con trỏ (dạng đề hay ra nhất)</h2>
${predict('10. ★ change(int* p, int &q, int **r) (Đề 1 senior)', S`#include <iostream>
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
}`, '36 61', 'Xem từng bước ở bài <a href="#/pointer">Con trỏ</a>.')}
${predict('11. ★ process(int *p, int a[], int n) (Đề 2 senior)', S`#include <iostream>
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
}`, '2 5 3 6 3', '')}
${predict('12. ★ Con trỏ 3 cấp (Làng Code 2b) — ghi 6 dòng', S`int a[5] = {10, 20, 30, 40, 50};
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
cout << **pp + *(*pp + 1) << endl;`, '40\n32\n20\n22\n3\n72', '')}
${predict('13. Con trỏ chạy trên chuỗi', S`char s[] = "ABCDE";
char *p = s, *q = s + 4;
while (p < q) {
    char t = *p;
    *p++ = *q;
    *q-- = t;
}
cout << s << " " << (p - s) << " " << *p << endl;`, 'EDCBA 2 C', 'Đảo chuỗi bằng 2 con trỏ. Sau 2 lần hoán đổi p = s + 2 = q nên dừng; *p = s[2] = C.')}
${predict('14. Con trỏ + struct + DSLK', S`#include <iostream>
using namespace std;
struct Node { int data; Node* pNext; };
int main() {
    Node n3 = {3, nullptr}, n2 = {2, &n3}, n1 = {1, &n2};
    Node* p = &n1;
    p->pNext->data += p->data;
    p = p->pNext;
    p->pNext->data *= p->data;
    Node** pp = &p;
    (*pp) = (*pp)->pNext;
    cout << n1.data << " " << n2.data << " " << n3.data << " " << p->data << endl;
    return 0;
}`, '1 3 9 9', 'n2 = 2 + 1 = 3. p sang n2, n3 = 3 * 3 = 9. *pp là p → p sang n3.')}
${predict('15. Mảng động, tham chiếu tới con trỏ', S`#include <iostream>
using namespace std;
void grow(int*& a, int& n) {
    int* b = new int[n * 2];
    for (int i = 0; i < n; i++) {
        b[i] = a[i];
        b[i + n] = a[i] * 10;
    }
    delete[] a;
    a = b;
    n *= 2;
}
int main() {
    int n = 2;
    int* a = new int[n];
    a[0] = 1; a[1] = 2;
    grow(a, n);
    grow(a, n);
    for (int i = 0; i < n; i++) cout << a[i] << " ";
    cout << endl;
    delete[] a;
    return 0;
}`, '1 2 10 20 10 20 100 200', 'Lần 1: [1 2 10 20]. Lần 2: giữ nguyên 4 số, nối thêm 4 số nhân 10.')}
`
});
