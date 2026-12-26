'use strict';

V.parseMatrix = (s, name) => {
  const rows = String(s).split(/[;\n]/).map(r => r.trim()).filter(r => r);
  const m = rows.map(r => V.parseInts(r, name));
  if (!m.length) throw 'Ma trận rỗng.';
  if (m.some(r => r.length !== m[0].length)) throw 'Các hàng phải có cùng số cột.';
  if (m.length > 8 || m[0].length > 8) throw 'Tối đa 8×8 cho dễ nhìn.';
  return m;
};

widget('hotspot', el => Stepper(el, {
  title: 'Đếm hotspot (TCTA câu 3a)', tag: 'nhập ma trận, hàng cách nhau bởi ;',
  code: S`int countHotspots(const int A[][MAXCOL], int nRow, int nCol) {
    int count = 0;
    for (int i = 1; i < nRow - 1; i++) {        // bỏ hàng biên
        for (int j = 1; j < nCol - 1; j++) {    // bỏ cột biên
            if (A[i][j] > A[i - 1][j] && A[i][j] > A[i + 1][j] &&
                A[i][j] > A[i][j - 1] && A[i][j] > A[i][j + 1]) {
                count++;
            }
        }
    }
    return count;
}`,
  inputs: [{ id: 'm', label: 'A =', value: '1 2 3 4; 5 9 1 6; 2 1 8 0; 3 4 2 1', size: 40 }],
  build: v => {
    const A = V.parseMatrix(v.m, 'A'); const R = A.length, Cn = A[0].length;
    const fr = []; let count = 0; const found = {};
    const base = () => { const c = {}; for (let i = 0; i < R; i++) for (let j = 0; j < Cn; j++) if (i === 0 || j === 0 || i === R - 1 || j === Cn - 1) c[i + ',' + j] = 'c-dim'; Object.assign(c, found); return c; };
    fr.push({ line: 3, msg: 'Ô trên biên (mờ) không được xét. Chỉ duyệt i = 1..nRow-2, j = 1..nCol-2.', A, cls: base(), vars: { count } });
    for (let i = 1; i < R - 1; i++) for (let j = 1; j < Cn - 1; j++) {
      const x = A[i][j];
      const nb = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]];
      const ok = nb.every(([a, b]) => x > A[a][b]);
      const c = base(); nb.forEach(([a, b]) => { c[a + ',' + b] = x > A[a][b] ? 'c-b' : 'c-bad'; }); c[i + ',' + j] = 'c-a';
      if (ok) { count++; found[i + ',' + j] = 'c-ok'; }
      fr.push({ line: ok ? [5, 6, 7] : [5, 6], msg: `Ô (${i},${j}) = ${x}, 4 ô kề: ${nb.map(([a, b]) => A[a][b]).join(', ')} → ${ok ? '<b>lớn hơn cả 4 → hotspot!</b>' : 'không lớn hơn tất cả (ô đỏ).'}`, A, cls: c, vars: { i, j, count } });
    }
    fr.push({ line: 11, msg: `Trả về <b>${count}</b>.`, A, cls: base(), vars: { count } });
    return fr;
  },
  render: f => V.grid(f.A, { cls: f.cls })
}));

