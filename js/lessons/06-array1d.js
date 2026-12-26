'use strict';

const SORT_CODE = {
  selection: S`void selectionSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[minIdx])
                minIdx = j;
        int t = a[i];
        a[i] = a[minIdx];
        a[minIdx] = t;
    }
}`,
  bubble: S`void bubbleSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
        }
    }
}`,
  insertion: S`void insertionSort(int a[], int n) {
    for (int i = 1; i < n; i++) {
        int key = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];   // dời phần tử lớn hơn sang phải
            j--;
        }
        a[j + 1] = key;
    }
}`
};
const SORT_NAME = { selection: 'Selection sort (chọn min đưa lên đầu)', bubble: 'Bubble sort (nổi bọt)', insertion: 'Insertion sort (chèn vào phần đã sắp)' };

widget('sort', (el, x) => Stepper(el, {
  title: SORT_NAME[x.algo], tag: 'nhập mảng tuỳ ý', speed: 700,
  code: SORT_CODE[x.algo],
  inputs: [{ id: 'a', label: 'Mảng a =', value: '5, 2, 9, 1, 7, 3', size: 26 }],
  build: v => {
    const a = V.parseInts(v.a, 'a');
    if (a.length < 1 || a.length > 12) throw 'Nhập 1 đến 12 phần tử.';
    const n = a.length;
    const fr = [];
    const sorted = new Set();
    const push = (line, msg, ptrs, cls, vars) => fr.push({ line, msg, a: a.slice(), ptrs: Object.assign({}, ptrs), cls: Object.assign({}, cls), vars: Object.assign({ n }, vars || {}) });
    const sc = () => { const c = {}; sorted.forEach(i => { c[i] = 'c-ok'; }); return c; };
    if (x.algo === 'selection') {
      for (let i = 0; i < n - 1; i++) {
        let m = i;
        push(3, `Lượt i = ${i}: tìm phần tử nhỏ nhất trong a[${i}..${n - 1}], tạm cho minIdx = ${i}.`, { i, minIdx: m }, sc(), { i, minIdx: m });
        for (let j = i + 1; j < n; j++) {
          const less = a[j] < a[m];
          push(5, `So a[${j}] = ${a[j]} với a[minIdx] = ${a[m]} → ${less ? 'nhỏ hơn, cập nhật minIdx = ' + j : 'không nhỏ hơn'}.`, { i, j, minIdx: m }, Object.assign(sc(), { [j]: 'c-b', [m]: 'c-a' }), { i, j, minIdx: m });
          if (less) m = j;
        }
        [a[i], a[m]] = [a[m], a[i]];
        sorted.add(i);
        push([7, 8, 9], `Hoán đổi a[${i}] và a[${m}]. Vị trí ${i} đã đúng (xanh).`, { i, minIdx: m }, sc(), { i, minIdx: m });
      }
      sorted.add(n - 1);
    } else if (x.algo === 'bubble') {
      for (let i = 0; i < n - 1; i++) {
        push(2, `Lượt i = ${i}: đẩy phần tử lớn nhất trong a[0..${n - 1 - i}] về cuối.`, { i }, sc(), { i });
        for (let j = 0; j < n - 1 - i; j++) {
          const sw = a[j] > a[j + 1];
          push(4, `So a[${j}] = ${a[j]} và a[${j + 1}] = ${a[j + 1]} → ${sw ? 'sai thứ tự, hoán đổi' : 'đúng thứ tự'}.`, { j, 'j+1': j + 1 }, Object.assign(sc(), { [j]: 'c-a', [j + 1]: 'c-b' }), { i, j });
          if (sw) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; push([5, 6, 7], 'Đã hoán đổi.', { j, 'j+1': j + 1 }, Object.assign(sc(), { [j]: 'c-b', [j + 1]: 'c-a' }), { i, j }); }
        }
        sorted.add(n - 1 - i);
      }
      sorted.add(0);
    } else {
      sorted.add(0);
      for (let i = 1; i < n; i++) {
        const key = a[i];
        let j = i - 1;
        push(3, `i = ${i}: lấy key = a[${i}] = ${key}, chèn vào đoạn a[0..${i - 1}] đã sắp.`, { i, j }, Object.assign(sc(), { [i]: 'c-a' }), { i, key, j });
        while (j >= 0 && a[j] > key) {
          a[j + 1] = a[j];
          push(6, `a[${j}] = ${a[j]} &gt; key → dời sang phải vào a[${j + 1}].`, { j, 'j+1': j + 1 }, Object.assign(sc(), { [j + 1]: 'c-b' }), { i, key, j });
          j--;
        }
        a[j + 1] = key;
        for (let t = 0; t <= i; t++) sorted.add(t);
        push(9, `${j >= 0 ? `a[${j}] = ${a[j]} ≤ key` : 'j = -1 (hết mảng)'} → đặt key vào a[${j + 1}].`, { 'j+1': j + 1 }, Object.assign(sc(), { [j + 1]: 'c-a' }), { i, key, j });
      }
    }
    push(null, `Xong! Mảng đã tăng dần: ${a.join(', ')}`, {}, sc());
    return fr;
  },
  render: f => V.arr(f.a, { ptrs: f.ptrs, cls: f.cls })
}));

