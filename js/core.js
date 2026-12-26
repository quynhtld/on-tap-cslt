/* =========================================================
   core.js — tiện ích chung: đăng ký bài học, highlight C++,
   quiz, đoán output, săn lỗi, callout...
   ========================================================= */
'use strict';

const APP = { lessons: [], widgets: {}, byId: {} };

function lesson(obj) {
  APP.lessons.push(obj);
  APP.byId[obj.id] = obj;
}
function widget(name, fn) {
  APP.widgets[name] = fn;
}

/* ---------- escape & template helpers ---------- */
function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
// Ghép template literal theo dạng raw (giữ nguyên dấu \ như '\0', "\n")
function rawJoin(strings, vals) {
  let out = '';
  strings.raw.forEach((s, i) => {
    out += s;
    if (i < vals.length) out += vals[i];
  });
  return out;
}
function dedent(src) {
  let lines = src.replace(/\t/g, '    ').split('\n');
  while (lines.length && lines[0].trim() === '') lines.shift();
  while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
  let min = Infinity;
  lines.forEach(l => {
    if (l.trim() === '') return;
    const m = l.match(/^ */)[0].length;
    if (m < min) min = m;
  });
  if (min === Infinity) min = 0;
  return lines.map(l => l.slice(min)).join('\n');
}

/* ---------- C++ highlighter ---------- */
const CPP_KW = new Set(('if else for while do switch case default break continue return const static struct ' +
  'new delete nullptr NULL true false using namespace sizeof typedef class public private template typename ' +
  'enum goto inline extern operator this').split(' '));
const CPP_TY = new Set(('int char double float bool long short unsigned signed void string ifstream ofstream ' +
  'fstream auto size_t ios ostream istream').split(' '));

function tokenizeCpp(src) {
  const toks = [];
  let i = 0;
  const n = src.length;
  const push = (cls, text) => toks.push([cls, text]);
  let lineStart = true;
  while (i < n) {
    const c = src[i];
    if (c === '\n') { push('', '\n'); i++; lineStart = true; continue; }
    if (lineStart && c === '#') {
      let j = src.indexOf('\n', i);
      if (j < 0) j = n;
      push('pre', src.slice(i, j));
      i = j;
      continue;
    }
    if (c !== ' ') lineStart = false;
    if (c === '/' && src[i + 1] === '/') {
      let j = src.indexOf('\n', i);
      if (j < 0) j = n;
      push('com', src.slice(i, j));
      i = j;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      let j = src.indexOf('*/', i + 2);
      j = j < 0 ? n : j + 2;
      push('com', src.slice(i, j));
      i = j;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && src[j] !== c && src[j] !== '\n') {
        if (src[j] === '\\') j++;
        j++;
      }
      push('str', src.slice(i, j + 1));
      i = j + 1;
      continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let j = i;
      while (j < n && /[0-9a-fA-FxX.]/.test(src[j])) j++;
      push('num', src.slice(i, j));
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
      const w = src.slice(i, j);
      push(CPP_KW.has(w) ? 'kw' : CPP_TY.has(w) ? 'ty' : '', w);
      i = j;
      continue;
    }
    push('', c);
    i++;
  }
  return toks;
}
// Trả về mảng HTML của từng dòng
function highlightLines(src) {
  const toks = tokenizeCpp(src);
  const lines = [''];
  toks.forEach(([cls, text]) => {
    const parts = text.split('\n');
    parts.forEach((p, k) => {
      if (k > 0) lines.push('');
      if (p) lines[lines.length - 1] += cls ? `<span class="tk-${cls}">${esc(p)}</span>` : esc(p);
    });
  });
  return lines;
}
function codeBlock(src, opts = {}) {
  const lines = highlightLines(dedent(src));
  const cls = 'code' + (opts.nonum ? ' nonum' : '') + (opts.cls ? ' ' + opts.cls : '');
  return `<pre class="${cls}">${lines.map((l, i) => `<span class="ln" data-ln="${i + 1}">${l || ' '}</span>`).join('')}</pre>`;
}
// C`...`  -> khối code có số dòng;  CN`...` -> không số dòng;  K`...` -> code inline
function C(strings, ...vals) { return codeBlock(rawJoin(strings, vals)); }
function CN(strings, ...vals) { return codeBlock(rawJoin(strings, vals), { nonum: true }); }
function K(strings, ...vals) { return `<code>${esc(rawJoin(strings, vals))}</code>`; }
function k(s) { return `<code>${esc(s)}</code>`; }

