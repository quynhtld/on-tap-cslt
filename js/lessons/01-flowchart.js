'use strict';

/* Lưu đồ dạng: Bắt đầu → Nhập → kiểm tra lỗi → khởi tạo → vòng lặp → xuất → Kết thúc */
function loopFlow(t) {
  const bodyH = 22 + 16 * t.body.split('\n').length;
  const initH = 22 + 16 * t.init.split('\n').length;
  const yInit = 255, yCond = yInit + initH / 2 + 60, yBody = yCond + 48 + bodyH / 2 + 18;
  const yEnd = yBody + bodyH / 2 + 50;
  return {
    w: 660, h: yEnd + 30,
    nodes: [
      { id: 's', type: 'term', x: 200, y: 28, w: 120, h: 36, text: 'Bắt đầu' },
      { id: 'in', type: 'io', x: 200, y: 92, w: 170, text: t.input },
      { id: 'd1', type: 'dec', x: 200, y: 168, w: 190, h: 60, text: t.cond0 },
      { id: 'err', type: 'io', x: 470, y: 168, w: 170, text: t.err },
      { id: 'init', type: 'proc', x: 200, y: yInit, w: 170, h: initH, text: t.init },
      { id: 'd2', type: 'dec', x: 200, y: yCond, w: 200, h: 70, text: t.cond },
      { id: 'body', type: 'proc', x: 200, y: yBody, w: 200, h: bodyH, text: t.body },
      { id: 'out', type: 'io', x: 470, y: yCond, w: 190, text: t.out },
      { id: 'e', type: 'term', x: 470, y: yEnd, w: 120, h: 36, text: 'Kết thúc' }
    ],
    edges: [
      { pts: ['s.b', 'in.t'] },
      { pts: ['in.b', 'd1.t'] },
      { pts: ['d1.r', 'err.l'], label: 'Đúng', lx: 300, ly: 160 },
      { pts: ['d1.b', 'init.t'], label: 'Sai', lx: 206, ly: 214 },
      { pts: ['init.b', 'd2.t'] },
      { pts: ['d2.b', 'body.t'], label: 'Đúng', lx: 206, ly: yCond + 50 },
      { pts: ['body.l', [60, yBody], [60, yCond], 'd2.l'] },
      { pts: ['d2.r', 'out.l'], label: 'Sai', lx: 308, ly: yCond - 6 },
      { pts: ['out.b', 'e.t'] },
      { pts: ['err.r', [620, 168], [620, yEnd], 'e.r'] }
    ]
  };
}

const FLOW_ROWS = loopFlow({
  input: 'Nhập n', cond0: 'n < 0 ?', err: 'Xuất "Lỗi"', init: 'rows = 0',
  cond: 'n >= rows + 1 ?', body: 'rows = rows + 1\nn = n - rows', out: 'Xuất rows, n'
});
const FLOW_FIX = loopFlow({
  input: 'Nhập n, k', cond0: 'n < 0 hoặc k < 2 ?', err: 'Xuất "Lỗi"',
  init: 'total = 0\nerrors = n\nleft = 0', cond: 'errors > 0 ?',
  body: 'total = total + errors\ndone = errors + left\nerrors = done / k\nleft = done % k', out: 'Xuất total'
});

widget('flow-rows', el => Stepper(el, {
  title: 'Lưu đồ: xếp đội hình bậc thang (đề Record of Ragnarok, câu 1a)', tag: 'chạy thử lưu đồ',
  inputs: [{ id: 'n', label: 'n =', value: '7', size: 6 }],
  build: v => {
    let n = V.parseInt1(v.n, 'n');
    if (Math.abs(n) > 200) throw 'Chọn |n| ≤ 200 cho dễ xem.';
    const fr = [];
    const push = (node, msg, vars) => fr.push({ node, msg, vars: Object.assign({}, vars) });
    let vars = {};
    push('s', 'Bắt đầu chương trình.', vars);
    vars.n = n;
    push('in', `Đọc vào n = ${n}.`, vars);
    if (n < 0) {
      push('d1', `n = ${n} &lt; 0 → nhánh <b>Đúng</b>.`, vars);
      push('err', 'In thông báo lỗi.', vars);
      push('e', 'Kết thúc.', vars);
      return fr;
    }
    push('d1', `n = ${n} không âm → nhánh <b>Sai</b>, đi tiếp.`, vars);
    vars.rows = 0;
    push('init', 'Chưa xếp hàng nào: rows = 0.', vars);
    while (true) {
      const ok = n >= vars.rows + 1;
      push('d2', `Còn n = ${n} người, hàng tiếp theo cần ${vars.rows + 1} người → ${ok ? '<b>Đúng</b>, xếp được' : '<b>Sai</b>, không đủ người'}.`, vars);
      if (!ok) break;
      vars.rows++;
      n -= vars.rows;
      vars.n = n;
      push('body', `Xếp hàng thứ ${vars.rows} (${vars.rows} người). Còn lại n = ${n}.`, vars);
    }
    push('out', `In ra: <b>${vars.rows} hàng, ${n} người dư</b>.`, vars);
    push('e', 'Kết thúc.', vars);
    return fr;
  },
  render: f => V.flow(FLOW_ROWS, f.node)
}));

