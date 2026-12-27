/* =========================================================
   bookmark.js — lưu CÂU HỎI để làm lại (nút ☆ trên mỗi câu).
   Tách riêng với highlight.js (đánh dấu đoạn chữ): khoá lưu riêng, trang riêng, bộ đếm riêng.
   Trang "Câu hỏi đã lưu" (#/saved) hiện lại nguyên câu, làm lại được ngay tại đó.
   ========================================================= */
'use strict';

const QM = {
  KEY: 'cslt-saved-q',
  TYPES: { mcq: 'Trắc nghiệm', predict: 'Đoán output', bug: 'Tìm lỗi', fill: 'Điền code', code: 'Viết code' },
  all() {
    try { return JSON.parse(localStorage.getItem(QM.KEY) || '[]') || []; } catch (e) { return []; }
  },
  save(list) {
    try { localStorage.setItem(QM.KEY, JSON.stringify(list)); } catch (e) { /* hết chỗ / chế độ riêng tư */ }
    QM.updateCount();
  },
  paint(root) {
    const ids = new Set(QM.all().map(x => x.id));
    root.querySelectorAll('.star').forEach(b => {
      const on = ids.has(b.dataset.qid);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? '★ Đã lưu' : '☆ Lưu câu này';
    });
  },
  apply(root, lessonId) { QM.lesson = lessonId; QM.paint(root); },
  toggle(btn) {
    const id = btn.dataset.qid, quiz = btn.closest('.quiz');
    let list = QM.all();
    if (list.some(x => x.id === id)) list = list.filter(x => x.id !== id);
    else {
      const wrap = btn.closest('[data-from]');
      list.push({ id, lesson: wrap ? wrap.dataset.from : QM.lesson, type: quiz.dataset.type, text: quiz.querySelector('.q').textContent.trim().slice(0, 160), at: Date.now() });
    }
    QM.save(list);
    QM.paint(document.getElementById('content'));
  },
  updateCount() {
    const c = document.getElementById('qmCount');
    if (!c) return;
    const n = QM.all().length;
    c.textContent = n ? `★ ${n}` : '★';
    c.title = n ? `${n} câu hỏi đã lưu` : 'Bấm ☆ ở góc câu hỏi để lưu lại';
  },
  // HTML hiện tại của câu: tìm ở bài đã lưu trước, rồi mới tới các bài khác
  html(x) {
    if (WC[x.id]) return wc(x.id);
    const ids = [x.lesson].concat(APP.lessons.map(l => l.id)).filter(id => APP.byId[id] && !['saved', 'highlights', 'home'].includes(id));
    for (const id of ids) {
      const hit = quizLog(id).find(q => q.id === x.id);
      if (hit) return hit.html;
    }
    return '';
  }
};

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.star');
  if (b) QM.toggle(b);
});
if (typeof document.getElementById === 'function') QM.updateCount();

lesson({
  id: 'saved', group: 'Ôn nhanh', title: 'Câu hỏi đã lưu', noProgress: true,
  lead: 'Bấm ☆ Lưu câu này ở góc mỗi câu hỏi (câu làm sai, câu muốn làm lại). Câu được hiện nguyên vẹn ở đây để làm lại liền. Phần này tách riêng với các đoạn chữ đánh dấu bằng 🖍.',
  html: () => {
    const list = QM.all();
    if (!list.length) return '<div class="hl-empty">Chưa lưu câu nào.<br><span class="muted">Mở một bài, bấm <b>☆ Lưu câu này</b> ở góc phải câu hỏi.</span></div>';
    const order = APP.lessons.map(l => l.id);
    const groups = {};
    list.forEach(x => { (groups[x.lesson] = groups[x.lesson] || []).push(x); });
    const types = Object.keys(QM.TYPES).filter(t => list.some(x => x.type === t));
    return `<div class="qm-tools"><button class="on" data-qt="">Tất cả (${list.length})</button>${types.map(t =>
      `<button data-qt="${t}">${QM.TYPES[t]} (${list.filter(x => x.type === t).length})</button>`).join('')}</div>` +
      Object.keys(groups).sort((a, b) => order.indexOf(a) - order.indexOf(b)).map(id =>
        `<section class="qm-group"><h2><a href="#/${esc(id)}">${APP.byId[id] ? APP.byId[id].title : esc(id)}</a></h2>` +
        groups[id].map(x => {
          const h = QM.html(x);
          return `<div class="qm-item" data-from="${esc(id)}" data-t="${esc(x.type)}">${h || `<div class="quiz"><button class="star" data-qid="${esc(x.id)}"></button><div class="q">${esc(x.text)}</div><p class="muted">Đề câu này đã được sửa nên không hiện lại được. Mở bài gốc để xem bản mới.</p></div>`}</div>`;
        }).join('') + '</section>').join('');
  },
  mount(root) {
    const bar = root.querySelector('.qm-tools');
    if (!bar) return;
    bar.onclick = e => {
      const b = e.target.closest('[data-qt]');
      if (!b) return;
      bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      root.querySelectorAll('.qm-item').forEach(x => { x.hidden = !!b.dataset.qt && x.dataset.t !== b.dataset.qt; });
      root.querySelectorAll('.qm-group').forEach(g => { g.hidden = !g.querySelector('.qm-item:not([hidden])'); });
    };
  }
});
