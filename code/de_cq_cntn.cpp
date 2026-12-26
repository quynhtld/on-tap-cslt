// Loi giai de CQ va CNTN (cuoi ky CSLT) - da compile & test bang g++ -std=c++17 -Wall
#include <iostream>
#include <fstream>
#include <string>
#include <cstring>
#include <cmath>
using namespace std;

// =============== CQ - CAU 2: xoa gia tri X ===============
struct Node {
    int data;
    Node* pNext;
};

// Xoa TAT CA node co data == X (neu de chi yeu cau xoa node dau tien: them break/return sau khi xoa)
void deleteValue(Node* &pHead, int X) {
    // Truong hop 1: X nam o dau danh sach -> phai doi pHead
    while (pHead != nullptr && pHead->data == X) {
        Node* p = pHead;
        pHead = pHead->pNext;
        delete p;
    }
    if (pHead == nullptr) {
        return;
    }
    // Truong hop 2: X nam o giua / cuoi -> can node dung TRUOC (prev)
    Node* prev = pHead;
    Node* cur = pHead->pNext;
    while (cur != nullptr) {
        if (cur->data == X) {
            prev->pNext = cur->pNext;   // "bac cau" qua cur
            delete cur;
            cur = prev->pNext;
        } else {
            prev = cur;
            cur = cur->pNext;
        }
    }
}

// =============== CQ - CAU 3: rating.txt (uid:pid:score) ===============
const int MAX_ID = 1000;

// Tim vi tri cua id trong mang ids[0..n-1]; khong co thi tra ve -1
int findId(const int ids[], int n, int id) {
    for (int i = 0; i < n; i++) {
        if (ids[i] == id) {
            return i;
        }
    }
    return -1;
}

void processRatings(const char* infile, const char* outfile) {
    ifstream fin(infile);
    if (!fin.is_open()) {
        cout << "Khong mo duoc file" << endl;
        return;
    }
    int userIds[MAX_ID], productIds[MAX_ID];
    double userSum[MAX_ID], productSum[MAX_ID];
    int userCnt[MAX_ID], productCnt[MAX_ID];
    int nUsers = 0, nProducts = 0, nRatings = 0;

    int uid, pid;
    double score;
    char colon;
    // Doc "10:100:2.0" : so - ky tu ':' - so - ky tu ':' - so thuc
    while (fin >> uid >> colon >> pid >> colon >> score) {
        nRatings++;
        int u = findId(userIds, nUsers, uid);
        if (u == -1) {                 // user moi
            u = nUsers++;
            userIds[u] = uid;
            userSum[u] = 0;
            userCnt[u] = 0;
        }
        userSum[u] += score;
        userCnt[u]++;

        int p = findId(productIds, nProducts, pid);
        if (p == -1) {
            p = nProducts++;
            productIds[p] = pid;
            productSum[p] = 0;
            productCnt[p] = 0;
        }
        productSum[p] += score;
        productCnt[p]++;
    }
    fin.close();

    ofstream fout(outfile);
    fout << fixed;
    fout.precision(1);
    fout << "Users = " << nUsers << endl;
    fout << "Products = " << nProducts << endl;
    fout << "Ratings = " << nRatings << endl << endl;
    fout << "UserAverage:" << endl;
    for (int i = 0; i < nUsers; i++) {
        fout << i << " = " << userSum[i] / userCnt[i] << endl;   // co the in userIds[i] thay cho i
    }
    fout << endl << "ProductAverage:" << endl;
    for (int i = 0; i < nProducts; i++) {
        fout << i << " = " << productSum[i] / productCnt[i] << endl;
    }
    fout.close();
}

// =============== CQ - CAU 4: thu cua ngay trong nam 2025 ===============
// 1/1/2025 la Thu Tu. Tra ve chuoi ten thu, hoac "Ngay khong hop le"
string dayOfWeek2025(int day, int month) {
    const int DAYS_IN_MONTH[13] = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    if (month < 1 || month > 12 || day < 1 || day > DAYS_IN_MONTH[month]) {
        return "Ngay khong hop le";
    }
    int dayIndex = day - 1;             // so ngay ke tu 1/1
    for (int m = 1; m < month; m++) {
        dayIndex += DAYS_IN_MONTH[m];
    }
    // dayIndex % 7 == 0 -> Thu Tu
    const string NAMES[7] = {"Thu Tu", "Thu Nam", "Thu Sau", "Thu Bay",
                             "Chu Nhat", "Thu Hai", "Thu Ba"};
    return NAMES[dayIndex % 7];
}

