'use strict';

/* Tạo widget DSLK: cfg = {title, tag, code, head, x (có ô nhập x), list (giá trị mặc định), xDefault, fixed, gen(sim, x)} */
function listWidget(name, cfg) {
  widget(name, el => Stepper(el, {
    title: cfg.title, tag: cfg.tag || 'mô phỏng DSLK', code: cfg.code, speed: 1100,
    inputs: [{ id: 'list', label: 'Danh sách =', value: cfg.list, size: 22 }].concat(cfg.x ? [{ id: 'x', label: cfg.xLabel || 'x =', value: cfg.xDefault, size: 5 }] : []),
    build: v => {
      const vals = v.list.trim() === '' ? [] : V.parseInts(v.list, 'danh sách');
      if (vals.length > 8) throw 'Tối đa 8 node cho dễ nhìn.';
      const sim = new ListSim(vals, { head: cfg.head || 'pHead' });
      cfg.gen(sim, cfg.x ? V.parseInt1(v.x, 'x') : undefined);
      return sim.frames;
    },
    render: f => V.list(f, { head: cfg.head || 'pHead', fixed: cfg.fixed })
  }));
}
const isPrimeJS = x => { if (x < 2) return false; for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; };

listWidget('ll-print', {
  title: 'Duyệt danh sách: in và đếm', list: '7, 2, 9, 4',
  code: S`void printList(Node* pHead) {
    int count = 0;
    Node* p = pHead;              // KHÔNG dùng pHead để đi
    while (p != nullptr) {
        cout << p->data << " ";
        count++;
        p = p->pNext;             // nhảy sang node kế
    }
    cout << "(" << count << " node)";
}`,
  gen: (s) => {
    const H = s.headName; let count = 0, out = '';
    s.ptrs.p = s.ptrs[H];
    s.snap(3, 'p bắt đầu tại node đầu (p = pHead).', { vars: { count, output: out } });
    while (s.ptrs.p !== null) {
      s.snap(4, `p = ${V.hex(s.ptrs.p)} ≠ NULL → tiếp tục.`, { vars: { count, output: out } });
      out += s.nodes[s.ptrs.p].data + ' '; count++;
      s.snap([5, 6], `In p->data = ${s.nodes[s.ptrs.p].data}, count = ${count}.`, { cls: { [s.ptrs.p]: 'hl' }, vars: { count, output: out } });
      const from = s.ptrs.p; s.ptrs.p = s.nodes[from].next;
      s.snap(7, `p = p->pNext = ${V.hex(s.ptrs.p)}.`, { hlEdge: from, vars: { count, output: out } });
    }
    s.snap(4, 'p == NULL → thoát. pHead vẫn trỏ đầu danh sách (nếu dùng pHead để đi thì sẽ mất danh sách!).', { vars: { count, output: out } });
  }
});

listWidget('ll-addhead', {
  title: 'Thêm vào đầu', list: '20, 10', x: true, xDefault: '30',
  code: S`void addHead(Node*& pHead, int x) {
    Node* p = new Node;
    p->data = x;
    p->pNext = pHead;     // 1. node mới trỏ tới node đầu cũ
    pHead = p;            // 2. pHead trỏ node mới
}`,
  gen: (s, x) => {
    const H = s.headName;
    s.snap(1, 'Ban đầu.');
    const a = s.alloc('?'); s.ptrs.p = a;
    s.snap(2, `new Node → node mới ở ${V.hex(a)}, chưa nối vào danh sách.`, { cls: { [a]: 'new' } });
    s.nodes[a].data = x; s.snap(3, `p->data = ${x}.`, { cls: { [a]: 'new' } });
    s.nodes[a].next = s.ptrs[H]; s.snap(4, 'p->pNext = pHead: node mới trỏ vào node đầu cũ.', { cls: { [a]: 'new' }, hlEdge: a });
    s.ptrs[H] = a; s.snap(5, 'pHead = p. Xong! Nếu làm bước 2 trước bước 1 thì mất địa chỉ node đầu cũ → mất cả danh sách.', { cls: { [a]: 'new' } });
  }
});

