'use strict';

widget('sq-play', el => {
  el.classList.add('widget');
  el.innerHTML = `<div class="w-head">Tự tay thao tác stack và queue <span class="tag">bấm nút</span></div>
  <div class="w-input"><label>Giá trị <input type="text" class="v" value="5" size="5"></label>
  <button class="push">push (stack)</button><button class="pop">pop (stack)</button>
  <span style="width:16px"></span>
  <button class="enq">enqueue (queue)</button><button class="deq">dequeue (queue)</button>
  <button class="reset">Xoá hết</button></div>
  <div class="w-body"><div class="vis" style="display:flex;gap:40px;flex-wrap:wrap;align-items:flex-end"></div><p class="log" style="font-family:var(--mono);font-size:13px;margin:10px 0 0"></p></div>`;
  let st = [], q = [], log = [];
  const $ = s => el.querySelector(s);
  const draw = () => {
    $('.vis').innerHTML = V.stack(st) + V.queue(q);
    $('.log').innerHTML = log.slice(-6).join('<br>') || 'Thử: push 1, push 2, push 3, pop... rồi enqueue 1, 2, 3, dequeue... để thấy LIFO vs FIFO.';
  };
  const val = () => { const v = $('.v').value.trim() || '?'; $('.v').value = isNaN(+v) ? v : +v + 1; return v; };
  $('.push').onclick = () => { if (st.length >= 8) { log.push('stack đầy (giới hạn minh hoạ 8)'); } else { const v = val(); st.push(v); log.push(`push(${v})`); } draw(); };
  $('.pop').onclick = () => { if (!st.length) log.push('<span style="color:var(--bad)">pop trên stack rỗng → lỗi! Phải kiểm tra isEmpty trước.</span>'); else log.push(`pop() → ${st.pop()} (phần tử vào SAU CÙNG)`); draw(); };
  $('.enq').onclick = () => { if (q.length >= 8) log.push('queue đầy (giới hạn minh hoạ 8)'); else { const v = val(); q.push(v); log.push(`enqueue(${v})`); } draw(); };
  $('.deq').onclick = () => { if (!q.length) log.push('<span style="color:var(--bad)">dequeue trên queue rỗng → lỗi!</span>'); else log.push(`dequeue() → ${q.shift()} (phần tử vào ĐẦU TIÊN)`); draw(); };
  $('.reset').onclick = () => { st = []; q = []; log = []; draw(); };
  draw();
});

widget('sq-brackets', el => Stepper(el, {
  title: 'Ứng dụng stack: kiểm tra ngoặc hợp lệ', tag: 'nhập biểu thức',
  code: S`bool isBalanced(const char s[]) {
    char st[100];                 // stack bằng mảng
    int top = 0;                  // số phần tử trong stack
    for (int i = 0; s[i] != '\0'; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            st[top++] = c;                        // push
        } else if (c == ')' || c == ']' || c == '}') {
            if (top == 0) return false;           // thừa ngoặc đóng
            char open = st[--top];                // pop
            if ((c == ')' && open != '(') ||
                (c == ']' && open != '[') ||
                (c == '}' && open != '{'))
                return false;                     // sai loại ngoặc
        }
    }
    return top == 0;                              // còn ngoặc mở chưa đóng?
}`,
  inputs: [{ id: 's', label: 's =', value: '{a[(b+c)*d]-e}', size: 24 }],
  build: v => {
    const s = v.s; if (s.length > 30) throw 'Tối đa 30 ký tự.';
    const fr = []; const st = [];
    const P = (line, msg, i, cls) => fr.push({ line, msg, s: s.split(''), st: st.slice(), i, cls: cls || {}, vars: { top: st.length } });
    const pair = { ')': '(', ']': '[', '}': '{' };
    P(3, 'Stack rỗng, top = 0.', null);
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if ('([{'.includes(c)) { st.push(c); P(7, `'${c}' là ngoặc mở → push.`, i, { [i]: 'c-a' }); }
      else if (')]}'.includes(c)) {
        if (!st.length) { P(9, `'${c}' là ngoặc đóng nhưng stack rỗng → <b>false</b> (thừa ngoặc đóng).`, i, { [i]: 'c-bad' }); return fr; }
        const o = st.pop();
        if (o !== pair[c]) { P([10, 11, 12, 13, 14], `pop được '${o}' nhưng gặp '${c}' → <b>false</b> (sai cặp).`, i, { [i]: 'c-bad' }); return fr; }
        P(10, `'${c}' khớp với '${o}' vừa pop.`, i, { [i]: 'c-ok' });
      } else P(5, `'${c}' không phải ngoặc → bỏ qua.`, i, { [i]: 'c-dim' });
    }
    P(17, st.length ? `Hết chuỗi nhưng còn ${st.length} ngoặc mở → <b>false</b>.` : 'Hết chuỗi, stack rỗng → <b>true</b>.', null);
    return fr;
  },
  render: f => V.arr(f.s, { ptrs: f.i === null ? {} : { i: f.i }, cls: f.cls }) + V.stack(f.st)
}));