widget('maxsub', el => Stepper(el, {
  title: 'Ma trận con tổng lớn nhất (TCTA câu 3b) bằng tổng tiền tố 2D', tag: 'chỉ hiện các lần cải thiện',
  code: S`// P[i][j] = tổng A[0..i-1][0..j-1]  (P có thêm 1 hàng, 1 cột số 0)
for (int i = 0; i <= nRow; i++)
    for (int j = 0; j <= nCol; j++)
        if (i == 0 || j == 0) P[i][j] = 0;
        else P[i][j] = A[i-1][j-1] + P[i-1][j] + P[i][j-1] - P[i-1][j-1];

int best = A[0][0];  r1 = c1 = r2 = c2 = 0;
for (int top = 0; top < nRow; top++)
  for (int left = 0; left < nCol; left++)
    for (int bottom = top; bottom < nRow; bottom++)
      for (int right = left; right < nCol; right++) {
          int sum = P[bottom+1][right+1] - P[top][right+1]
                  - P[bottom+1][left] + P[top][left];
          if (sum > best) {
              best = sum;
              r1 = top; c1 = left; r2 = bottom; c2 = right;
          }
      }
return best;`,
  inputs: [{ id: 'm', label: 'A =', value: '1 -2 -1 4; -8 3 4 2; 3 8 10 -8; -4 -1 1 7', size: 42 }],
  build: v => {
    const A = V.parseMatrix(v.m, 'A'); const R = A.length, Cn = A[0].length;
    const P = Array.from({ length: R + 1 }, () => Array(Cn + 1).fill(0));
    for (let i = 1; i <= R; i++) for (let j = 1; j <= Cn; j++) P[i][j] = A[i - 1][j - 1] + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];
    const fr = [];
    fr.push({ line: [2, 3, 4, 5], msg: 'Tính bảng tổng tiền tố P (bên phải). VD P[2][2] = tổng 4 ô góc trên-trái. Nhờ P, tổng một hình chữ nhật bất kỳ tính bằng 4 phép cộng/trừ.', A, P, cls: {}, pcls: {}, vars: {} });
    let best = A[0][0], b = [0, 0, 0, 0], tried = 0;
    const rect = (t, l, bo, r, cl) => { const c = {}; for (let i = t; i <= bo; i++) for (let j = l; j <= r; j++) c[i + ',' + j] = cl; return c; };
    fr.push({ line: 7, msg: `Khởi tạo best = A[0][0] = ${best} (KHÔNG khởi tạo bằng 0: nếu toàn số âm thì sai).`, A, P, cls: rect(0, 0, 0, 0, 'c-ok'), pcls: {}, vars: { best } });
    for (let t = 0; t < R; t++) for (let l = 0; l < Cn; l++) for (let bo = t; bo < R; bo++) for (let r = l; r < Cn; r++) {
      tried++;
      const sum = P[bo + 1][r + 1] - P[t][r + 1] - P[bo + 1][l] + P[t][l];
      if (sum > best) {
        best = sum; b = [t, l, bo, r];
        const pc = { [(bo + 1) + ',' + (r + 1)]: 'c-ok', [t + ',' + (r + 1)]: 'c-bad', [(bo + 1) + ',' + l]: 'c-bad', [t + ',' + l]: 'c-b' };
        fr.push({ line: [12, 13, 14, 15, 16], msg: `Đã thử ${tried} hình. (${t},${l})–(${bo},${r}): sum = P[${bo + 1}][${r + 1}] − P[${t}][${r + 1}] − P[${bo + 1}][${l}] + P[${t}][${l}] = ${P[bo + 1][r + 1]} − ${P[t][r + 1]} − ${P[bo + 1][l]} + ${P[t][l]} = <b>${sum}</b> &gt; best → cập nhật.`, A, P, cls: rect(t, l, bo, r, 'c-a'), pcls: pc, vars: { best, r1: t, c1: l, r2: bo, c2: r } });
      }
    }
    fr.push({ line: 20, msg: `Đã thử tất cả ${tried} hình chữ nhật. Kết quả best = <b>${best}</b>, (r1,c1) = (${b[0]},${b[1]}), (r2,c2) = (${b[2]},${b[3]}).`, A, P, cls: rect(b[0], b[1], b[2], b[3], 'c-ok'), pcls: {}, vars: { best, r1: b[0], c1: b[1], r2: b[2], c2: b[3] } });
    return fr;
  },
  render: f => `<div style="display:flex;gap:24px;flex-wrap:wrap"><div><b style="font-size:13px">A</b>${V.grid(f.A, { cls: f.cls })}</div><div><b style="font-size:13px">P (tiền tố)</b>${V.grid(f.P, { cls: f.pcls })}</div></div>`
}));

