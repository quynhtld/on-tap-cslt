'use strict';
// R`...` : template "raw" (giữ nguyên dấu \) cho nội dung bài; S = String.raw cho code truyền vào hàm
const R = (s, ...v) => rawJoin(s, v);
const S = String.raw;

lesson({
  id: 'home', group: 'Bắt đầu', title: 'Tổng quan & chiến lược thi', noProgress: true,
  lead: 'Đọc trang này trước. Nó cho bạn biết đề thi trông thế nào, mỗi dạng câu hỏi cần làm gì, và nên ôn theo thứ tự nào trong 2 ngày còn lại.',
  html: () => R`
${toc([['format', 'Đề thi gồm những gì'], ['seen', 'Đề năm trước hỏi gì (TCTA, CQ, CNTN, senior)'], ['types', 'Cách làm 3 dạng câu hỏi'], ['conv', 'Coding convention phải theo'], ['plan', 'Lộ trình ôn 2 ngày'], ['map', 'Bản đồ bài học']])}

${H2('format', '1. Đề thi gồm những gì')}
<table class="t">
<tr><th>Mục</th><th>Thông tin</th></tr>
<tr><td>Thời gian</td><td>120 phút, ngày 28/12</td></tr>
<tr><td>Tài liệu</td><td>1 tờ A4 viết tay 2 mặt (ghi tên + MSSV), <b>không photo</b>. Trang <a href="#/cheatsheet">Cheat sheet</a> gợi ý nên chép gì.</td></tr>
<tr><td>Ngôn ngữ</td><td>C++</td></tr>
<tr><td>Thư viện được dùng</td><td>${K`<iostream>`}, ${K`<fstream>`}, ${K`<string>`}, ${K`<cstring>`}, ${K`<cmath>`} và ${K`using namespace std;`}</td></tr>
<tr><td>Dạng câu hỏi</td><td>(1) demo/mô tả thuật toán, (2) viết code, (3) tìm và sửa lỗi</td></tr>
</table>
${warn('Hệ quả của danh sách thư viện', R`<ul>
<li><b>Không có</b> ${K`<iomanip>`}: không dùng ${K`setprecision`}, ${K`setw`}. Thay bằng ${K`cout << fixed; cout.precision(2);`} (có sẵn trong iostream).</li>
<li><b>Không có</b> ${K`<algorithm>`}, ${K`<vector>`}, ${K`<sstream>`}: không ${K`sort()`}, không ${K`vector`}, không ${K`stringstream`}. Bạn phải <b>tự viết</b> sắp xếp (selection/bubble/insertion), tự quản lý mảng động bằng ${K`new`}/${K`delete[]`}.</li>
<li><b>Không có</b> ${K`<cstdlib>`}: tránh ${K`atoi`}, ${K`atof`}, ${K`abs`} cho int (dùng ${K`stoi`}/${K`stod`} của ${K`<string>`}, hoặc ${K`fabs`}/${K`abs`} của ${K`<cmath>`}, hoặc tự viết).</li>
<li>Có ${K`<cstring>`}: ${K`strlen, strcpy, strcat, strcmp, strncpy, strchr, strstr, strtok`}. Có ${K`<string>`}: ${K`string, getline, to_string, stoi, stod`}.</li>
</ul>`)}
${note('Nội dung thi theo thầy', R`Lưu đồ · biểu thức, câu lệnh, khai báo · if/else, switch · for/while/do-while · hàm · mảng 1D, 2D · chuỗi C/C++ · struct · con trỏ · file văn bản & nhị phân · danh sách liên kết · stack/queue.`)}

${H2('seen', '2. Đề năm trước hỏi gì')}
<p>Mình đã đọc cả 3 đề năm rồi và 4 đề tham khảo của senior. Bảng dưới cho thấy chủ đề nào hay ra:</p>
<table class="t">
<tr><th>Chủ đề</th><th>TCTA (lớp bạn)</th><th>CQ</th><th>CNTN</th><th>Đề senior</th></tr>
<tr><td>File văn bản + struct</td><td>✔ products.txt (đọc ${K`Mã|Tên|...`}, tìm max, ghi file)</td><td>✔ rating.txt</td><td></td><td>✔ students.txt, bill.txt, warriors</td></tr>
<tr><td>File nhị phân</td><td></td><td></td><td>✔ GPS.DAT</td><td>✔ students.bin, FIGHTERS.bin, VILLAGE.bin</td></tr>
<tr><td>Con trỏ / mảng con trỏ</td><td>✔ ${K`const char* mypointers[]`}</td><td>✔ con trỏ vs mảng</td><td>✔ cấp phát động</td><td>✔ đọc output con trỏ 2–3 cấp</td></tr>
<tr><td>Mảng 2D</td><td>✔ hotspot, ma trận con tổng max</td><td></td><td></td><td>✔ crop ảnh, ma phương, 8 hướng</td></tr>
<tr><td>Mảng 1D (đếm, đoạn con)</td><td>✔ đếm số xuất hiện k lần, decode</td><td>✔ mảng con tăng dài nhất</td><td>✔ đoạn phẳng dài nhất</td><td>✔ cửa sổ trượt, mảng con tổng lớn thứ k</td></tr>
<tr><td>DSLK</td><td>✔ đếm unique, xoá số nguyên tố</td><td>✔ xoá giá trị X + trace địa chỉ</td><td>✔ chuẩn hoá khoảng trắng</td><td>✔ cộng 2 số, partition, merge</td></tr>
<tr><td>if/else, vòng lặp</td><td></td><td>✔ if-else-if vs 2 if</td><td></td><td>✔ short-circuit, ${K`while(--x)`}</td></tr>
<tr><td>Lưu đồ</td><td></td><td></td><td></td><td>✔ vẽ lưu đồ (câu 1 mỗi đề)</td></tr>
<tr><td>Tìm & sửa lỗi</td><td></td><td></td><td></td><td>✔ 4 lỗi trong 1 hàm (DSLK, mảng động)</td></tr>
</table>
${examBox('Kết luận', R`Đề TCTA năm rồi <b>~90% là viết code</b> với prototype cho sẵn, và ghi chú rõ: <i>"phải tuân thủ đúng prototype, không đổi kiểu dữ liệu và tên tham số, không tuân thủ sẽ không được chấm"</i>. Phần trọng tâm: <b>file văn bản có dấu phân cách, mảng 2D, DSLK, đếm tần suất, con trỏ + chuỗi C</b>. Năm nay thầy ghi rõ có cả 3 dạng (demo thuật toán, viết code, sửa lỗi), nên đừng bỏ qua lưu đồ và săn lỗi.`)}

${H2('types', '3. Cách làm 3 dạng câu hỏi')}
<h3>3.1. Demo / mô tả thuật toán</h3>
<p>Đề cho một đoạn code hoặc một thuật toán, hỏi "in ra gì", "giá trị biến sau mỗi lệnh", "vẽ lưu đồ", "minh hoạ các bước". Cách làm:</p>
<ol class="steps">
<li><b>Lập bảng trace</b>: mỗi cột là một biến, mỗi hàng là một lệnh. Với con trỏ thì <b>vẽ hộp + mũi tên</b> (hộp = biến, ghi địa chỉ bên dưới, mũi tên = con trỏ trỏ đến đâu).</li>
<li>Chạy <b>đúng từng lệnh</b>, không nhảy cóc. Cẩn thận với ${K`i++`} và ${K`++i`}, chia nguyên, short-circuit ${K`&&`}/${K`||`}, ${K`else`} đi với ${K`if`} gần nhất, ${K`switch`} thiếu ${K`break`}.</li>
<li>Ghi output <b>chính xác từng ký tự</b>: khoảng trắng, xuống dòng, ${K`endl`}.</li>
<li>Khi đề bảo "giải thích": viết 1–2 câu cho mỗi bước làm giá trị thay đổi, VD: <i>"*p = *p + q: p trỏ tới a nên a = 4 + 7 = 11"</i>.</li>
</ol>
<p>Luyện ở: <a href="#/trace">Luyện đọc output</a>, <a href="#/flowchart">Lưu đồ</a>, và các visualizer trong từng bài.</p>

<h3>3.2. Viết code (dạng nặng điểm nhất)</h3>
<ol class="steps">
<li><b>Chép đúng prototype</b> đề cho. Không đổi tên hàm, kiểu trả về, tên tham số, ${K`&`}, ${K`const`}.</li>
<li><b>Phân tích bằng ví dụ</b> của đề: tự chạy tay ví dụ, xác định input/output, các trường hợp biên (mảng rỗng, 1 phần tử, tất cả giống nhau, DSLK rỗng, xoá ở đầu, file không mở được).</li>
<li><b>Viết khung</b> trước: vòng lặp chính, biến kết quả, giá trị trả về. Sau đó điền chi tiết.</li>
<li><b>Tách hàm phụ</b> khi cần (${K`isPrime`}, ${K`findId`}, ${K`swap`}...). Đề senior ghi "được viết thêm hàm phụ".</li>
<li><b>Kiểm tra lại</b> bằng ví dụ của đề + 1 trường hợp biên. Với DSLK: đã ${K`delete`} node chưa, ${K`pHead`} có đổi đúng không. Với file: đã ${K`close()`} chưa, có kiểm tra mở file thành công không.</li>
</ol>

<h3>3.3. Tìm và sửa lỗi</h3>
<p>Đề thường cho một hàm "compile được nhưng chạy sai" có <b>đúng 4 lỗi ở 4 dòng khác nhau</b>, mỗi lỗi yêu cầu: <b>dòng nào, hậu quả là gì, sửa lại thế nào</b>. Checklist dò lỗi (học thuộc):</p>
<table class="t">
<tr><th>Nhóm</th><th>Lỗi hay gặp</th></tr>
<tr><td>Tham số</td><td>Thiếu ${K`&`} khi hàm cần đổi biến của caller (${K`Node* pHead`} → ${K`Node*& pHead`}, ${K`int* a`} → ${K`int*& a`})</td></tr>
<tr><td>Vòng lặp</td><td>${K`i <= n`} thay vì ${K`i < n`} (tràn mảng); điều kiện ${K`cur->pNext != NULL`} bỏ sót node cuối; quên tăng biến đếm</td></tr>
<tr><td>Cấp phát</td><td>${K`new int(m)`} (1 số nguyên có giá trị m) thay vì ${K`new int[m]`}; ${K`delete`} thay vì ${K`delete[]`}; quên +1 cho ${K`'\0'`}</td></tr>
<tr><td>DSLK</td><td>Gán sai con trỏ (${K`pre = cur`} thay vì ${K`pre->pNext = cur`}); ${K`delete`} nhầm node; dùng node sau khi đã delete; không xử lý trường hợp xoá đầu</td></tr>
<tr><td>Chuỗi</td><td>Copy cả ${K`'\0'`} vào vị trí đầu (đảo chuỗi sai), so sánh chuỗi bằng ${K`==`}, gán chuỗi bằng ${K`=`}</td></tr>
<tr><td>Khởi tạo</td><td>Biến tổng/đếm chưa gán 0; max khởi tạo bằng 0 khi mảng có số âm</td></tr>
<tr><td>Kiểu</td><td>Chia nguyên ${K`sum / n`} khi cần số thực; tràn ${K`int`}</td></tr>
</table>
<p>Luyện ở: <a href="#/bughunt">Tìm & sửa lỗi</a> (hơn 15 bài có chấm điểm).</p>

${H2('conv', '4. Coding convention (theo lab-book của khoa)')}
<table class="t">
<tr><th>Thành phần</th><th>Quy tắc</th><th>Ví dụ</th></tr>
<tr><td>Biến</td><td>Danh từ có nghĩa, camelCase (hoặc snake_case nhưng <b>nhất quán</b>); bool đặt như câu hỏi; mảng đặt số nhiều; biến đếm vòng lặp được ngắn</td><td>${K`totalPrice`}, ${K`isValid`}, ${K`hasError`}, ${K`productPrices`}, ${K`i, j`}</td></tr>
<tr><td>Hàm</td><td>Động từ có nghĩa, camelCase</td><td>${K`calculateTotalPrice()`}, ${K`readProducts()`}</td></tr>
<tr><td>Struct / class</td><td>PascalCase</td><td>${K`Product`}, ${K`Node`}, ${K`StudentList`}</td></tr>
<tr><td>Hằng số</td><td>UPPER_SNAKE_CASE</td><td>${K`const int MAX_SIZE = 100;`}</td></tr>
<tr><td>Khoảng trắng</td><td>Có dấu cách quanh toán tử; dấu phẩy, chấm phẩy dính chữ trước + 1 dấu cách sau</td><td>${K`int sum = a + b;`} ${K`for (int i = 1; i < n; i++)`}</td></tr>
<tr><td>Thụt lề</td><td>2 hoặc 4 dấu cách (hoặc tab), <b>không trộn</b></td><td></td></tr>
<tr><td>Ngoặc nhọn</td><td>Chọn 1 kiểu và giữ nhất quán: ${K`{`} cùng dòng hoặc xuống dòng</td><td></td></tr>
<tr><td>Comment</td><td>Chỉ comment chỗ phức tạp, ngắn gọn</td><td>${K`// bỏ qua dấu '|'`}</td></tr>
</table>
${tip('Mẹo khi viết tay', 'Đặt tên biến rõ nghĩa giúp người chấm hiểu ý bạn kể cả khi có lỗi nhỏ: <code>maxPrice</code>, <code>count</code>, <code>prev</code>/<code>cur</code> dễ cho điểm hơn <code>a</code>, <code>b</code>, <code>t</code>.')}

${H2('plan', '5. Lộ trình ôn 2 ngày (26/12 → 28/12)')}
<table class="t">
<tr><th>Buổi</th><th>Học gì</th><th>Ghi chú</th></tr>
<tr><td>Ngày 1 sáng</td><td><a href="#/pointer">Con trỏ</a>, <a href="#/dynamic">Cấp phát động & con trỏ nâng cao</a>, <a href="#/string">Chuỗi</a></td><td>Nền cho mọi thứ còn lại. Chạy hết visualizer.</td></tr>
<tr><td>Ngày 1 chiều</td><td><a href="#/textfile">File văn bản</a>, <a href="#/binfile">File nhị phân</a>, <a href="#/struct">Struct</a></td><td>Câu 1 đề TCTA là dạng này. Học thuộc mẫu đọc file có dấu ${K`|`}.</td></tr>
<tr><td>Ngày 1 tối</td><td><a href="#/linkedlist">DSLK</a>, <a href="#/stackqueue">Stack/Queue</a>, <a href="#/pointer-practice">Chuyên đề con trỏ</a></td><td>Tự viết lại: thêm đầu/cuối, xoá đầu/giá trị/tất cả, đảo, giải phóng.</td></tr>
<tr><td>Ngày 2 sáng</td><td><a href="#/array1d">Mảng 1D</a>, <a href="#/array2d">Mảng 2D</a>, <a href="#/trace">Luyện đọc output</a>, <a href="#/bughunt">Săn lỗi</a></td><td>Làm hết các quiz.</td></tr>
<tr><td>Ngày 2 chiều</td><td><a href="#/exam-tcta">Làm lại đề TCTA</a> (bấm giờ, viết ra giấy), rồi <a href="#/exam-cq">CQ/CNTN</a>, <a href="#/exam-senior">đề senior</a></td><td>Tự làm trước, xem lời giải sau.</td></tr>
<tr><td>Ngày 2 tối</td><td><a href="#/cheatsheet">Chép cheat sheet A4</a>, lướt <a href="#/flowchart">Lưu đồ</a>, các bài cơ bản</td><td>Chép tay cũng là ôn lại.</td></tr>
</table>
<p>Yếu con trỏ thì ưu tiên trang <a href="#/pointer-practice">Chuyên đề con trỏ</a>: có đủ đọc output, tìm lỗi và viết code. Câu nào làm sai, bấm <b>☆ Lưu câu này</b> rồi làm lại ở trang <a href="#/saved">Câu hỏi đã lưu</a>.</p>

${H2('map', '6. Bản đồ bài học')}
<div class="card-grid">
${APP.lessons.filter(l => l.id !== 'home').map(l => `<a class="card" href="#/${l.id}"><b>${l.title}</b><small>${l.group}</small></a>`).join('')}
</div>
<p style="color:var(--muted);font-size:14px">Mẹo dùng: trong mọi visualizer, bấm vào khung rồi dùng phím <span class="kbd">←</span> <span class="kbd">→</span> để lùi/tiến từng bước. Ô nhập phía trên visualizer cho phép đổi dữ liệu đầu vào. Nút ◐ góc phải để đổi nền tối. Toàn bộ code lời giải nằm trong thư mục <code>review-site/code/</code> (đã compile và chạy thử bằng g++).</p>
`
});
