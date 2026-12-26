'use strict';

widget('cq-dow', el => Stepper(el, {
  title: 'Ngày d/m/2025 là thứ mấy? (CQ câu 4)', tag: 'đếm số ngày từ 1/1',
  code: S`string dayOfWeek2025(int day, int month) {
    const int DAYS_IN_MONTH[13] = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    if (month < 1 || month > 12 || day < 1 || day > DAYS_IN_MONTH[month])
        return "Ngay khong hop le";
    int dayIndex = day - 1;              // số ngày kể từ 1/1
    for (int m = 1; m < month; m++)
        dayIndex += DAYS_IN_MONTH[m];
    const string NAMES[7] = {"Thu Tu", "Thu Nam", "Thu Sau", "Thu Bay",
                             "Chu Nhat", "Thu Hai", "Thu Ba"};
    return NAMES[dayIndex % 7];          // dayIndex % 7 == 0 -> Thứ Tư
}`,
  inputs: [{ id: 'd', label: 'ngày', value: '28', size: 3 }, { id: 'm', label: 'tháng', value: '12', size: 3 }],
  build: v => {
    const D = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const N = ['Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật', 'Thứ Hai', 'Thứ Ba'];
    const day = V.parseInt1(v.d, 'ngày'), month = V.parseInt1(v.m, 'tháng');
    const fr = [];
    if (month < 1 || month > 12 || day < 1 || day > D[month]) { fr.push({ line: [3, 4], msg: 'Ngày không hợp lệ (2025 không nhuận: tháng 2 có 28 ngày).', vars: { day, month } }); return fr; }
    let idx = day - 1;
    fr.push({ line: 5, msg: `dayIndex = ${day} - 1 = ${idx} (1/1 có dayIndex = 0).`, vars: { day, month, dayIndex: idx } });
    for (let m = 1; m < month; m++) { idx += D[m]; fr.push({ line: [6, 7], msg: `Cộng ${D[m]} ngày của tháng ${m} → ${idx}.`, vars: { day, month, m, dayIndex: idx } }); }
    fr.push({ line: 10, msg: `${idx} % 7 = ${idx % 7} → <b>${N[idx % 7]}</b>. (Cứ 7 ngày lặp lại; dư 0 là cùng thứ với 1/1 = Thứ Tư.)`, vars: { day, month, dayIndex: idx, 'dayIndex % 7': idx % 7 } });
    return fr;
  },
  render: f => `<div style="display:flex;gap:4px;flex-wrap:wrap">${['T4', 'T5', 'T6', 'T7', 'CN', 'T2', 'T3'].map((n, i) => `<span class="cell${f.vars['dayIndex % 7'] === i ? ' c-ok' : ''}" style="display:inline-block;padding:6px 10px;border:1px solid var(--node-line);border-radius:4px">${i}: ${n}</span>`).join('')}</div>`
}));

widget('cntn-flat', el => Stepper(el, {
  title: 'Đoạn phẳng dài nhất (CNTN câu 4)', tag: '|z[i+1] - z[i]| ≤ 1',
  code: S`void find_flat_max(Point* points, int count, int &beg, int &len) {
    beg = 0;
    len = 0;
    int curBeg = 0, curLen = 0;          // chuỗi phẳng đang xét
    for (int i = 0; i + 1 < count; i++) {
        if (abs(points[i + 1].z - points[i].z) <= 1) {
            if (curLen == 0) curBeg = i;     // bắt đầu chuỗi mới
            curLen++;
            if (curLen > len) {
                len = curLen;
                beg = curBeg;
            }
        } else {
            curLen = 0;                      // đứt chuỗi
        }
    }
}`,
  inputs: [{ id: 'z', label: 'z của các điểm =', value: '0, 5, 5, 6, 9, 9, 10, 10, 20', size: 30 }],
  build: v => {
    const z = V.parseInts(v.z, 'z'); if (z.length > 14) throw 'Tối đa 14 điểm.';
    const fr = []; let beg = 0, len = 0, cb = 0, cl = 0;
    const P = (line, msg, i, ok) => { const cls = {}; for (let k = beg; k <= beg + len && len; k++) cls[k] = 'c-ok'; if (cl) for (let k = cb; k <= cb + cl; k++) cls[k] = cls[k] || 'c-range'; if (i !== null) { cls[i] = 'c-a'; cls[i + 1] = ok === false ? 'c-bad' : 'c-a'; } fr.push({ line, msg, z, cls, i, vars: { beg, len, curBeg: cb, curLen: cl } }); };
    P([2, 3, 4], 'Khởi tạo. Xanh lá = chuỗi phẳng dài nhất đã tìm được; xanh nhạt = chuỗi đang xét.', null);
    for (let i = 0; i + 1 < z.length; i++) {
      const d = Math.abs(z[i + 1] - z[i]);
      if (d <= 1) {
        if (cl === 0) cb = i; cl++;
        const better = cl > len; if (better) { len = cl; beg = cb; }
        P(better ? [6, 7, 8, 9, 10, 11] : [6, 7, 8], `|${z[i + 1]} - ${z[i]}| = ${d} ≤ 1 → đoạn (${i}, ${i + 1}) phẳng, curLen = ${cl}${better ? `. Dài nhất mới: beg = ${beg}, len = ${len}` : ''}.`, i, true);
      } else { cl = 0; P(14, `|${z[i + 1]} - ${z[i]}| = ${d} > 1 → đứt chuỗi, curLen = 0.`, i, false); }
    }
    P(16, `Kết quả: beg = <b>${beg}</b>, len = <b>${len}</b> đoạn (từ điểm ${beg} tới điểm ${beg + len}).`, null);
    return fr;
  },
  render: f => V.arr(f.z, { cls: f.cls, ptrs: f.i === null ? {} : { i: f.i } })
}));