listWidget('ll-addtail', {
  title: 'Thêm vào cuối', list: '10, 20, 30', x: true, xDefault: '40',
  code: S`void addTail(Node*& pHead, int x) {
    Node* p = new Node;
    p->data = x;
    p->pNext = nullptr;           // node cuối luôn trỏ NULL
    if (pHead == nullptr) {       // danh sách rỗng: node mới là đầu
        pHead = p;
        return;
    }
    Node* cur = pHead;
    while (cur->pNext != nullptr) // dừng ở node CUỐI (không phải NULL)
        cur = cur->pNext;
    cur->pNext = p;
}`,
  gen: (s, x) => {
    const H = s.headName;
    const a = s.alloc(x); s.ptrs.p = a;
    s.snap([2, 3, 4], `Tạo node ${x}, pNext = NULL.`, { cls: { [a]: 'new' } });
    if (s.ptrs[H] === null) { s.ptrs[H] = a; s.snap([5, 6], 'Danh sách rỗng → pHead = p.'); return; }
    s.snap(5, 'Danh sách không rỗng.', { cls: { [a]: 'new' } });
    s.ptrs.cur = s.ptrs[H]; s.snap(9, 'cur = pHead.', { cls: { [a]: 'new' } });
    while (s.nodes[s.ptrs.cur].next !== null) {
      const f = s.ptrs.cur; s.ptrs.cur = s.nodes[f].next;
      s.snap([10, 11], 'cur->pNext ≠ NULL → cur = cur->pNext.', { cls: { [a]: 'new' }, hlEdge: f });
    }
    s.snap(10, 'cur->pNext == NULL → cur là node cuối, dừng.', { cls: { [a]: 'new', [s.ptrs.cur]: 'hl' } });
    s.nodes[s.ptrs.cur].next = a; s.snap(12, 'cur->pNext = p. Xong.', { cls: { [a]: 'new' }, hlEdge: s.ptrs.cur });
  }
});

listWidget('ll-sorted', {
  title: 'Chèn vào danh sách đã sắp tăng', list: '10, 20, 40', x: true, xDefault: '25',
  code: S`void insertSorted(Node*& pHead, int x) {
    Node* p = new Node;
    p->data = x;
    if (pHead == nullptr || x < pHead->data) {   // chèn đầu
        p->pNext = pHead;
        pHead = p;
        return;
    }
    Node* cur = pHead;                // tìm node ĐỨNG TRƯỚC vị trí chèn
    while (cur->pNext != nullptr && cur->pNext->data < x)
        cur = cur->pNext;
    p->pNext = cur->pNext;            // 1. nối node mới với phần sau
    cur->pNext = p;                   // 2. nối phần trước với node mới
}`,
  gen: (s, x) => {
    const H = s.headName;
    const a = s.alloc(x); s.ptrs.p = a;
    s.snap([2, 3], `Tạo node ${x}.`, { cls: { [a]: 'new' } });
    if (s.ptrs[H] === null || x < s.nodes[s.ptrs[H]].data) {
      s.nodes[a].next = s.ptrs[H]; s.snap([4, 5], 'Rỗng hoặc x nhỏ hơn node đầu → chèn đầu.', { cls: { [a]: 'new' }, hlEdge: a });
      s.ptrs[H] = a; s.snap(6, 'pHead = p.', { cls: { [a]: 'new' } }); return;
    }
    s.ptrs.cur = s.ptrs[H]; s.snap(9, 'cur = pHead.', { cls: { [a]: 'new' } });
    while (s.nodes[s.ptrs.cur].next !== null && s.nodes[s.nodes[s.ptrs.cur].next].data < x) {
      const f = s.ptrs.cur; s.ptrs.cur = s.nodes[f].next;
      s.snap([10, 11], `cur->pNext->data = ${s.nodes[s.ptrs.cur].data} &lt; ${x} → cur tiến.`, { cls: { [a]: 'new' }, hlEdge: f });
    }
    const nx = s.nodes[s.ptrs.cur].next;
    s.snap(10, nx === null ? 'Hết danh sách → chèn cuối.' : `cur->pNext->data = ${s.nodes[nx].data} ≥ ${x} → dừng: chèn ngay sau cur.`, { cls: { [a]: 'new', [s.ptrs.cur]: 'hl' } });
    s.nodes[a].next = nx; s.snap(12, 'p->pNext = cur->pNext.', { cls: { [a]: 'new' }, hlEdge: a });
    s.nodes[s.ptrs.cur].next = a; s.snap(13, 'cur->pNext = p. Xong. (Đảo thứ tự 2 dòng này → node mới trỏ vào chính nó!)', { cls: { [a]: 'new' }, hlEdge: s.ptrs.cur });
  }
});

