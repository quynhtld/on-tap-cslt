'use strict';

/* Mô phỏng ifstream ở mức ký tự: >>, getline, ignore, cờ fail/eof */
class StreamSim {
  constructor(buf) { this.buf = buf; this.pos = 0; this.fail = false; this.eof = false; }
  ws() { while (this.pos < this.buf.length && /\s/.test(this.buf[this.pos])) this.pos++; }
  num(isInt) {
    if (this.fail) return { ok: false, v: 0 };
    this.ws();
    if (this.pos >= this.buf.length) { this.eof = true; this.fail = true; return { ok: false, v: 0, why: 'hết file' }; }
    const re = isInt ? /^[+-]?\d+/ : /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/;
    const m = this.buf.slice(this.pos).match(re);
    if (!m) { this.fail = true; return { ok: false, v: 0, why: `gặp '${this.buf[this.pos]}' không phải số` }; }
    this.pos += m[0].length;
    if (this.pos >= this.buf.length) this.eof = true;
    return { ok: true, v: isInt ? parseInt(m[0], 10) : parseFloat(m[0]) };
  }
  ch() {
    if (this.fail) return { ok: false, v: '' };
    this.ws();
    if (this.pos >= this.buf.length) { this.eof = true; this.fail = true; return { ok: false, v: '' }; }
    return { ok: true, v: this.buf[this.pos++] };
  }
  getline(delim, max) {
    if (this.fail) return { ok: false, v: '' };
    if (this.pos >= this.buf.length) { this.eof = true; this.fail = true; return { ok: false, v: '', why: 'hết file' }; }
    let s = '';
    while (this.pos < this.buf.length && this.buf[this.pos] !== delim) {
      if (max && s.length >= max - 1) { this.fail = true; return { ok: false, v: s, why: 'dòng dài quá kích thước mảng' }; }
      s += this.buf[this.pos++];
    }
    if (this.pos < this.buf.length) this.pos++; else this.eof = true;
    return { ok: true, v: s };
  }
  ignore(n, delim) {
    if (this.fail) return;
    let k = 0;
    while (k < n && this.pos < this.buf.length) { const c = this.buf[this.pos++]; k++; if (c === delim) return; }
    if (this.pos >= this.buf.length && k < n) this.eof = true;
  }
}
function streamView(f) {
  const cells = f.buf.split('').map((c, i) => ({ h: c === '\n' ? '↵' : c === ' ' ? '␣' : c, g: f.done && f.done[i] !== undefined ? f.done[i] : undefined }));
  return `<div style="font-size:12px;color:var(--muted);margin-bottom:2px">Nội dung file (↵ = xuống dòng). Ô viền đỏ = vị trí con trỏ đọc. Màu = phần đã được đọc vào biến.</div>
    ${V.bytes(cells, f.pos)}
    <div style="font-family:var(--mono);font-size:13px;margin:4px 0">fail = <b style="color:${f.fail ? 'var(--bad)' : 'inherit'}">${f.fail}</b>, eof = <b>${f.eof}</b>  →  <code>if (fin)</code> / <code>while (fin &gt;&gt; ...)</code> ${f.fail ? 'là <b style="color:var(--bad)">false</b>' : 'là true'}</div>
    ${f.table ? `<table class="t" style="font-size:13px">${f.table.map((r, i) => `<tr>${r.map(c => i === 0 ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>` : ''}`;
}
function streamFrames(buf, script) {
  // script(sim, step) ; step(line, msg, extra) ghi 1 frame
  const sim = new StreamSim(buf);
  const fr = [];
  const done = {};
  let color = 0;
  const mark = (from, to) => { for (let i = from; i < to; i++) done[i] = color % 5; color++; };
  const step = (line, msg, extra) => fr.push(Object.assign({ line, msg, buf, pos: sim.pos, fail: sim.fail, eof: sim.eof, done: Object.assign({}, done) }, V.clone(extra || {})));
  script(sim, step, mark);
  return fr;
}

const PRODUCTS_TXT = 'P01|But bi|Van phong pham|5000|100\nP02|Laptop Dell|Dien tu|15000000|5\nP03|Chuot|Dien tu|250000|30\n';
widget('fs-products', el => Stepper(el, {
  title: 'Đọc file có dấu | vào mảng struct (TCTA câu 1b)', tag: 'xem con trỏ đọc file',
  code: S`int readProducts(const char* infile, Product products[], int maxSize) {
    ifstream fin(infile);
    if (!fin.is_open()) return 0;
    int n = 0;
    while (n < maxSize && fin.getline(products[n].code, 20, '|')) {
        fin.getline(products[n].name, 100, '|');
        fin.getline(products[n].category, 50, '|');
        fin >> products[n].price;
        fin.ignore();                 // bỏ dấu '|'
        fin >> products[n].quantity;
        fin.ignore(1000, '\n');       // bỏ phần còn lại của dòng ('\n')
        n++;
    }
    fin.close();
    return n;
}`,
  inputs: [{ id: 'f', label: 'products.txt', value: PRODUCTS_TXT, area: true, rows: 4 }],
  build: v => {
    const buf = v.f.replace(/\r/g, '');
    if (buf.length > 220) throw 'File minh hoạ tối đa ~220 ký tự.';
    const rows = [['n', 'code', 'name', 'category', 'price', 'quantity']];
    return streamFrames(buf, (sim, step, mark) => {
      step(2, 'Mở file. Con trỏ đọc ở đầu file.', { table: rows, vars: { n: 0 } });
      let n = 0;
      while (true) {
        let p0 = sim.pos;
        const code = sim.getline('|', 20);
        if (!code.ok) { step(5, `getline thất bại (${code.why || 'lỗi'}) → fin ở trạng thái fail → <b>thoát vòng lặp</b>.`, { table: rows, vars: { n } }); break; }
        mark(p0, sim.pos);
        const row = [n, code.v, '', '', '', '']; rows.push(row);
        step(5, `getline(code, 20, '|'): đọc tới dấu '|' → code = "${code.v}". Dấu '|' bị lấy ra và <b>bỏ đi</b>.`, { table: rows, vars: { n } });
        p0 = sim.pos; const name = sim.getline('|', 100); mark(p0, sim.pos); row[2] = name.v;
        step(6, `name = "${name.v}" (getline đọc được cả khoảng trắng).`, { table: rows, vars: { n } });
        p0 = sim.pos; const cat = sim.getline('|', 50); mark(p0, sim.pos); row[3] = cat.v;
        step(7, `category = "${cat.v}".`, { table: rows, vars: { n } });
        p0 = sim.pos; const pr = sim.num(false); mark(p0, sim.pos); row[4] = pr.ok ? pr.v : 'LỖI';
        step(8, pr.ok ? `fin &gt;&gt; price: đọc số ${pr.v}, <b>dừng ngay trước dấu '|'</b> (không lấy nó).` : `Đọc price thất bại: ${pr.why}.`, { table: rows, vars: { n } });
        sim.ignore(1, '\n');
        step(9, 'fin.ignore(): bỏ đúng 1 ký tự (dấu \'|\'). Thiếu lệnh này thì lệnh >> tiếp theo sẽ gặp \'|\' và thất bại.', { table: rows, vars: { n } });
        p0 = sim.pos; const q = sim.num(true); mark(p0, sim.pos); row[5] = q.ok ? q.v : 'LỖI';
        step(10, q.ok ? `quantity = ${q.v}. Con trỏ dừng trước '\\n'.` : `Đọc quantity thất bại: ${q.why}.`, { table: rows, vars: { n } });
        sim.ignore(1000, '\n');
        step(11, 'ignore(1000, \'\\n\'): bỏ tới hết ký tự xuống dòng. Nếu không, getline lần sau sẽ đọc "\\nP02" thành code!', { table: rows, vars: { n } });
        n++;
        step(12, `n = ${n}.`, { table: rows, vars: { n } });
        if (n > 8) break;
      }
      step(15, `Trả về n = <b>${n}</b>.`, { table: rows, vars: { n } });
    });
  },
  render: streamView
}));

widget('fs-rating', el => Stepper(el, {
  title: 'Đọc dạng uid:pid:score bằng biến char (CQ câu 3)', tag: '>> liên tiếp',
  code: S`int uid, pid;
double score;
char colon;          // biến "hứng" dấu ':'
int count = 0;
while (fin >> uid >> colon >> pid >> colon >> score) {
    count++;
    // xử lý (uid, pid, score) ...
}`,
  inputs: [{ id: 'f', label: 'rating.txt', value: '10:100:2.0\n20:200:3.5\n30:200:4.0\n', area: true, rows: 3 }],
  build: v => {
    const buf = v.f.replace(/\r/g, '');
    const rows = [['lần', 'uid', 'pid', 'score']];
    return streamFrames(buf, (sim, step, mark) => {
      step(4, 'Bắt đầu.', { table: rows, vars: { count: 0 } });
      let count = 0;
      while (count < 10) {
        const row = [count + 1, '', '', '']; let p0;
        const parts = [['uid', true], ['colon', 'c'], ['pid', true], ['colon', 'c'], ['score', false]];
        let ok = true; const vals = {};
        for (const [nm, ty] of parts) {
          p0 = sim.pos;
          const r = ty === 'c' ? sim.ch() : sim.num(ty);
          if (!r.ok) { ok = false; step(5, `Đọc ${nm} thất bại (${r.why || 'hết file'}) → biểu thức trong while là false → thoát.`, { table: rows, vars: { count } }); break; }
          mark(p0, sim.pos); vals[nm] = r.v;
          if (nm === 'uid') row[1] = r.v; if (nm === 'pid') row[2] = r.v; if (nm === 'score') row[3] = r.v;
          step(5, `&gt;&gt; ${nm}: ${ty === 'c' ? `đọc 1 ký tự '${r.v}'` : `đọc số ${r.v}`} (tự bỏ qua khoảng trắng / xuống dòng đứng trước).`, { table: rows.concat([row]), vars: Object.assign({ count }, vals) });
        }
        if (!ok) break;
        rows.push(row); count++;
        step(6, `Đọc đủ 1 dòng → count = ${count}.`, { table: rows, vars: Object.assign({ count }, vals) });
      }
    });
  },
  render: streamView
}));

widget('fs-eof', el => Stepper(el, {
  title: 'Bẫy while (!fin.eof())', tag: 'vì sao đếm thừa 1',
  code: S`int x, count = 0, sum = 0;
while (!fin.eof()) {      // SAI
    fin >> x;
    count++;
    sum += x;
}
// ĐÚNG:
// while (fin >> x) { count++; sum += x; }`,
  inputs: [{ id: 'f', label: 'data.txt', value: '1 2 3\n', area: true, rows: 2 }],
  build: v => {
    const buf = v.f.replace(/\r/g, '');
    return streamFrames(buf, (sim, step, mark) => {
      let count = 0, sum = 0, x = '?';
      step(1, 'Bắt đầu.', { vars: { x, count, sum } });
      for (let it = 0; it < 12; it++) {
        step(2, `fin.eof() = ${sim.eof} → ${sim.eof ? 'thoát vòng lặp' : 'vào vòng lặp'}.`, { vars: { x, count, sum } });
        if (sim.eof) break;
        const p0 = sim.pos; const r = sim.num(true);
        if (r.ok) { mark(p0, sim.pos); x = r.v; step(3, `Đọc được x = ${x}.`, { vars: { x, count, sum } }); }
        else { x = 0; step(3, '<b>Đọc thất bại</b> (chỉ còn \'\\n\'), lúc này eof mới bật. x bị gán 0 (C++11). Nhưng code vẫn chạy tiếp thân vòng lặp!', { vars: { x, count, sum } }); }
        count++; sum += x;
        step([4, 5], `count = ${count}, sum = ${sum}${r.ok ? '' : ' ← đếm thừa 1 lần!'}`, { vars: { x, count, sum } });
        if (sim.fail && !sim.eof) break;
      }
      step(8, 'eof() chỉ bật <b>sau khi</b> một lần đọc chạm cuối file. Vì vậy hãy đặt chính lệnh đọc làm điều kiện: <code>while (fin &gt;&gt; x)</code>.', { vars: { x, count, sum } });
    });
  },
  render: streamView
}));