widget('sq-postfix', el => Stepper(el, {
  title: 'Ứng dụng stack: tính biểu thức hậu tố (postfix)', tag: 'VD 3 4 + 2 *',
  code: S`// mỗi token cách nhau 1 khoảng trắng, toán hạng là số nguyên
// gặp số: push; gặp toán tử: pop b, pop a, push (a op b)
int evalPostfix(const char s[]) {
    int st[100], top = 0;
    int i = 0;
    while (s[i] != '\0') {
        if (s[i] >= '0' && s[i] <= '9') {
            int x = 0;
            while (s[i] >= '0' && s[i] <= '9') x = x * 10 + (s[i++] - '0');
            st[top++] = x;
        } else if (s[i] != ' ') {
            int b = st[--top];        // pop toán hạng PHẢI trước
            int a = st[--top];
            int r;
            if (s[i] == '+') r = a + b;
            else if (s[i] == '-') r = a - b;
            else if (s[i] == '*') r = a * b;
            else r = a / b;
            st[top++] = r;
            i++;
        } else i++;
    }
    return st[top - 1];
}`,
  inputs: [{ id: 's', label: 's =', value: '5 1 2 + 4 * + 3 -', size: 24 }],
  build: v => {
    const toks = v.s.trim().split(/\s+/);
    const fr = []; const st = [];
    fr.push({ line: 4, msg: 'Stack rỗng.', st: [], toks, k: -1 });
    for (let k = 0; k < toks.length; k++) {
      const t = toks[k];
      if (/^\d+$/.test(t)) { st.push(+t); fr.push({ line: [7, 8, 9, 10], msg: `Số ${t} → push.`, st: st.slice(), toks, k }); }
      else if ('+-*/'.includes(t) && t.length === 1) {
        if (st.length < 2) throw `Biểu thức sai: thiếu toán hạng cho '${t}'.`;
        const b = st.pop(), a = st.pop();
        const r = t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b);
        st.push(r);
        fr.push({ line: [12, 13, 19], msg: `Toán tử '${t}': pop b = ${b}, pop a = ${a}, push ${a} ${t} ${b} = ${r}. (Thứ tự quan trọng với - và /.)`, st: st.slice(), toks, k });
      } else throw `Token không hợp lệ: "${t}"`;
    }
    fr.push({ line: 24, msg: `Kết quả = <b>${st[st.length - 1]}</b> (phần tử duy nhất còn lại).`, st: st.slice(), toks, k: -1 });
    return fr;
  },
  render: f => V.arr(f.toks, { ptrs: f.k >= 0 ? { token: f.k } : {}, cls: f.k >= 0 ? { [f.k]: 'c-a' } : {}, showIdx: false }) + V.stack(f.st)
}));