listWidget('ll-delete', {
  title: 'Xoá mọi node có giá trị X (CQ câu 2b, kèm địa chỉ như câu 2c)', list: '23, 7, 7, 2026', x: true, xLabel: 'X =', xDefault: '2026',
  code: S`void deleteValue(Node* &pHead, int X) {
    while (pHead != nullptr && pHead->data == X) {  // X ở đầu
        Node* p = pHead;
        pHead = pHead->pNext;
        delete p;
    }
    if (pHead == nullptr) return;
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
}`,
  gen: (s, X) => {
    const H = s.headName;
    s.snap(1, `Bắt đầu. (Địa chỉ giống hình trong đề CQ: node đầu ở 0xFA10.)`);
    while (true) {
      const h = s.ptrs[H];
      if (h === null || s.nodes[h].data !== X) { s.snap(2, h === null ? 'pHead == NULL → thoát vòng lặp xoá đầu.' : `pHead->data = ${s.nodes[h].data} ≠ ${X} → thoát vòng lặp xoá đầu.`); break; }
      s.ptrs.p = h; s.snap(3, `pHead->data == X. p = pHead = ${V.hex(h)}.`, { cls: { [h]: 'del' } });
      s.ptrs[H] = s.nodes[h].next; s.snap(4, `pHead = pHead->pNext = ${V.hex(s.ptrs[H])}.`, { cls: { [h]: 'del' } });
      s.free(h); s.snap(5, `delete p (${V.hex(h)}). p giờ là con trỏ treo.`); delete s.ptrs.p;
    }
    if (s.ptrs[H] === null) { s.snap(7, 'Danh sách rỗng → return.'); return; }
    s.ptrs.prev = s.ptrs[H]; s.snap(8, `prev = pHead = ${V.hex(s.ptrs.prev)}.`);
    s.ptrs.cur = s.nodes[s.ptrs.prev].next; s.snap(9, `cur = pHead->pNext = ${V.hex(s.ptrs.cur)}.`);
    while (s.ptrs.cur !== null) {
      const c = s.ptrs.cur;
      if (s.nodes[c].data === X) {
        s.snap(11, `cur->data = ${X} == X → xoá cur.`, { cls: { [c]: 'del' } });
        s.nodes[s.ptrs.prev].next = s.nodes[c].next; s.snap(12, `prev->pNext = cur->pNext = ${V.hex(s.nodes[c].next)} (bắc cầu).`, { cls: { [c]: 'del' }, hlEdge: s.ptrs.prev });
        s.free(c); s.snap(13, `delete cur (${V.hex(c)}).`);
        s.ptrs.cur = s.nodes[s.ptrs.prev].next; s.snap(14, `cur = prev->pNext = ${V.hex(s.ptrs.cur)}. prev KHÔNG dời.`);
      } else {
        s.snap(11, `cur->data = ${s.nodes[c].data} ≠ X.`, { cls: { [c]: 'hl' } });
        s.ptrs.prev = c; s.snap(16, `prev = cur = ${V.hex(c)}.`);
        s.ptrs.cur = s.nodes[c].next; s.snap(17, `cur = cur->pNext = ${V.hex(s.ptrs.cur)}.`, { hlEdge: c });
      }
    }
    s.snap(10, 'cur == NULL → xong. Danh sách: ' + (s.values().join(' ') || '(rỗng)'));
  }
});