const THOR_DEFAULT = '..L.L./..L.../L#T..L/.#..../L.#...';
widget('thor', el => Stepper(el, {
  title: 'Duyệt 8 hướng: Thor ném búa (đề Ragnarok câu 4b)', tag: 'mảng DX, DY',
  code: S`int countHits(char a[][MAX], int m, int n) {
    const int DX[8] = {-1, -1, -1, 0, 0, 1, 1, 1};
    const int DY[8] = {-1, 0, 1, -1, 1, -1, 0, 1};
    int x, y;
    findThor(a, m, n, x, y);
    int hits = 0;
    for (int d = 0; d < 8; d++) {
        int i = x + DX[d], j = y + DY[d];
        while (i >= 0 && i < m && j >= 0 && j < n && a[i][j] == '.') {
            i += DX[d];               // bay tiếp qua ô trống
            j += DY[d];
        }
        if (i >= 0 && i < m && j >= 0 && j < n && a[i][j] == 'L')
            hits++;
    }
    return hits;
}`,
  inputs: [{ id: 'g', label: 'Sân (hàng cách nhau bởi /) =', value: THOR_DEFAULT, size: 38 }],
  build: v => {
    const g = v.g.split('/').map(r => r.trim().split(''));
    if (g.some(r => r.length !== g[0].length)) throw 'Các hàng phải dài bằng nhau.';
    let x = -1, y = -1; g.forEach((r, i) => r.forEach((c, j) => { if (c === 'T') { x = i; y = j; } }));
    if (x < 0) throw 'Cần có đúng một ô T.';
    const m = g.length, n = g[0].length;
    const DX = [-1, -1, -1, 0, 0, 1, 1, 1], DY = [-1, 0, 1, -1, 1, -1, 0, 1];
    const NAME = ['chéo lên-trái', 'lên', 'chéo lên-phải', 'trái', 'phải', 'chéo xuống-trái', 'xuống', 'chéo xuống-phải'];
    const fr = []; let hits = 0; const hitCls = {};
    fr.push({ line: 5, msg: `Thor ở (${x}, ${y}). DX[d], DY[d] là độ dời hàng/cột của hướng d.`, g, cls: { [x + ',' + y]: 'c-a' }, vars: { x, y, hits } });
    for (let d = 0; d < 8; d++) {
      let i = x + DX[d], j = y + DY[d]; const path = {};
      while (i >= 0 && i < m && j >= 0 && j < n && g[i][j] === '.') { path[i + ',' + j] = 'c-b'; i += DX[d]; j += DY[d]; }
      const inside = i >= 0 && i < m && j >= 0 && j < n;
      let res;
      if (!inside) res = 'bay ra khỏi sân';
      else if (g[i][j] === 'L') { hits++; res = `trúng hình nhân tại (${i}, ${j})!`; hitCls[i + ',' + j] = 'c-ok'; path[i + ',' + j] = 'c-ok'; }
      else { res = `gặp '${g[i][j]}' tại (${i}, ${j}) → bị chặn`; path[i + ',' + j] = 'c-bad'; }
      fr.push({ line: [8, 9, 10, 11, 13, 14], msg: `d = ${d} (${NAME[d]}, DX = ${DX[d]}, DY = ${DY[d]}): ${res}`, g, cls: Object.assign({}, hitCls, path, { [x + ',' + y]: 'c-a' }), vars: { d, hits } });
    }
    fr.push({ line: 16, msg: `Trả về <b>${hits}</b>.`, g, cls: Object.assign({}, hitCls, { [x + ',' + y]: 'c-a' }), vars: { hits } });
    return fr;
  },
  render: f => V.grid(f.g, { cls: f.cls })
}));