let BS_ARR = [];
widget('bsearch', el => Stepper(el, {
  title: 'Tìm kiếm nhị phân (mảng ĐÃ SẮP XẾP tăng)', tag: 'nhập x',
  code: S`int binarySearch(const int a[], int n, int x) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] == x) return mid;
        if (a[mid] < x) lo = mid + 1;   // x nằm bên phải
        else hi = mid - 1;              // x nằm bên trái
    }
    return -1;                          // không tìm thấy
}`,
  inputs: [{ id: 'a', label: 'a =', value: '2, 5, 8, 12, 16, 23, 38, 56, 72, 91', size: 30 }, { id: 'x', label: 'x =', value: '23', size: 5 }],
  build: v => {
    const a = V.parseInts(v.a, 'a'); const x = V.parseInt1(v.x, 'x');
    BS_ARR = a;
    for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) throw 'Mảng phải được sắp xếp tăng dần!';
    const fr = []; let lo = 0, hi = a.length - 1;
    const cls = () => { const c = {}; a.forEach((_, i) => { if (i < lo || i > hi) c[i] = 'c-dim'; }); return c; };
    fr.push({ line: 2, msg: `Vùng tìm kiếm ban đầu: toàn mảng [${lo}..${hi}].`, ptrs: { lo, hi }, cls: cls(), vars: { lo, hi, x } });
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      fr.push({ line: 4, msg: `mid = (${lo} + ${hi}) / 2 = ${mid}, a[mid] = ${a[mid]}.`, ptrs: { lo, mid, hi }, cls: Object.assign(cls(), { [mid]: 'c-a' }), vars: { lo, hi, mid, x } });
      if (a[mid] === x) { fr.push({ line: 5, msg: `a[${mid}] == x → tìm thấy, trả về <b>${mid}</b>.`, ptrs: { mid }, cls: { [mid]: 'c-ok' }, vars: { lo, hi, mid, x } }); return fr; }
      if (a[mid] < x) { lo = mid + 1; fr.push({ line: 6, msg: `${a[mid]} &lt; ${x} → bỏ nửa trái, lo = ${lo}.`, ptrs: { lo, hi }, cls: cls(), vars: { lo, hi, mid, x } }); }
      else { hi = mid - 1; fr.push({ line: 7, msg: `${a[mid]} &gt; ${x} → bỏ nửa phải, hi = ${hi}.`, ptrs: { lo, hi }, cls: cls(), vars: { lo, hi, mid, x } }); }
    }
    fr.push({ line: 9, msg: `lo = ${lo} &gt; hi = ${hi}: vùng tìm kiếm rỗng → trả về <b>-1</b>.`, ptrs: { lo, hi }, cls: cls(), vars: { lo, hi, x } });
    return fr;
  },
  render: f => V.arr(BS_ARR, { ptrs: f.ptrs, cls: f.cls })
}));