lesson({
  id: 'textfile', group: 'File', title: '12. File văn bản',
  lead: 'Câu 1 đề TCTA (20 điểm), câu 3 đề CQ, câu 5 cả hai đề senior đều là: đọc file văn bản có dấu phân cách vào mảng struct → xử lý → ghi file. Học thuộc mẫu ở bài này.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['basic', 'Mở, đọc, ghi, đóng'], ['read', 'Các cách đọc'], ['delim', 'Đọc dòng có dấu phân cách (quan trọng nhất)'], ['eof', 'Bẫy eof()'], ['count', 'Không biết trước số dòng'], ['write', 'Ghi file, định dạng số'], ['tmpl', 'Mẫu bài: đọc → xử lý → ghi'], ['q', 'Luyện tập']])}
${ZERO.textfile()}

${H2('basic', 'Mở, đọc, ghi, đóng')}
${C`
#include <fstream>

ifstream fin("input.txt");            // mở để ĐỌC
if (!fin.is_open()) {                 // LUÔN kiểm tra (hoặc if (!fin))
    cout << "Khong mo duoc file" << endl;
    return 0;
}
ofstream fout("output.txt");          // mở để GHI (tạo mới / ghi đè file cũ)
ofstream flog("log.txt", ios::app);   // ghi NỐI vào cuối file
fstream f("data.txt", ios::in | ios::out);   // vừa đọc vừa ghi

int x;
fin >> x;                             // đọc giống cin
fout << "x = " << x << endl;          // ghi giống cout
fin.close();
fout.close();

// Tên file truyền vào là const char* (như prototype đề) hoặc string:
void f(const char* filename) { ifstream fin(filename); ... }
void g(string filename) { ifstream fin(filename.c_str()); ... }`}

${ck('textfile:basic')}

${H2('read', 'Các cách đọc')}
<table class="t">
<tr><th>Lệnh</th><th>Đọc gì</th><th>Dừng ở đâu</th></tr>
<tr><td>${K`fin >> x`}</td><td>Bỏ qua khoảng trắng/xuống dòng đứng trước, đọc 1 "từ" và đổi sang kiểu của x</td><td><b>Trước</b> ký tự không thuộc giá trị (không lấy nó ra). VD đọc int từ "5000|100" dừng trước '|'</td></tr>
<tr><td>${K`fin.getline(s, MAX)`}</td><td>Cả dòng vào ${K`char s[MAX]`}</td><td>Lấy luôn '\n' ra và bỏ đi</td></tr>
<tr><td>${K`fin.getline(s, MAX, '|')`}</td><td>Tới dấu '|' vào ${K`char s[]`}</td><td>Lấy '|' ra và bỏ đi</td></tr>
<tr><td>${K`getline(fin, str)`} / ${K`getline(fin, str, '|')`}</td><td>Như trên nhưng vào ${K`string`}</td><td>Như trên</td></tr>
<tr><td>${K`fin.get(c)`}</td><td>1 ký tự bất kỳ, kể cả khoảng trắng và '\n'</td><td></td></tr>
<tr><td>${K`fin.ignore()`}</td><td>Bỏ 1 ký tự</td><td></td></tr>
<tr><td>${K`fin.ignore(1000, '\n')`}</td><td>Bỏ tới hết '\n' (tối đa 1000 ký tự)</td><td>Sau '\n'</td></tr>
<tr><td>${K`fin.peek()`}</td><td>Xem ký tự kế tiếp mà không lấy ra</td><td></td></tr>
</table>
<p>Mọi lệnh đọc trả về chính ${K`fin`}; ${K`fin`} được coi là ${K`false`} khi lần đọc gần nhất thất bại. Vì vậy có thể viết ${K`while (fin >> x)`}, ${K`while (getline(fin, line))`}.</p>

${ck('textfile:read')}

${H2('delim', 'Đọc dòng có dấu phân cách')}
<p>Mẫu cho dòng ${K`<chuỗi>|<chuỗi>|<chuỗi>|<số>|<số>`}: các trường chuỗi dùng getline với ${K`'|'`}, các trường số dùng ${K`>>`} rồi ${K`ignore()`} để bỏ dấu phân cách. Kết thúc dòng bằng ${K`ignore(1000, '\n')`}. Bấm Tiến để xem từng lệnh lấy ký tự nào (có thể sửa nội dung file):</p>
${W('fs-products')}
${tip('Hai cách khác cũng đúng', R`<ol><li>Đọc tất cả bằng getline vào ${K`string`} rồi đổi số bằng ${K`stod`}, ${K`stoi`} (có trong ${K`<string>`}):
${CN`
string code, name, cat, priceStr, qtyStr;
while (getline(fin, code, '|')) {
    getline(fin, name, '|');
    getline(fin, cat, '|');
    getline(fin, priceStr, '|');
    getline(fin, qtyStr);              // trường cuối: tới '\n'
    double price = stod(priceStr);
    int qty = stoi(qtyStr);
    strcpy(p.code, code.c_str());      // nếu struct dùng char[]
}`}</li>
<li>Đọc cả dòng vào ${K`char line[]`} rồi tách bằng ${K`strtok(line, "|")`} (xem bài <a href="#/string">Chuỗi</a>).</li></ol>`)}
<p>Với dạng ${K`10:100:2.0`} (toàn số), dùng một biến ${K`char`} để "hứng" dấu phân cách:</p>
${W('fs-rating')}
${note('Dạng phân cách hỗn hợp', R`Đề Ragnarok: ${K`20260003|Lu Bo|Nguoi,9.5,12`} → ${K`getline(id, 10, '|')`}, ${K`getline(name, 50, '|')`}, ${K`getline(side, 10, ',')`}, ${K`>> power`}, ${K`ignore()`}, ${K`>> wins`}, ${K`ignore(1000, '\n')`}. Mỗi trường chuỗi đọc tới đúng ký tự phân cách ngay sau nó.`)}

${ck('textfile:delim')}

${H2('eof', 'Bẫy eof()')}
${W('fs-eof')}

${ck('textfile:eof')}

${H2('count', 'Không biết trước số dòng')}
${C`
// Cách 1: đọc 2 lần - đếm dòng, cấp phát, quay lại đầu file, đọc thật
int n = 0;
string line;
while (getline(fin, line)) n++;      // lần 1: đếm
Warrior* a = new Warrior[n];
fin.clear();                         // BẮT BUỘC: xoá cờ eof/fail trước khi seekg
fin.seekg(0);                        // về đầu file
for (int i = 0; i < n; i++) { ... }  // lần 2: đọc

// Cách 2: mảng tĩnh đủ lớn + giới hạn maxSize (đề TCTA cho sẵn maxSize)
while (n < maxSize && fin.getline(a[n].code, 20, '|')) { ...; n++; }

// Cách 3: dòng có số lượng phần tử không biết trước (đề Làng Code 6a: "-5 3 -2")
while (getline(fin, line)) {
    // tách số trong line thủ công: duyệt ký tự, gặp '-' hoặc chữ số thì gom số
}`}

${ck('textfile:count')}

${H2('write', 'Ghi file, định dạng số')}
${C`
ofstream fout("result.txt");
fout << fixed;            // in số thực dạng thường, không dùng ký hiệu 1.5e+07
fout.precision(1);        // 1 chữ số thập phân: 3.5, 2.0   (không cần <iomanip>)
fout << "Users = " << nUsers << endl;
fout << name << "|" << price << "|" << qty << endl;   // ghi đúng format đề yêu cầu
// Không có fixed: precision(n) là tổng số chữ số có nghĩa, và 2.0 in thành "2"`}
${warn('Để ý', R`${K`double price = 15000000;`} mà ${K`cout << price`} sẽ in ${K`1.5e+07`}. Nếu đề muốn in giá dạng thường, phải ${K`fixed`} + ${K`precision`}.`)}

${ck('textfile:write')}

${H2('tmpl', 'Mẫu bài: đọc → xử lý → ghi')}
${C`
const int MAX_N = 1000;
struct Item { char name[50]; int qty; int price; };

int readItems(const char* filename, Item a[], int maxN) {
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
// Gộp các dòng cùng tên (thống kê theo nhóm): tìm trong mảng kết quả, chưa có thì thêm
int groupByName(const Item a[], int n, Item g[]) {
    int m = 0;
    for (int i = 0; i < n; i++) {
        int pos = -1;
        for (int j = 0; j < m; j++)
            if (strcmp(g[j].name, a[i].name) == 0) { pos = j; break; }
        if (pos == -1) g[m++] = a[i];
        else g[pos].qty += a[i].qty;
    }
    return m;
}
void writeItems(const char* filename, const Item a[], int n) {
    ofstream fout(filename);
    for (int i = 0; i < n; i++)
        fout << a[i].name << "|" << a[i].qty << "|" << a[i].price << endl;
    fout.close();
}`}
<p>Lời giải đầy đủ các bài file trong đề nằm ở <a href="#/exam-tcta">Đề TCTA</a>, <a href="#/exam-cq">Đề CQ & CNTN</a>, <a href="#/exam-senior">Đề senior</a>.</p>

${H2('q', 'Luyện tập')}
${bughunt({ q: 'Hàm đọc file "Ten|Diem" (VD "Nguyen Van A|8.5") vào mảng. Tìm 3 lỗi.', code: S`int readScores(const char* filename, Student a[]) {
    ifstream fin(filename);
    int n = 0;
    while (!fin.eof()) {
        fin >> a[n].name;
        fin.ignore();
        fin >> a[n].score;
        n++;
    }
    return n;
}`, bugs: [
  { line: 2, why: 'Không kiểm tra mở file thành công (file không tồn tại → vòng lặp chạy với stream lỗi). Thêm kiểm tra ngay sau dòng này.', fix: 'ifstream fin(filename); if (!fin.is_open()) return 0;' },
  { line: 4, why: 'while (!fin.eof()) đếm thừa 1 bản ghi ở cuối (eof chỉ bật sau khi đọc thất bại).', fix: 'while (fin.getline(a[n].name, 50, \'|\')) {' },
  { line: 5, why: '>> chỉ đọc tới khoảng trắng: tên "Nguyen Van A" bị cắt thành "Nguyen", và không dừng ở dấu |. Phải dùng getline với \'|\' (đưa vào điều kiện while như dòng 4), và sau khi đọc score phải ignore \'\\n\'.', fix: '(đọc name bằng getline ở dòng 4; sau dòng 7 thêm fin.ignore(1000, \'\\n\');)' }] })}
${mcq('File chứa dòng <code>12|abc</code>. Sau <code>fin &gt;&gt; x;</code> (x là int), con trỏ đọc nằm ở đâu?', ['Sau dấu |', 'Trước dấu | (dấu | chưa bị đọc)', 'Cuối dòng', 'Đầu dòng, vì đọc thất bại'], 1, '>> dừng ngay trước ký tự không thuộc số. Muốn đọc tiếp "abc" phải ignore() dấu | trước.')}
${mcq('Sau khi đọc hết file bằng <code>while (getline(fin, line))</code>, muốn đọc lại từ đầu cần làm gì?', ['Chỉ cần fin.seekg(0)', 'fin.clear() rồi fin.seekg(0)', 'Không thể, phải mở file mới', 'fin.ignore()'], 1, 'Stream đang ở trạng thái eof/fail; mọi thao tác bị bỏ qua cho tới khi clear().')}
`
});