widget('sq-circular', el => Stepper(el, {
  title: 'Queue bằng mảng vòng (circular)', tag: 'chỉ số quay vòng % CAP',
  code: S`const int CAP = 5;
struct Queue {
    int data[CAP];
    int front = 0;    // vị trí phần tử đầu
    int count = 0;    // số phần tử
};
bool enqueue(Queue &q, int x) {
    if (q.count == CAP) return false;         // đầy
    q.data[(q.front + q.count) % CAP] = x;    // vị trí cuối, quay vòng
    q.count++;
    return true;
}
bool dequeue(Queue &q, int &x) {
    if (q.count == 0) return false;           // rỗng
    x = q.data[q.front];
    q.front = (q.front + 1) % CAP;
    q.count--;
    return true;
}`,
  inputs: [{ id: 'ops', label: 'Thao tác (số = enqueue, d = dequeue)', value: '1 2 3 d d 4 5 6 7 d', size: 26 }],
  build: v => {
    const CAP = 5; const data = Array(CAP).fill(''); let front = 0, count = 0;
    const fr = [];
    const P = (line, msg) => { const cls = {}; for (let i = 0; i < count; i++) cls[(front + i) % CAP] = i === 0 ? 'c-a' : 'c-b'; const ptrs = { front }; const rear = (front + count) % CAP; if (count < CAP) ptrs['vào'] = rear; fr.push({ line, msg, data: data.slice(), cls, ptrs, vars: { front, count } }); };
    P(4, 'Queue rỗng.');
    v.ops.trim().split(/\s+/).forEach(op => {
      if (op === 'd') {
        if (!count) { P(14, 'dequeue khi rỗng → false.'); return; }
        const x = data[front]; data[front] = '·'; front = (front + 1) % CAP; count--;
        P([15, 16, 17], `dequeue → ${x}. front = ${front}.`);
      } else {
        const x = +op; if (isNaN(x)) throw `Thao tác lạ: ${op}`;
        if (count === CAP) { P(8, `enqueue(${x}): đầy → false.`); return; }
        const pos = (front + count) % CAP; data[pos] = x; count++;
        P([9, 10], `enqueue(${x}) vào vị trí (front + count) % CAP = ${pos}${pos < front ? ' — <b>quay vòng</b> về đầu mảng' : ''}.`);
      }
    });
    return fr;
  },
  render: f => V.arr(f.data, { ptrs: f.ptrs, cls: f.cls }) + '<p style="font-size:12px;color:var(--muted)">vàng = front (ra trước), xanh = các phần tử còn lại theo thứ tự.</p>'
}));

