// Loi giai cac de tham khao (De1, De2, Lang Code Thu Cong, Record of Ragnarok)
// Da compile & test bang g++ -std=c++17 -Wall. Moi de dat trong 1 namespace de khong trung ten.
#include <iostream>
#include <fstream>
#include <string>
#include <cstring>
#include <cmath>
using namespace std;

// =====================================================================
namespace de1 {
// Cau 2: max cua moi cua so truot kich thuoc k (cach de hieu: O(n*k))
void maxSlidingWindow(int nums[], int n, int k, int result[]) {
    for (int i = 0; i + k <= n; i++) {
        int mx = nums[i];
        for (int j = i + 1; j < i + k; j++) {
            if (nums[j] > mx) {
                mx = nums[j];
            }
        }
        result[i] = mx;
    }
}

// Cau 3: ma tran con vuong lon nhat la ma phuong
bool isMagic(int **a, int r, int c, int size) {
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
}

// Cau 4: cong 2 so luu nguoc tren DSLK
struct Node {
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
}

// Cau 5: students.txt  Ten|Lop|MSSV|GPA|DRL
struct Student {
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
}
// Cau 6.1: file nhi phan chi gom cac ban ghi Student lien tiep
int readStudentsBin(Student a[], const char* filename) {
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
}
}  // namespace de1

// =====================================================================
namespace de2 {
// Cau 1.1: kim tu thap rong chieu cao h
void hollowPyramid(int h) {
    for (int i = 1; i <= h; i++) {
        for (int s = 0; s < h - i; s++) cout << ' ';
        for (int j = 1; j <= 2 * i - 1; j++) {
            if (j == 1 || j == 2 * i - 1 || i == h) cout << '*';
            else cout << ' ';
        }
        cout << endl;
    }
}

// Cau 2: mang con co tong lon thu k
int* kthLargestSubarray(int a[], int n, int k, int &subSize) {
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
}

// Cau 4: phan hoach DSLK quanh x, giu thu tu tuong doi
struct Node {
    int data;
    Node* next;
};
Node* partitionList(Node* head, int x) {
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
}

// Cau 5: bill.txt  Ten|so luong|don gia
struct Item {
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
}

// Cau 6.2: CaPheMuoi -> ca phe muoi
void camelToNormal(char s[]) {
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
}
}  // namespace de2

// =====================================================================
namespace langcode {
// Cau 1b: tong so loi phai sua (loi "le" duoc cong don giong bai doi vo chai)
int countFixes(int n, int k) {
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
}

// Cau 3: removeAll da sua 4 loi
struct Node {
    int data;
    Node* pNext;
};
void removeAll(Node*& pHead, int x) {          // loi 1: phai truyen tham chieu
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
}

// Cau 4
void destroyMatrix(int**& a, int m) {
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
}

// Cau 5: VILLAGE.bin
struct Customer {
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
}

// Cau 6
void appendNode(Node*& head, Node*& tail, int x) {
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
}
}  // namespace langcode

// =====================================================================
namespace ragnarok {
const int MAX = 100;

// Cau 1b: tru dan -> n chi giam, khong bao gio tran so
int countRows(int n, int& rest) {
    int rows = 0;
    while (n >= rows + 1) {
        rows++;
        n -= rows;
    }
    rest = n;
    return rows;
}

// Cau 3: removeNegative da sua 4 loi
void removeNegative(int*& a, int& n) {         // loi 1: int*& de main nhan mang moi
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
}

// Cau 4
void findThor(char a[][MAX], int m, int n, int& x, int& y) {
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
}

// Cau 5: FIGHTERS.bin
struct Fighter {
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
}

// Cau 6
struct Warrior {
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
}

// Cau 7: tron 2 DSLK khong giam -> tang ngat, dung lai node
struct Node {
    int data;
    Node* pNext;
};
Node* mergeUnique(Node*& pA, Node*& pB) {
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
}
}  // namespace ragnarok