// =============== CQ - CAU 5: mang con tang dai nhat ===============
// a) In MOT mang con tang (lien tiep, tang ngat) dai nhat
void print(int a[], int n) {
    if (n <= 0) {
        return;
    }
    int bestStart = 0, bestLen = 1;
    int start = 0;
    for (int i = 1; i < n; i++) {
        if (a[i] <= a[i - 1]) {         // day tang bi dut -> doan moi bat dau tai i
            start = i;
        }
        int len = i - start + 1;
        if (len > bestLen) {
            bestLen = len;
            bestStart = start;
        }
    }
    cout << "{ ";
    for (int i = bestStart; i < bestStart + bestLen; i++) {
        cout << a[i] << (i < bestStart + bestLen - 1 ? ", " : " ");
    }
    cout << "}" << endl;
}

// b) In TAT CA mang con tang dai nhat: lan 1 tim bestLen, lan 2 in moi doan co do dai bestLen
void printAll(int a[], int n) {
    if (n <= 0) {
        return;
    }
    int bestLen = 1, start = 0;
    for (int i = 1; i < n; i++) {
        if (a[i] <= a[i - 1]) {
            start = i;
        }
        if (i - start + 1 > bestLen) {
            bestLen = i - start + 1;
        }
    }
    start = 0;
    for (int i = 0; i < n; i++) {
        if (i > 0 && a[i] <= a[i - 1]) {
            start = i;
        }
        if (i - start + 1 == bestLen) {   // doan [start..i] dat do dai max
            cout << "{ ";
            for (int j = start; j <= i; j++) {
                cout << a[j] << (j < i ? ", " : " ");
            }
            cout << "}" << endl;
        }
    }
}

// =============== CNTN ===============
// Cau 1a: n la so nguyen 4 byte, moi toa do la so nguyen 2 byte -> short
struct Point {
    short x, y, z;
};

// Cau 1b
float distance(Point p1, Point p2) {
    float dx = p1.x - p2.x;
    float dy = p1.y - p2.y;
    float dz = p1.z - p2.z;
    return sqrt(dx * dx + dy * dy + dz * dz);
}

// Cau 2: doc GPS.DAT. Chi 2 lan truy xuat: doc n, roi doc ca khoi n diem 1 lan
bool read_points(Point* &points, int &count) {
    ifstream fin("GPS.DAT", ios::binary);
    if (!fin.is_open()) {
        return false;
    }
    int n;
    if (!fin.read((char*)&n, sizeof(int)) || n < 0) {
        fin.close();
        return false;
    }
    points = new Point[n];
    // sizeof(Point) = 6 (3 short, khong co padding) -> doc dung 6*n byte mot lan
    if (!fin.read((char*)points, sizeof(Point) * n)) {
        delete[] points;
        points = nullptr;
        fin.close();
        return false;
    }
    count = n;
    fin.close();
    return true;
}

// Cau 3: tong do dai cac doan len doc (z[i+1] > z[i])
float sum_uphill(Point* points, int count) {
    float sum = 0;
    for (int i = 0; i + 1 < count; i++) {
        if (points[i + 1].z > points[i].z) {
            sum += distance(points[i], points[i + 1]);
        }
    }
    return sum;
}

// Cau 4: doan phang dai nhat = chuoi cac doan lien tiep co |z[i+1]-z[i]| <= 1
// beg = chi so diem bat dau, len = so doan (canh) cua chuoi phang dai nhat
// (de ghi "tong do dai" nhung kieu int -> hieu la so doan; neu muon tinh theo khoang cach thi cong distance)
void find_flat_max(Point* points, int count, int &beg, int &len) {
    beg = 0;
    len = 0;
    int curBeg = 0, curLen = 0;
    for (int i = 0; i + 1 < count; i++) {
        if (abs(points[i + 1].z - points[i].z) <= 1) {
            if (curLen == 0) {
                curBeg = i;
            }
            curLen++;
            if (curLen > len) {
                len = curLen;
                beg = curBeg;
            }
        } else {
            curLen = 0;
        }
    }
}

// Cau 5: chuan hoa khoang trang tren DSLK ky tu
struct CNode {
    char data;
    CNode* next;
};
struct CList {
    CNode* head;
};

