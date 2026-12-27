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
  return logQuiz(title, `<details class="sol"${open ? ' open' : ''}><summary>${title}</summary><div class="sol-body">${html}</div></details>`);
}
function W(name, extra) {
  return `<div data-w="${name}"${extra ? ` data-x='${esc(JSON.stringify(extra))}'` : ''}></div>`;
}
function H2(id, title) { return `<h2 id="${id}">${title}</h2>`; }
function toc(items) {
  return `<div class="toc"><b>Nội dung bài</b><ol>${items.map(([id, t]) =>
    `<li><a href="#" data-scroll="${id}">${t}</a></li>`).join('')}</ol></div>`;
}

/* ---------- dùng lại câu hỏi của bài khác ----------
   pickQuiz('trace', 'process(int *p') -> HTML của câu có đề chứa chuỗi đó.
   Nhờ vậy trang chuyên đề không phải chép lại đề, sửa một nơi là đủ. */
let QUIZ_LOG = null;
const QUIZ_CACHE = {};
// key: phần nhận dạng câu hỏi (loại + đề + code). Không gồm lời giải, để sửa lời giải không làm mất câu đã lưu.
function logQuiz(q, html, key) {
  let id = '';
  if (key) {
    let h = 5381;
    for (let i = 0; i < key.length; i++) h = ((h * 33) ^ key.charCodeAt(i)) >>> 0;
    id = key.startsWith('code|') ? key.slice(5) : 'q' + h.toString(36);
    html = html.replace('<div class="quiz-label">', `<button class="star" data-qid="${id}" aria-pressed="false">☆ Lưu câu này</button><div class="quiz-label">`);
  }
  if (QUIZ_LOG) QUIZ_LOG.push({ q, html, id, key: key || q });
  return html;
}
function quizLog(lessonId) {
  if (!QUIZ_CACHE[lessonId]) {
    const outer = QUIZ_LOG;
    QUIZ_LOG = [];
    try { APP.byId[lessonId].html(); } finally { QUIZ_CACHE[lessonId] = QUIZ_LOG; QUIZ_LOG = outer; }
  }
  return QUIZ_CACHE[lessonId];
}
function pickQuiz(lessonId, key, from) {
  const log = quizLog(lessonId);
  // nhiều câu cùng đề "In ra gì?" nên không thấy trong đề thì tìm tiếp trong code
  const hit = log.find(x => x.q.includes(key)) || log.find(x => x.key.includes(key));
  if (!hit) return `<p style="color:var(--bad)">Lỗi widget: không tìm thấy câu "${esc(key)}" ở bài ${esc(lessonId)}</p>`;
  return `<div class="from">Lấy từ: <a href="#/${lessonId}">${from || APP.byId[lessonId].title}</a></div>` + hit.html;
}