lesson({
  id: 'stackqueue', group: 'Cấu trúc dữ liệu', title: '15. Stack và Queue',
  lead: 'Stack (ngăn xếp, LIFO) và Queue (hàng đợi, FIFO) là hai cách giới hạn thao tác trên một dãy. Cài đặt bằng mảng hoặc DSLK — chính là các thao tác ở bài trước.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['idea', 'Ý tưởng'], ['play', 'Thử tay'], ['stackarr', 'Stack bằng mảng'], ['stackll', 'Stack bằng DSLK'], ['queue', 'Queue bằng DSLK và mảng vòng'], ['app', 'Ứng dụng'], ['q', 'Luyện tập']])}
${ZERO.stackqueue()}
${H2('idea', 'Ý tưởng')}
<table class="t">
<tr><th></th><th>Stack</th><th>Queue</th></tr>
<tr><td>Nguyên tắc</td><td><b>LIFO</b>: vào sau ra trước (chồng đĩa)</td><td><b>FIFO</b>: vào trước ra trước (xếp hàng)</td></tr>
<tr><td>Thêm</td><td>${K`push(x)`}: đặt lên đỉnh</td><td>${K`enqueue(x)`}: vào cuối hàng</td></tr>
<tr><td>Lấy ra</td><td>${K`pop()`}: lấy ở đỉnh</td><td>${K`dequeue()`}: lấy ở đầu hàng</td></tr>
<tr><td>Xem</td><td>${K`top()`} / ${K`peek()`}</td><td>${K`front()`}</td></tr>
<tr><td>Kiểm tra</td><td colspan="2">${K`isEmpty()`}, (với mảng) ${K`isFull()`}</td></tr>
<tr><td>Dùng khi</td><td>Undo, nút Back, gọi hàm (call stack), kiểm tra ngoặc, đảo ngược, tính biểu thức</td><td>Hàng đợi in, xử lý theo lượt, BFS, bộ đệm</td></tr>
</table>

${H2('play', 'Thử tay')}
${W('sq-play')}

${H2('stackarr', 'Stack bằng mảng')}
${C`
const int MAX_SIZE = 100;
struct Stack {
    int data[MAX_SIZE];
    int top;                 // = số phần tử = chỉ số ô trống tiếp theo
};
void init(Stack &s) { s.top = 0; }
bool isEmpty(const Stack &s) { return s.top == 0; }
bool isFull(const Stack &s) { return s.top == MAX_SIZE; }
bool push(Stack &s, int x) {
    if (isFull(s)) return false;
    s.data[s.top++] = x;
    return true;
}
bool pop(Stack &s, int &x) {          // trả giá trị qua tham chiếu, return báo thành công
    if (isEmpty(s)) return false;
    x = s.data[--s.top];
    return true;
}
bool peek(const Stack &s, int &x) {
    if (isEmpty(s)) return false;
    x = s.data[s.top - 1];
    return true;
}`}
${warn('Hai lỗi kinh điển', R`pop khi stack rỗng → đọc ${K`data[-1]`}, top thành -1. push khi đầy → ghi ra ngoài mảng (có thể đè lên chính biến top). Luôn kiểm tra ${K`isEmpty`} / ${K`isFull`}.`)}

${ck('stackqueue:stackarr')}

${H2('stackll', 'Stack bằng DSLK')}
<p>push = <b>thêm đầu</b>, pop = <b>xoá đầu</b>. Không bao giờ đầy.</p>
${C`
struct Node { int data; Node* pNext; };
struct LStack { Node* top; };          // top = node đầu danh sách

void push(LStack &s, int x) {
    Node* p = new Node;
    p->data = x;
    p->pNext = s.top;
    s.top = p;
}
bool pop(LStack &s, int &x) {
    if (s.top == nullptr) return false;
    Node* p = s.top;
    x = p->data;
    s.top = p->pNext;
    delete p;
    return true;
}`}

${ck('stackqueue:stackll')}

${H2('queue', 'Queue bằng DSLK và mảng vòng')}
<p>Với DSLK: enqueue = <b>thêm cuối</b> (giữ con trỏ ${K`tail`}), dequeue = <b>xoá đầu</b>.</p>
${C`
struct LQueue { Node* head; Node* tail; };

void enqueue(LQueue &q, int x) {
    Node* p = new Node;
    p->data = x;
    p->pNext = nullptr;
    if (q.tail == nullptr) q.head = q.tail = p;   // queue rỗng
    else {
        q.tail->pNext = p;
        q.tail = p;
    }
}
bool dequeue(LQueue &q, int &x) {
    if (q.head == nullptr) return false;
    Node* p = q.head;
    x = p->data;
    q.head = p->pNext;
    if (q.head == nullptr) q.tail = nullptr;      // vừa lấy phần tử cuối cùng: NHỚ cập nhật tail
    delete p;
    return true;
}`}
<p>Với mảng, nếu dequeue bằng cách dời cả mảng thì chậm; dùng <b>mảng vòng</b>: chỉ số đi tới cuối thì quay về 0.</p>
${W('sq-circular')}

${ck('stackqueue:queue')}

${H2('app', 'Ứng dụng')}
${W('sq-brackets')}
${W('sq-postfix')}
${C`
// Đổi số thập phân sang nhị phân bằng stack: chia 2 lấy dư, push dư, rồi pop ra để in ngược
void printBinary(int n) {
    Stack s; init(s);
    if (n == 0) { cout << 0; return; }
    while (n > 0) { push(s, n % 2); n /= 2; }
    int bit;
    while (pop(s, bit)) cout << bit;
}
// Đảo chuỗi: push từng ký tự rồi pop ra`}

${ck('stackqueue:app')}

${H2('q', 'Luyện tập')}
${mcq('Push lần lượt 1, 2, 3, 4 (được pop xen kẽ bất kỳ lúc nào). Dãy pop nào KHÔNG thể xảy ra?', ['1 2 3 4', '4 3 2 1', '2 1 4 3', '3 1 4 2'], 3, 'Để pop 3 trước, stack phải đang chứa 1, 2 (2 nằm trên 1). Pop tiếp chỉ có thể ra 2 (hoặc push 4 rồi pop 4), không thể ra 1. Vì vậy "3 1 ..." không xảy ra.')}
${predict('Stack và queue cùng nhận 1, 2, 3, 4 theo thứ tự. Sau đó pop 2 lần từ stack và dequeue 2 lần từ queue, in theo thứ tự lấy ra. Gõ đúng 2 dòng theo dạng "stack: a b" và "queue: c d".', '', 'stack: 4 3\nqueue: 1 2', 'Stack lấy từ đỉnh (vào sau cùng), queue lấy từ đầu (vào đầu tiên).')}
${bughunt({ q: 'Hàm dequeue của queue cài bằng DSLK (head, tail). Tìm 2 lỗi.', code: S`bool dequeue(LQueue &q, int &x) {
    Node* p = q.head;
    x = p->data;
    q.head = p->pNext;
    delete p;
    return true;
}`, bugs: [
  { line: 2, why: 'Không kiểm tra queue rỗng: q.head == nullptr thì p->data làm crash.', fix: 'if (q.head == nullptr) return false; Node* p = q.head;' },
  { line: 5, why: 'Khi lấy phần tử cuối cùng, q.head thành nullptr nhưng q.tail vẫn trỏ node vừa bị delete → enqueue sau đó ghi vào vùng nhớ đã xoá. Phải cập nhật tail trước khi delete.', fix: 'if (q.head == nullptr) q.tail = nullptr; delete p;' }] })}
`
});