widget('freqk', el => Stepper(el, {
  title: 'Đếm số giá trị phân biệt xuất hiện đúng k lần (TCTA câu 5a)', tag: 'nhập mảng, k',
  code: S`int countCodesAppearKTimes(const int arr[], int n, int k) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        bool seenBefore = false;
        for (int j = 0; j < i; j++)
            if (arr[j] == arr[i]) { seenBefore = true; break; }
        if (seenBefore) continue;    // đã xét giá trị này rồi
        int freq = 0;
        for (int j = i; j < n; j++)
            if (arr[j] == arr[i]) freq++;
        if (freq == k) count++;
    }
    return count;
}`,
  inputs: [{ id: 'a', label: 'arr =', value: '4, 1, 4, 2, 1, 3, 4', size: 26 }, { id: 'k', label: 'k =', value: '2', size: 4 }],
  build: v => {
    const a = V.parseInts(v.a, 'arr'); const kk = V.parseInt1(v.k, 'k');
    if (a.length > 14) throw 'Tối đa 14 phần tử.';
    const fr = []; let count = 0;
    const P = (line, msg, ptrs, cls, vars) => fr.push({ line, msg, arr: a, ptrs, cls, vars: Object.assign({ k: kk, count }, vars) });
    for (let i = 0; i < a.length; i++) {
      let seen = -1;
      for (let j = 0; j < i; j++) if (a[j] === a[i]) { seen = j; break; }
      if (seen >= 0) { P([6, 7], `arr[${i}] = ${a[i]} đã xuất hiện ở vị trí ${seen} → đã đếm rồi, <b>bỏ qua</b> (tránh đếm trùng).`, { i, j: seen }, { [i]: 'c-dim', [seen]: 'c-b' }, { i }); continue; }
      const cls = {}; let freq = 0;
      for (let j = i; j < a.length; j++) if (a[j] === a[i]) { freq++; cls[j] = 'c-a'; }
      P([8, 9, 10], `Giá trị ${a[i]} xuất hiện lần đầu tại i = ${i}. Đếm từ i tới cuối: freq = ${freq}.`, { i }, cls, { i, freq });
      if (freq === kk) count++;
      P(11, freq === kk ? `freq == k → count = ${count}.` : `freq = ${freq} ≠ k = ${kk}, không đếm.`, { i }, cls, { i, freq });
    }
    P(13, `Trả về <b>${count}</b>.`, {}, {}, {});
    return fr;
  },
  render: f => V.arr(f.arr, { ptrs: f.ptrs, cls: f.cls })
}));