widget('cntn-trim', el => Stepper(el, {
  title: 'Chuẩn hoá khoảng trắng trên DSLK ký tự (CNTN câu 5)', tag: '␣ = dấu cách', speed: 900,
  code: S`void trim_spaces(List &L) {
    while (L.head != nullptr && L.head->data == ' ') {   // 1) xoá cách ở đầu
        Node* del = L.head;
        L.head = L.head->next;
        delete del;
    }
    if (L.head == nullptr) return;
    Node* p = L.head;                                    // 2) gộp cách liên tiếp
    while (p->next != nullptr) {
        if (p->data == ' ' && p->next->data == ' ') {
            Node* del = p->next;
            p->next = del->next;
            delete del;
        } else {
            p = p->next;
        }
    }
    if (L.head->next == nullptr) return;                 // 3) xoá 1 cách còn ở cuối
    Node* prev = L.head;
    while (prev->next->next != nullptr) prev = prev->next;
    if (prev->next->data == ' ') {
        delete prev->next;
        prev->next = nullptr;
    }
}`,
  inputs: [{ id: 's', label: 'chuỗi (dùng _ cho dấu cách) =', value: '__AB__C_', size: 14 }],
  build: v => {
    const chars = v.s.replace(/ /g, '_').split('').map(c => c === '_' ? '␣' : c);
    if (chars.length > 9) throw 'Tối đa 9 ký tự để vẽ vừa.';
    const s = new ListSim(chars, { head: 'L.head' }); const H = 'L.head'; const SP = '␣';
    s.snap(1, 'Danh sách ban đầu: "' + chars.join('') + '".');
    while (s.ptrs[H] !== null && s.nodes[s.ptrs[H]].data === SP) {
      const h = s.ptrs[H]; s.ptrs.del = h; s.snap([2, 3], 'Node đầu là dấu cách → xoá.', { cls: { [h]: 'del' } });
      s.ptrs[H] = s.nodes[h].next; s.free(h); delete s.ptrs.del; s.snap([4, 5], 'Dời head, delete.');
    }
    if (s.ptrs[H] === null) { s.snap(7, 'Danh sách rỗng (toàn dấu cách).'); return s.frames; }
    s.ptrs.p = s.ptrs[H]; s.snap(8, 'p = head.');
    while (s.nodes[s.ptrs.p].next !== null) {
      const p = s.ptrs.p, nx = s.nodes[p].next;
      if (s.nodes[p].data === SP && s.nodes[nx].data === SP) {
        s.snap(10, 'p và p->next đều là dấu cách → xoá p->next (giữ lại 1).', { cls: { [nx]: 'del', [p]: 'hl' } });
        s.nodes[p].next = s.nodes[nx].next; s.free(nx); s.snap([11, 12, 13], 'Bắc cầu và delete. p đứng yên.');
      } else { s.ptrs.p = nx; s.snap(15, 'p = p->next.'); }
    }
    delete s.ptrs.p;
    if (s.nodes[s.ptrs[H]].next === null) { s.snap(18, 'Chỉ còn 1 node → xong.'); return s.frames; }
    s.ptrs.prev = s.ptrs[H];
    while (s.nodes[s.nodes[s.ptrs.prev].next].next !== null) s.ptrs.prev = s.nodes[s.ptrs.prev].next;
    const last = s.nodes[s.ptrs.prev].next;
    s.snap([19, 20], 'prev dừng ở node kế cuối.', { cls: { [last]: 'hl' } });
    if (s.nodes[last].data === SP) { s.nodes[s.ptrs.prev].next = null; s.free(last); s.snap([21, 22, 23], 'Node cuối là dấu cách → xoá.'); }
    else s.snap(21, 'Node cuối không phải dấu cách.');
    delete s.ptrs.prev;
    s.snap(24, 'Kết quả: "' + s.values().join('').replace(/␣/g, ' ') + '".');
    return s.frames;
  },
  render: f => V.list(f, { head: 'L.head' })
}));

