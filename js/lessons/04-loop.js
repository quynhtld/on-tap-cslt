'use strict';

// Bảng trace: frame.rows = [[...]], frame.head = [...]
V.traceTable = (head, rows, curRow) => `<table class="t" style="font-family:var(--mono);font-size:13.5px"><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>
  ${rows.map((r, i) => `<tr ${i === curRow ? 'style="background:var(--hl-line)"' : ''}>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;

widget('digits', el => Stepper(el, {
  title: 'Vòng while tách chữ số: tổng chữ số & số đảo ngược', tag: 'lập bảng trace',
  code: S`int n = 1234;
int sum = 0, rev = 0;
while (n > 0) {
    int d = n % 10;      // chữ số cuối
    sum += d;
    rev = rev * 10 + d;
    n /= 10;             // bỏ chữ số cuối
}
cout << sum << " " << rev;`,
  inputs: [{ id: 'n', label: 'n =', value: '1234', size: 10 }],
  build: v => {
    let n = V.parseInt1(v.n, 'n');
    if (n < 0 || n > 999999999) throw 'Chọn 0 ≤ n ≤ 999999999';
    const t = new Tracer(); const rows = [];
    t.vars = { n, sum: 0, rev: 0 };
    t.f(1, `n = ${n}`, { rows: [] });
    t.f(2, 'Khởi tạo sum = 0, rev = 0. (Quên khởi tạo → giá trị rác!)', { rows: [] });
    let it = 0;
    while (true) {
      t.f(3, `Kiểm tra n = ${n} > 0 → ${n > 0 ? 'đúng, vào vòng lặp' : 'sai, thoát vòng lặp'}`, { rows: V.clone(rows), cur: rows.length - 1 });
      if (!(n > 0)) break;
      it++;
      const d = n % 10; t.vars.d = d;
      t.f(4, `d = ${n} % 10 = ${d}`, { rows: V.clone(rows), cur: rows.length - 1 });
      t.vars.sum += d; t.f(5, `sum = ${t.vars.sum}`, { rows: V.clone(rows) });
      t.vars.rev = t.vars.rev * 10 + d; t.f(6, `rev = rev * 10 + d = ${t.vars.rev}`, { rows: V.clone(rows) });
      const old = n; n = Math.trunc(n / 10); t.vars.n = n;
      rows.push([it, old, d, t.vars.sum, t.vars.rev, n]);
      t.f(7, `n = ${old} / 10 = ${n} (chia nguyên)`, { rows: V.clone(rows), cur: rows.length - 1 });
    }
    t.f(9, `In ra: <b>${t.vars.sum} ${t.vars.rev}</b>`, { rows: V.clone(rows) });
    return t.frames;
  },
  render: f => V.traceTable(['lần', 'n trước', 'd', 'sum', 'rev', 'n sau'], f.rows, f.cur)
}));

widget('pyramid', el => Stepper(el, {
  title: 'Vòng lặp lồng nhau: kim tự tháp rỗng (đề 2 câu 1.1)', tag: 'vẽ từng ký tự', speed: 350,
  code: S`void hollowPyramid(int h) {
    for (int i = 1; i <= h; i++) {
        for (int s = 0; s < h - i; s++)
            cout << ' ';
        for (int j = 1; j <= 2 * i - 1; j++) {
            if (j == 1 || j == 2 * i - 1 || i == h)
                cout << '*';
            else
                cout << ' ';
        }
        cout << endl;
    }
}`,
  inputs: [{ id: 'h', label: 'h =', value: '4', size: 4 }],
  build: v => {
    const h = V.parseInt1(v.h, 'h');
    if (h < 1 || h > 7) throw 'Chọn 1 ≤ h ≤ 7';
    const t = new Tracer();
    const W = 2 * h - 1;
    const g = Array.from({ length: h }, () => Array(W).fill(''));
    let r = 0, c = 0;
    t.vars = { h };
    t.f(1, `Vẽ kim tự tháp cao ${h}. Dòng i có (h - i) dấu cách rồi (2i - 1) ký tự.`, { g, r, c });
    for (let i = 1; i <= h; i++) {
      t.vars = { h, i }; c = 0;
      t.f(2, `Dòng i = ${i}: cần ${h - i} dấu cách, rồi ${2 * i - 1} vị trí j.`, { g, r, c });
      for (let s = 0; s < h - i; s++) { g[r][c] = '·'; c++; }
      if (h - i > 0) t.f([3, 4], `In ${h - i} dấu cách (hiển thị bằng ·).`, { g, r, c });
      for (let j = 1; j <= 2 * i - 1; j++) {
        t.vars.j = j;
        const star = j === 1 || j === 2 * i - 1 || i === h;
        g[r][c] = star ? '*' : '·'; c++;
        t.f(star ? [6, 7] : [6, 9], star ? `j = ${j}: ${i === h ? 'dòng cuối' : (j === 1 ? 'mép trái' : 'mép phải')} → in *` : `j = ${j}: ở giữa → in dấu cách`, { g, r, c });
      }
      t.f(11, 'Xuống dòng.', { g, r, c });
      r++;
    }
    return t.frames;
  },
  render: f => {
    const cls = {}; if (f.r < f.g.length && f.c > 0) cls[f.r + ',' + (f.c - 1)] = 'c-a';
    return V.grid(f.g, { cls });
  }
}));

