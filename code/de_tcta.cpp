// Loi giai de TCTA (cuoi ky CSLT) - da compile & test bang g++ -std=c++17 -Wall
#include <iostream>
#include <fstream>
#include <string>
#include <cstring>
#include <cmath>
using namespace std;

const int MAXCOL = 100;

// ======================= CAU 1 =======================
// a) struct Product
struct Product {
    char code[20];
    char name[100];
    char category[50];
    double price;
    int quantity;
};

// b) Doc toan bo san pham tu file, tra ve so san pham doc duoc
// Moi dong: <Ma>|<Ten>|<Danh muc>|<Gia>|<So luong>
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
        fin.ignore();                 // bo dau '|'
        fin >> products[n].quantity;
        fin.ignore(1000, '\n');       // bo phan con lai cua dong (ky tu '\n')
        n++;
    }
    fin.close();
    return n;
}

// c) Tim cac san pham co gia cao nhat va ghi ra file (co the co nhieu san pham cung gia max)
void saveHighestProducts(const char* outfile, Product products[], int n) {
    ofstream fout(outfile);
    if (!fout.is_open() || n <= 0) {
        return;
    }
    fout << fixed;          // in so thuc dang thuong (khong bi 1.5e+07)
    fout.precision(2);      // 2 chu so thap phan (khong can <iomanip>)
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
}

// ======================= CAU 3 =======================
// a) Dem so hotspot: o khong nam tren bien va lon hon 4 o ke tren/duoi/trai/phai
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

// b) Ma tran con co tong lon nhat. Dung mang tong tien to 2 chieu:
// P[i][j] = tong cac phan tu A[0..i-1][0..j-1]
// Tong(r1..r2, c1..c2) = P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]
int maxSubmatrixSum(const int A[][MAXCOL], int nRow, int nCol,
                    int &r1, int &c1, int &r2, int &c2) {
    static int P[MAXCOL + 1][MAXCOL + 1];   // static: tranh tran stack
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
}

// ======================= CAU 4 =======================
struct Node {
    int data;
    Node* pNext;
};
struct List {
    Node* pHead;
};

// a) Dem so gia tri xuat hien dung mot lan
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

// b) Xoa tat ca node chua so nguyen to
void removePrime(List& mylist) {
    // 1) Xoa cac node dau con la so nguyen to (pHead thay doi)
    while (mylist.pHead != nullptr && isPrime(mylist.pHead->data)) {
        Node* del = mylist.pHead;
        mylist.pHead = mylist.pHead->pNext;
        delete del;
    }
    if (mylist.pHead == nullptr) {
        return;
    }
    // 2) pHead chac chan khong phai so nguyen to -> xet node phia sau p
    Node* p = mylist.pHead;
    while (p->pNext != nullptr) {
        if (isPrime(p->pNext->data)) {
            Node* del = p->pNext;
            p->pNext = del->pNext;
            delete del;           // KHONG di chuyen p: node moi sau p co the cung la so nguyen to
        } else {
            p = p->pNext;
        }
    }
}

// ======================= CAU 5 =======================
// a) Dem so gia tri phan biet xuat hien dung k lan
int countCodesAppearKTimes(const int arr[], int n, int k) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        // chi xet arr[i] o lan xuat hien DAU TIEN de khong dem trung
        bool seenBefore = false;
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

// b) Noi cac phan tu thanh chuoi chu so, tach tu trai sang phai (tham lam):
// neu 2 chu so tao thanh so trong [1;26] (chu so dau khac '0') thi lay 2, nguoc lai lay 1.
// Tra ve so ky tu trong results (results duoc ket thuc bang '\0').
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
        if (one >= 1) {                 // chu so 0 dung mot minh khong ung voi chu cai nao -> bo qua
            results[count++] = 'a' + one - 1;
        }
        i++;
    }
    results[count] = '\0';
    return count;
}

// ======================= TEST =======================
Node* makeNode(int x) {
    Node* p = new Node;
    p->data = x;
    p->pNext = nullptr;
    return p;
}
List makeList(const int a[], int n) {
    List l;
    l.pHead = nullptr;
    Node* tail = nullptr;
    for (int i = 0; i < n; i++) {
        Node* p = makeNode(a[i]);
        if (l.pHead == nullptr) {
            l.pHead = p;
        } else {
            tail->pNext = p;
        }
        tail = p;
    }
    return l;
}
void printList(List l) {
    for (Node* p = l.pHead; p != nullptr; p = p->pNext) {
        cout << p->data << " ";
    }
    cout << endl;
}