widget('flow-fix', el => Stepper(el, {
  title: 'Lưu đồ: tổng số lỗi AI phải sửa (đề Làng Code Thủ Công, câu 1a)', tag: 'chạy thử lưu đồ',
  inputs: [{ id: 'n', label: 'n =', value: '9', size: 6 }, { id: 'k', label: 'k =', value: '3', size: 6 }],
  build: v => {
    const n = V.parseInt1(v.n, 'n'), kk = V.parseInt1(v.k, 'k');
    if (n > 500) throw 'Chọn n ≤ 500.';
    const fr = [];
    const vars = {};
    const push = (node, msg) => fr.push({ node, msg, vars: Object.assign({}, vars) });
    push('s', 'Bắt đầu.');
    vars.n = n; vars.k = kk;
    push('in', `Đọc n = ${n}, k = ${kk}.`);
    if (n < 0 || kk < 2) { push('d1', 'Dữ liệu không hợp lệ → <b>Đúng</b>.'); push('err', 'Báo lỗi.'); push('e', 'Kết thúc.'); return fr; }
    push('d1', 'Dữ liệu hợp lệ → <b>Sai</b>.');
    vars.total = 0; vars.errors = n; vars.left = 0;
    push('init', 'total = 0, errors = n (lỗi đang chờ sửa), left = 0 (số lỗi đã sửa nhưng chưa đủ k để sinh lỗi mới).');
    while (true) {
      push('d2', `errors = ${vars.errors} ${vars.errors > 0 ? '&gt; 0 → <b>Đúng</b>, còn lỗi' : '= 0 → <b>Sai</b>, hết lỗi'}.`);
      if (vars.errors <= 0) break;
      vars.total += vars.errors;
      vars.done = vars.errors + vars.left;
      const e = Math.floor(vars.done / kk);
      vars.left = vars.done % kk;
      vars.errors = e;
      push('body', `Sửa hết các lỗi đang có. Tổng số lỗi "đủ bộ" = ${vars.done} → sinh ${e} lỗi mới, dư ${vars.left}.`);
    }
    push('out', `In ra total = <b>${vars.total}</b>.`);
    push('e', 'Kết thúc.');
    return fr;
  },
  render: f => V.flow(FLOW_FIX, f.node)
}));

/* Mẫu lưu đồ cho các cấu trúc điều khiển */
const PAT = {
  ifelse: {
    w: 360, h: 230, nodes: [
      { id: 'c', type: 'dec', x: 180, y: 40, w: 150, h: 56, text: 'điều kiện ?' },
      { id: 'a', type: 'proc', x: 70, y: 120, w: 110, text: 'Lệnh 1' },
      { id: 'b', type: 'proc', x: 290, y: 120, w: 110, text: 'Lệnh 2' },
      { id: 'n', type: 'proc', x: 180, y: 200, w: 120, h: 34, text: 'lệnh tiếp theo' }],
    edges: [{ pts: ['c.l', [70, 40], 'a.t'], label: 'Đúng', lx: 50, ly: 34 }, { pts: ['c.r', [290, 40], 'b.t'], label: 'Sai', lx: 290, ly: 34 },
      { pts: ['a.b', [70, 165], [180, 165], 'n.t'] }, { pts: ['b.b', [290, 165], [180, 165]] }]
  },
  wh: {
    w: 360, h: 240, nodes: [
      { id: 'c', type: 'dec', x: 150, y: 40, w: 150, h: 56, text: 'điều kiện ?' },
      { id: 'a', type: 'proc', x: 150, y: 125, w: 130, text: 'thân vòng lặp' },
      { id: 'n', type: 'proc', x: 300, y: 210, w: 110, h: 34, text: 'lệnh sau' }],
    edges: [{ pts: ['c.b', 'a.t'], label: 'Đúng', lx: 156, ly: 84 }, { pts: ['a.l', [30, 125], [30, 40], 'c.l'] },
      { pts: ['c.r', [300, 40], 'n.t'], label: 'Sai', lx: 240, ly: 34 }]
  },
  dowh: {
    w: 360, h: 240, nodes: [
      { id: 'a', type: 'proc', x: 150, y: 40, w: 130, text: 'thân vòng lặp' },
      { id: 'c', type: 'dec', x: 150, y: 125, w: 150, h: 56, text: 'điều kiện ?' },
      { id: 'n', type: 'proc', x: 150, y: 210, w: 110, h: 34, text: 'lệnh sau' }],
    edges: [{ pts: ['a.b', 'c.t'] }, { pts: ['c.r', [300, 125], [300, 40], 'a.r'], label: 'Đúng', lx: 230, ly: 118 },
      { pts: ['c.b', 'n.t'], label: 'Sai', lx: 156, ly: 170 }]
  }
};
const LEGEND = {
  w: 640, h: 90, nodes: [
    { id: 'a', type: 'term', x: 80, y: 30, w: 140, h: 34, text: 'Bắt đầu/Kết thúc' },
    { id: 'b', type: 'io', x: 225, y: 30, w: 140, text: 'Nhập / Xuất' },
    { id: 'c', type: 'proc', x: 385, y: 30, w: 130, text: 'Xử lý (gán, tính)' },
    { id: 'd', type: 'dec', x: 550, y: 30, w: 150, h: 54, text: 'Điều kiện ?' }],
  edges: []
};

