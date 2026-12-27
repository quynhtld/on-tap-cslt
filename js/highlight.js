/* =========================================================
   highlight.js — bôi đen chữ bất kỳ trong bài → "Đánh dấu" để xem lại.
   Lưu trong localStorage (theo trình duyệt). Mỗi đánh dấu nhớ đoạn chữ
   + vài chục ký tự trước/sau để tìm lại đúng chỗ khi trang được vẽ lại.
   Trang "Đã đánh dấu" (#/highlights) liệt kê tất cả.
   ========================================================= */
'use strict';

const HL = {
  KEY: 'cslt-highlights',
  CTX: 32,
  // vùng không cho đánh dấu / không tính vào văn bản: phần thay đổi theo thao tác
  SKIP: '.s-state, .s-vars, .s-msg, .s-ctrl, .w-input, .wc-out, .wc-n, .res, textarea, input, select, button, .toc, .vpanel, .hl-ui, .pager, .done-btn, script, style, svg',

  all() {
    try { return JSON.parse(localStorage.getItem(HL.KEY) || '[]') || []; } catch (e) { return []; }
  },
  save(list) {
    try { localStorage.setItem(HL.KEY, JSON.stringify(list)); } catch (e) { /* hết chỗ / chế độ riêng tư */ }
    HL.updateCount();
  },
  forLesson(id) { return HL.all().filter(h => h.lesson === id); },

  // Ghép mọi text node được phép thành một chuỗi, nhớ vị trí bắt đầu của từng node
  index(root) {
    const nodes = [], starts = [];
    let full = '';
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentElement && n.parentElement.closest(HL.SKIP)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    for (let n = w.nextNode(); n; n = w.nextNode()) { nodes.push(n); starts.push(full.length); full += n.data; }
    return { nodes, starts, full };
  },

  // Vùng chọn hiện tại → [start, end) trong chuỗi ghép (null nếu không hợp lệ)
  rangeOffsets(root, r) {
    const { nodes, starts, full } = HL.index(root);
    let s = -1, e = -1;
    nodes.forEach((n, k) => {
      if (!r.intersectsNode(n)) return;
      const a = n === r.startContainer ? r.startOffset : 0;
      const b = n === r.endContainer ? r.endOffset : n.length;
      if (b <= a) return;
      if (s < 0) s = starts[k] + a;
      e = starts[k] + b;
    });
    if (s < 0) return null;
    while (s < e && /\s/.test(full[s])) s++;
    while (e > s && /\s/.test(full[e - 1])) e--;
    if (e - s < 2) return null;
    return { s, e, full };
  },

  // Tìm lại vị trí của một đánh dấu trong văn bản hiện tại
  locate(full, h) {
    let best = -1, bestScore = -1;
    for (let i = full.indexOf(h.text); i >= 0; i = full.indexOf(h.text, i + 1)) {
      const pre = full.slice(Math.max(0, i - HL.CTX), i), suf = full.slice(i + h.text.length, i + h.text.length + HL.CTX);
      let sc = 0;
      while (sc < pre.length && sc < h.pre.length && pre[pre.length - 1 - sc] === h.pre[h.pre.length - 1 - sc]) sc++;
      let k = 0;
      while (k < suf.length && k < h.suf.length && suf[k] === h.suf[k]) k++;
      if (sc + k > bestScore) { bestScore = sc + k; best = i; }
      if (bestScore >= 2 * HL.CTX) break;
    }
    return best;
  },

  // Bọc [s, e) bằng <mark>, có thể trải qua nhiều text node
  wrap(root, s, e, id) {
    const { nodes, starts } = HL.index(root);
    let first = null;
    nodes.forEach((node, k) => {
      const ns = starts[k], ne = ns + node.length;
      if (ne <= s || ns >= e) return;
      const a = Math.max(s, ns) - ns, b = Math.min(e, ne) - ns;
      if (b <= a || !node.data.slice(a, b).trim()) return;
      let mid = node;
      if (a > 0) mid = mid.splitText(a);
      if (b - a < mid.length) mid.splitText(b - a);
      const m = document.createElement('mark');
      m.className = 'hl';
      m.dataset.hid = id;
      mid.parentNode.insertBefore(m, mid);
      m.appendChild(mid);
      if (!first) { first = m; m.id = 'hl-' + id; }
    });
    return first;
  },

  // Tên mục chứa đoạn đánh dấu: h2 gần nhất phía trước (+ h3 nếu có, trong cùng h2 đó)
  sectionOf(root, el) {
    const before = h => !!(h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    let h2 = null, h3 = null;
    root.querySelectorAll('h2, h3').forEach(h => {
      if (!before(h)) return;
      if (h.tagName === 'H2') { h2 = h; h3 = null; } else h3 = h;
    });
    const t = x => x ? x.textContent.trim() : '';
    return { id: h2 ? h2.id : '', title: [t(h2), t(h3)].filter(Boolean).join(' › ') };
  },

  // Vẽ lại các đánh dấu của bài sau khi bài được render
  apply(root, lessonId) {
    HL.lesson = lessonId;
    HL.hideUi();
    const list = HL.all();
    let changed = false;
    list.filter(h => h.lesson === lessonId).forEach(h => {
      const { full } = HL.index(root);
      const i = HL.locate(full, h);
      const lost = i < 0;
      if (!lost) HL.wrap(root, i, i + h.text.length, h.id);
      if (!!h.lost !== lost) { h.lost = lost; changed = true; }
    });
    if (changed) HL.save(list);
  },

  add(note) {
    const root = document.getElementById('content');
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const off = HL.rangeOffsets(root, sel.getRangeAt(0));
    if (!off) return;
    const { s, e, full } = off;
    const h = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      lesson: HL.lesson,
      text: full.slice(s, e),
      pre: full.slice(Math.max(0, s - HL.CTX), s),
      suf: full.slice(e, e + HL.CTX),
      note: note || '',
      at: Date.now(),
    };
    sel.removeAllRanges();
    const m = HL.wrap(root, s, e, h.id);
    if (m) Object.assign(h, { sec: HL.sectionOf(root, m) });
    const list = HL.all();
    list.push(h);
    HL.save(list);
    HL.hideUi();
    if (m && m.animate && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      root.querySelectorAll(`mark.hl[data-hid="${h.id}"]`).forEach(x => x.animate([{ backgroundColor: 'var(--accent)' }, { backgroundColor: 'var(--hl-a)' }], { duration: 600 }));
    }
    HL.toast('Đã đánh dấu. Xem lại ở mục "Đã đánh dấu".');
  },

  remove(id) {
    HL.save(HL.all().filter(h => h.id !== id));
    document.querySelectorAll(`mark.hl[data-hid="${id}"]`).forEach(m => {
      const p = m.parentNode;
      while (m.firstChild) p.insertBefore(m.firstChild, m);
      p.removeChild(m);
      p.normalize();
    });
  },

  /* ---------- giao diện nổi ---------- */
  ui: null,
  showAt(rect, html) {
    if (!HL.ui) {
      HL.ui = document.createElement('div');
      HL.ui.className = 'hl-ui';
      document.body.appendChild(HL.ui);
      // giữ vùng chọn khi bấm nút
      HL.ui.addEventListener('mousedown', e => e.preventDefault());
      HL.ui.addEventListener('click', e => {
        const b = e.target.closest('[data-act]');
        if (!b) return;
        const act = b.dataset.act;
        if (act === 'add') HL.add('');
        else if (act === 'note') {
          const note = window.prompt('Ghi chú cho đoạn này (để trống cũng được):', '');
          if (note !== null) HL.add(note.trim());
        } else if (act === 'del') { HL.remove(b.dataset.id); HL.hideUi(); }
        else if (act === 'list') { HL.hideUi(); location.hash = '#/highlights'; }
      });
    }
    HL.ui.innerHTML = html;
    HL.ui.style.display = 'flex';
    const w = HL.ui.offsetWidth, h = HL.ui.offsetHeight;
    let x = rect.left + rect.width / 2 - w / 2;
    let y = rect.bottom + 8;                       // đặt DƯỚI vùng chọn: trên điện thoại menu hệ thống nằm phía trên
    if (y + h > window.innerHeight - 8) y = rect.top - h - 8;
    x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
    HL.ui.style.left = x + 'px';
    HL.ui.style.top = Math.max(60, y) + 'px';
  },
  hideUi() { if (HL.ui) HL.ui.style.display = 'none'; },

  checkSelection() {
    const root = document.getElementById('content');
    const sel = window.getSelection();
    if (!root || !sel || sel.rangeCount === 0 || sel.isCollapsed || HL.lesson === 'highlights') { if (HL.ui && !HL.ui.querySelector('[data-act="del"]')) HL.hideUi(); return; }
    const r = sel.getRangeAt(0);
    const inRoot = n => root.contains(n.nodeType === 3 ? n.parentNode : n);
    if (!inRoot(r.startContainer) || !inRoot(r.endContainer)) { HL.hideUi(); return; }
    const el = n => (n.nodeType === 3 ? n.parentElement : n);
    if (el(r.commonAncestorContainer).closest(HL.SKIP)) { HL.hideUi(); return; }
    if (!HL.rangeOffsets(root, r)) { HL.hideUi(); return; }
    const rects = r.getClientRects();
    const rect = rects.length ? rects[rects.length - 1] : r.getBoundingClientRect();
    HL.showAt(rect, `<button data-act="add" title="Phím tắt: H">🖍 Đánh dấu</button><button data-act="note">+ Ghi chú</button>`);
  },

  toast(msg) {
    const t = document.createElement('div');
    t.className = 'hl-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), 1800);
    setTimeout(() => t.remove(), 2300);
  },

  updateCount() {
    const c = document.getElementById('hlCount');
    if (!c) return;
    const n = HL.all().length;
    c.textContent = n ? `🖍 ${n}` : '🖍';
    c.title = n ? `${n} đoạn đã đánh dấu` : 'Bôi đen chữ trong bài để đánh dấu';
  },

  init() {
    const root = document.getElementById('content');
    if (!root) return;
    let t = null;
    const later = () => { clearTimeout(t); t = setTimeout(HL.checkSelection, 60); };
    document.addEventListener('selectionchange', later);
    root.addEventListener('mouseup', later);
    root.addEventListener('touchend', later);
    // bấm vào chữ đã đánh dấu → hiện nút bỏ đánh dấu
    root.addEventListener('click', e => {
      const m = e.target.closest('mark.hl');
      if (!m || !window.getSelection().isCollapsed) return;
      const h = HL.all().find(x => x.id === m.dataset.hid);
      HL.showAt(m.getBoundingClientRect(), `${h && h.note ? `<span class="hl-note">${esc(h.note)}</span>` : ''}<button data-act="del" data-id="${m.dataset.hid}">Bỏ đánh dấu</button><button data-act="list">Xem danh sách</button>`);
    });
    window.addEventListener('scroll', () => { if (HL.ui && HL.ui.style.display !== 'none' && HL.ui.querySelector('[data-act="del"]')) HL.hideUi(); }, { passive: true });
    document.addEventListener('mousedown', e => { if (HL.ui && !HL.ui.contains(e.target) && !e.target.closest('mark.hl')) HL.hideUi(); });
    // Dự phòng: phím H, hoặc bấm nút 🖍 trên thanh trên khi đang bôi đen
    document.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'h' && e.key !== 'H')) return;
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && HL.lesson !== 'highlights') { e.preventDefault(); HL.add(''); }
    });
    const cnt = document.getElementById('hlCount');
    if (cnt) {
      cnt.addEventListener('mousedown', e => { if (!window.getSelection().isCollapsed) e.preventDefault(); });
      cnt.addEventListener('click', e => {
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed && HL.lesson !== 'highlights' && root.contains(sel.anchorNode)) { e.preventDefault(); HL.add(''); }
      });
    }
    HL.updateCount();
  },
};