void trim_spaces(CList &L) {
    // 1) Xoa khoang trang dau danh sach
    while (L.head != nullptr && L.head->data == ' ') {
        CNode* del = L.head;
        L.head = L.head->next;
        delete del;
    }
    if (L.head == nullptr) {
        return;
    }
    // 2) Giua: neu p la ' ' va p->next cung la ' ' thi xoa p->next (giu lai 1 khoang trang)
    CNode* p = L.head;
    while (p->next != nullptr) {
        if (p->data == ' ' && p->next->data == ' ') {
            CNode* del = p->next;
            p->next = del->next;
            delete del;
        } else {
            p = p->next;
        }
    }
    // 3) Sau buoc 2, cuoi danh sach con toi da 1 khoang trang -> xoa no
    if (L.head->next == nullptr) {
        return;                // chi con 1 ky tu (khong phai ' ' vi buoc 1 da xoa)
    }
    CNode* prev = L.head;
    while (prev->next->next != nullptr) {
        prev = prev->next;
    }
    if (prev->next->data == ' ') {
        delete prev->next;
        prev->next = nullptr;
    }
}

// =============== TEST ===============
Node* buildList(const int a[], int n) {
    Node* head = nullptr;
    Node* tail = nullptr;
    for (int i = 0; i < n; i++) {
        Node* p = new Node{a[i], nullptr};
        if (head == nullptr) head = p; else tail->pNext = p;
        tail = p;
    }
    return head;
}

int main() {
    // CQ cau 1a
    for (int x0 = 7; x0 <= 9; x0++) {
        int x = x0;
        if (x >= 8) x++; else if (x >= 9) x += 2;
        int y = x0;
        if (y >= 8) y++;
        if (y >= 9) y += 2;
        cout << "x0=" << x0 << " A=" << x << " B=" << y << endl;
    }
    // CQ cau 2
    int a[] = {23, 1, 2026, 5, 2026};
    Node* h = buildList(a, 5);
    deleteValue(h, 2026);
    cout << "deleteValue: ";
    for (Node* p = h; p; p = p->pNext) cout << p->data << " ";
    cout << endl;
    // CQ cau 3
    {
        ofstream f("rating.txt");
        f << "10:100:2.0\n20:200:3.0\n30:200:4.0\n10:200:5.0\n20:100:1.0\n";
        f.close();
        processRatings("rating.txt", "result.txt");
        ifstream g("result.txt");
        string line;
        while (getline(g, line)) cout << "  | " << line << endl;
    }
    // CQ cau 4
    cout << "1/1: " << dayOfWeek2025(1, 1) << ", 28/12: " << dayOfWeek2025(28, 12)
         << ", 2/9: " << dayOfWeek2025(2, 9) << ", 30/2: " << dayOfWeek2025(30, 2) << endl;
    // CQ cau 5
    int b[] = {1, 2, 4, 5, 2, 1, 3, 5, 6};
    print(b, 9);
    printAll(b, 9);
    // CNTN
    {
        Point pts[5] = {{0, 0, 0}, {3, 4, 0}, {3, 4, 2}, {6, 8, 3}, {6, 8, 3}};
        int n = 5;
        ofstream f("GPS.DAT", ios::binary);
        f.write((char*)&n, sizeof(int));
        f.write((char*)pts, sizeof(Point) * n);
        f.close();
        Point* ps = nullptr;
        int cnt = 0;
        bool ok = read_points(ps, cnt);
        cout << "sizeof(Point)=" << sizeof(Point) << " ok=" << ok << " cnt=" << cnt
             << " p3=(" << ps[3].x << "," << ps[3].y << "," << ps[3].z << ")" << endl;
        cout << "dist(p0,p1)=" << distance(ps[0], ps[1]) << " uphill=" << sum_uphill(ps, cnt) << endl;
        int beg, len;
        find_flat_max(ps, cnt, beg, len);
        cout << "flat beg=" << beg << " len=" << len << endl;
        delete[] ps;
    }
    {
        const char* s = "   AB   C   ";
        CList L;
        L.head = nullptr;
        CNode* tail = nullptr;
        for (int i = 0; s[i]; i++) {
            CNode* p = new CNode{s[i], nullptr};
            if (!L.head) L.head = p; else tail->next = p;
            tail = p;
        }
        trim_spaces(L);
        cout << "trim: \"";
        for (CNode* p = L.head; p; p = p->next) cout << p->data;
        cout << "\"" << endl;
    }
    return 0;
}