widget('spiral', el => Stepper(el, {
  title: 'Duyệt xoắn ốc (spiral order)', tag: '4 biên thu hẹp dần', speed: 500,
  code: S`int top = 0, bottom = m - 1, left = 0, right = n - 1;
while (top <= bottom && left <= right) {
    for (int j = left; j <= right; j++) cout << a[top][j] << " ";
    top++;
    for (int i = top; i <= bottom; i++) cout << a[i][right] << " ";
    right--;
    if (top <= bottom) {
        for (int j = right; j >= left; j--) cout << a[bottom][j] << " ";
        bottom--;
    }
    if (left <= right) {
        for (int i = bottom; i >= top; i--) cout << a[i][left] << " ";
        left++;
    }
}`,
  inputs: [{ id: 'm', label: 'số hàng m =', value: '4', size: 3 }, { id: 'n', label: 'số cột n =', value: '5', size: 3 }],
  build: v => {
    const m = V.parseInt1(v.m, 'm'), n = V.parseInt1(v.n, 'n');
    if (m < 1 || n < 1 || m > 7 || n > 7) throw '1 ≤ m, n ≤ 7';
    const a = Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, j) => i * n + j + 1));
    const fr = []; const seen = {}; const out = [];
    let top = 0, bottom = m - 1, left = 0, right = n - 1;
    const P = (line, i, j, msg) => { if (i !== undefined) { out.push(a[i][j]); seen[i + ',' + j] = 'c-ok'; } fr.push({ line, a, cls: Object.assign({}, seen, i !== undefined ? { [i + ',' + j]: 'c-a' } : {}), msg: msg || `In a[${i}][${j}] = ${a[i][j]}`, vars: { top, bottom, left, right, output: out.join(' ') } }); };
    P(1, undefined, undefined, 'Bốn biên: top, bottom, left, right.');
    while (top <= bottom && left <= right) {
      for (let j = left; j <= right; j++) P(3, top, j);
      top++;
      for (let i = top; i <= bottom; i++) P(5, i, right);
      right--;
      if (top <= bottom) { for (let j = right; j >= left; j--) P(8, bottom, j); bottom--; }
      if (left <= right) { for (let i = bottom; i >= top; i--) P(12, i, left); left++; }
    }
    P(15, undefined, undefined, 'Hết. Kiểm tra if (top &lt;= bottom), if (left &lt;= right) để không in trùng khi ma trận không vuông.');
    return fr;
  },
  render: f => V.grid(f.a, { cls: f.cls })
}));

