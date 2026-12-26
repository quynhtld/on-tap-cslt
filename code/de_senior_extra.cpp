// Bo sung cho de_senior.cpp: De 1 cau 1.1 va De 2 cau 3. Da compile & test bang g++ -std=c++17 -Wall
#include <iostream>
#include <fstream>
#include <string>
#include <cstring>
#include <cmath>
using namespace std;

// ===== De 1 - Cau 1.1 =====
// S(n) = (1^2+1)/(1*2) - (2^2+2)/(2*3) + ... + (-1)^(n+1) * (n^2+n)/(n(n+1))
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
}

// ===== De 2 - Cau 3 =====
// Duyet xoan oc ma tran con [r1..r2] x [c1..c2], kiem tra day thu duoc tang ngat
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

int** makeMatrix(const int *v, int m, int n) {
    int **a = new int*[m];
    for (int i = 0; i < m; i++) {
        a[i] = new int[n];
        for (int j = 0; j < n; j++) a[i][j] = v[i * n + j];
    }
    return a;
}

int main() {
    for (int n = 1; n <= 5; n++) cout << "S(" << n << ") = " << tinhTong(n) << endl;

    // Vi du minh hoa trong de: 1 2 3 4 / 12 13 14 5 ... dung ma tran xoan oc thuc su
    int v1[] = {1, 2, 3, 4,
                10, 11, 12, 5,
                9, 8, 7, 6};
    int **a = makeMatrix(v1, 3, 4);
    int r, c;
    int **res = largestIncreasingSpiral(a, 3, 4, r, c);
    cout << "spiral1: " << r << "x" << c << endl;   // ky vong 3x4

    // Ma tran trong hinh de (1..12 theo hang): xoan oc 1 2 3 4 8 12 11 10 9 5 6 7 -> khong tang
    int v2[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12};
    int **b = makeMatrix(v2, 3, 4);
    res = largestIncreasingSpiral(b, 3, 4, r, c);
    cout << "spiral2: " << r << "x" << c << endl;
    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) cout << res[i][j] << " ";
        cout << endl;
    }
    return 0;
}