widget('longinc', el => Stepper(el, {
  title: 'Mảng con tăng (liên tiếp) dài nhất (CQ câu 5)', tag: 'một lần duyệt',
  code: S`void print(int a[], int n) {
    int bestStart = 0, bestLen = 1;
    int start = 0;                    // đầu đoạn tăng hiện tại
    for (int i = 1; i < n; i++) {
        if (a[i] <= a[i - 1])         // dãy tăng bị đứt
            start = i;
        int len = i - start + 1;
        if (len > bestLen) {
            bestLen = len;
            bestStart = start;
        }
    }
    for (int i = bestStart; i < bestStart + bestLen; i++)
        cout << a[i] << " ";
}`,
  inputs: [{ id: 'a', label: 'a =', value: '1, 2, 4, 5, 2, 1, 3, 5, 6', size: 28 }],
  build: v => {
    const a = V.parseInts(v.a, 'a'); if (!a.length || a.length > 14) throw '1–14 phần tử.';
    const fr = []; let bs = 0, bl = 1, st = 0;
    const cls = (i) => { const c = {}; for (let t = bs; t < bs + bl; t++) c[t] = 'c-ok'; for (let t = st; t <= i; t++) c[t] = c[t] ? 'c-range' : 'c-a'; return c; };
    fr.push({ line: 2, msg: 'Ban đầu đoạn tốt nhất là [a[0]] (độ dài 1). Vàng = đoạn tăng đang xét, xanh = tốt nhất, tím = trùng nhau.', arr: a, ptrs: { start: 0 }, cls: cls(0), vars: { start: st, bestStart: bs, bestLen: bl } });
    for (let i = 1; i < a.length; i++) {
      const brk = a[i] <= a[i - 1];
      if (brk) st = i;
      const len = i - st + 1;
      fr.push({ line: brk ? [5, 6] : [5, 7], msg: brk ? `a[${i}] = ${a[i]} ≤ a[${i - 1}] = ${a[i - 1]} → đứt, đoạn mới bắt đầu tại ${i}. len = 1.` : `a[${i}] = ${a[i]} &gt; a[${i - 1}] = ${a[i - 1]} → nối dài đoạn, len = ${len}.`, arr: a, ptrs: { start: st, i }, cls: cls(i), vars: { i, start: st, len, bestStart: bs, bestLen: bl } });
      if (len > bl) { bl = len; bs = st; fr.push({ line: [9, 10], msg: `len = ${len} &gt; bestLen → cập nhật đoạn tốt nhất.`, arr: a, ptrs: { start: st, i }, cls: cls(i), vars: { i, start: st, len, bestStart: bs, bestLen: bl } }); }
    }
    fr.push({ line: 14, msg: `In: { ${a.slice(bs, bs + bl).join(', ')} }. Dùng <code>&gt;</code> (không phải &gt;=) nên giữ đoạn xuất hiện ĐẦU TIÊN.`, arr: a, ptrs: {}, cls: Object.fromEntries(a.map((_, t) => [t, t >= bs && t < bs + bl ? 'c-ok' : 'c-dim'])), vars: { bestStart: bs, bestLen: bl } });
    return fr;
  },
  render: f => V.arr(f.arr, { ptrs: f.ptrs, cls: f.cls })
}));

widget('deletepos', el => Stepper(el, {
  title: 'Xoá phần tử tại vị trí pos (dời trái)', tag: 'thao tác mảng',
  code: S`void deleteAt(int a[], int &n, int pos) {
    if (pos < 0 || pos >= n) return;
    for (int i = pos; i < n - 1; i++)
        a[i] = a[i + 1];          // dời phần tử bên phải sang trái
    n--;                          // n là tham chiếu: nơi gọi thấy n mới
}`,
  inputs: [{ id: 'a', label: 'a =', value: '3, 8, 1, 6, 4', size: 20 }, { id: 'p', label: 'pos =', value: '1', size: 4 }],
  build: v => {
    const a = V.parseInts(v.a, 'a'); const pos = V.parseInt1(v.p, 'pos'); let n = a.length;
    const fr = [];
    fr.push({ line: 2, msg: pos < 0 || pos >= n ? 'pos không hợp lệ → return.' : `Xoá a[${pos}] = ${a[pos]}.`, arr: a.slice(), ptrs: { pos }, cls: { [pos]: 'c-bad' }, vars: { n, pos } });
    if (pos < 0 || pos >= n) return fr;
    for (let i = pos; i < n - 1; i++) { a[i] = a[i + 1]; fr.push({ line: 4, msg: `a[${i}] = a[${i + 1}] = ${a[i]}`, arr: a.slice(), ptrs: { i }, cls: { [i]: 'c-a', [i + 1]: 'c-b' }, vars: { n, pos, i } }); }
    n--;
    fr.push({ line: 5, msg: `n = ${n}. Phần tử cuối (mờ) vẫn còn trong bộ nhớ nhưng không còn thuộc mảng.`, arr: a.slice(), ptrs: {}, cls: { [n]: 'c-dim' }, vars: { n, pos } });
    return fr;
  },
  render: f => V.arr(f.arr, { ptrs: f.ptrs, cls: f.cls })
}));