listWidget('ll-prime', {
  title: 'Xoá mọi node chứa số nguyên tố (TCTA câu 4b)', head: 'mylist.pHead', list: '2, 3, 4, 7, 11, 6, 13', fixed: false,
  code: S`void removePrime(List& mylist) {
    while (mylist.pHead != nullptr && isPrime(mylist.pHead->data)) {
        Node* del = mylist.pHead;
        mylist.pHead = mylist.pHead->pNext;
        delete del;
    }
    if (mylist.pHead == nullptr) return;
    Node* p = mylist.pHead;           // p không phải số nguyên tố
    while (p->pNext != nullptr) {     // xét node SAU p
        if (isPrime(p->pNext->data)) {
            Node* del = p->pNext;
            p->pNext = del->pNext;
            delete del;               // KHÔNG dời p
        } else {
            p = p->pNext;
        }
    }
}`,
  gen: (s) => {
    const H = s.headName;
    s.snap(1, 'Cách 2: chỉ dùng 1 con trỏ p, luôn xét node p->pNext (không cần prev).');
    while (s.ptrs[H] !== null && isPrimeJS(s.nodes[s.ptrs[H]].data)) {
      const h = s.ptrs[H];
      s.ptrs.del = h; s.snap([2, 3], `Node đầu ${s.nodes[h].data} là số nguyên tố → del = node đầu.`, { cls: { [h]: 'del' } });
      s.ptrs[H] = s.nodes[h].next; s.snap(4, 'Dời pHead sang node kế.', { cls: { [h]: 'del' } });
      s.free(h); delete s.ptrs.del; s.snap(5, 'delete del.');
    }
    if (s.ptrs[H] === null) { s.snap(7, 'Tất cả đều là số nguyên tố → danh sách rỗng.'); return; }
    s.snap(2, `Node đầu ${s.nodes[s.ptrs[H]].data} không phải số nguyên tố → dừng xoá đầu.`, { cls: { [s.ptrs[H]]: 'hl' } });
    s.ptrs.p = s.ptrs[H]; s.snap(8, 'p = pHead.');
    while (s.nodes[s.ptrs.p].next !== null) {
      const nx = s.nodes[s.ptrs.p].next;
      if (isPrimeJS(s.nodes[nx].data)) {
        s.ptrs.del = nx; s.snap([10, 11], `p->pNext->data = ${s.nodes[nx].data} là số nguyên tố → xoá.`, { cls: { [nx]: 'del' } });
        s.nodes[s.ptrs.p].next = s.nodes[nx].next; s.snap(12, 'p->pNext = del->pNext.', { cls: { [nx]: 'del' }, hlEdge: s.ptrs.p });
        s.free(nx); delete s.ptrs.del; s.snap(13, 'delete del. p đứng yên vì node mới sau p có thể cũng là số nguyên tố (VD 7, 11 liên tiếp).');
      } else {
        s.snap(10, `p->pNext->data = ${s.nodes[nx].data} không phải số nguyên tố.`, { cls: { [nx]: 'hl' } });
        s.ptrs.p = nx; s.snap(15, 'p = p->pNext.');
      }
    }
    s.snap(9, 'p->pNext == NULL → xong: ' + s.values().join(' '));
  }
});

