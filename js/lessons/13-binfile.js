'use strict';

widget('bin-gps', el => Stepper(el, {
  title: 'Ghi và đọc GPS.DAT (đề CNTN câu 2)', tag: 'từng byte, little-endian',
  code: S`struct Point { short x, y, z; };        // sizeof = 6

bool read_points(Point* &points, int &count) {
    ifstream fin("GPS.DAT", ios::binary);
    if (!fin.is_open()) return false;
    int n;
    if (!fin.read((char*)&n, sizeof(int)) || n < 0) {   // lần truy xuất 1
        fin.close();
        return false;
    }
    points = new Point[n];
    if (!fin.read((char*)points, sizeof(Point) * n)) {  // lần 2: cả khối
        delete[] points;
        points = nullptr;
        fin.close();
        return false;
    }
    count = n;
    fin.close();
    return true;
}`,
  inputs: [{ id: 'p', label: 'Các điểm (x y z; ...)', value: '1 2 3; 300 -1 7; 0 0 258', size: 32 }],
  build: v => {
    const pts = v.p.split(';').map(s => s.trim()).filter(Boolean).map(s => V.parseInts(s, 'điểm'));
    if (pts.some(p => p.length !== 3)) throw 'Mỗi điểm cần đúng 3 số x y z.';
    if (pts.length > 5) throw 'Tối đa 5 điểm.';
    if (pts.flat().some(x => x < -32768 || x > 32767)) throw 'short chỉ chứa -32768..32767.';
    const n = pts.length;
    const bytes = [];
    V.intBytes(n, 4).forEach((b, i) => bytes.push({ h: V.hb(b), g: 0, t: `n, byte ${i}` }));
    pts.forEach((p, k) => p.forEach((c, ci) => V.intBytes(c, 2).forEach((b, i) => bytes.push({ h: V.hb(b), g: 1 + (k % 4), t: `points[${k}].${'xyz'[ci]} = ${c}, byte ${i}` }))));
    const fr = [];
    const mk = (line, msg, cur, extra) => fr.push(Object.assign({ line, msg, bytes, cur }, extra || {}));
    mk(4, `File có ${bytes.length} byte = 4 (n) + ${n} × 6 (mỗi Point 3 short). Di chuột lên ô để xem byte thuộc trường nào.`, 0, { vars: {} });
    mk(7, `read 4 byte vào n. Số nguyên lưu <b>little-endian</b> (byte thấp trước): ${bytes.slice(0, 4).map(b => b.h).join(' ')} → n = ${n}. Con trỏ đọc sang byte 4.`, 4, { vars: { n } });
    mk(11, `new Point[${n}].`, 4, { vars: { n } });
    mk(12, `read ${6 * n} byte <b>một lần</b> vào cả mảng points (ít lần truy xuất file nhất). Byte được chép nguyên xi vào bộ nhớ.`, bytes.length, { vars: { n }, pts });
    mk(18, `count = ${n}, trả về true.`, bytes.length, { vars: { n, count: n }, pts });
    return fr;
  },
  render: f => V.bytes(f.bytes, f.cur, [[0, 'n (int, 4 byte)'], [1, 'điểm 0'], [2, 'điểm 1'], [3, 'điểm 2'], [4, 'điểm 3']]) +
    (f.pts ? `<table class="t" style="font-size:13px"><tr><th>i</th><th>x</th><th>y</th><th>z</th></tr>${f.pts.map((p, i) => `<tr><td>${i}</td><td>${p[0]}</td><td>${p[1]}</td><td>${p[2]}</td></tr>`).join('')}</table>` : '')
}));