int main() {
    // Cau 1
    {
        ofstream f("products.txt");
        f << "P01|But bi|Van phong pham|5000|100\n";
        f << "P02|Laptop Dell|Dien tu|15000000|5\n";
        f << "P03|Chuot|Dien tu|250000|30\n";
        f << "P04|Laptop HP|Dien tu|15000000|2\n";
        f.close();
        Product ps[100];
        int n = readProducts("products.txt", ps, 100);
        cout << "Cau1 n=" << n << " | " << ps[1].name << " | " << ps[3].price << " | " << ps[3].quantity << endl;
        saveHighestProducts("highest.txt", ps, n);
        ifstream g("highest.txt");
        string line;
        while (getline(g, line)) {
            cout << "  " << line << endl;
        }
    }
    // Cau 2
    {
        const char* mypointers[] = {"Hello World", "C++", "FITUS", "Final Exam"};
        mypointers[0] = mypointers[1];   // hop le
        cout << "Cau2a: " << mypointers[0] << endl;
        const char* mp[] = {"Hello World", "C++", "FITUS", "Final Exam"};
        for (int i = 0; i < 4; i++) {
            for (int j = i; j < 4; j++) {
                if (strlen(mp[i]) < strlen(mp[j])) {
                    const char* tmp = mp[i];
                    mp[i] = mp[j];
                    mp[j] = tmp;
                }
            }
        }
        cout << "Cau2c:" << endl;
        for (int i = 0; i < 4; i++) {
            cout << mp[i] << endl;
        }
    }
    // Cau 3
    {
        int A[MAXCOL][MAXCOL] = {
            {1, 2, 3, 4},
            {5, 9, 1, 6},
            {2, 1, 8, 0},
            {3, 4, 2, 1}};
        cout << "Cau3a hotspots=" << countHotspots(A, 4, 4) << endl;
        int B[MAXCOL][MAXCOL] = {
            {1, -2, -1, 4},
            {-8, 3, 4, 2},
            {3, 8, 10, -8},
            {-4, -1, 1, 7}};
        int r1, c1, r2, c2;
        int s = maxSubmatrixSum(B, 4, 4, r1, c1, r2, c2);
        int brute = -1000000;
        for (int a1 = 0; a1 < 4; a1++) for (int b1 = 0; b1 < 4; b1++) for (int a2 = a1; a2 < 4; a2++) for (int b2 = b1; b2 < 4; b2++) {
            int t = 0;
            for (int x = a1; x <= a2; x++) for (int y = b1; y <= b2; y++) t += B[x][y];
            if (t > brute) brute = t;
        }
        cout << "brute=" << brute << endl;
        cout << "Cau3b sum=" << s << " (" << r1 << "," << c1 << ")-(" << r2 << "," << c2 << ")" << endl;
    }
    // Cau 4
    {
        int a[] = {4, 7, 4, 9, 2, 9, 10, 3};
        List l = makeList(a, 8);
        cout << "Cau4a unique=" << countUniqueCode(l) << endl;
        removePrime(l);
        cout << "Cau4b: ";
        printList(l);
        int b[] = {2, 3, 5, 4, 7, 11, 6, 13};
        List l2 = makeList(b, 8);
        removePrime(l2);
        cout << "Cau4b(2): ";
        printList(l2);
    }
    // Cau 5
    {
        int a[] = {1, 2, 2, 3, 3, 3, 4, 4, 5};
        cout << "Cau5a k=2 -> " << countCodesAppearKTimes(a, 9, 2) << ", k=1 -> "
             << countCodesAppearKTimes(a, 9, 1) << endl;
        int d[] = {1, 23, 45, 2, 6};
        char res[100];
        int c = decode(d, 5, res);
        cout << "Cau5b " << c << " " << res << endl;   // "1234526" -> 12 3 4 5 26 -> l c d e z
        int d2[] = {3, 0, 1};
        c = decode(d2, 3, res);
        cout << "Cau5b(2) " << c << " " << res << endl; // "301": 30>26 -> lay 3; "01" bat dau bang 0 -> lay 0 (bo qua); 1 -> "ca"
    }
    return 0;
}