widget('decode', el => Stepper(el, {
  title: 'Decode chữ số thành chữ cái (TCTA câu 5b)', tag: 'tham lam trái → phải',
  code: S`int decode(const int a[], int n, char results[]) {
    string digits = "";
    for (int i = 0; i < n; i++)
        digits += to_string(a[i]);       // nối các phần tử thành 1 chuỗi chữ số
    int len = digits.length(), count = 0, i = 0;
    while (i < len) {
        int one = digits[i] - '0';
        if (i + 1 < len && digits[i] != '0') {
            int two = one * 10 + (digits[i + 1] - '0');
            if (two >= 1 && two <= 26) {     // lấy 2 chữ số
                results[count++] = 'a' + two - 1;
                i += 2;
                continue;
            }
        }
        if (one >= 1)                       // lấy 1 chữ số (bỏ qua số 0 lẻ)
            results[count++] = 'a' + one - 1;
        i++;
    }
    results[count] = '\0';
    return count;
}`,
  inputs: [{ id: 'a', label: 'a =', value: '1, 23, 45, 2, 6', size: 22 }],
  build: v => {
    const a = V.parseInts(v.a, 'a');
    if (a.some(x => x < 0)) throw 'Chỉ nhận số không âm.';
    const d = a.join(''); const fr = []; const res = [];
    const P = (line, msg, ptrs, cls) => fr.push({ line, msg, d: d.split(''), ptrs, cls, res: res.slice(), vars: { digits: '"' + d + '"', results: '"' + res.join('') + '"' } });
    P(4, `Nối các phần tử: digits = "${d}".`, {}, {});
    let i = 0;
    while (i < d.length) {
      const one = +d[i];
      if (i + 1 < d.length && d[i] !== '0') {
        const two = one * 10 + +d[i + 1];
        if (two >= 1 && two <= 26) {
          res.push(String.fromCharCode(96 + two));
          P([9, 10, 11], `"${d[i]}${d[i + 1]}" = ${two} ∈ [1; 26] → lấy 2 chữ số → '${res[res.length - 1]}'.`, { i }, { [i]: 'c-ok', [i + 1]: 'c-ok' });
          i += 2; continue;
        }
        P([9, 10], `"${d[i]}${d[i + 1]}" = ${two} &gt; 26 → không lấy 2 được.`, { i }, { [i]: 'c-a', [i + 1]: 'c-bad' });
      }
      if (one >= 1) { res.push(String.fromCharCode(96 + one)); P([16, 17], `Lấy 1 chữ số ${one} → '${res[res.length - 1]}'.`, { i }, { [i]: 'c-ok' }); }
      else P(16, 'Chữ số 0 đứng một mình không ứng với chữ cái nào → bỏ qua.', { i }, { [i]: 'c-dim' });
      i++;
    }
    P(20, `Kết quả: "<b>${res.join('')}</b>", trả về ${res.length}.`, {}, {});
    return fr;
  },
  render: f => V.arr(f.d, { ptrs: f.ptrs, cls: f.cls, label: 'digits' }) + V.arr(f.res.length ? f.res : [''], { label: 'results', showIdx: true })
}));