widget('bin-seek', el => Stepper(el, {
  title: 'Tìm kiếm nhị phân trực tiếp trên file (Ragnarok câu 5b)', tag: 'seekg(i * sizeof)', hideVars: false,
  code: S`int findFighter(const char* path, const char* id) {
    int n = countFighters(path);          // = kích thước file / sizeof(Fighter)
    if (n < 0) return -1;
    ifstream fin(path, ios::binary);
    int lo = 0, hi = n - 1;
    Fighter f;                            // chỉ giữ 1 bản ghi trong RAM
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        fin.seekg(mid * sizeof(Fighter)); // nhảy tới bản ghi mid
        fin.read((char*)&f, sizeof(Fighter));
        int c = strcmp(f.id, id);
        if (c == 0) { fin.close(); return mid; }
        if (c < 0) lo = mid + 1; else hi = mid - 1;
    }
    fin.close();
    return -1;
}`,
  inputs: [{ id: 'id', label: 'id cần tìm =', value: '20260125', size: 10 }],
  build: v => {
    const recs = ['20260003', '20260010', '20260125', '20260130', '20260201', '20260333', '20260450'];
    const names = ['Lu Bo', 'Adam', 'Sasaki Kojiro', 'Raiden', 'Jack', 'Buddha', 'Qin Shi Huang'];
    const id = v.id.trim();
    const SZ = 72; const fr = []; let lo = 0, hi = recs.length - 1;
    const P = (line, msg, cur, cls, vars) => fr.push({ line, msg, recs, names, cur, cls, vars });
    P(2, `File có ${recs.length * SZ} byte, sizeof(Fighter) = ${SZ} (9 + 50 + 5 byte padding + 8) → n = ${recs.length}.`, null, {}, { n: recs.length });
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const cls = {}; recs.forEach((_, i) => { if (i < lo || i > hi) cls[i] = 'dim'; }); cls[mid] = 'cur';
      P([8, 9, 10], `mid = ${mid}: seekg(${mid} × ${SZ} = ${mid * SZ}) rồi đọc 1 bản ghi → id "${recs[mid]}".`, mid, cls, { lo, hi, mid });
      const c = recs[mid] < id ? -1 : recs[mid] > id ? 1 : 0;
      if (c === 0) { P(12, `Khớp! Trả về <b>${mid}</b>.`, mid, { [mid]: 'ok' }, { lo, hi, mid }); return fr; }
      if (c < 0) lo = mid + 1; else hi = mid - 1;
      P(13, `strcmp("${recs[mid]}", "${id}") ${c < 0 ? '&lt; 0 → tìm bên phải' : '&gt; 0 → tìm bên trái'}.`, mid, cls, { lo, hi, mid });
    }
    P(16, 'lo &gt; hi → không có, trả về <b>-1</b>.', null, {}, { lo, hi });
    return fr;
  },
  render: f => `<div style="display:flex;flex-direction:column;gap:3px;font-family:var(--mono);font-size:13px">${f.recs.map((r, i) => {
    const c = f.cls[i];
    const bg = c === 'cur' ? 'var(--hl-a);color:var(--on-hl)' : c === 'ok' ? 'var(--hl-ok);color:var(--on-hl)' : 'var(--node)';
    return `<div style="display:flex;gap:10px;align-items:center;opacity:${c === 'dim' ? .35 : 1}"><span style="width:110px;color:var(--muted)">byte ${i * 72}–${i * 72 + 71}</span><span style="border:1px solid var(--node-line);padding:3px 10px;border-radius:4px;background:${bg};min-width:300px">[${i}] ${r} | ${f.names[i]}</span>${f.cur === i ? '<b style="color:var(--bad)">← seekg</b>' : ''}</div>`;
  }).join('')}</div>`
}));