/* ---------- quiz: trắc nghiệm ---------- */
function mcq(q, options, answer, explain) {
  return logQuiz(q, `<div class="quiz" data-type="mcq" data-ans="${answer}">
    <div class="quiz-label">Câu hỏi nhanh</div>
    <div class="q">${q}</div>
    <div class="opts">${options.map((o, i) => `<button class="opt" data-i="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}</div>
    <div class="explain">${explain || ''}</div>
  </div>`, 'mcq|' + q + options.join('|'));
}

/* ---------- quiz: đoán output ---------- */
function predict(q, code, answer, explain) {
  return logQuiz(q, `<div class="quiz" data-type="predict" data-ans="${esc(answer)}">
    <div class="quiz-label">Đoán output</div>
    <div class="q">${q}</div>
    ${code ? codeBlock(code) : ''}
    <textarea placeholder="Gõ output bạn dự đoán (mỗi dòng một dòng output)..."></textarea>
    <div class="row"><button class="primary chk">Kiểm tra</button><button class="rev">Xem đáp án</button><span class="res"></span></div>
    <div class="explain"><b>Output đúng:</b><pre class="code nonum"><span class="ln">${esc(answer).replace(/\n/g, '</span><span class="ln">')}</span></pre>${explain || ''}</div>
  </div>`, 'predict|' + q + code);
}
function normOut(s) {
  return s.replace(/\r/g, '').split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(l => l !== '').join('\n');
}

/* ---------- săn lỗi ---------- */
// bugs: [{line, why, fix}]
function bughunt(cfg) {
  const lines = highlightLines(dedent(cfg.code));
  const bugs = cfg.bugs;
  return logQuiz(cfg.q, `<div class="quiz" data-type="bug" data-bugs="${bugs.map(b => b.line).join(',')}">
    <div class="quiz-label">Tìm &amp; sửa lỗi</div>
    <div class="q">${cfg.q}</div>
    <p style="margin:4px 0;font-size:14px;color:var(--muted)">Bấm vào các dòng bạn nghĩ là có lỗi (có <b>${bugs.length}</b> lỗi), rồi bấm <b>Kiểm tra</b>.</p>
    <pre class="code bugcode">${lines.map((l, i) => `<span class="ln" data-ln="${i + 1}" style="cursor:pointer">${l || ' '}</span>`).join('')}</pre>
    <div class="row"><button class="primary chk">Kiểm tra</button><button class="rev">Xem lời giải</button><span class="res"></span></div>
    <div class="explain"><b>Các lỗi:</b><ol class="bug-list">${bugs.map(b =>
      `<li><b>Dòng ${b.line}:</b> ${b.why}${b.fix ? `<br>Sửa: ${k(b.fix)}` : ''}</li>`).join('')}</ol>${cfg.explain || ''}</div>
  </div>`, 'bug|' + cfg.q + cfg.code);
}

/* ---------- quiz: điền code ----------
   Chỗ trống viết «đáp án» hoặc «đáp án¦cách viết khác». out (tuỳ chọn): output khi điền đúng. */
const BLANK_RE = /«([^»]*)»/g;
function normCode(s) {
  return s.replace(/\bNULL\b/g, 'nullptr').replace(/\s+/g, ' ').replace(/\s*([^\w\s])\s*/g, '$1').trim().replace(/;$/, '');
}
function fill(q, code, explain, out) {
  const ans = [];
  const src = code.replace(BLANK_RE, (_, a) => { ans.push(a.split('¦')); return 'BLANK_' + (ans.length - 1) + '_'; });
  const full = code.replace(BLANK_RE, (_, a) => a.split('¦')[0]);
  const html = codeBlock(src).replace(/BLANK_(\d+)_/g, (_, i) => {
    const w = Math.max(4, ...ans[i].map(a => a.length)) + 2;
    return `<input class="blank" data-ans="${esc(ans[i].join('¦'))}" style="width:${w}ch" aria-label="Chỗ trống ${+i + 1}" autocomplete="off" autocapitalize="off" spellcheck="false">`;
  });
  return logQuiz(q, `<div class="quiz" data-type="fill">
    <div class="quiz-label">Điền code · ${ans.length} chỗ trống</div>
    <div class="q">${q}</div>
    ${html}
    <div class="row"><button class="primary chk">Kiểm tra</button><button class="rev">Xem đáp án</button><span class="res"></span></div>
    <div class="explain"><b>Đáp án:</b>${codeBlock(full)}${out ? `<p>Output: ${k(out)}</p>` : ''}${explain || ''}</div>
  </div>`, 'fill|' + q + code);
}

/* ---------- quiz: viết code ----------
   Bài nằm trong WC[id] (00-codebank.js): q, sig, pre, sol, main, out, hints, must, why, src */
const WC = {};
const CodeStore = {
  key: 'cslt-code-v1',
  all() { try { return JSON.parse(localStorage.getItem(this.key) || '{}') || {}; } catch (e) { return {}; } },
  set(id, patch) {
    const a = this.all();
    a[id] = Object.assign(a[id] || {}, patch);
    try { localStorage.setItem(this.key, JSON.stringify(a)); } catch (e) { /* hết chỗ / chế độ riêng tư */ }
  }
};
const CPP_HEAD = '#include <iostream>\n#include <fstream>\n#include <string>\n#include <cstring>\n#include <cmath>\nusing namespace std;\n';
function wcStart(w) { return w.start ? dedent(w.start) : [].concat(w.sig).map(s => s + ' {\n    \n}').join('\n\n'); }
function wcProgram(w, code) {
  return [CPP_HEAD, w.pre ? dedent(w.pre) : '', code, w.main ? dedent(w.main) : ''].filter(Boolean).join('\n') + '\n';
}
// Soát theo mẫu chữ (không biên dịch): bỏ chú thích và khoảng trắng rồi so regex
function wcCheck(w, code) {
  const c = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/\bNULL\b/g, 'nullptr').replace(/\s+/g, '');
  return (w.must || []).map(([re, msg, not]) => ({ ok: re.test(c) !== !!not, msg, not: !!not }));
}
function wc(id) {
  const w = WC[id];
  if (!w) return `<p style="color:var(--bad)">Lỗi widget: thiếu bài viết code ${esc(id)}</p>`;
  const st = CodeStore.all()[id] || {};
  const val = st.code !== undefined ? st.code : wcStart(w);
  return logQuiz(w.t, `<div class="quiz wc${st.ok ? ' wc-ok' : ''}" data-type="code" data-id="${id}">
    <div class="quiz-label">Viết code${w.src ? ` · ${w.src}` : ''}</div>
    <div class="q">${w.t}</div>
    <div class="wc-q">${w.q}</div>
    ${w.pre ? `<div class="wc-cap">Cho sẵn (không cần viết lại):</div>${codeBlock(w.pre, { nonum: true })}` : ''}
    <textarea class="wc-ed" rows="${Math.max(6, val.split('\n').length + 1)}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Khung viết code">${esc(val)}</textarea>
    <div class="row"><button class="primary chk">Soát nhanh</button>${w.hints.length ? `<button class="hint">Gợi ý (0/${w.hints.length})</button>` : ''}<button class="copy" title="Chép bài của bạn kèm hàm main thử, dán vào Dev-C++ / VS Code để chạy">Chép kèm main để chạy thử</button><button class="rev">Xem lời giải</button><button class="reset">Viết lại từ đầu</button></div>
    <div class="wc-out" aria-live="polite"></div>
    <ol class="wc-hints">${w.hints.map(h => `<li hidden>${h}</li>`).join('')}</ol>
    <div class="explain"><b>Lời giải mẫu:</b>${codeBlock(w.sol)}${w.why ? `<p>${w.why}</p>` : ''}
      ${w.main ? `<details><summary>Hàm main dùng để thử</summary>${codeBlock(w.main, { nonum: true })}</details>` : ''}
      <p>Output đúng khi chạy thử:</p><pre class="code nonum"><span class="ln">${esc(w.out).replace(/\n/g, '</span><span class="ln">')}</span></pre></div>
    <label class="wc-done"><input type="checkbox"${st.ok ? ' checked' : ''}> Mình đã tự viết được bài này mà không nhìn lời giải</label>
  </div>`, 'code|' + id);
}
function copyText(text) {
  const old = () => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { /* không hỗ trợ */ }
    ta.remove();
    return ok;
  };
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(() => true, old);
  return Promise.resolve(old());
}
document.addEventListener('input', e => {
  if (e.target.classList && e.target.classList.contains('wc-ed')) CodeStore.set(e.target.closest('.quiz').dataset.id, { code: e.target.value });
});
document.addEventListener('change', e => {
  const l = e.target.closest && e.target.closest('.wc-done');
  if (!l) return;
  const z = l.closest('.quiz');
  CodeStore.set(z.dataset.id, { ok: e.target.checked });
  z.classList.toggle('wc-ok', e.target.checked);
  document.dispatchEvent(new CustomEvent('wc-progress'));
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if (t.classList && t.classList.contains('blank') && e.key === 'Enter') { t.closest('.quiz').querySelector('.chk').click(); return; }
  if (!t.classList || !t.classList.contains('wc-ed') || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const s = t.selectionStart, line = t.value.slice(t.value.lastIndexOf('\n', s - 1) + 1, s);
  let ins = null;
  if (e.key === 'Tab' && !e.shiftKey) ins = '    ';
  if (e.key === 'Enter') ins = '\n' + line.match(/^ */)[0] + (/\{\s*$/.test(line) ? '    ' : '');
  if (e.key === '}' && /^ {4,}$/.test(line)) { e.preventDefault(); t.setRangeText('}', s - 4, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (ins === null) return;
  e.preventDefault();
  t.setRangeText(ins, s, t.selectionEnd, 'end');
  if (e.key === 'Enter') t.rows = Math.max(t.rows, t.value.split('\n').length + 1);
  t.dispatchEvent(new Event('input', { bubbles: true }));
});

/* ---------- cụm kiểm tra nhanh đặt ngay sau một mục kiến thức ---------- */
const CK = {};
function ck(key) {
  if (!CK[key]) return `<p style="color:var(--bad)">Lỗi widget: thiếu cụm kiểm tra ${esc(key)}</p>`;
  const items = CK[key]();
  return `<section class="ck"><div class="ck-h"><b>Kiểm tra nhanh</b><span>${items.length} câu, làm liền trước khi đọc tiếp</span></div>${items.join('')}</section>`;
}

/* ---------- xử lý sự kiện chung cho quiz ---------- */
document.addEventListener('click', e => {
  // bấm trúng thẻ <code> bên trong nút vẫn phải tính là bấm nút
  const t = (e.target.closest && e.target.closest('.quiz button')) || e.target;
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
  if (type === 'fill') {
    const res = quiz.querySelector('.res');
    const blanks = [...quiz.querySelectorAll('.blank')];
    if (t.classList.contains('chk')) {
      let ok = 0;
      blanks.forEach(b => {
        const right = b.dataset.ans.split('¦').some(a => normCode(a) === normCode(b.value));
        b.classList.toggle('good', right);
        b.classList.toggle('miss', !right);
        if (right) ok++;
      });
      const all = ok === blanks.length;
      res.textContent = all ? '✔ Đúng hết!' : `Đúng ${ok}/${blanks.length} chỗ. Sửa ô đỏ rồi kiểm tra lại.`;
      res.className = 'res ' + (all ? 'ok' : 'no');
      if (all) quiz.classList.add('answered');
    }
    if (t.classList.contains('rev')) quiz.classList.add('answered');
  }
  if (type === 'code') {
    const w = WC[quiz.dataset.id], ed = quiz.querySelector('.wc-ed'), out = quiz.querySelector('.wc-out');
    if (t.classList.contains('chk')) {
      if (normCode(ed.value) === normCode(wcStart(w))) { out.innerHTML = '<p>Bạn chưa viết gì. Bí thì bấm <b>Gợi ý</b>.</p>'; return; }
      const r = wcCheck(w, ed.value);
      out.innerHTML = '<ul>' + r.map(x => `<li class="${x.ok ? 'ok' : 'no'}">${x.ok ? '✔' : (x.not ? '✘ Coi lại:' : '✘ Chưa thấy:')} ${x.msg}</li>`).join('') + '</ul><p class="muted">Đây là soát theo mẫu chữ, không phải biên dịch: viết cách khác vẫn có thể đúng. Muốn chắc, bấm <b>Chép kèm main để chạy thử</b> rồi so output với lời giải.</p>';
    }
    if (t.classList.contains('hint')) {
      const next = quiz.querySelector('.wc-hints li[hidden]');
      if (next) next.hidden = false;
      const n = w.hints.length, left = quiz.querySelectorAll('.wc-hints li[hidden]').length;
      t.textContent = `Gợi ý (${n - left}/${n})`;
      t.disabled = left === 0;
    }
    if (t.classList.contains('copy')) {
      copyText(wcProgram(w, ed.value)).then(ok => {
        out.innerHTML = ok ? `<p>Đã chép cả chương trình. Dán vào file .cpp rồi chạy, output đúng là:</p><pre class="code nonum"><span class="ln">${esc(w.out).replace(/\n/g, '</span><span class="ln">')}</span></pre>` : '<p>Trình duyệt không cho chép tự động. Bạn bôi đen và chép tay giúp nhé.</p>';
      });
    }
    if (t.classList.contains('rev')) quiz.classList.toggle('answered');
    if (t.classList.contains('reset') && (normCode(ed.value) === normCode(wcStart(w)) || window.confirm('Xoá phần bạn đã viết và làm lại?'))) {
      ed.value = wcStart(w);
      CodeStore.set(quiz.dataset.id, { code: undefined });
      quiz.classList.remove('answered');
      out.innerHTML = '';
    }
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