// =====================================================================
// TEST
template <class N>
N* build(const int a[], int n) {
    N *h = nullptr, *t = nullptr;
    for (int i = 0; i < n; i++) {
        N* p = new N;
        p->data = a[i];
        if (!h) h = p; else t->next = p;
        t = p;
        t->next = nullptr;
    }
    return h;
}
template <class N>
N* buildP(const int a[], int n) {
    N *h = nullptr, *t = nullptr;
    for (int i = 0; i < n; i++) {
        N* p = new N;
        p->data = a[i];
        p->pNext = nullptr;
        if (!h) h = p; else t->pNext = p;
        t = p;
    }
    return h;
}

int main() {
    cout << "=== De1 ===" << endl;
    {
        int nums[] = {1, 3, -1, -3, 5, 3, 6, 7}, res[8];
        de1::maxSlidingWindow(nums, 8, 3, res);
        for (int i = 0; i < 6; i++) cout << res[i] << " ";
        cout << endl;
        int data[4][5] = {{7, 1, 4, 5, 6}, {2, 5, 1, 6, 4}, {1, 5, 4, 3, 2}, {1, 2, 7, 3, 4}};
        int** a = new int*[4];
        for (int i = 0; i < 4; i++) { a[i] = new int[5]; for (int j = 0; j < 5; j++) a[i][j] = data[i][j]; }
        int size;
        int** r = de1::largestMagicSquare(a, 4, 5, size);
        cout << "magic size=" << size << " first row: " << r[0][0] << r[0][1] << r[0][2] << endl;
        int x1[] = {2, 4, 3}, x2[] = {5, 6, 4};
        de1::Node* s = de1::addTwoNumbers(build<de1::Node>(x1, 3), build<de1::Node>(x2, 3));
        for (; s; s = s->next) cout << s->data << " ";
        cout << endl;
        int y1[] = {9, 9}, y2[] = {1};
        s = de1::addTwoNumbers(build<de1::Node>(y1, 2), build<de1::Node>(y2, 1));
        for (; s; s = s->next) cout << s->data << " ";
        cout << endl;
        ofstream f("students.txt");
        f << "Nguyen Van A|CTT1|23120011|3.2|85\nTran Thi B|C05|22120031|3.8|90\nLe Hoang C|C02|23120088|2.9|75\n"
          << "Pham D|CTT1|23120002|3.8|90\nVo E|CTT1|23120001|3.8|90\n";
        f.close();
        static de1::Student st[100];
        int n = de1::readStudents(st, "students.txt");
        cout << "n=" << n << " " << st[1].name << "/" << st[1].gpa << "/" << st[1].drl << endl;
        de1::countGoodByClass(st, n);
        cout << "lowest: " << de1::findLowestDRL(st, n).name << endl;
        de1::sortAndSave(st, n, "ranking.txt");
        ifstream g("ranking.txt");
        string line;
        while (getline(g, line)) cout << "  " << line << endl;
        ofstream b1("students.bin", ios::binary);
        b1.write((char*)st, sizeof(de1::Student) * n);
        b1.close();
        ofstream b2("leaveSchool.bin", ios::binary);
        b2.write((char*)&st[0], sizeof(de1::Student));
        b2.close();
        de1::removeLeftStudents("students.bin", "leaveSchool.bin");
        cout << "after remove: " << de1::readStudentsBin(st, "students.bin") << " SV, dau: " << st[0].name << endl;
    }
    cout << "=== De2 ===" << endl;
    {
        de2::hollowPyramid(6);
        int a[] = {1, -2, 3}, sz;
        int* r = de2::kthLargestSubarray(a, 3, 2, sz);
        cout << "k=2: size " << sz << " -> ";
        for (int i = 0; i < sz; i++) cout << r[i] << " ";
        cout << endl;
        r = de2::kthLargestSubarray(a, 3, 7, sz);
        cout << "k=7: " << (r == nullptr) << " " << sz << endl;
        int b[] = {1, 4, 3, 2, 5, 2};
        de2::Node* h = de2::partitionList(build<de2::Node>(b, 6), 3);
        for (; h; h = h->next) cout << h->data << " ";
        cout << endl;
        ofstream f("bill.txt");
        f << "Capuchino|2|45000\nMatchaLatte|1|40000\nBacXiu|3|30000\nTraSua|2|35000\nCapuchino|1|45000\n";
        f.close();
        cout << "revenue=" << de2::totalRevenue("bill.txt") << endl;
        de2::Item items[100], g[100];
        int n = de2::readBill("bill.txt", items, 100);
        int m = de2::groupItems(items, n, g);
        de2::sortByRevenueDesc(g, m);
        for (int i = 0; i < m; i++) cout << "  " << g[i].name << ": " << g[i].qty << " ly, dt " << g[i].qty * g[i].price << endl;
        char s[100] = "CaPheMuoi";
        de2::camelToNormal(s);
        cout << "[" << s << "]" << endl;
    }
    cout << "=== Lang Code ===" << endl;
    {
        cout << "countFixes: " << langcode::countFixes(9, 3) << " " << langcode::countFixes(0, 3) << " "
             << langcode::countFixes(4, 5) << " " << langcode::countFixes(7, 2) << " "
             << langcode::countFixes(15, 4) << endl;
        int a[] = {7, 7, 3, 7, 5, 7};
        langcode::Node* h = buildP<langcode::Node>(a, 6);
        langcode::removeAll(h, 7);
        for (langcode::Node* p = h; p; p = p->pNext) cout << p->data << " ";
        cout << endl;
        int img[5][6] = {{0, 0, 0, 0, 0, 0}, {0, 0, 7, 0, 0, 0}, {0, 5, 0, 5, 0, 0}, {0, 0, 7, 0, 9, 0}, {0, 0, 0, 0, 0, 0}};
        int** m = new int*[5];
        for (int i = 0; i < 5; i++) { m[i] = new int[6]; for (int j = 0; j < 6; j++) m[i][j] = img[i][j]; }
        int nm, nn;
        int** c = langcode::crop(m, 5, 6, nm, nn);
        cout << "crop " << nm << "x" << nn << ": ";
        for (int i = 0; i < nm; i++) { for (int j = 0; j < nn; j++) cout << c[i][j]; cout << " "; }
        cout << endl;
        langcode::destroyMatrix(c, nm);
        langcode::destroyMatrix(m, 5);
        cout << "destroyed: " << (m == nullptr) << endl;
        // VILLAGE.bin: T11 Lan, T12 Binh, X11, T15 An, T13 Hoa, X12, X15, X13
        ofstream v("VILLAGE.bin", ios::binary);
        auto addT = [&](int id, const char* name) {
            char t = 'T'; unsigned char L = strlen(name); short sz = 8 + L;
            v.write(&t, 1); v.write((char*)&id, 4); v.write((char*)&L, 1); v.write(name, L); v.write((char*)&sz, 2);
        };
        auto addX = [&](int id) {
            char t = 'X'; short sz = 7;
            v.write(&t, 1); v.write((char*)&id, 4); v.write((char*)&sz, 2);
        };
        addT(11, "Lan"); addT(12, "Binh"); addX(11); addT(15, "An"); addT(13, "Hoa"); addX(12); addX(15); addX(13);
        v.close();
        cout << "tailDeletes=" << langcode::countTailDeletes("VILLAGE.bin") << endl;
        int n;
        langcode::Customer* cs = langcode::recover("VILLAGE.bin", n);
        cout << "recover n=" << n << ": ";
        for (int i = 0; i < n; i++) cout << cs[i].id << " " << cs[i].name << ", ";
        langcode::sortCustomers(cs, n);
        cout << " | sorted: ";
        for (int i = 0; i < n; i++) cout << cs[i].id << " " << cs[i].name << ", ";
        cout << endl;
        ofstream w("work.txt");
        w << "-5 3 -2\n4\n-1 -6\n";
        w.close();
        langcode::Node* L = langcode::loadWork("work.txt");
        for (langcode::Node* p = L; p; p = p->pNext) cout << p->data << " ";
        cout << endl;
        langcode::sumDays(L);
        for (langcode::Node* p = L; p; p = p->pNext) cout << p->data << " ";
        cout << endl;
        langcode::destroyList(L);
        cout << "list null: " << (L == nullptr) << endl;
    }
    cout << "=== Ragnarok ===" << endl;
    {
        int vals[] = {0, 6, 7, 9, 12, 2147483647};
        for (int v : vals) { int rest; int r = ragnarok::countRows(v, rest); cout << v << "->" << r << "," << rest << "  "; }
        cout << endl;
        int* a = new int[6]{3, -1, 4, -5, -9, 2};
        int n = 6;
        ragnarok::removeNegative(a, n);
        cout << "n=" << n << ": ";
        for (int i = 0; i < n; i++) cout << a[i] << " ";
        cout << endl;
        char g[ragnarok::MAX][ragnarok::MAX];
        const char* rows[5] = {"..L.L.", "..L...", "L#T..L", ".#....", "L.#..."};
        for (int i = 0; i < 5; i++) for (int j = 0; j < 6; j++) g[i][j] = rows[i][j];
        cout << "hits=" << ragnarok::countHits(g, 5, 6) << endl;
        ragnarok::Fighter fs[4] = {{"20260003", "Lu Bo", 9.5}, {"20260010", "Adam", 9.75},
                                   {"20260125", "Sasaki Kojiro", 9.5}, {"20260130", "Raiden", 8.25}};
        ofstream f("FIGHTERS.bin", ios::binary);
        f.write((char*)fs, sizeof(fs));
        f.close();
        cout << "sizeof(Fighter)=" << sizeof(ragnarok::Fighter) << " count=" << ragnarok::countFighters("FIGHTERS.bin")
             << " find125=" << ragnarok::findFighter("FIGHTERS.bin", "20260125")
             << " find011=" << ragnarok::findFighter("FIGHTERS.bin", "20260011")
             << " find003=" << ragnarok::findFighter("FIGHTERS.bin", "20260003")
             << " find130=" << ragnarok::findFighter("FIGHTERS.bin", "20260130") << endl;
        ragnarok::addPower("FIGHTERS.bin", "20260125", 0.25);
        ifstream fi("FIGHTERS.bin", ios::binary);
        fi.seekg(2 * sizeof(ragnarok::Fighter));
        ragnarok::Fighter x;
        fi.read((char*)&x, sizeof(x));
        cout << "after addPower: " << x.name << " " << x.power << endl;
        fi.close();
        ofstream t("warriors.txt");
        t << "20260003|Lu Bo|Nguoi,9.5,12\n20260010|Adam|Nguoi,9.8,1\n20260021|Thor|Than,9.9,30\n"
          << "20260125|Sasaki Kojiro|Nguoi,9.5,15\n20260130|Raiden|Nguoi,8.25,20\n";
        t.close();
        int nw;
        ragnarok::Warrior* ws = ragnarok::loadWarriors("warriors.txt", nw);
        cout << "nw=" << nw << " " << ws[2].name << "/" << ws[2].side << "/" << ws[2].power << "/" << ws[2].wins << endl;
        ragnarok::saveTeam("team.txt", ws, nw, 3);
        ifstream tt("team.txt");
        string line;
        while (getline(tt, line)) cout << "  " << line << endl;
        int pa[] = {1, 3, 3, 7}, pb[] = {1, 2, 7, 9};
        ragnarok::Node* A = buildP<ragnarok::Node>(pa, 4);
        ragnarok::Node* B = buildP<ragnarok::Node>(pb, 4);
        ragnarok::Node* M = ragnarok::mergeUnique(A, B);
        for (ragnarok::Node* p = M; p; p = p->pNext) cout << p->data << " ";
        cout << " A,B null: " << (A == nullptr) << (B == nullptr) << endl;
    }
    return 0;
}