widget('bin-village', el => {
  const recs = [['T', 11, 'Lan'], ['T', 12, 'Binh'], ['X', 11], ['T', 15, 'An'], ['T', 13, 'Hoa'], ['X', 12], ['X', 15], ['X', 13]];
  const bytes = []; const starts = [];
  recs.forEach((r, k) => {
    starts.push(bytes.length);
    const g = k % 5;
    bytes.push({ h: r[0], g, t: `bản ghi ${k + 1}: loại` });
    V.intBytes(r[1], 4).forEach(b => bytes.push({ h: V.hb(b), g, t: `bản ghi ${k + 1}: mã ${r[1]}` }));
    let size = 7;
    if (r[0] === 'T') { bytes.push({ h: V.hb(r[2].length), g, t: 'L' }); r[2].split('').forEach(c => bytes.push({ h: c, g, t: 'tên' })); size = 8 + r[2].length; }
    V.intBytes(size, 2).forEach(b => bytes.push({ h: V.hb(b), g, t: `kích thước bản ghi = ${size}` }));
  });
  Stepper(el, {
    title: 'Đọc ngược file nhật ký VILLAGE.bin (Làng Code câu 5a)', tag: '2 byte cuối = kích thước bản ghi',
    code: S`int countTailDeletes(const char* path) {
    ifstream fin(path, ios::binary);
    if (!fin.is_open()) return -1;
    fin.seekg(0, ios::end);
    long long pos = fin.tellg();          // pos = kích thước file
    int cnt = 0;
    while (pos > 0) {
        short size;
        fin.seekg(pos - 2);               // 2 byte cuối của bản ghi
        fin.read((char*)&size, sizeof(short));
        fin.seekg(pos - size);            // về đầu bản ghi
        char type;
        fin.read(&type, 1);
        if (type != 'X') break;           // gặp 'T' thì dừng
        cnt++;
        pos -= size;                      // lùi sang bản ghi trước
    }
    fin.close();
    return cnt;
}`,
    build: () => {
      const fr = []; let pos = bytes.length, cnt = 0;
      fr.push({ line: [4, 5], msg: `seekg(0, ios::end) rồi tellg() → pos = ${pos} (kích thước file). 8 bản ghi: T11 Lan, T12 Binh, X11, T15 An, T13 Hoa, X12, X15, X13.`, cur: pos, vars: { pos, cnt } });
      while (pos > 0) {
        const lo = bytes[pos - 2].h, hi = bytes[pos - 1].h; const size = parseInt(hi + lo, 16);
        fr.push({ line: [9, 10], msg: `seekg(pos - 2 = ${pos - 2}), đọc short: ${lo} ${hi} → size = ${size}.`, cur: pos - 2, vars: { pos, cnt, size } });
        const st = pos - size; const type = bytes[st].h;
        fr.push({ line: [11, 13], msg: `seekg(pos - size = ${st}) → đọc 1 byte loại = '${type}'.`, cur: st, vars: { pos, cnt, size, type } });
        if (type !== 'X') { fr.push({ line: 14, msg: `Gặp 'T' → dừng. Trả về cnt = <b>${cnt}</b>. (Đúng yêu cầu: trước loạt X chỉ đọc 1 bản ghi.)`, cur: st, vars: { pos, cnt } }); break; }
        cnt++; pos -= size;
        fr.push({ line: [15, 16], msg: `Là 'X' → cnt = ${cnt}, pos lùi về ${pos}.`, cur: pos, vars: { pos, cnt } });
      }
      return fr;
    },
    render: f => V.bytes(bytes, f.cur, [[0, 'bản ghi 1, 6'], [1, '2, 7'], [2, '3, 8'], [3, '4'], [4, '5']])
  });
});