if (typeof document !== 'undefined' && document.getElementById && document.createTreeWalker) HL.init();

/* ---------- trang danh sách ---------- */
lesson({
  id: 'highlights', group: 'Ôn nhanh', title: 'Đã đánh dấu', noProgress: true,
  lead: 'Bôi đen một đoạn chữ bất kỳ trong bài (trên điện thoại: nhấn giữ rồi kéo) và bấm 🖍 Đánh dấu (hoặc nhấn phím H). Mọi đoạn đã đánh dấu được gom ở đây, bấm để quay lại đúng chỗ. Dữ liệu lưu trong trình duyệt này: máy tính và điện thoại có danh sách riêng.',
  html: () => {
    const list = HL.all();
    if (!list.length) return `<div class="hl-empty">Chưa có đoạn nào được đánh dấu.<br><span class="muted">Mở một bài bất kỳ, bôi đen câu muốn nhớ, rồi bấm <b>🖍 Đánh dấu</b> (hoặc <b>+ Ghi chú</b> để kèm lời nhắc).</span></div>`;
    const order = APP.lessons.map(l => l.id);
    const groups = {};
    list.forEach(h => { (groups[h.lesson] = groups[h.lesson] || []).push(h); });
    const ids = Object.keys(groups).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    const fmt = t => new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    return `<div class="hl-tools"><span class="muted">${list.length} đoạn · ${ids.length} bài</span><button class="ghost" id="hlClear">Xoá tất cả</button></div>` +
      ids.map(id => {
        const l = APP.byId[id];
        const items = groups[id].sort((a, b) => a.at - b.at);
        return `<section class="hl-group"><h2><a href="#/${id}">${l ? l.title : esc(id)}</a> <span class="muted">(${items.length})</span></h2>` +
          items.map(h => `<div class="hl-item${h.lost ? ' lost' : ''}" data-id="${h.id}">
            <div class="hl-meta">${h.sec && h.sec.title ? esc(h.sec.title) + ' · ' : ''}${fmt(h.at)}${h.lost ? ' · <span class="hl-lost">nội dung bài đã đổi, không tìm thấy vị trí</span>' : ''}</div>
            <blockquote>${esc(h.text.length > 600 ? h.text.slice(0, 600) + '…' : h.text)}</blockquote>
            ${h.note ? `<div class="hl-n">📝 ${esc(h.note)}</div>` : ''}
            <div class="hl-acts">${h.lost ? '' : `<a class="btn" href="#/${id}/hl-${h.id}">Mở trong bài →</a>`}<button class="ghost" data-edit="${h.id}">${h.note ? 'Sửa ghi chú' : 'Thêm ghi chú'}</button><button class="ghost" data-del="${h.id}">Xoá</button></div>
          </div>`).join('') + '</section>';
      }).join('');
  },
  mount(root) {
    const clear = root.querySelector('#hlClear');
    if (clear) clear.onclick = () => { if (window.confirm('Xoá tất cả đoạn đã đánh dấu?')) { HL.save([]); location.reload(); } };
    // gán onclick (không addEventListener): #content dùng chung, vào trang nhiều lần sẽ bị gắn chồng
    root.onclick = e => {
      const d = e.target.closest('[data-del]');
      if (d) {
        HL.remove(d.dataset.del);
        const item = d.closest('.hl-item');
        const g = item.closest('.hl-group');
        item.remove();
        if (g && !g.querySelector('.hl-item')) g.remove();
        if (!HL.all().length) window.dispatchEvent(new HashChangeEvent('hashchange'));
        return;
      }
      const ed = e.target.closest('[data-edit]');
      if (ed) {
        const list = HL.all();
        const h = list.find(x => x.id === ed.dataset.edit);
        const note = window.prompt('Ghi chú:', h.note || '');
        if (note === null) return;
        h.note = note.trim();
        HL.save(list);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
    };
  },
});