lesson({
  id: 'exam-cq', group: 'Đề thi', title: 'Đề Chính quy & CNTN năm trước',
  lead: 'Hai đề của các chương trình khác cùng năm. Đề CQ có câu lý thuyết + demo (1a, 1b, 2c) rất giống dạng "mô tả thuật toán" sẽ gặp; đề CNTN có file nhị phân và DSLK ký tự.',
  html: () => R`
${toc([['cq1', 'CQ câu 1: if/else, con trỏ vs mảng'], ['cq2', 'CQ câu 2: xoá X trong DSLK + trace địa chỉ'], ['cq3', 'CQ câu 3: rating.txt'], ['cq4', 'CQ câu 4: thứ trong tuần'], ['cq5', 'CQ câu 5: mảng con tăng dài nhất'], ['cntn', 'Đề CNTN: GPS.DAT']])}

<h2 id="cq1">ĐỀ CHÍNH QUY</h2>
<h3>Câu 1</h3>
<div class="problem">
<p><b>a.</b> Khác biệt giữa 2 đoạn code A và B:</p>
<table class="t"><tr><th>A</th><th>B</th></tr><tr><td>${CN`
if (x >= 8)
    x++;
else if (x >= 9)
    x += 2;`}</td><td>${CN`
if (x >= 8)
    x++;
if (x >= 9)
    x += 2;`}</td></tr></table>
<p><b>b.</b> Nêu các điểm khác biệt giữa con trỏ cấp một (${K`int *p`}) và biến mảng một chiều (${K`int a[10]`}).</p>
</div>
${W('ifchain')}
${sol('Lời giải câu 1a', R`<p><b>A</b> là một chuỗi if – else if: chỉ <b>tối đa một</b> nhánh được thực hiện. <b>B</b> là hai lệnh if <b>độc lập</b>: điều kiện thứ hai được kiểm tra lại với giá trị x <b>sau khi</b> lệnh đầu có thể đã thay đổi x.</p>
<table class="t"><tr><th>x ban đầu</th><th>A</th><th>B</th></tr>
<tr><td>x &lt; 7</td><td>x không đổi</td><td>x không đổi</td></tr>
<tr><td>x = 7</td><td>không đổi (7)</td><td>không đổi (7)</td></tr>
<tr><td>x = 8</td><td>x++ → 9, dừng</td><td>x++ → 9, rồi 9 ≥ 9 → +2 → <b>11</b></td></tr>
<tr><td>x ≥ 9 (VD 10)</td><td>x++ → 11 (nhánh else if <b>không bao giờ</b> chạy)</td><td>x++ → 11, rồi +2 → <b>13</b></td></tr></table>
<p>Nhận xét thêm: ở A, nhánh ${K`else if (x >= 9)`} là <b>code chết</b> vì mọi x ≥ 9 cũng thoả x ≥ 8 nên đã vào nhánh đầu. Kết luận: với x ≥ 8 thì A tăng x thêm 1, B tăng thêm 3; với x &lt; 8 cả hai không đổi.</p>`)}
${sol('Lời giải câu 1b', R`<table class="t">
<tr><th>Tiêu chí</th><th>${K`int *p`}</th><th>${K`int a[10]`}</th></tr>
<tr><td>Bản chất</td><td>Một biến lưu <b>địa chỉ</b></td><td>Một vùng nhớ liên tiếp chứa 10 số int</td></tr>
<tr><td>${K`sizeof`}</td><td>Kích thước con trỏ (8 byte trên máy 64-bit)</td><td>10 × sizeof(int) = 40 byte</td></tr>
<tr><td>Gán lại</td><td>${K`p = &x; p++;`} được</td><td>${K`a = ...`}, ${K`a++`} <b>lỗi</b>: tên mảng không gán được (là hằng địa chỉ)</td></tr>
<tr><td>Vùng nhớ</td><td>Tự nó không có vùng chứa dữ liệu: phải trỏ vào biến/mảng có sẵn hoặc ${K`new`}</td><td>Bộ nhớ cấp sẵn khi khai báo (stack/vùng tĩnh), tự giải phóng</td></tr>
<tr><td>Kích thước dữ liệu</td><td>Có thể trỏ vùng cấp phát động với kích thước tuỳ ý, đổi lúc chạy</td><td>Cố định 10, biết lúc biên dịch</td></tr>
<tr><td>Khởi tạo</td><td>Chưa gán: chứa địa chỉ rác (nguy hiểm), nên gán ${K`nullptr`}</td><td>${K`int a[10] = {0};`}</td></tr>
<tr><td>${K`&`}</td><td>${K`&p`} kiểu ${K`int**`}</td><td>${K`&a`} kiểu ${K`int(*)[10]`} (cùng giá trị với a nhưng khác kiểu)</td></tr>
<tr><td>Giống nhau</td><td colspan="2">${K`a`} trong biểu thức tự chuyển thành ${K`&a[0]`}, nên ${K`p = a;`} hợp lệ và ${K`p[i]`}, ${K`*(p + i)`}, ${K`a[i]`}, ${K`*(a + i)`} đều như nhau. Khi truyền mảng vào hàm, ${K`int a[]`} thực chất là ${K`int *a`}.</td></tr>
</table>
<p>Xem thêm bài <a href="#/pointer">Con trỏ</a>.</p>`)}

${H2('cq2', 'Câu 2: DSLK — xoá giá trị X')}
<div class="problem">
<p><b>a.</b> Khai báo struct Node. <b>b.</b> Viết hàm xoá giá trị X: ${K`void deleteValue(Node *&pHead, int X)`}</p>
<p><b>c. (Điểm thưởng)</b> Chạy ${K`deleteValue(head, 2026)`} và cho biết sau mỗi lệnh gán thì biến trong hàm có giá trị gì. Ví dụ: ${K`p = head`} thì p có giá trị 0xFA10. Danh sách: head (ở 0xFA00) chứa 0xFA10 → [23 | 0xFA20] → [≠2026 | 0xFA30] → [≠2026 | 0xFA40] → [2026 | ...]. Chỉ node cuối là 2026.</p>
</div>
<ol class="steps">
<li>"Xoá giá trị X" không nói rõ xoá node đầu tiên hay tất cả → xoá <b>tất cả</b> (bao trùm), ghi chú: muốn xoá 1 node thì thêm ${K`return`} sau lần xoá đầu.</li>
<li>Hai trường hợp: X ở đầu (đổi pHead, dùng while) và X ở giữa/cuối (cần prev).</li>
<li>Câu c: chạy mô phỏng bên dưới (nhập ${K`23, 1, 5, 2026`}, X = 2026), chép lại bảng biến. Lưu ý <b>pHead là tham chiếu tới biến head</b> (ở 0xFA00), giá trị của nó là 0xFA10.</li>
</ol>
${W('ll-delete')}
${sol('Lời giải câu 2a, 2b', C`
struct Node {
    int data;
    Node* pNext;
};

void deleteValue(Node* &pHead, int X) {
    while (pHead != nullptr && pHead->data == X) {   // X ở đầu
        Node* p = pHead;
        pHead = pHead->pNext;
        delete p;
    }
    if (pHead == nullptr) {
        return;
    }
    Node* prev = pHead;
    Node* cur = pHead->pNext;
    while (cur != nullptr) {
        if (cur->data == X) {
            prev->pNext = cur->pNext;   // bắc cầu qua cur
            delete cur;
            cur = prev->pNext;
        } else {
            prev = cur;
            cur = cur->pNext;
        }
    }
}`)}
${sol('Lời giải câu 2c (bảng trace)', R`<table class="t">
<tr><th>Lệnh</th><th>Giá trị sau lệnh</th><th>Ghi chú</th></tr>
<tr><td>${K`while (pHead != nullptr && pHead->data == X)`}</td><td>pHead = 0xFA10, pHead->data = 23</td><td>23 ≠ 2026 → không vào</td></tr>
<tr><td>${K`prev = pHead`}</td><td>prev = 0xFA10</td><td></td></tr>
<tr><td>${K`cur = pHead->pNext`}</td><td>cur = 0xFA20</td><td>data ≠ 2026</td></tr>
<tr><td>${K`prev = cur; cur = cur->pNext`}</td><td>prev = 0xFA20, cur = 0xFA30</td><td>data ≠ 2026</td></tr>
<tr><td>${K`prev = cur; cur = cur->pNext`}</td><td>prev = 0xFA30, cur = 0xFA40</td><td>data == 2026</td></tr>
<tr><td>${K`prev->pNext = cur->pNext`}</td><td>node 0xFA30 có pNext = NULL (giá trị pNext của node 0xFA40)</td><td>bắc cầu</td></tr>
<tr><td>${K`delete cur`}</td><td>vùng 0xFA40 được giải phóng; cur vẫn chứa 0xFA40 (con trỏ treo)</td><td></td></tr>
<tr><td>${K`cur = prev->pNext`}</td><td>cur = NULL</td><td>thoát vòng lặp</td></tr>
</table><p>Sau hàm: head (ô 0xFA00) vẫn chứa 0xFA10; danh sách còn 3 node. (Nếu node cuối trỏ "0xFA..." khác NULL như hình, thay NULL bằng giá trị đó.)</p>`)}

${H2('cq3', 'Câu 3: rating.txt')}
<div class="problem">
<p>File ${K`rating.txt`}, mỗi dòng dạng ${K`uid:pid:score`}: uid là mã người dùng, pid là mã sản phẩm (số nguyên không âm), score là đánh giá (số thực). Viết chương trình: <b>a)</b> Tính số người dùng, số sản phẩm, số rating. <b>b)</b> Tính đánh giá trung bình của từng người dùng (và từng sản phẩm). <b>c)</b> Xuất ra file ${K`result.txt`}:</p>
<table class="t"><tr><th>rating.txt</th><th>result.txt</th></tr><tr><td>${CN`
10:100:2.0
20:200:3.0
30:200:4.0
10:200:5.0
20:100:1.0`}</td><td>${CN`
Users = 3
Products = 2
Ratings = 5

UserAverage:
0 = 3.5
1 = 2.0
2 = 4.0

ProductAverage:
0 = 1.5
1 = 4.0`}</td></tr></table>
<p style="font-size:13px;color:var(--muted)">Ảnh đề in "3 = 4.0" ở UserAverage và có ghi chú "bảng dữ liệu không chính xác"; đánh số theo thứ tự xuất hiện thì là 0, 1, 2.</p>
</div>
<ol class="steps">
<li><b>Dữ liệu cần lưu:</b> danh sách các uid phân biệt, mỗi uid có tổng điểm và số lần đánh giá; tương tự với pid. Không có map/vector → dùng mảng song song ${K`userIds[]`}, ${K`userSum[]`}, ${K`userCnt[]`} và hàm ${K`findId`} (tìm tuyến tính, không có thì thêm mới).</li>
<li><b>Đọc:</b> ${K`fin >> uid >> colon >> pid >> colon >> score`} với ${K`char colon`}.</li>
<li><b>Ghi:</b> ${K`fixed`} + ${K`precision(1)`} để in "2.0" chứ không phải "2". Chỉ số in ra là thứ tự xuất hiện (0, 1, 2...), có thể in thêm id thật.</li>
</ol>
${W('fs-rating')}
${sol('Lời giải câu 3', C`
const int MAX_ID = 1000;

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
    while (fin >> uid >> colon >> pid >> colon >> score) {
        nRatings++;
        int u = findId(userIds, nUsers, uid);
        if (u == -1) {                 // người dùng mới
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
        fout << i << " = " << userSum[i] / userCnt[i] << endl;
    }
    fout << endl << "ProductAverage:" << endl;
    for (int i = 0; i < nProducts; i++) {
        fout << i << " = " << productSum[i] / productCnt[i] << endl;
    }
    fout.close();
}

int main() {
    processRatings("rating.txt", "result.txt");
    return 0;
}`)}

${H2('cq4', 'Câu 4: thứ trong tuần')}
<div class="problem"><p>Biết năm 2025 không nhuận, 1/1/2025 là Thứ Tư. Viết chương trình nhập ngày tháng và cho biết ngày đó là thứ mấy.</p></div>
<ol class="steps">
<li>Tính số ngày từ 1/1 tới ngày cần tìm: ${K`dayIndex = (day - 1) + tổng số ngày các tháng trước`}.</li>
<li>Thứ lặp lại sau 7 ngày → ${K`dayIndex % 7`}: 0 là Thứ Tư, 1 Thứ Năm, ..., 6 Thứ Ba. Dùng mảng tên thứ thay cho switch dài.</li>
<li>Kiểm tra ngày hợp lệ (tháng 1–12, ngày trong khoảng của tháng; tháng 2 có 28 ngày).</li>
</ol>
${W('cq-dow')}
${sol('Lời giải câu 4', C`
string dayOfWeek2025(int day, int month) {
    const int DAYS_IN_MONTH[13] = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    if (month < 1 || month > 12 || day < 1 || day > DAYS_IN_MONTH[month]) {
        return "Ngay khong hop le";
    }
    int dayIndex = day - 1;
    for (int m = 1; m < month; m++) {
        dayIndex += DAYS_IN_MONTH[m];
    }
    const string NAMES[7] = {"Thu Tu", "Thu Nam", "Thu Sau", "Thu Bay",
                             "Chu Nhat", "Thu Hai", "Thu Ba"};
    return NAMES[dayIndex % 7];
}

int main() {
    int day, month;
    cout << "Nhap ngay va thang: ";
    cin >> day >> month;
    cout << dayOfWeek2025(day, month) << endl;
    return 0;
}`)}
${note('Kiểm tra', '28/12/2025 → Chủ Nhật; 2/9/2025 → Thứ Ba (đúng lịch thật).')}

${H2('cq5', 'Câu 5: mảng con tăng dài nhất')}
<div class="problem"><p><b>a.</b> Viết hàm ${K`void print(int a[], int n)`} in mảng con tăng dài nhất. VD A = {1, 2, 4, 5, 2, 1, 3, 5, 6} → in {1, 2, 4, 5} hoặc {1, 3, 5, 6}. <b>b. (Điểm thưởng)</b> In tất cả mảng con tăng dài nhất.</p></div>
<ol class="steps">
<li>"Mảng con" ở đây là đoạn <b>liên tiếp</b> (VD cho thấy {1, 3, 5, 6} là a[5..8]). Tăng ngặt: a[i] &gt; a[i-1].</li>
<li>Duyệt 1 lần, giữ ${K`start`} của đoạn tăng hiện tại; gặp a[i] ≤ a[i-1] thì ${K`start = i`}. Cập nhật đoạn dài nhất.</li>
<li>Câu b: lượt 1 tìm độ dài lớn nhất, lượt 2 in mọi đoạn kết thúc tại i có độ dài đúng bằng max.</li>
</ol>
${W('longinc')}
${sol('Lời giải câu 5', C`
void print(int a[], int n) {
    if (n <= 0) {
        return;
    }
    int bestStart = 0, bestLen = 1;
    int start = 0;
    for (int i = 1; i < n; i++) {
        if (a[i] <= a[i - 1]) {         // dãy tăng bị đứt -> đoạn mới bắt đầu tại i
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

void printAll(int a[], int n) {
    if (n <= 0) {
        return;
    }
    int bestLen = 1, start = 0;
    for (int i = 1; i < n; i++) {           // lượt 1: độ dài lớn nhất
        if (a[i] <= a[i - 1]) {
            start = i;
        }
        if (i - start + 1 > bestLen) {
            bestLen = i - start + 1;
        }
    }
    start = 0;
    for (int i = 0; i < n; i++) {           // lượt 2: in mọi đoạn đạt max
        if (i > 0 && a[i] <= a[i - 1]) {
            start = i;
        }
        if (i - start + 1 == bestLen) {
            cout << "{ ";
            for (int j = start; j <= i; j++) {
                cout << a[j] << (j < i ? ", " : " ");
            }
            cout << "}" << endl;
        }
    }
}`)}

<h2 id="cntn">ĐỀ CỬ NHÂN TÀI NĂNG — GPS.DAT</h2>
<div class="problem">
<p>Hệ thống theo dõi chuyển động lưu vết bằng dãy điểm 3 chiều (x, y, z) trong file nhị phân <b>GPS.DAT</b>: đầu tiên là <b>n</b> (số nguyên 4 byte, số điểm), sau đó là các điểm, mỗi tọa độ là <b>số nguyên 2 byte</b>.</p>
<p><b>Câu 1 (3đ).</b> a) Khai báo cấu trúc ${K`Point`}. b) Viết ${K`float distance(Point p1, Point p2);`} tính khoảng cách 2 điểm.</p>
<p><b>Câu 2 (2đ).</b> Viết ${K`bool read_points(Point* &points, int &count);`} đọc GPS.DAT, trả về true nếu thành công, false nếu lỗi. points phải cấp phát động; số lần truy xuất tập tin ít nhất có thể.</p>
<p><b>Câu 3 (1.5đ).</b> ${K`float sum_uphill(Point* points, int count);`} tổng độ dài các đoạn lên dốc (z<sub>i+1</sub> &gt; z<sub>i</sub>).</p>
<p><b>Câu 4 (1.5đ).</b> ${K`void find_flat_max(Point* points, int count, int &beg, int &len);`} tìm đoạn phẳng dài nhất, một đoạn là phẳng nếu |z<sub>i+1</sub> − z<sub>i</sub>| ≤ 1; beg là vị trí bắt đầu, len là độ dài.</p>
<p><b>Câu 5 (2đ).</b> DSLK ký tự (${K`struct Node { char data; Node* next; }; struct List { Node* head; };`}). Viết ${K`void trim_spaces(List &L);`}: xoá khoảng trắng đầu, cuối, giữa các từ chỉ giữ một. VD "␣␣␣AB␣␣␣C␣␣␣" → "AB C".</p>
</div>
<ol class="steps">
<li>"Số nguyên 2 byte" → ${K`short`}; 3 short → ${K`sizeof(Point) = 6`}, không padding, nên đọc cả khối khớp đúng file.</li>
<li>distance: ${K`sqrt(dx*dx + dy*dy + dz*dz)`}. Tính hiệu bằng ${K`float`} (hoặc int) để không tràn short khi bình phương.</li>
<li>read_points: đọc n (1 lần), ${K`new Point[n]`}, đọc ${K`n * sizeof(Point)`} byte một lần. Lỗi ở bất kỳ bước nào → giải phóng và trả về false.</li>
<li>find_flat_max: giống "đoạn con liên tiếp dài nhất thoả điều kiện". Kiểu ${K`int &len`} → hiểu len là <b>số đoạn</b> (cạnh) liên tiếp; nêu giả định này trong bài.</li>
<li>trim_spaces: 3 bước — xoá đầu (while trên head), gộp cách liên tiếp (giống xoá trùng liền kề), xoá 1 cách còn sót ở cuối.</li>
</ol>
${W('bin-gps')}
${W('cntn-flat')}
${W('cntn-trim')}
${sol('Lời giải đề CNTN', C`
struct Point {
    short x, y, z;        // mỗi tọa độ 2 byte
};

float distance(Point p1, Point p2) {
    float dx = p1.x - p2.x;
    float dy = p1.y - p2.y;
    float dz = p1.z - p2.z;
    return sqrt(dx * dx + dy * dy + dz * dz);
}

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
    if (!fin.read((char*)points, sizeof(Point) * n)) {   // 1 lần đọc cho cả mảng
        delete[] points;
        points = nullptr;
        fin.close();
        return false;
    }
    count = n;
    fin.close();
    return true;
}

float sum_uphill(Point* points, int count) {
    float sum = 0;
    for (int i = 0; i + 1 < count; i++) {
        if (points[i + 1].z > points[i].z) {
            sum += distance(points[i], points[i + 1]);
        }
    }
    return sum;
}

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

void trim_spaces(List &L) {
    while (L.head != nullptr && L.head->data == ' ') {
        Node* del = L.head;
        L.head = L.head->next;
        delete del;
    }
    if (L.head == nullptr) {
        return;
    }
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
    if (L.head->next == nullptr) {
        return;
    }
    Node* prev = L.head;
    while (prev->next->next != nullptr) {
        prev = prev->next;
    }
    if (prev->next->data == ' ') {
        delete prev->next;
        prev->next = nullptr;
    }
}`)}
${note('Ghi chú', R`${K`abs`} của số nguyên có sẵn khi include ${K`<cmath>`} (C++11 trở lên). Nếu lo, tự viết: ${K`int d = a - b; if (d < 0) d = -d;`}`)}
`
});