lesson({
  id: 'binfile', group: 'File', title: '13. File nhị phân',
  lead: 'File nhị phân lưu đúng các byte trong bộ nhớ (không đổi sang chữ). Đề CNTN câu 2, đề senior câu 5–6 đều có. Ưu điểm: đọc/ghi nhanh cả struct, nhảy thẳng tới bản ghi thứ i.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['diff', 'Văn bản vs nhị phân'], ['rw', 'read / write'], ['seek', 'Di chuyển con trỏ file'], ['gps', 'Header + mảng (CNTN)'], ['rec', 'File toàn bản ghi struct'], ['upd', 'Sửa tại chỗ'], ['var', 'Bản ghi độ dài thay đổi'], ['rules', 'Lưu ý quan trọng'], ['q', 'Luyện tập']])}
${ZERO.binfile()}
${H2('diff', 'Văn bản vs nhị phân')}
<table class="t">
<tr><th></th><th>Văn bản</th><th>Nhị phân</th></tr>
<tr><td>Số ${K`int x = 258`} lưu thành</td><td>3 ký tự '2' '5' '8' (độ dài thay đổi)</td><td>4 byte ${K`02 01 00 00`} (luôn 4 byte)</td></tr>
<tr><td>Mở file</td><td>${K`ifstream fin("a.txt")`}</td><td>${K`ifstream fin("a.dat", ios::binary)`}</td></tr>
<tr><td>Đọc/ghi</td><td>${K`>>`}, ${K`<<`}, ${K`getline`}</td><td>${K`read`}, ${K`write`}</td></tr>
<tr><td>Truy cập phần tử thứ i</td><td>Phải đọc tuần tự từ đầu</td><td>Nhảy thẳng: ${K`seekg(i * sizeof(T))`}</td></tr>
<tr><td>Mở bằng Notepad</td><td>Đọc được</td><td>Ký tự lạ</td></tr>
</table>

${H2('rw', 'read / write')}
${C`
// Ghi
ofstream fout("data.bin", ios::binary);
int n = 3;
fout.write((char*)&n, sizeof(int));                // ghi 4 byte của n
Student a[3];
fout.write((char*)a, sizeof(Student) * n);         // ghi cả mảng một lần
fout.write((char*)&a[0], sizeof(Student));         // ghi 1 struct
fout.close();

// Đọc
ifstream fin("data.bin", ios::binary);
fin.read((char*)&n, sizeof(int));
fin.read((char*)a, sizeof(Student) * n);
// read trả về fin -> dùng làm điều kiện: đọc tới hết file
Student s;
while (fin.read((char*)&s, sizeof(Student))) { ... }
fin.gcount();                                       // số byte vừa đọc được`}
<p>${K`(char*)&x`}: đổi địa chỉ của x sang ${K`char*`} (con trỏ tới byte) vì read/write làm việc với byte. Tham số thứ hai là <b>số byte</b>.</p>

${ck('binfile:rw')}

${H2('seek', 'Di chuyển con trỏ file')}
<table class="t">
<tr><th>Lệnh</th><th>Ý nghĩa</th></tr>
<tr><td>${K`fin.seekg(k)`}</td><td>Đặt con trỏ <b>đọc</b> tới byte thứ k (tính từ đầu)</td></tr>
<tr><td>${K`fin.seekg(k, ios::cur)`}</td><td>Dời k byte so với vị trí hiện tại (k có thể âm)</td></tr>
<tr><td>${K`fin.seekg(-k, ios::end)`}</td><td>Tới k byte trước cuối file</td></tr>
<tr><td>${K`fin.tellg()`}</td><td>Vị trí hiện tại. ${K`seekg(0, ios::end); tellg()`} = <b>kích thước file</b></td></tr>
<tr><td>${K`f.seekp(k)`} / ${K`f.tellp()`}</td><td>Như trên nhưng cho con trỏ <b>ghi</b></td></tr>
</table>
${C`
int countRecords(const char* path) {          // không đọc dữ liệu nào vào RAM
    ifstream fin(path, ios::binary);
    if (!fin.is_open()) return -1;
    fin.seekg(0, ios::end);
    int n = fin.tellg() / sizeof(Fighter);
    fin.close();
    return n;
}
bool readRecord(ifstream &fin, int i, Fighter &f) {   // đọc bản ghi thứ i
    fin.seekg((long long)i * sizeof(Fighter));
    return (bool)fin.read((char*)&f, sizeof(Fighter));
}`}
${W('bin-seek')}

${ck('binfile:seek')}

${H2('gps', 'Header + mảng (CNTN câu 2)')}
<p>File gồm 4 byte số lượng n, tiếp theo là n bản ghi. Đề yêu cầu "số lần truy xuất file ít nhất": đọc n (1 lần), cấp phát, đọc cả khối n bản ghi (1 lần). Đừng đọc từng điểm hoặc từng tọa độ.</p>
${W('bin-gps')}

${ck('binfile:gps')}

${H2('rec', 'File toàn bản ghi struct (không có header)')}
${C`
int readStudents(Student a[], const char* filename) {   // đề 1 senior câu 6.1
    ifstream fin(filename, ios::binary);
    if (!fin.is_open()) return 0;
    int n = 0;
    while (fin.read((char*)&a[n], sizeof(Student))) n++;
    fin.close();
    return n;
}
// Xoá các bản ghi thoả điều kiện: đọc hết vào mảng, rồi GHI ĐÈ lại file chỉ với các bản ghi giữ lại
ofstream fout(filename, ios::binary);          // mở ghi -> nội dung cũ bị xoá
for (int i = 0; i < n; i++)
    if (!shouldRemove(a[i])) fout.write((char*)&a[i], sizeof(Student));`}

${ck('binfile:rec')}

${H2('upd', 'Sửa tại chỗ một bản ghi')}
${C`
bool addPower(const char* path, const char* id, double bonus) {   // Ragnarok 5c
    int idx = findFighter(path, id);
    if (idx == -1) return false;
    fstream f(path, ios::in | ios::out | ios::binary);   // vừa đọc vừa ghi, KHÔNG xoá file
    if (!f.is_open()) return false;
    Fighter x;
    f.seekg((long long)idx * sizeof(Fighter));
    f.read((char*)&x, sizeof(Fighter));
    x.power += bonus;
    f.seekp((long long)idx * sizeof(Fighter));           // quay lại đúng chỗ
    f.write((char*)&x, sizeof(Fighter));                 // ghi đè đúng 1 bản ghi
    f.close();
    return true;
}`}
${warn('Đừng dùng ofstream để sửa', R`${K`ofstream f(path, ios::binary)`} sẽ <b>xoá sạch</b> file cũ. Muốn sửa một phần phải dùng ${K`fstream`} với ${K`ios::in | ios::out | ios::binary`}.`)}

${ck('binfile:upd')}

${H2('var', 'Bản ghi độ dài thay đổi (Làng Code câu 5)')}
<p>Khi mỗi bản ghi có độ dài khác nhau, không thể nhảy bằng ${K`i * sizeof`}. Đề cho mỗi bản ghi kết thúc bằng 2 byte kích thước, nên có thể <b>đọc ngược</b> từ cuối file:</p>
${W('bin-village')}
${C`
// Đọc xuôi một bản ghi thêm khách: 'T' | id (4) | L (1) | tên (L byte, không '\0') | size (2)
char type;  int id;  unsigned char len;  short size;
fin.read(&type, 1);
fin.read((char*)&id, sizeof(int));
fin.read((char*)&len, 1);
fin.read(c.name, len);
c.name[len] = '\0';                // file không lưu '\0' -> tự thêm
fin.read((char*)&size, sizeof(short));`}

${H2('rules', 'Lưu ý quan trọng')}
<ul>
<li><b>Luôn</b> có ${K`ios::binary`}. Thiếu nó, trên Windows byte 0x0A có thể bị đổi thành 0x0D 0x0A → hỏng dữ liệu.</li>
<li><b>Không</b> ghi struct chứa ${K`string`}, con trỏ (${K`char*`}, ${K`Node*`}) vào file nhị phân: chỉ địa chỉ được ghi, không phải nội dung. Dùng ${K`char name[50]`}.</li>
<li>Kích thước đọc phải khớp kích thước ghi: đề nói "số nguyên 2 byte" → ${K`short`}, "4 byte" → ${K`int`}. Chú ý padding của struct (bài <a href="#/struct">Struct</a>).</li>
<li>Đọc ghi số lượng lớn: tính offset bằng ${K`long long`} để không tràn.</li>
<li>Đọc DSLK từ file nhị phân: đọc từng bản ghi vào biến tạm, rồi ${K`new Node`} và gán ${K`node->data = tmp`} (đề 2 senior câu 6.1).</li>
</ul>

${ck('binfile:rules')}

${H2('q', 'Luyện tập')}
${mcq('File nhị phân chỉ gồm các bản ghi <code>struct R { int a; double b; };</code> (sizeof = 16). File dài 160 byte. Bản ghi thứ 3 (đếm từ 0) bắt đầu ở byte nào?', ['3', '36', '48', '64'], 2, 'offset = i × sizeof = 3 × 16 = 48. File có 160 / 16 = 10 bản ghi.')}
${mcq('Ghi <code>int x = 258;</code> bằng <code>write((char*)&amp;x, 4)</code> trên máy x86 cho ra 4 byte nào?', ['00 00 01 02', '02 01 00 00', '32 35 38 00', '01 02 00 00'], 1, '258 = 0x00000102. Máy x86 là little-endian: byte thấp ghi trước → 02 01 00 00.')}
${bughunt({ q: 'Hàm đếm số bản ghi Fighter trong file và cộng điểm cho bản ghi idx. Tìm 3 lỗi.', code: S`bool bonus(const char* path, int idx, double b) {
    ofstream f(path, ios::binary);
    f.seekg(0, ios::end);
    int n = f.tellg() / sizeof(Fighter);
    if (idx >= n) return false;
    Fighter x;
    f.seekg(idx * sizeof(Fighter));
    f.read((char*)&x, sizeof(Fighter));
    x.power += b;
    f.write((char*)&x, sizeof(Fighter));
    f.close();
    return true;
}`, bugs: [
  { line: 2, why: 'ofstream xoá nội dung file và không đọc được. Cần fstream đọc + ghi.', fix: 'fstream f(path, ios::in | ios::out | ios::binary);' },
  { line: 5, why: 'Không kiểm tra idx âm (và nên kiểm tra mở file thành công).', fix: 'if (idx < 0 || idx >= n) return false;' },
  { line: 10, why: 'Sau khi read, con trỏ ghi đã ở bản ghi idx + 1 → ghi đè nhầm bản ghi kế tiếp. Phải seekp về lại.', fix: 'f.seekp(idx * sizeof(Fighter)); f.write((char*)&x, sizeof(Fighter));' }] })}
`
});