lesson({
  id: 'array2d', group: 'Mảng, chuỗi, struct', title: '7. Mảng 2 chiều (ma trận)',
  lead: 'Ma trận là mảng của các mảng. TCTA năm rồi có cả câu 3 (25 điểm) về ma trận. Kỹ năng then chốt: duyệt, xét ô kề, xét biên, xét hình chữ nhật con.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['decl', 'Khai báo, truyền vào hàm'], ['trav', 'Các kiểu duyệt'], ['nb', 'Ô kề: 4 hướng, 8 hướng'], ['hot', 'Hotspot (TCTA 3a)'], ['sub', 'Ma trận con (TCTA 3b)'], ['dir', '8 hướng (Ragnarok 4)'], ['spi', 'Xoắn ốc'], ['q', 'Luyện tập']])}
${ZERO.array2d()}
${H2('decl', 'Khai báo, truyền vào hàm')}
${C`
const int MAXROW = 100, MAXCOL = 100;
int A[MAXROW][MAXCOL];                 // A[i][j]: hàng i, cột j
int B[2][3] = {{1, 2, 3}, {4, 5, 6}};  // 2 hàng, 3 cột
int nRow, nCol;

// Tham số mảng 2D tĩnh: BẮT BUỘC ghi số cột (để tính địa chỉ A[i][j] = đầu + i*MAXCOL + j)
void inputMatrix(int A[][MAXCOL], int &nRow, int &nCol) {
    cin >> nRow >> nCol;
    for (int i = 0; i < nRow; i++)
        for (int j = 0; j < nCol; j++)
            cin >> A[i][j];
}`}
<p>Trong bộ nhớ, ma trận nằm <b>liên tiếp theo từng hàng</b> (row-major): A[0][0], A[0][1], ..., A[0][MAXCOL-1], A[1][0], ... Ma trận cấp phát động (${K`int**`}) xem ở bài <a href="#/dynamic">Cấp phát động</a>.</p>

${H2('trav', 'Các kiểu duyệt')}
${C`
for (int i = 0; i < nRow; i++) {        // tổng từng hàng
    int rowSum = 0;
    for (int j = 0; j < nCol; j++) rowSum += A[i][j];
}
for (int j = 0; j < nCol; j++) {        // tổng từng cột: đổi thứ tự 2 vòng lặp
    int colSum = 0;
    for (int i = 0; i < nRow; i++) colSum += A[i][j];
}
// Ma trận vuông n x n
for (int i = 0; i < n; i++) {
    mainDiag += A[i][i];                // đường chéo chính: i == j
    antiDiag += A[i][n - 1 - i];        // đường chéo phụ: i + j == n - 1
}
// Ô trên biên: i == 0 || i == nRow - 1 || j == 0 || j == nCol - 1
// Tam giác trên đường chéo chính: j > i;  dưới: j < i
// Chuyển vị: B[j][i] = A[i][j]
// Xoay trái 90°: B[nCol - 1 - j][i] = A[i][j]   (B có nCol hàng, nRow cột)`}

${H2('nb', 'Ô kề: 4 hướng, 8 hướng')}
<p>Dùng hai mảng độ dời để khỏi viết 4 (hoặc 8) câu if. Luôn kiểm tra <b>ô kề còn nằm trong ma trận</b> trước khi truy cập.</p>
${C`
const int DX[4] = {-1, 1, 0, 0};    // trên, dưới, trái, phải
const int DY[4] = {0, 0, -1, 1};
for (int d = 0; d < 4; d++) {
    int ni = i + DX[d], nj = j + DY[d];
    if (ni >= 0 && ni < nRow && nj >= 0 && nj < nCol) {
        // xử lý ô kề A[ni][nj]
    }
}`}

${H2('hot', 'Hotspot (TCTA 3a)')}
<p>Đề: ô (i, j) là hotspot nếu <b>không nằm trên biên</b> và lớn hơn 4 ô kề. Vì không xét ô biên, ô kề của ô bên trong luôn hợp lệ → không cần kiểm tra chỉ số.</p>
${W('hotspot')}

${H2('sub', 'Ma trận con tổng lớn nhất (TCTA 3b)')}
<ol class="steps">
<li><b>Cách trâu (dễ nghĩ):</b> 4 vòng for chọn (top, left, bottom, right), thêm 2 vòng for để cộng tổng → O(n⁶). Với ma trận nhỏ vẫn chấp nhận, viết nhanh, ít sai.</li>
<li><b>Cách tốt hơn:</b> tổng tiền tố 2D. Tổng hình chữ nhật = ${K`P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]`} → O(n⁴).</li>
<li>Khởi tạo best bằng <b>A[0][0]</b>, không phải 0 (ma trận toàn âm thì đáp án là số âm lớn nhất).</li>
</ol>
${W('maxsub')}

${H2('dir', 'Duyệt theo hướng (Ragnarok 4b)')}
${W('thor')}

${H2('spi', 'Duyệt xoắn ốc')}
<p>Dùng 4 biên, mỗi lần đi hết một cạnh thì thu biên đó lại. (Đề 2 senior câu 3 dùng xoắn ốc.)</p>
${W('spiral')}

${H2('q', 'Luyện tập')}
${predict('In ra gì?', S`int a[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
int s1 = 0, s2 = 0, s3 = 0;
for (int i = 0; i < 3; i++) {
    s1 += a[i][i];
    s2 += a[i][2 - i];
    for (int j = 0; j < 3; j++)
        if (j > i) s3 += a[i][j];
}
cout << s1 << " " << s2 << " " << s3 << endl;`, '15 15 11', 'Chéo chính 1+5+9 = 15, chéo phụ 3+5+7 = 15, phía trên chéo chính (j > i): 2+3+6 = 11.')}
${predict('In ra gì?', S`int a[2][3] = {{1, 2, 3}, {4, 5, 6}};
int *p = &a[0][0];
cout << p[4] << " " << *(p + 2) << " " << a[1][-1] << endl;`, '5 3 3', 'Ma trận nằm liên tiếp theo hàng: 1 2 3 4 5 6. p[4] = 5, p[2] = 3. a[1][-1] chính là ô ngay trước a[1][0], tức a[0][2] = 3 (cách viết xấu, chỉ để hiểu bộ nhớ).')}
${mcq('Đâu là điều kiện đúng để ô (i, j) nằm trên đường chéo phụ của ma trận n × n?', ['i == j', 'i + j == n', 'i + j == n - 1', 'i - j == n - 1'], 2, 'Chỉ số chạy 0..n-1: ô (0, n-1), (1, n-2)... có i + j = n - 1.')}
`
});