listWidget('ll-reverse', {
  title: 'Đảo ngược danh sách', list: '1, 2, 3, 4', fixed: true,
  code: S`void reverse(Node*& pHead) {
    Node* prev = nullptr;
    Node* cur = pHead;
    while (cur != nullptr) {
        Node* next = cur->pNext;   // 1. giữ phần còn lại
        cur->pNext = prev;         // 2. đảo mũi tên
        prev = cur;                // 3. dời prev và cur
        cur = next;
    }
    pHead = prev;                  // prev là node cuối cũ
}`,
  gen: (s) => {
    const H = s.headName;
    s.ptrs.prev = null; s.ptrs.cur = s.ptrs[H];
    s.snap([2, 3], 'prev = NULL, cur = pHead. (Các node giữ nguyên vị trí theo địa chỉ để thấy mũi tên đổi chiều.)');
    while (s.ptrs.cur !== null) {
      const c = s.ptrs.cur;
      s.ptrs.next = s.nodes[c].next; s.snap(5, 'next = cur->pNext.', { cls: { [c]: 'hl' } });
      s.nodes[c].next = s.ptrs.prev; s.snap(6, 'cur->pNext = prev: mũi tên của cur quay ngược.', { cls: { [c]: 'hl' }, hlEdge: c });
      s.ptrs.prev = c; s.ptrs.cur = s.ptrs.next; s.snap([7, 8], 'prev = cur; cur = next.');
    }
    delete s.ptrs.next;
    s.ptrs[H] = s.ptrs.prev; s.snap(10, 'pHead = prev. Danh sách mới: ' + s.values().join(' → '));
  }
});

listWidget('ll-unique', {
  title: 'Đếm giá trị xuất hiện đúng 1 lần (TCTA câu 4a)', head: 'mylist.pHead', list: '4, 7, 4, 9, 2, 9',
  code: S`int countUniqueCode(List mylist) {
    int count = 0;
    for (Node* p = mylist.pHead; p != nullptr; p = p->pNext) {
        int freq = 0;
        for (Node* q = mylist.pHead; q != nullptr; q = q->pNext)
            if (q->data == p->data) freq++;
        if (freq == 1) count++;
    }
    return count;
}`,
  gen: (s) => {
    const H = s.headName; let count = 0;
    for (let p = s.ptrs[H]; p !== null; p = s.nodes[p].next) {
      s.ptrs.p = p; delete s.ptrs.q;
      let freq = 0; const cls = { [p]: 'hl' };
      for (let q = s.ptrs[H]; q !== null; q = s.nodes[q].next) if (s.nodes[q].data === s.nodes[p].data) { freq++; if (q !== p) cls[q] = 'new'; }
      s.snap([3, 4, 5, 6], `p->data = ${s.nodes[p].data}: q duyệt lại cả danh sách, đếm được freq = ${freq} (node xanh = trùng giá trị).`, { cls, vars: { count, freq } });
      if (freq === 1) count++;
      s.snap(7, freq === 1 ? `freq == 1 → count = ${count}.` : 'freq ≠ 1 → không đếm.', { cls, vars: { count, freq } });
    }
    delete s.ptrs.p;
    s.snap(9, `Trả về <b>${count}</b>.`, { vars: { count } });
  }
});

listWidget('ll-free', {
  title: 'Giải phóng toàn bộ danh sách', list: '5, 8, 1',
  code: S`void freeList(Node*& pHead) {
    while (pHead != nullptr) {
        Node* next = pHead->pNext;   // lưu TRƯỚC khi delete
        delete pHead;
        pHead = next;
    }
}`,
  gen: (s) => {
    const H = s.headName;
    while (s.ptrs[H] !== null) {
      const h = s.ptrs[H];
      s.ptrs.next = s.nodes[h].next; s.snap(3, 'next = pHead->pNext.', { cls: { [h]: 'del' } });
      s.free(h); s.snap(4, `delete pHead (${V.hex(h)}). Lúc này KHÔNG được đọc pHead->pNext nữa — vì vậy phải lưu next trước.`);
      s.ptrs[H] = s.ptrs.next; s.snap(5, 'pHead = next.');
    }
    s.snap(2, 'pHead == NULL: danh sách rỗng, không rò rỉ bộ nhớ.');
  }
});