lesson({
  id: 'flowchart', group: 'Kiến thức nền', title: '1. Lưu đồ thuật toán',
  lead: 'Lưu đồ là sơ đồ mô tả thuật toán bằng các khối hình học nối nhau bằng mũi tên. Đề senior nào cũng có câu "vẽ lưu đồ" ở câu 1.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['sym', 'Các ký hiệu'], ['rule', 'Quy tắc vẽ'], ['pat', 'Mẫu cho if / while / do-while / for'], ['ex', 'Ví dụ chạy từng bước'], ['how', 'Cách vẽ một lưu đồ từ đề bài'], ['q', 'Câu hỏi nhanh']])}
${ZERO.flowchart()}
${H2('sym', 'Các ký hiệu')}
${V.flow(LEGEND)}
<table class="t">
<tr><th>Khối</th><th>Hình</th><th>Dùng khi</th></tr>
<tr><td>Bắt đầu / Kết thúc</td><td>Hình bầu dục (oval)</td><td>Đúng 1 khối Bắt đầu; có thể nhiều đường cùng đi vào 1 khối Kết thúc</td></tr>
<tr><td>Nhập / Xuất</td><td>Hình bình hành</td><td>${K`cin >> n`}, ${K`cout << kq`}. Ghi "Nhập n", "Xuất S"</td></tr>
<tr><td>Xử lý</td><td>Hình chữ nhật</td><td>Phép gán, tính toán: ${K`S = S + i`}, ${K`i = i + 1`}</td></tr>
<tr><td>Điều kiện</td><td>Hình thoi</td><td>Một câu hỏi Đúng/Sai, có <b>đúng 2 mũi tên ra</b>, ghi nhãn Đúng/Sai</td></tr>
<tr><td>Mũi tên</td><td>→</td><td>Hướng thực hiện</td></tr>
</table>

${H2('rule', 'Quy tắc vẽ (dễ bị trừ điểm nếu sai)')}
<ul>
<li>Mỗi khối hình thoi phải có 2 nhánh, ghi rõ <b>Đúng</b> / <b>Sai</b> (hoặc Có/Không, T/F).</li>
<li>Vòng lặp = một mũi tên <b>quay ngược lên</b> khối điều kiện. Không có khối "for" riêng: vẽ ${K`for`} như ${K`while`} (khởi tạo → điều kiện → thân → bước nhảy → quay lại điều kiện).</li>
<li>Viết nội dung trong khối bằng ký hiệu toán học hoặc tiếng Việt ngắn gọn, không cần cú pháp C++ (không cần ${K`;`}).</li>
<li>Kiểm tra lỗi đầu vào trước (đề hay yêu cầu "nếu n &lt; 0 thì báo lỗi rồi kết thúc").</li>
<li>Mọi đường đi đều phải dẫn tới Kết thúc, trừ khi đề cố ý cho lặp vô hạn.</li>
<li>Không để mũi tên "lơ lửng"; mỗi khối (trừ Kết thúc) phải có mũi tên ra.</li>
</ul>

${H2('pat', 'Mẫu cho các cấu trúc điều khiển')}
<div class="cols">
<div><h3>if – else</h3>${V.flow(PAT.ifelse)}${CN`
if (điều kiện)
    Lệnh 1;
else
    Lệnh 2;`}</div>
<div><h3>while / for</h3>${V.flow(PAT.wh)}${CN`
// for (khởi tạo; đk; bước) thân;
khởi tạo;
while (đk) {
    thân;
    bước;
}`}</div>
<div><h3>do – while</h3>${V.flow(PAT.dowh)}<p>Thân chạy <b>ít nhất 1 lần</b> rồi mới kiểm tra điều kiện. Thường dùng để nhập lại đến khi hợp lệ.</p></div>
<div><h3>if không có else</h3><p>Hình thoi có nhánh Đúng đi qua khối lệnh, nhánh Sai đi thẳng tới lệnh tiếp theo (bỏ qua). Hai nhánh gặp lại nhau ở cùng 1 điểm.</p>
<p><b>switch–case</b> vẽ thành chuỗi hình thoi nối tiếp: ${K`x == 1 ?`} → Sai → ${K`x == 2 ?`} → ... (đó chính là ${K`if ... else if ...`}).</p></div>
</div>

${H2('ex', 'Ví dụ chạy từng bước')}
<p>Bấm <b>Tiến ▶</b> để xem khối nào đang được thực hiện (tô vàng) và giá trị các biến. Đổi n rồi bấm <b>Chạy lại</b>, thử n âm hoặc n = 0.</p>
${W('flow-rows')}
${sol('Code tương ứng với lưu đồ trên', C`
int countRows(int n, int& rest) {
    int rows = 0;
    while (n >= rows + 1) {   // còn đủ người cho hàng kế tiếp?
        rows++;
        n -= rows;            // trừ dần: n chỉ giảm nên không bao giờ tràn số
    }
    rest = n;
    return rows;
}`)}
<p>Ví dụ thứ hai có thân vòng lặp nhiều lệnh. Thử ${K`n = 7, k = 2`} (đáp án 13) và ${K`n = 15, k = 4`} (đáp án 19).</p>
${W('flow-fix')}
${note('Vì sao cần biến left?', R`Bài này giống bài "đổi vỏ chai": cứ sửa xong k lỗi thì sinh 1 lỗi mới, và các lỗi lẻ (chưa đủ k) <b>được cộng dồn</b> sang lượt sau. Nếu bỏ ${K`left`} thì với n = 7, k = 2 bạn được 7 + 3 + 1 = 11 thay vì 13.`)}

${H2('how', 'Cách vẽ một lưu đồ từ đề bài')}
<ol class="steps">
<li>Xác định <b>input</b> (khối Nhập) và <b>output</b> (khối Xuất).</li>
<li>Có điều kiện lỗi đầu vào không? Nếu có: hình thoi ngay sau khối Nhập, nhánh Đúng → Xuất lỗi → Kết thúc.</li>
<li>Viết thuật toán ra dạng code/giả mã trước (dễ hơn vẽ thẳng).</li>
<li>Chuyển từng câu lệnh sang khối: gán → chữ nhật, if/while → hình thoi, cin/cout → bình hành.</li>
<li>Chạy thử lưu đồ với ví dụ của đề (giống visualizer ở trên) để chắc chắn ra đúng kết quả.</li>
</ol>

${H2('q', 'Câu hỏi nhanh')}
${mcq('Trong lưu đồ, phép gán <code>S = S + i</code> được vẽ bằng khối nào?', ['Hình bình hành', 'Hình chữ nhật', 'Hình thoi', 'Hình bầu dục'], 1, 'Phép gán/tính toán là khối <b>xử lý</b>, vẽ bằng hình chữ nhật. Hình bình hành chỉ dành cho nhập/xuất.')}
${mcq('Vòng lặp <code>for (i = 1; i &lt;= n; i++) S += i;</code> được vẽ thế nào?', ['Một khối chữ nhật ghi "for i = 1..n"', 'Khởi tạo i = 1 → hình thoi i ≤ n → S = S + i → i = i + 1 → mũi tên quay lại hình thoi', 'Hình thoi i ≤ n → mũi tên quay lại i = 1', 'Chỉ cần hình thoi, không cần mũi tên quay lại'], 1, 'Không có ký hiệu riêng cho for. Tách thành 4 phần: khởi tạo, điều kiện (hình thoi), thân + bước nhảy, rồi mũi tên quay về điều kiện.')}
${mcq('Lưu đồ của <code>do { ... } while (dk);</code> khác <code>while (dk) { ... }</code> ở chỗ nào?', ['Không khác', 'Hình thoi nằm SAU thân vòng lặp nên thân chạy ít nhất 1 lần', 'do-while không có hình thoi', 'do-while có 2 hình thoi'], 1, 'do-while kiểm tra điều kiện ở cuối, nên thân luôn chạy ít nhất một lần.')}
`
});