lesson({
  id: 'loop', group: 'Kiến thức nền', title: '4. Vòng lặp: for, while, do–while',
  lead: 'Vòng lặp lặp lại một khối lệnh. Phải nắm chắc: khi nào kiểm tra điều kiện, biến đếm có giá trị gì khi thoát, và cách lập bảng trace.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['three', 'Ba loại vòng lặp'], ['bc', 'break và continue'], ['trace', 'Lập bảng trace'], ['pre', 'while(--x) và while(x--)'], ['pat', 'Các mẫu vòng lặp hay dùng'], ['nest', 'Vòng lặp lồng nhau'], ['bug', 'Lỗi thường gặp'], ['q', 'Luyện tập']])}
${ZERO.loop()}

${H2('three', 'Ba loại vòng lặp')}
${C`
for (int i = 0; i < n; i++) {   // 1) khởi tạo  2) kiểm tra  3) thân  4) bước nhảy, quay lại 2)
    cout << i << " ";
}

int i = 0;
while (i < n) {                 // kiểm tra TRƯỚC: có thể chạy 0 lần
    cout << i << " ";
    i++;
}

int x;
do {                            // kiểm tra SAU: luôn chạy ít nhất 1 lần
    cout << "Nhap x > 0: ";
    cin >> x;
} while (x <= 0);               // nhớ dấu ; ở cuối do-while`}
<table class="t">
<tr><th></th><th>for</th><th>while</th><th>do–while</th></tr>
<tr><td>Khi nào dùng</td><td>Biết trước số lần lặp (duyệt mảng 0..n-1)</td><td>Lặp đến khi điều kiện sai, không biết trước số lần (tách chữ số, duyệt DSLK, đọc file)</td><td>Cần chạy ít nhất 1 lần (nhập lại đến khi hợp lệ, menu)</td></tr>
<tr><td>Số lần chạy tối thiểu</td><td>0</td><td>0</td><td>1</td></tr>
</table>
<p>Sau ${K`for (int i = 0; i < n; i++)`} kết thúc, nếu i khai báo bên ngoài thì <b>i == n</b> (lần kiểm tra cuối cùng thất bại).</p>

${H2('bc', 'break và continue')}
<ul>
<li>${K`break`}: thoát ngay khỏi vòng lặp <b>gần nhất</b> (chỉ 1 tầng nếu lồng nhau).</li>
<li>${K`continue`}: bỏ qua phần còn lại của lần lặp hiện tại, nhảy tới lần sau (với for: vẫn chạy bước nhảy ${K`i++`}).</li>
</ul>
${C`
for (int i = 1; i <= 10; i++) {
    if (i % 2 == 0) continue;   // bỏ qua số chẵn
    if (i > 7) break;           // dừng hẳn khi i > 7
    cout << i << " ";           // in: 1 3 5 7
}`}

${H2('trace', 'Lập bảng trace')}
<p>Với câu hỏi "in ra gì", hãy lập bảng: mỗi hàng là một lần lặp, mỗi cột là một biến. Visualizer dưới đây tự lập bảng cho bạn xem mẫu:</p>
${W('digits')}

${H2('pre', 'while(--x) và while(x--)')}
<p>Câu 2a đề Làng Code có đoạn này. Khác biệt nằm ở <b>giá trị dùng để kiểm tra</b> và <b>giá trị x sau khi thoát</b>:</p>
<div class="cols"><div>${C`
int x = 3, m = 0;
while (--x) m++;
// kiểm tra: 2 (đúng) 1 (đúng) 0 (sai)
// x = 0, m = 2`}</div><div>${C`
int y = 3, n = 0;
while (y--) n++;
// kiểm tra: 3, 2, 1 (đúng), 0 (sai)
// nhưng sau lần kiểm tra cuối y vẫn bị giảm
// y = -1, n = 3`}</div></div>
${predict('In ra gì?', S`int x = 3, y = 3, m = 0, n = 0;
while (--x) m++;
while (y--) n++;
cout << x << " " << m << endl;
cout << y << " " << n << endl;`, '0 2\n-1 3', 'Với y--: lần kiểm tra cuối dùng giá trị 0 (sai) nhưng y vẫn bị trừ thành -1.')}

${H2('pat', 'Các mẫu vòng lặp hay dùng')}
${C`
// Tổng, đếm
int sum = 0, count = 0;
for (int i = 0; i < n; i++) {
    sum += a[i];
    if (a[i] % 2 == 0) count++;
}

// Tìm max (khởi tạo bằng PHẦN TỬ ĐẦU, không phải 0 - mảng có thể toàn số âm)
int maxValue = a[0];
for (int i = 1; i < n; i++)
    if (a[i] > maxValue) maxValue = a[i];

// Kiểm tra số nguyên tố (chỉ cần thử đến căn n)
bool isPrime(int x) {
    if (x < 2) return false;
    for (int i = 2; i * i <= x; i++)
        if (x % i == 0) return false;
    return true;
}

// Kiểm tra "tất cả" / "tồn tại": dùng cờ bool
bool allPositive = true;
for (int i = 0; i < n; i++)
    if (a[i] <= 0) { allPositive = false; break; }

// Tính tổng S = 1 + 1/2 + ... + 1/n  (chú ý 1.0 để chia số thực)
double s = 0;
for (int i = 1; i <= n; i++) s += 1.0 / i;

// Lũy thừa không dùng pow: nhân dồn
double p = 1;
for (int i = 1; i <= n; i++) p *= x;     // p = x^n`}

${H2('nest', 'Vòng lặp lồng nhau')}
<p>Vòng trong chạy <b>hết</b> mỗi lần vòng ngoài chạy 1 bước. Với bài "vẽ hình bằng dấu *", hãy tìm công thức theo số dòng i: dòng i có bao nhiêu dấu cách, bao nhiêu ký tự, vị trí nào là *.</p>
${W('pyramid')}

${H2('bug', 'Lỗi thường gặp')}
<table class="t">
<tr><th>Code sai</th><th>Vấn đề</th></tr>
<tr><td>${K`for (int i = 0; i <= n; i++) a[i]`}</td><td>Off-by-one: truy cập ${K`a[n]`} nằm ngoài mảng</td></tr>
<tr><td>${K`for (...);`} ${K`{ ... }`}</td><td>Dấu ${K`;`} làm thân vòng lặp rỗng</td></tr>
<tr><td>${K`while (i < n) { ... }`} quên ${K`i++`}</td><td>Lặp vô hạn</td></tr>
<tr><td>${K`for (unsigned i = n - 1; i >= 0; i--)`}</td><td>unsigned không bao giờ âm → lặp vô hạn</td></tr>
<tr><td>${K`int sum;`} rồi ${K`sum += ...`}</td><td>Chưa khởi tạo → giá trị rác</td></tr>
<tr><td>Khai báo biến kết quả <b>bên trong</b> vòng lặp</td><td>Bị khởi tạo lại mỗi lần lặp, mất kết quả</td></tr>
</table>

${H2('q', 'Luyện tập')}
${predict('In ra gì?', S`int s = 0;
for (int i = 1; i <= 10; i++) {
    if (i % 3 == 0) continue;
    if (i == 8) break;
    s += i;
}
cout << s << endl;`, '19', 'i = 1 (s = 1), 2 (s = 3), 3 bị continue, 4 (7), 5 (12), 6 bị continue, 7 (19), 8 thì break. s = 19.')}
${predict('In ra gì?', S`int count = 0;
for (int i = 0; i < 4; i++)
    for (int j = i; j < 4; j++)
        count++;
cout << count << endl;`, '10', 'i = 0: j chạy 4 lần; i = 1: 3 lần; i = 2: 2; i = 3: 1. Tổng 4 + 3 + 2 + 1 = 10. Đây là số cặp (i, j) với i ≤ j — giống vòng lặp sắp xếp trong câu 2c đề TCTA.')}
${predict('In ra gì?', S`int i = 10;
do {
    cout << i << " ";
    i += 5;
} while (i < 10);
cout << i << endl;`, '10 15', 'do–while chạy thân 1 lần trước (in 10, i = 15), rồi mới kiểm tra 15 < 10 sai → thoát.')}
${mcq('Sau <code>int i; for (i = 0; i &lt; 5; i++) {}</code>, i bằng bao nhiêu?', ['4', '5', '6', 'Không xác định'], 1, 'Vòng lặp thoát khi điều kiện i &lt; 5 sai lần đầu, tức i = 5.')}
`
});