lesson({
  id: 'linkedlist', group: 'Cấu trúc dữ liệu', title: '14. Danh sách liên kết đơn',
  lead: 'DSLK có trong cả 3 đề năm rồi (TCTA câu 4: 20 điểm). Mọi bài DSLK đều quy về vài thao tác: duyệt, thêm, xoá, đảo. Bấm Tiến trong từng mô phỏng và quan sát mũi tên.',
  html: () => R`
${toc([['zero', 'Học từ đầu (cho người mới)'], ['what', 'DSLK là gì, so với mảng'], ['decl', 'Khai báo'], ['trav', 'Duyệt'], ['ins', 'Thêm node'], ['del', 'Xoá node'], ['rev', 'Đảo ngược, giải phóng'], ['pat', 'Các mẫu hay ra đề'], ['bug', 'Lỗi thường gặp'], ['q', 'Luyện tập']])}
${ZERO.linkedlist()}
${H2('what', 'DSLK là gì, so với mảng')}
<p>Mỗi phần tử (node) gồm <b>dữ liệu</b> và <b>con trỏ tới node kế tiếp</b>. Các node nằm rải rác trên heap. Chỉ cần biết node đầu (${K`pHead`}) là đi được hết; node cuối có ${K`pNext = nullptr`}. ${K`pHead == nullptr`} nghĩa là danh sách rỗng.</p>
<table class="t">
<tr><th></th><th>Mảng</th><th>DSLK</th></tr>
<tr><td>Truy cập phần tử thứ i</td><td>${K`a[i]`}, tức thời</td><td>Đi i bước từ đầu</td></tr>
<tr><td>Thêm/xoá ở đầu</td><td>Dời cả mảng</td><td>Đổi 2 con trỏ</td></tr>
<tr><td>Thêm/xoá ở giữa (khi đã có con trỏ tới node trước)</td><td>Dời nửa mảng</td><td>Đổi 2 con trỏ</td></tr>
<tr><td>Kích thước</td><td>Cố định / phải cấp lại</td><td>Tăng giảm tuỳ ý</td></tr>
<tr><td>Bộ nhớ</td><td>Liên tiếp, gọn</td><td>Tốn thêm con trỏ mỗi node</td></tr>
</table>

${H2('decl', 'Khai báo')}
${C`
struct Node {
    int data;
    Node* pNext;          // con trỏ tới node cùng kiểu
};
struct List {             // kiểu đề TCTA: bọc pHead trong struct
    Node* pHead;
};

Node* createNode(int x) {     // hàm phụ nên viết sẵn
    Node* p = new Node;
    p->data = x;
    p->pNext = nullptr;       // QUAN TRỌNG: new không tự gán NULL
    return p;
}
// Hai kiểu prototype trong đề:
void deleteValue(Node* &pHead, int X);   // đề CQ: truyền con trỏ đầu bằng tham chiếu
void removePrime(List& mylist);          // đề TCTA: dùng mylist.pHead thay cho pHead`}

${ck('linkedlist:decl')}

${H2('trav', 'Duyệt')}
${W('ll-print')}
${C`
// Các biến thể hay dùng
for (Node* p = pHead; p != nullptr; p = p->pNext) { ... }   // duyệt dạng for

Node* last = pHead;                                          // tìm node cuối (danh sách khác rỗng)
while (last->pNext != nullptr) last = last->pNext;

Node* find(Node* pHead, int x) {                             // tìm node đầu tiên có data == x
    for (Node* p = pHead; p != nullptr; p = p->pNext)
        if (p->data == x) return p;
    return nullptr;
}
// Hai con trỏ: node giữa (slow đi 1, fast đi 2)
Node* slow = pHead, *fast = pHead;
while (fast != nullptr && fast->pNext != nullptr) {
    slow = slow->pNext;
    fast = fast->pNext->pNext;
}   // slow ở giữa`}

${ck('linkedlist:trav')}

${H2('ins', 'Thêm node')}
${W('ll-addhead')}
${W('ll-addtail')}
${tip('Thêm cuối nhanh', R`Nếu phải thêm cuối nhiều lần (VD đọc file vào DSLK), giữ thêm con trỏ ${K`pTail`} tới node cuối: ${K`if (pHead == nullptr) pHead = p; else pTail->pNext = p; pTail = p;`} → không phải đi từ đầu mỗi lần.`)}
${W('ll-sorted')}

${ck('linkedlist:ins')}

${H2('del', 'Xoá node')}
<p>Xoá luôn có 2 trường hợp: <b>node cần xoá là node đầu</b> (phải đổi pHead) và <b>node ở giữa/cuối</b> (cần node đứng trước để bắc cầu). Nếu xoá <b>tất cả</b> node thoả điều kiện thì xoá đầu phải là vòng ${K`while`}, không phải ${K`if`}.</p>
${W('ll-delete')}
${examBox('Câu 2c đề CQ (điểm thưởng)', 'Đề hỏi: "sau mỗi lệnh gán, biến trong hàm có giá trị gì" với danh sách 23 → ... → 2026 ở các địa chỉ 0xFA10, 0xFA20,... Mô phỏng trên dùng đúng các địa chỉ đó; nhập danh sách <code>23, 1, 5, 2026</code> và X = 2026 rồi đọc cột biến (pHead, prev, cur...) sau mỗi bước. Khi làm bài, kẻ bảng: dòng code | prev | cur | ghi chú.')}
${W('ll-prime')}

${ck('linkedlist:del')}

${H2('rev', 'Đảo ngược, giải phóng')}
${W('ll-reverse')}
${W('ll-free')}

${ck('linkedlist:rev')}

${H2('pat', 'Các mẫu hay ra đề')}
${W('ll-unique')}
${C`
// Tạo danh sách mới / tách danh sách: dùng head + tail cho từng danh sách
Node* partitionList(Node* head, int x) {      // đề 2 senior câu 4: < x đứng trước, giữ thứ tự
    Node *lessHead = nullptr, *lessTail = nullptr;
    Node *geHead = nullptr, *geTail = nullptr;
    while (head != nullptr) {
        Node* p = head;
        head = head->pNext;
        p->pNext = nullptr;                   // tách p ra khỏi danh sách cũ
        if (p->data < x) {
            if (lessHead == nullptr) lessHead = p; else lessTail->pNext = p;
            lessTail = p;
        } else {
            if (geHead == nullptr) geHead = p; else geTail->pNext = p;
            geTail = p;
        }
    }
    if (lessHead == nullptr) return geHead;
    lessTail->pNext = geHead;                 // nối 2 nửa
    return lessHead;
}

// Xoá trùng trong danh sách ĐÃ SẮP: so node với node kế
void removeDuplicatesSorted(Node* pHead) {
    Node* p = pHead;
    while (p != nullptr && p->pNext != nullptr) {
        if (p->pNext->data == p->data) {
            Node* del = p->pNext;
            p->pNext = del->pNext;
            delete del;
        } else p = p->pNext;
    }
}

// Đọc file vào DSLK: mỗi bản ghi -> createNode -> thêm cuối bằng tail
// Đếm số node, tổng, max: giống mảng nhưng duyệt bằng p = p->pNext`}
<p>Các bài khác trong đề (cộng 2 số, trộn 2 danh sách, chuẩn hoá khoảng trắng trên DSLK ký tự, gộp tổng theo ngày) có lời giải đầy đủ ở trang <a href="#/exam-senior">Đề senior</a> và <a href="#/exam-cq">Đề CQ & CNTN</a>.</p>

${ck('linkedlist:pat')}

${H2('bug', 'Lỗi thường gặp')}
<table class="t">
<tr><th>Lỗi</th><th>Hậu quả</th></tr>
<tr><td>Truyền ${K`Node* pHead`} (không &) nhưng hàm đổi node đầu</td><td>main giữ con trỏ tới node đã xoá / không thấy node mới</td></tr>
<tr><td>Dùng ${K`pHead`} để duyệt (${K`pHead = pHead->pNext`})</td><td>Mất danh sách</td></tr>
<tr><td>${K`while (cur->pNext != nullptr)`} khi cần xét cả node cuối</td><td>Bỏ sót node cuối; crash nếu danh sách rỗng</td></tr>
<tr><td>Quên ${K`p->pNext = nullptr`} cho node mới</td><td>Node cuối trỏ rác → crash khi duyệt</td></tr>
<tr><td>${K`delete cur; cur = cur->pNext;`}</td><td>Đọc node đã xoá. Phải lưu next trước</td></tr>
<tr><td>Gán ${K`pre = cur`} thay vì ${K`pre->pNext = cur`}</td><td>Không bắc cầu → node đã xoá vẫn nằm trong danh sách</td></tr>
<tr><td>Xoá xong vẫn dời con trỏ (${K`p = p->pNext`})</td><td>Bỏ sót khi 2 node cần xoá đứng liền nhau</td></tr>
<tr><td>Không xử lý danh sách rỗng / 1 node / xoá node đầu</td><td>Crash ở trường hợp biên</td></tr>
</table>
${tip('Kiểm tra mọi hàm DSLK với 4 trường hợp', 'Danh sách rỗng, 1 node, node cần xử lý ở đầu, node cần xử lý ở cuối (và nhiều node liên tiếp cần xoá).')}

${H2('q', 'Luyện tập')}
${bughunt({ q: 'Hàm removeAll của đề Làng Code: phải xoá và giải phóng mọi node có data == x; sau lời gọi removeAll(pHead, x) trong main, pHead phải trỏ node đầu danh sách còn lại. Có 4 lỗi ở 4 dòng khác nhau.', code: S`void removeAll(Node* pHead, int x) {
    Node* pre = nullptr;
    Node* cur = pHead;
    while (cur->pNext != nullptr) {
        if (cur->data == x) {
            Node* p = cur;
            cur = cur->pNext;
            if (pre == nullptr) pHead = cur;
            else pre = cur;
            delete cur;
        } else {
            pre = cur;
            cur = cur->pNext;
        }
    }
}`, bugs: [
  { line: 1, why: 'pHead truyền tham trị: khi xoá node đầu, main không nhận pHead mới (vẫn trỏ node đã bị delete).', fix: 'void removeAll(Node*& pHead, int x) {' },
  { line: 4, why: 'Điều kiện bỏ sót node cuối (không bao giờ xét node có pNext == NULL), và crash khi danh sách rỗng (cur == NULL).', fix: 'while (cur != nullptr) {' },
  { line: 9, why: 'Gán pre = cur không nối danh sách: node trước vẫn trỏ vào node bị xoá.', fix: 'else pre->pNext = cur;' },
  { line: 10, why: 'Xoá nhầm cur (node kế tiếp, còn dùng) thay vì p (node cần xoá) → node cần xoá bị rò rỉ, node kế bị hỏng.', fix: 'delete p;' }] })}
${predict('In ra gì?', S`#include <iostream>
using namespace std;
struct Node { int data; Node* pNext; };
int main() {
    Node* a = new Node{1, nullptr};
    Node* b = new Node{2, nullptr};
    Node* c = new Node{3, nullptr};
    a->pNext = c;
    c->pNext = b;
    Node* head = a;
    for (Node* p = head; p != nullptr; p = p->pNext)
        cout << p->data << " ";
    head->pNext->pNext->data = 9;
    cout << b->data << endl;
    return 0;
}`, '1 3 2 9', 'Thứ tự trong danh sách theo mũi tên: a → c → b, không theo thứ tự tạo. head->pNext->pNext là b.')}
${mcq('Muốn xoá node <b>đứng sau</b> node p (p khác NULL, p->pNext khác NULL), đoạn nào đúng?', ['<code>delete p-&gt;pNext; p-&gt;pNext = p-&gt;pNext-&gt;pNext;</code>', '<code>Node* d = p-&gt;pNext; p-&gt;pNext = d-&gt;pNext; delete d;</code>', '<code>p-&gt;pNext = p-&gt;pNext-&gt;pNext; delete p-&gt;pNext;</code>', '<code>p = p-&gt;pNext; delete p;</code>'], 1, 'A đọc node đã xoá. C xoá nhầm node sau nữa (và rò rỉ node cần xoá). D không nối lại danh sách.')}
`
});