lesson({
  id: 'array1d', group: 'Mảng, chuỗi, struct', title: '6. Mảng 1 chiều',
  lead: 'Mảng là dãy phần tử cùng kiểu nằm liên tiếp trong bộ nhớ, truy cập bằng chỉ số 0..n-1. Đề TCTA câu 5 và đề CQ câu 5 đều là bài mảng 1 chiều.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['decl', 'Khai báo & duyệt'], ['basic', 'Thuật toán cơ bản'], ['freq', 'Đếm tần suất / phân biệt'], ['ins', 'Thêm, xoá phần tử'], ['sort', 'Sắp xếp (tự viết, không có sort())'], ['bs', 'Tìm kiếm nhị phân'], ['sub', 'Bài toán đoạn con'], ['dec', 'Decode (TCTA 5b)'], ['q', 'Luyện tập']])}
${ZERO.array1d()}
${H2('decl', 'Khai báo & duyệt')}
${C`
const int MAX_SIZE = 100;
int a[MAX_SIZE];                 // mảng tĩnh: kích thước phải là HẰNG số
int b[5] = {1, 2, 3};            // b = {1, 2, 3, 0, 0} - phần còn lại = 0
int c[] = {4, 5, 6};             // tự suy ra kích thước 3
int d[5];                        // KHÔNG khởi tạo: chứa rác (nếu là biến cục bộ)
int e[5] = {0};                  // tất cả = 0
int n;
cin >> n;                        // n ≤ MAX_SIZE
for (int i = 0; i < n; i++) cin >> a[i];
for (int i = 0; i < n; i++) cout << a[i] << " ";
int len = sizeof(c) / sizeof(c[0]);   // = 3, CHỈ đúng với mảng thật, không đúng trong hàm`}
${warn('Truy cập ngoài mảng', R`C++ <b>không kiểm tra</b> chỉ số. ${K`a[n]`}, ${K`a[-1]`} vẫn compile và chạy, đọc/ghi vào vùng nhớ của biến khác → kết quả sai hoặc crash. Đây là lỗi #1 trong các câu "tìm lỗi" (${K`i <= n`}).`)}

${H2('basic', 'Thuật toán cơ bản')}
${C`
int sumArray(const int a[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) sum += a[i];
    return sum;
}
int findMaxIndex(const int a[], int n) {     // trả về vị trí max đầu tiên
    int idx = 0;
    for (int i = 1; i < n; i++)
        if (a[i] > a[idx]) idx = i;           // > : lấy vị trí đầu; >= : vị trí cuối
    return idx;
}
int linearSearch(const int a[], int n, int x) {
    for (int i = 0; i < n; i++)
        if (a[i] == x) return i;
    return -1;
}
void reverseArray(int a[], int n) {
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}
// Tìm TẤT CẢ phần tử đạt max (đề TCTA 1c "các sản phẩm có giá cao nhất"):
// lần 1 tìm giá trị max, lần 2 in/ghi mọi phần tử bằng max`}

${H2('freq', 'Đếm tần suất / giá trị phân biệt')}
<p>Không có ${K`map`}, nên có 2 cách: (1) với mỗi i, kiểm tra giá trị a[i] đã xuất hiện ở vị trí trước chưa, nếu chưa thì đếm số lần xuất hiện — O(n²), luôn dùng được; (2) nếu giá trị nhỏ và không âm (VD điểm 0..10, chữ cái), dùng mảng đếm ${K`cnt[giaTri]++`} — O(n).</p>
${W('freqk')}
${C`
// Cách 2: mảng đếm, khi giá trị nằm trong [0, MAX_VALUE)
int cnt[MAX_VALUE] = {0};
for (int i = 0; i < n; i++) cnt[a[i]]++;
int result = 0;
for (int v = 0; v < MAX_VALUE; v++)
    if (cnt[v] == k) result++;`}
${tip('Cách 3', 'Sắp xếp bản sao của mảng rồi đếm các "khúc" giá trị bằng nhau liên tiếp. Đúng cho mọi giá trị, O(n²) với sort tự viết.')}

${H2('ins', 'Thêm, xoá phần tử')}
${W('deletepos')}
${C`
void insertAt(int a[], int &n, int pos, int x) {   // cần n < MAX_SIZE
    for (int i = n; i > pos; i--)
        a[i] = a[i - 1];          // dời phải, đi từ CUỐI về để không ghi đè
    a[pos] = x;
    n++;
}
// Xoá mọi phần tử thoả điều kiện, giữ thứ tự: kỹ thuật "2 con trỏ" O(n)
void removeNegatives(int a[], int &n) {
    int k = 0;                    // k = số phần tử được giữ lại
    for (int i = 0; i < n; i++)
        if (a[i] >= 0) a[k++] = a[i];
    n = k;
}`}

${H2('sort', 'Sắp xếp')}
<p>Không có ${K`<algorithm>`}, nên phải thuộc ít nhất một thuật toán. <b>Selection sort</b> dễ viết nhất; <b>insertion sort</b> hay dùng khi sắp struct theo nhiều tiêu chí. Thử đổi mảng:</p>
${W('sort', { algo: 'selection' })}
${W('sort', { algo: 'bubble' })}
${W('sort', { algo: 'insertion' })}
${tip('Sắp xếp theo nhiều tiêu chí (hay ra với struct)', R`Viết hàm ${K`bool comesBefore(a, b)`} trả về true nếu a phải đứng trước b, rồi dùng nó thay cho ${K`<`} trong selection sort. Xem ví dụ ở bài <a href="#/struct">Struct</a>.`)}

${H2('bs', 'Tìm kiếm nhị phân')}
<p>Chỉ dùng cho mảng <b>đã sắp xếp</b>. Mỗi bước loại một nửa → O(log n). Đề Ragnarok câu 5b dùng nó trên file nhị phân đã sắp theo id.</p>
${W('bsearch')}

${H2('sub', 'Bài toán đoạn con (subarray)')}
<p>Đoạn con = các phần tử <b>liên tiếp</b>. Mẫu chung: duyệt 1 lần, giữ <b>đoạn hiện tại</b> (start) và <b>đoạn tốt nhất</b> (bestStart, bestLen); khi điều kiện bị phá thì bắt đầu đoạn mới.</p>
${W('longinc')}
${C`
// In TẤT CẢ đoạn tăng dài nhất: lần 1 tìm bestLen, lần 2 in mọi đoạn có độ dài = bestLen
// Tổng đoạn con lớn nhất (Kadane):
int maxSubarraySum(const int a[], int n) {
    int best = a[0], cur = a[0];
    for (int i = 1; i < n; i++) {
        cur = (cur + a[i] > a[i]) ? cur + a[i] : a[i];   // nối tiếp hay bắt đầu lại tại i
        if (cur > best) best = cur;
    }
    return best;
}
// Duyệt mọi đoạn con [i..j]: 2 vòng for, cộng dồn sum += a[j] (O(n^2))`}

${H2('dec', 'Decode (TCTA 5b)')}
${W('decode')}
${note('Đề hơi mơ hồ', R`Đề không nói rõ xử lý chữ số 0. Cách ở trên: "05" không được coi là 5 (vì chữ số đầu là 0), và 0 lẻ thì bỏ qua. Khi đi thi, nếu đề mơ hồ, <b>viết một dòng comment nêu giả định</b> của bạn — người chấm sẽ thấy bạn đã nghĩ tới.`)}

${H2('q', 'Luyện tập')}
${predict('In ra gì?', S`int a[6] = {3, 1, 4, 1, 5, 9};
int k = 0;
for (int i = 0; i < 6; i++)
    if (a[i] % 2 == 1) a[k++] = a[i] * 2;
cout << k << ": ";
for (int i = 0; i < 6; i++) cout << a[i] << " ";
cout << endl;`, '5: 6 2 2 10 18 9', 'Các số lẻ 3, 1, 1, 5, 9 được nhân đôi và ghi dồn lên đầu (k = 5). Phần tử a[5] = 9 không bị ghi đè.')}
${predict('In ra gì?', S`int a[5] = {5, 4, 3, 2, 1};
for (int i = 0; i < 2; i++)
    for (int j = 0; j < 4 - i; j++)
        if (a[j] > a[j + 1]) {
            int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
        }
for (int i = 0; i < 5; i++) cout << a[i] << " ";
cout << endl;`, '3 2 1 4 5', 'Chỉ chạy 2 lượt bubble sort: lượt 1 đẩy 5 về cuối (4 3 2 1 5), lượt 2 đẩy 4 (3 2 1 4 5).')}
${mcq('Hàm <code>void f(int a[], int n)</code> được gọi với mảng 10 phần tử. Bên trong f, <code>sizeof(a)</code> bằng?', ['40', '10', '8 (kích thước con trỏ, máy 64-bit)', 'Lỗi biên dịch'], 2, 'Tham số mảng thực chất là con trỏ. Vì thế luôn phải truyền thêm n.')}
`
});