/* ---------- callouts, solutions ---------- */
function box(type, title, html) {
  return `<div class="box ${type}">${title ? `<span class="box-title">${title}</span>` : ''}${html}</div>`;
}
const tip = (t, h) => box('tip', t, h);
const warn = (t, h) => box('warn', t, h);
const examBox = (t, h) => box('exam', t, h);
const note = (t, h) => box('note', t, h);
function sol(title, html, open) {
  return `<details class="sol"${open ? ' open' : ''}><summary>${title}</summary><div class="sol-body">${html}</div></details>`;
}
function W(name, extra) {
  return `<div data-w="${name}"${extra ? ` data-x='${esc(JSON.stringify(extra))}'` : ''}></div>`;
}
function H2(id, title) { return `<h2 id="${id}">${title}</h2>`; }
function toc(items) {
  return `<div class="toc"><b>Nội dung bài</b><ol>${items.map(([id, t]) =>
    `<li><a href="#" data-scroll="${id}">${t}</a></li>`).join('')}</ol></div>`;
}

/* ---------- quiz: trắc nghiệm ---------- */
function mcq(q, options, answer, explain) {
  return `<div class="quiz" data-type="mcq" data-ans="${answer}">
    <div class="quiz-label">Câu hỏi nhanh</div>
    <div class="q">${q}</div>
    <div class="opts">${options.map((o, i) => `<button class="opt" data-i="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}</div>
    <div class="explain">${explain || ''}</div>
  </div>`;
}

/* ---------- quiz: đoán output ---------- */
function predict(q, code, answer, explain) {
  return `<div class="quiz" data-type="predict" data-ans="${esc(answer)}">
    <div class="quiz-label">Đoán output</div>
    <div class="q">${q}</div>
    ${code ? codeBlock(code) : ''}
    <textarea placeholder="Gõ output bạn dự đoán (mỗi dòng một dòng output)..."></textarea>
    <div class="row"><button class="primary chk">Kiểm tra</button><button class="rev">Xem đáp án</button><span class="res"></span></div>
    <div class="explain"><b>Output đúng:</b><pre class="code nonum"><span class="ln">${esc(answer).replace(/\n/g, '</span><span class="ln">')}</span></pre>${explain || ''}</div>
  </div>`;
}
function normOut(s) {
  return s.replace(/\r/g, '').split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(l => l !== '').join('\n');
}

/* ---------- săn lỗi ---------- */
// bugs: [{line, why, fix}]
function bughunt(cfg) {
  const lines = highlightLines(dedent(cfg.code));
  const bugs = cfg.bugs;
  return `<div class="quiz" data-type="bug" data-bugs="${bugs.map(b => b.line).join(',')}">
    <div class="quiz-label">Tìm &amp; sửa lỗi</div>
    <div class="q">${cfg.q}</div>
    <p style="margin:4px 0;font-size:14px;color:var(--muted)">Bấm vào các dòng bạn nghĩ là có lỗi (có <b>${bugs.length}</b> lỗi), rồi bấm <b>Kiểm tra</b>.</p>
    <pre class="code bugcode">${lines.map((l, i) => `<span class="ln" data-ln="${i + 1}" style="cursor:pointer">${l || ' '}</span>`).join('')}</pre>
    <div class="row"><button class="primary chk">Kiểm tra</button><button class="rev">Xem lời giải</button><span class="res"></span></div>
    <div class="explain"><b>Các lỗi:</b><ol class="bug-list">${bugs.map(b =>
      `<li><b>Dòng ${b.line}:</b> ${b.why}${b.fix ? `<br>Sửa: ${k(b.fix)}` : ''}</li>`).join('')}</ol>${cfg.explain || ''}</div>
  </div>`;
}

/* ---------- xử lý sự kiện chung cho quiz ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const quiz = t.closest && t.closest('.quiz');
  if (!quiz) return;
  const type = quiz.dataset.type;
  if (type === 'mcq' && t.classList.contains('opt')) {
    const ans = +quiz.dataset.ans;
    quiz.querySelectorAll('.opt').forEach(b => b.classList.remove('right', 'wrong'));
    if (+t.dataset.i === ans) t.classList.add('right');
    else {
      t.classList.add('wrong');
      quiz.querySelector(`.opt[data-i="${ans}"]`).classList.add('right');
    }
    quiz.classList.add('answered');
  }
  if (type === 'predict') {
    const res = quiz.querySelector('.res');
    if (t.classList.contains('chk')) {
      const mine = normOut(quiz.querySelector('textarea').value);
      const right = normOut(quiz.dataset.ans);
      if (!mine) { res.textContent = 'Bạn chưa nhập gì.'; res.className = 'res no'; return; }
      if (mine === right) { res.textContent = '✔ Chính xác!'; res.className = 'res ok'; }
      else { res.textContent = '✘ Chưa đúng — xem giải thích bên dưới.'; res.className = 'res no'; }
      quiz.classList.add('answered');
    }
    if (t.classList.contains('rev')) quiz.classList.add('answered');
  }
  if (type === 'bug') {
    const ln = t.closest('.ln');
    if (ln && quiz.contains(ln) && ln.parentElement.classList.contains('bugcode')) {
      ln.classList.toggle('pick');
      return;
    }
    const bugs = quiz.dataset.bugs.split(',').map(Number);
    const res = quiz.querySelector('.res');
    if (t.classList.contains('chk') || t.classList.contains('rev')) {
      const picked = [...quiz.querySelectorAll('.bugcode .ln.pick')].map(x => +x.dataset.ln);
      quiz.querySelectorAll('.bugcode .ln').forEach(x => x.classList.remove('bug-ok', 'bug-miss', 'bug-wrong'));
      let hit = 0;
      quiz.querySelectorAll('.bugcode .ln').forEach(x => {
        const n = +x.dataset.ln;
        const isBug = bugs.includes(n), isPick = picked.includes(n);
        if (isBug && isPick) { x.classList.add('bug-ok'); hit++; }
        else if (isBug && t.classList.contains('rev')) x.classList.add('bug-miss');
        else if (isPick) x.classList.add('bug-wrong');
      });
      const wrong = picked.filter(n => !bugs.includes(n)).length;
      res.textContent = `Bắt đúng ${hit}/${bugs.length} lỗi` + (wrong ? `, chọn nhầm ${wrong} dòng` : '') +
        (t.classList.contains('rev') ? '. (xanh = bắt đúng, vàng = bỏ sót, đỏ = chọn nhầm)' : '. Bấm "Xem lời giải" để xem chi tiết.');
      res.className = 'res ' + (hit === bugs.length && !wrong ? 'ok' : 'no');
      if (t.classList.contains('rev') || (hit === bugs.length && !wrong)) quiz.classList.add('answered');
    }
  }
});

/* ---------- tiến độ học ---------- */
const Progress = {
  key: 'cslt-done-v1',
  get() { try { return new Set(JSON.parse(localStorage.getItem(this.key) || '[]')); } catch (e) { return new Set(); } },
  toggle(id) {
    const s = this.get();
    if (s.has(id)) s.delete(id); else s.add(id);
    localStorage.setItem(this.key, JSON.stringify([...s]));
  }
};
