/* =========================================================
   viz.js — bộ máy visualization:
   - Stepper: chạy từng bước (code highlight + trạng thái + biến)
   - Renderer: mảng, ma trận, ô nhớ, DSLK (SVG), stack, queue,
     byte của file, lưu đồ (SVG)
   ========================================================= */
'use strict';

const V = {};

V.hex = a => (a === null || a === undefined) ? 'NULL' : '0x' + a.toString(16).toUpperCase();
V.clone = o => JSON.parse(JSON.stringify(o));
V.parseInts = (s, name) => {
  const parts = String(s).split(/[\s,;]+/).filter(x => x !== '');
  const arr = parts.map(Number);
  if (arr.some(x => !Number.isInteger(x))) throw `"${name || 'mảng'}" phải là các số nguyên, cách nhau bởi dấu phẩy hoặc khoảng trắng.`;
  return arr;
};
V.parseInt1 = (s, name) => {
  const x = Number(String(s).trim());
  if (!Number.isInteger(x)) throw `"${name}" phải là số nguyên.`;
  return x;
};

/* ---------------- Motion: chuyển cảnh mượt giữa 2 frame ----------------
 - phần tử có data-k (khoá) giống nhau ở 2 frame: trượt từ vị trí cũ sang mới (FLIP)
 - khoá mới xuất hiện: phóng to dần; khoá biến mất (SVG): mờ dần + rơi xuống
 - data-e (cạnh SVG): cạnh mới / đổi hình được "vẽ" ra
 - data-cursor: vòng con trỏ (VD vị trí đọc file) trượt giữa các ô
 - ô giá trị (.val, td, ...) đổi nội dung: nháy sáng
------------------------------------------------------------------------- */
const Motion = {
  LEAF: '.arr .val, .grid td, .mem .vl',
  reduce: () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches,
  center: r => [r.left + r.width / 2, r.top + r.height / 2],
  svgScale(e) {
    const svg = e.ownerSVGElement;
    if (!svg || !svg.viewBox || !svg.viewBox.baseVal || !svg.viewBox.baseVal.width) return 1;
    return svg.getBoundingClientRect().width / svg.viewBox.baseVal.width || 1;
  },
  prepSvg(e) {
    if (e instanceof SVGElement) { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; }
  },
  enter(e, D) {
    Motion.prepSvg(e);
    e.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: D, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  },
  flash(e, D) {
    Motion.prepSvg(e);
    e.animate([{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.16)', filter: 'brightness(1.25)', offset: .35 }, { transform: 'scale(1)', filter: 'brightness(1)' }], { duration: D * 1.1, easing: 'ease-out' });
  },
  morph(host, html, opt = {}) {
    const D = opt.duration || 420;
    const ease = 'cubic-bezier(.22,.8,.24,1)';
    const animate = opt.animate && !Motion.reduce() && host.isConnected && host.offsetParent !== null && !!Element.prototype.animate;
    let old = null;
    if (animate) {
      old = { keys: new Map(), leaves: [], edges: new Map(), rings: new Map() };
      host.querySelectorAll('[data-k]').forEach(e => { if (!old.keys.has(e.dataset.k)) old.keys.set(e.dataset.k, { r: e.getBoundingClientRect(), t: e.textContent, el: e }); });
      host.querySelectorAll(Motion.LEAF).forEach(e => old.leaves.push(e.closest('[data-k]') ? null : e.textContent));
      host.querySelectorAll('[data-e]').forEach(e => old.edges.set(e.dataset.e, { d: e.getAttribute('d'), el: e }));
      host.querySelectorAll('[data-cursor]').forEach(e => old.rings.set(e.dataset.cursor, e.getBoundingClientRect()));
    }
    host.innerHTML = html;
    if (opt.after) opt.after();
    if (!animate) return;
    // khoá trùng nhau trong cùng frame -> không đoán được, bỏ qua
    const count = new Map();
    host.querySelectorAll('[data-k]').forEach(e => count.set(e.dataset.k, (count.get(e.dataset.k) || 0) + 1));
    let moved = false;
    const used = new Set();
    host.querySelectorAll('[data-k]').forEach(e => {
      const k = e.dataset.k;
      if (count.get(k) > 1) { used.add(k); return; }
      const o = old.keys.get(k);
      if (!o) { Motion.enter(e, D); return; }
      used.add(k);
      const [ox, oy] = Motion.center(o.r), [nx, ny] = Motion.center(e.getBoundingClientRect());
      const sc = e instanceof SVGElement ? Motion.svgScale(e) : 1;
      const dx = (ox - nx) / sc, dy = (oy - ny) / sc;
      if (Math.abs(dx) + Math.abs(dy) > 1) {
        moved = true;
        e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0px, 0px)' }], { duration: D, easing: ease });
      } else if (o.t !== e.textContent) Motion.flash(e, D);
    });
    // node SVG vừa bị xoá: để lại "bóng" mờ dần
    const svg = host.querySelector('svg.diagram');
    old.keys.forEach((o, k) => {
      if (used.has(k) || !svg || !(o.el instanceof SVGElement) || !o.el.matches('g')) return;
      const g = o.el.cloneNode(true);
      g.removeAttribute('data-k');
      g.style.pointerEvents = 'none';
      svg.appendChild(g);
      const a = g.animate([{ opacity: 1, transform: 'translate(0px, 0px)' }, { opacity: 0, transform: 'translate(0px, 18px)' }], { duration: D * 1.2, easing: 'ease-in', fill: 'forwards' });
      a.onfinish = () => g.remove();
    });
    host.querySelectorAll('[data-e]').forEach(p => {
      const o = old.edges.get(p.dataset.e);
      if (o && o.d === p.getAttribute('d')) return;
      let len = 200;
      try { len = p.getTotalLength(); } catch (e) { /* bỏ qua */ }
      p.animate([{ strokeDasharray: `${len}`, strokeDashoffset: `${len}`, opacity: 0 }, { strokeDasharray: `${len}`, strokeDashoffset: '0', opacity: 1 }],
        { duration: D, delay: moved ? D * 0.55 : 0, easing: ease, fill: 'backwards' });
    });
    host.querySelectorAll(Motion.LEAF).forEach((e, i) => {
      if (e.closest('[data-k]')) return;
      if (i >= old.leaves.length) return;
      if (old.leaves[i] !== null && old.leaves[i] !== e.textContent) Motion.flash(e, D);
    });
    // con trỏ (viền đỏ) nhảy ô: một vòng tạm trượt từ ô cũ sang ô mới rồi biến mất
    host.querySelectorAll('[data-cursor]').forEach(t => {
      const o = old.rings.get(t.dataset.cursor);
      const n = t.getBoundingClientRect();
      if (!o || Math.abs(o.left - n.left) + Math.abs(o.top - n.top) < 1) return;
      const ring = document.createElement('div');
      ring.className = 'cursor-ring';
      ring.style.cssText = `left:${n.left}px;top:${n.top}px;width:${n.width}px;height:${n.height}px`;
      document.body.appendChild(ring);
      t.classList.add('cur-moving');
      const a = ring.animate([{ transform: `translate(${o.left - n.left}px, ${o.top - n.top}px)` }, { transform: 'none' }], { duration: D, easing: ease });
      a.onfinish = a.oncancel = () => { ring.remove(); t.classList.remove('cur-moving'); };
    });
  }
};

/* Hiện dần khi cuộn tới (widget, quiz, đề bài) */
const Reveal = {
  io: null,
  watch(root) {
    const els = root.querySelectorAll('.widget, .quiz, .problem, details.sol');
    if (!('IntersectionObserver' in window) || Motion.reduce()) return;
    if (!Reveal.io) Reveal.io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); Reveal.io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => { e.classList.add('reveal'); Reveal.io.observe(e); });
  }
};

/* ---------------- Stepper ----------------
 cfg = {
   title, tag,
   code: 'C++ source' (tuỳ chọn),
   inputs: [{id, label, value, size}] (tuỳ chọn),
   build: (inputValues) => frames,
   render: (frame, i, frames) => html,
   hideVars: bool
 }
 frame = { line: số dòng (1-based) | [dòng...], msg: html, vars: {tên: giá trị}, ...dữ liệu riêng }
------------------------------------------- */
function Stepper(el, cfg) {
  const hasCode = !!cfg.code;
  const inputs = cfg.inputs || [];
  el.classList.add('widget');
  el.tabIndex = 0;
  el.innerHTML = `
    <div class="w-head">${cfg.title || 'Mô phỏng từng bước'}${cfg.tag ? `<span class="tag">${cfg.tag}</span>` : ''}</div>
    ${inputs.length ? `<div class="w-input">${inputs.map(inp => inp.area
      ? `<label style="align-items:flex-start;flex:1">${inp.label} <textarea data-id="${inp.id}" rows="${inp.rows || 4}" style="min-height:0">${esc(inp.value)}</textarea></label>`
      : `<label>${inp.label} <input type="text" data-id="${inp.id}" value="${esc(inp.value)}" size="${inp.size || 18}"></label>`).join('')}
      <button class="primary run">Chạy lại</button><span class="err" style="color:var(--bad)"></span></div>` : ''}
    <div class="stepper ${hasCode ? '' : 'nocode'}">
      ${hasCode ? `<div class="s-code">${codeBlock(cfg.code)}</div>` : ''}
      <div class="s-right">
        <div class="s-state"></div>
        ${cfg.hideVars ? '' : '<div class="s-vars"></div>'}
        <div class="s-msg"></div>
        <div class="s-ctrl">
          <button class="first" title="Về đầu">⏮</button>
          <button class="prev" title="Lùi (phím ←)">◀ Lùi</button>
          <button class="next primary" title="Tiến (phím →)">Tiến ▶</button>
          <button class="play" title="Tự chạy">▶▶ Tự chạy</button>
          <select class="spd" title="Tốc độ tự chạy"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>
          <input type="range" min="0" value="0">
          <span class="cnt"></span>
          ${hasCode ? '<button class="lay ghost" title="Đổi bố cục: code cạnh hình / code ở trên">⇅</button>' : ''}
          <button class="full ghost" title="Phóng to toàn màn hình (Esc để thoát)">⛶</button>
        </div>
      </div>
    </div>`;
  const $ = s => el.querySelector(s);
  const stateEl = $('.s-state'), msgEl = $('.s-msg'), varsEl = $('.s-vars');
  const range = $('input[type=range]'), cnt = $('.cnt');
  let frames = [], idx = 0, timer = null, shown = null, userLayout = false;
  const stepperEl = $('.stepper');
  const interval = () => (cfg.speed || 1000) / (+$('.spd').value || 1);

  // ---- Bố cục & kích thước: tính MỘT lần cho cả lượt chạy (frame rộng nhất), không nhảy giữa chừng ----
  let needSvg = 0, hasList = false;
  // Dựng thử các frame (ẩn) trong khung rộng w px: có frame nào bị tràn ngang không? SVG rộng nhất bao nhiêu?
  function measure(w) {
    let over = false;
    needSvg = 0; hasList = false;
    if (!cfg.render || !frames.length) return false;
    const m = document.createElement('div');
    m.className = 's-state s-measure';
    m.style.width = w + 'px';
    stepperEl.appendChild(m);
    const step = Math.max(1, Math.ceil(frames.length / 60));
    for (let k = 0; k < frames.length; k += step) {
      m.innerHTML = cfg.render(frames[k], k, frames);
      m.querySelectorAll('svg.diagram').forEach(svg => {
        const sw = +svg.getAttribute('width') || 0;
        needSvg = Math.max(needSvg, sw);
        svg.style.maxWidth = 'none'; svg.style.width = sw + 'px';
      });
      if (m.scrollWidth > m.clientWidth + 4) over = true;
      if (m.querySelector('.nodebox')) hasList = true;
    }
    m.remove();
    return over;
  }
  function applySize() {
    const avail = stateEl.clientWidth - 28;
    // một tỉ lệ chung cho mọi frame: chỉ thu khi thật sự thiếu chỗ, không nhỏ hơn 80%
    let sc = needSvg > avail && avail > 0 ? Math.max(0.8, avail / needSvg) : 1;
    // phóng to toàn màn hình: còn dư chỗ thì cho hình to lên (tối đa 1.5 lần)
    if (el.classList.contains('wfull') && needSvg > 0 && avail > needSvg) sc = Math.min(1.5, avail / needSvg);
    stateEl.querySelectorAll('svg.diagram').forEach(svg => {
      const w = +svg.getAttribute('width');
      if (!w) return;
      svg.style.maxWidth = 'none';
      svg.style.width = (w * sc) + 'px';
    });
  }
  function layout() {
    if (!stepperEl.clientWidth) return;
    if (hasCode && !userLayout && window.innerWidth > 800) {
      // DSLK: luôn để hình rộng hết khung (code ở trên) cho thống nhất; khi phóng to thì cạnh nhau nếu vừa
      const full = el.classList.contains('wfull');
      const side = Math.floor(stepperEl.clientWidth * (full ? 1.6 / 2.6 : 1.15 / 2.15));
      const over = measure(side);
      stepperEl.classList.toggle('stacked', over || (hasList && !full) || cfg.layout === 'stacked');
    } else measure(stateEl.clientWidth || stepperEl.clientWidth);
    applySize();
  }
  function setStacked(on) {
    stepperEl.classList.toggle('stacked', on);
    applySize();
  }
  if (window.ResizeObserver) {
    let lastW = 0;
    new ResizeObserver(() => {
      const w = el.clientWidth;
      if (!w || Math.abs(w - lastW) < 2) return;
      lastW = w; layout();
    }).observe(el);
  }

  function show(i) {
    if (!frames.length) return;
    idx = Math.max(0, Math.min(frames.length - 1, i));
    const f = frames[idx];
    const changed = shown !== null && shown !== idx;
    shown = idx;
    if (hasCode) {
      el.querySelectorAll('.s-code .ln').forEach(x => x.classList.remove('cur'));
      const ls = Array.isArray(f.line) ? f.line : (f.line ? [f.line] : []);
      ls.forEach(n => {
        const ln = el.querySelector(`.s-code .ln[data-ln="${n}"]`);
        if (ln) {
          ln.classList.add('cur');
          const box = el.querySelector('.s-code');
          const top = ln.offsetTop - box.clientHeight / 2;
          box.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      });
    }
    const D = Math.max(220, Math.min(480, interval() * 0.55));
    Motion.morph(stateEl, cfg.render ? cfg.render(f, idx, frames) : '', {
      animate: changed, duration: D,
      after: applySize
    });
    msgEl.innerHTML = f.msg || '';
    if (changed && !Motion.reduce() && msgEl.animate) msgEl.animate([{ opacity: .25, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    if (varsEl) {
      const prev = idx > 0 ? (frames[idx - 1].vars || {}) : {};
      const vs = f.vars || {};
      const keys = Object.keys(vs);
      varsEl.innerHTML = keys.length ? keys.map(kk =>
        `<span class="v ${idx > 0 && JSON.stringify(prev[kk]) !== JSON.stringify(vs[kk]) ? 'chg' : ''}"><b>${esc(kk)}</b> = ${esc(vs[kk])}</span>`).join('')
        : '<span style="color:var(--muted)">(chưa có biến)</span>';
    }
    range.max = frames.length - 1;
    range.value = idx;
    cnt.textContent = `${idx + 1}/${frames.length}`;
    $('.prev').disabled = $('.first').disabled = idx === 0;
    $('.next').disabled = idx === frames.length - 1;
    if (idx === frames.length - 1) stop();
  }
  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    $('.play').textContent = '▶▶ Tự chạy';
  }
  function build() {
    stop();
    const vals = {};
    el.querySelectorAll('.w-input input, .w-input textarea').forEach(i => { vals[i.dataset.id] = i.value; });
    const err = $('.err');
    try {
      frames = cfg.build(vals);
      if (err) err.textContent = '';
    } catch (e) {
      if (err) err.textContent = typeof e === 'string' ? e : ('Lỗi: ' + e.message);
      if (typeof e !== 'string') console.error(e);
      return;
    }
    shown = null;
    layout();
    show(0);
  }
  function play() {
    if (timer) clearInterval(timer);
    timer = setInterval(() => show(idx + 1), interval());
  }
  $('.spd').onchange = () => { if (timer) play(); };
  const lay = $('.lay');
  if (lay) lay.onclick = () => { userLayout = true; setStacked(!stepperEl.classList.contains('stacked')); };
  // phóng to toàn màn hình
  const fullBtn = $('.full');
  function setFull(on) {
    el.classList.toggle('wfull', on);
    document.body.classList.toggle('has-wfull', !!document.querySelector('.widget.wfull'));
    fullBtn.textContent = on ? '✕' : '⛶';
    fullBtn.title = on ? 'Thoát phóng to (Esc)' : 'Phóng to toàn màn hình (Esc để thoát)';
    layout();
    if (on) el.focus({ preventScroll: true });
  }
  fullBtn.onclick = () => setFull(!el.classList.contains('wfull'));
  $('.first').onclick = () => { stop(); show(0); };
  $('.prev').onclick = () => { stop(); show(idx - 1); };
  $('.next').onclick = () => { stop(); show(idx + 1); };
  $('.play').onclick = () => {
    if (timer) { stop(); return; }
    if (idx === frames.length - 1) show(0);
    $('.play').textContent = '⏸ Dừng';
    play();
  };
  range.oninput = () => { stop(); show(+range.value); };
  const run = $('.run');
  if (run) run.onclick = build;
  el.querySelectorAll('.w-input input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') build(); }));
  el.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stop(); show(idx + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); show(idx - 1); }
    if (e.key === 'Escape' && el.classList.contains('wfull')) setFull(false);
  });
  build();
}

/* Tiện ích ghi frame: tr.f(line, msg, extra) */
class Tracer {
  constructor() { this.frames = []; this.vars = {}; }
  f(line, msg, extra) {
    this.frames.push(Object.assign({ line, msg, vars: Object.assign({}, this.vars) }, V.clone(extra || {})));
  }
}

/* ---------------- Mảng 1 chiều ----------------
 opt: { ptrs: {tên: chỉ số}, cls: {chỉ số: 'c-a'|'c-b'|'c-ok'|'c-bad'|'c-dim'|'c-range'}, label, base: 0, showIdx: true }
------------------------------------------------ */
V.arr = (arr, opt = {}) => {
  const ptrs = opt.ptrs || {};
  const at = {};
  Object.keys(ptrs).forEach(name => {
    const p = ptrs[name];
    if (p === null || p === undefined) return;
    (at[p] = at[p] || []).push(name);
  });
  let maxP = arr.length - 1;
  Object.keys(at).forEach(p => { if (+p > maxP) maxP = +p; });
  let html = `<div class="arr">${opt.label ? `<span class="arr-label">${opt.label}</span>` : ''}`;
  for (let i = 0; i <= maxP; i++) {
    const has = i < arr.length;
    const c = (opt.cls && opt.cls[i]) || '';
    html += `<div class="cell ${c}" ${has ? '' : 'style="opacity:.35"'}>
      <span class="ptr">${(at[i] || []).map(nm => `<i data-k="ap:${esc(opt.label || '')}:${esc(nm)}">${esc(nm)}</i>`).join(',')}${at[i] ? '↓' : ''}</span>
      <span class="val">${has ? esc(arr[i]) : ''}</span>
      ${opt.showIdx === false ? '' : `<span class="idx">${i + (opt.base || 0)}</span>`}
    </div>`;
  }
  return html + '</div>';
};

/* ---------------- Ma trận ----------------
 opt: { cls: {"i,j": 'c-a'}, rowName:'i', colName:'j' }
------------------------------------------ */
V.grid = (mat, opt = {}) => {
  const cls = opt.cls || {};
  const cols = mat.reduce((m, r) => Math.max(m, r.length), 0);
  let h = '<table class="grid"><tr><th></th>';
  for (let j = 0; j < cols; j++) h += `<th>${j}</th>`;
  h += '</tr>';
  mat.forEach((row, i) => {
    h += `<tr><th>${i}</th>`;
    for (let j = 0; j < cols; j++) h += `<td class="${cls[i + ',' + j] || ''}">${row[j] === undefined ? '' : esc(row[j])}</td>`;
    h += '</tr>';
  });
  return h + '</table>';
};

/* ---------------- Ô nhớ ----------------
 vars: [{name, val, addr, type, cls:'hl'|'tgt', ptr: bool}]
 groups: [{label, vars}]
---------------------------------------- */
V.mem = vars => `<div class="mem">${vars.map(v => `
  <div class="var ${v.cls || ''} ${v.ptr ? 'ptr' : ''}" data-k="m:${esc(v.name)}">
    <div class="nm">${esc(v.name)} <i>${esc(v.type || '')}</i></div>
    <div class="vl">${esc(v.val)}</div>
    ${v.addr !== undefined ? `<div class="ad">@${esc(typeof v.addr === 'number' ? V.hex(v.addr) : v.addr)}</div>` : ''}
  </div>`).join('')}</div>`;
V.frames = groups => `<div class="mem">${groups.map(g =>
  `<div class="frame"><span class="fl">${esc(g.label)}</span>${V.mem(g.vars).replace(/^<div class="mem">|<\/div>$/g, '')}</div>`).join('')}</div>`;

/* ---------------- Danh sách liên kết (SVG) ----------------
 st = { nodes: {addr: {data, next}}, ptrs: {tên: addr|null}, cls: {addr: 'hl'|'del'|'new'}, hlEdge: addr }
 opt = { head: 'pHead' }
----------------------------------------------------------- */
V.list = (st, opt = {}) => {
  const nodes = st.nodes || {};
  const ptrs = st.ptrs || {};
  const cls = st.cls || {};
  const headName = opt.head || Object.keys(ptrs)[0];
  const NW = 112, NH = 40, GAP = 46, X0 = 16;
  // chuỗi đi từ head
  const chain = [];
  const seen = new Set();
  let p = ptrs[headName];
  while (p !== null && p !== undefined && nodes[p] && !seen.has(p)) {
    chain.push(p);
    seen.add(p);
    p = nodes[p].next;
  }
  let cycleTo = (p !== null && p !== undefined && seen.has(p)) ? p : null;
  let others = Object.keys(nodes).map(Number).filter(a => !seen.has(a));
  if (opt.fixed) {               // bố cục cố định: mọi node 1 hàng theo địa chỉ
    chain.length = 0;
    Object.keys(nodes).map(Number).sort((a, b) => a - b).forEach(a => chain.push(a));
    others = [];
    cycleTo = null;
  }
  // nhãn con trỏ
  const labelsAt = {};
  const nullPtrs = [];
  Object.keys(ptrs).forEach(name => {
    const a = ptrs[name];
    if (a === null || a === undefined) nullPtrs.push(name);
    else (labelsAt[a] = labelsAt[a] || []).push(name);
  });
  const maxLab = Math.max(1, ...Object.values(labelsAt).map(l => l.length));
  const Y1 = 14 + maxLab * 16 + 14;
  const Y2 = Y1 + NH + 70 + maxLab * 16;
  const pos = {};
  chain.forEach((a, i) => { pos[a] = [X0 + i * (NW + GAP), Y1]; });
  others.forEach((a, i) => { pos[a] = [X0 + i * (NW + GAP), Y2]; });
  const cols = Math.max(chain.length, others.length, 1);
  const width = X0 + cols * (NW + GAP) + 60;
  const height = (others.length ? Y2 : Y1) + NH + 34 + (nullPtrs.length ? 20 : 0);
  let s = `<svg class="diagram" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <defs><marker id="ah" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="currentColor" style="color:var(--muted)"/></marker>
    <marker id="ahb" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" style="fill:var(--accent)"/></marker></defs>`;
  if (!chain.length) {
    s += `<text x="${X0}" y="${Y1 + 22}" class="muted">${esc(headName)} = NULL → danh sách rỗng</text>`;
  }
  if (others.length) s += `<text x="${X0}" y="${Y2 - 12 - maxLab * 16}" class="muted" font-size="11">— node nằm ngoài danh sách (vừa tạo / sắp xoá) —</text>`;
  // cạnh
  Object.keys(pos).forEach(as => {
    const a = +as;
    const n = nodes[a];
    if (n.next === null || n.next === undefined || !pos[n.next]) return;
    const [x, y] = pos[a];
    const [tx, ty] = pos[n.next];
    const sx = x + NW - 14, sy = y + NH / 2;
    const hl = st.hlEdge === a;
    let d;
    if (ty === y && tx > x && tx - x === NW + GAP) d = `M${sx},${sy} L${tx - 2},${ty + NH / 2}`;
    else if (ty === y) {
      const dip = tx > x ? 34 : 46;
      d = `M${sx},${y + NH} C${sx},${y + NH + dip} ${tx + 20},${ty + NH + dip} ${tx + 20},${ty + NH + 2}`;
    } else d = `M${sx},${y + (ty > y ? NH : 0)} C${sx},${(y + ty) / 2 + NH / 2} ${tx + 20},${(y + ty) / 2 + NH / 2} ${tx + 20},${ty + (ty > y ? -2 : NH + 2)}`;
    s += `<path data-e="${a}>${n.next}" d="${d}" class="edge ${hl ? 'hl' : ''}" marker-end="url(#${hl ? 'ahb' : 'ah'})"/>`;
  });
  // node
  Object.keys(pos).forEach(as => {
    const a = +as;
    const n = nodes[a];
    const [x, y] = pos[a];
    const c = cls[a] || '';
    const dark = c ? 'dark-text' : '';
    s += `<g data-k="n:${a}"><rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="5" class="nodebox ${c}"/>
      <line x1="${x + NW / 2}" y1="${y}" x2="${x + NW / 2}" y2="${y + NH}" class="edge" style="stroke-width:1"/>
      <text x="${x + NW / 4}" y="${y + NH / 2 + 5}" text-anchor="middle" font-size="16" font-weight="700" class="${dark}">${esc(n.data)}</text>
      <text x="${x + NW * 3 / 4}" y="${y + NH / 2 + 4}" text-anchor="middle" font-size="11.5" class="${n.next === null ? 'nulltxt' : dark}">${n.next === null ? 'NULL' : V.hex(n.next).replace('0x', '')}</text>
      <text x="${x + NW / 2}" y="${y + NH + 15}" text-anchor="middle" font-size="11.5" class="muted">${V.hex(a)}</text></g>`;
    (labelsAt[a] || []).forEach((name, k) => {
      const ly = y - 8 - k * 16;
      s += `<text data-k="p:${esc(name)}" x="${x + 2}" y="${ly}" text-anchor="start" class="ptrlab">${esc(name)}${k === 0 ? ' ↓' : ''}</text>`;
    });
  });
  if (cycleTo !== null) s += `<text x="${X0}" y="${height - 6}" class="nulltxt">⚠ Danh sách bị vòng (cycle) — duyệt sẽ lặp vô hạn!</text>`;
  else if (nullPtrs.length) s += `<text x="${X0}" y="${height - 6}" class="ptrlab" style="font-weight:500">${nullPtrs.map(n => esc(n) + ' = NULL').join('    ')}</text>`;
  return s + '</svg>';
};

/* Bộ mô phỏng DSLK dùng để sinh frame */
class ListSim extends Tracer {
  constructor(values, opt = {}) {
    super();
    this.nodes = {};
    this.ptrs = {};
    this.cls = {};
    this.nextAddr = opt.start || 0xFA10;
    this.step = opt.step || 0x10;
    this.headName = opt.head || 'pHead';
    this.dataName = opt.dataName || 'data';
    let prev = null;
    this.ptrs[this.headName] = null;
    values.forEach(v => {
      const a = this.alloc(v);
      if (prev === null) this.ptrs[this.headName] = a; else this.nodes[prev].next = a;
      prev = a;
    });
  }
  alloc(v) {
    const a = this.nextAddr;
    this.nextAddr += this.step;
    this.nodes[a] = { data: v, next: null };
    return a;
  }
  free(a) { delete this.nodes[a]; }
  values() {
    const out = [];
    let p = this.ptrs[this.headName];
    const seen = new Set();
    while (p !== null && this.nodes[p] && !seen.has(p)) { seen.add(p); out.push(this.nodes[p].data); p = this.nodes[p].next; }
    return out;
  }
  snap(line, msg, opt = {}) {
    const pv = {};
    Object.keys(this.ptrs).forEach(n => { pv[n] = V.hex(this.ptrs[n]); });
    this.frames.push({
      line, msg,
      vars: Object.assign(pv, opt.vars || {}),
      nodes: V.clone(this.nodes), ptrs: Object.assign({}, this.ptrs),
      cls: Object.assign({}, this.cls, opt.cls || {}), hlEdge: opt.hlEdge
    });
  }
}

/* ---------------- Stack / Queue ---------------- */
V.stack = (items, label) => `<div style="display:inline-flex;flex-direction:column;align-items:center;gap:4px;margin-right:20px">
  <div class="stack">${items.map((x, i) => `<div class="it ${i === items.length - 1 ? 'top' : ''}" data-k="st:${esc(label || '')}:${i}">${esc(x)}</div>`).join('')}</div>
  <span style="font-size:12px;color:var(--muted);font-family:var(--mono)">${label || 'stack'} (đỉnh ở trên)</span></div>`;
V.queue = (items, label) => `<div style="display:inline-flex;flex-direction:column;gap:4px">
  <div style="display:flex;align-items:center;gap:6px;font-size:12px;font-family:var(--mono);color:var(--muted)">ra ⟵ <div class="queue">${items.map((x, i) =>
    `<div class="it ${i === 0 ? 'front' : ''} ${i === items.length - 1 ? 'rear' : ''}">${esc(x)}</div>`).join('')}</div> ⟵ vào</div>
  <span style="font-size:12px;color:var(--muted);font-family:var(--mono)">${label || 'queue'}: front = vàng, rear = xanh</span></div>`;

/* ---------------- Byte của file ----------------
 bytes: [{h:'0A', g: 0..4 | 'pad', t: tooltip}], cursor: offset
------------------------------------------------- */
V.bytes = (bytes, cursor, legend) => {
  let s = `<div class="bytes">${bytes.map((b, i) =>
    `<div class="b ${b.g !== undefined ? (b.g === 'pad' ? 'pad' : 'g' + b.g) : ''} ${i === cursor ? 'cur' : ''}" ${i === cursor ? 'data-cursor="b"' : ''} title="${esc(b.t || '')}"><div class="h">${esc(b.h)}</div><div class="o">${i}</div></div>`).join('')}
    ${cursor === bytes.length ? '<div class="b cur" data-cursor="b"><div class="h">EOF</div><div class="o">' + bytes.length + '</div></div>' : ''}</div>`;
  if (legend) s += `<div class="legend">${legend.map(([g, t]) => `<span><i class="${g === 'pad' ? '' : ''}" style="background:${g === 'pad' ? 'transparent' : 'var(--g' + g + ')'}"></i>${t}</span>`).join('')}</div>`;
  return s;
};
V.intBytes = (x, size) => {
  const out = [];
  let v = BigInt.asUintN(size * 8, BigInt(x));
  for (let i = 0; i < size; i++) { out.push(Number(v & 255n)); v >>= 8n; }
  return out;
};
V.hb = b => b.toString(16).toUpperCase().padStart(2, '0');

/* ---------------- Lưu đồ (SVG) ----------------
 spec = { w, h, nodes: [{id, type:'term'|'io'|'proc'|'dec', x, y, w, h, text}],
          edges: [{pts: ['id.b', [x,y], 'id2.t'], label, lx, ly}] }
 x, y là tâm của khối.
------------------------------------------------ */
V.flow = (spec, active) => {
  const byId = {};
  spec.nodes.forEach(n => { byId[n.id] = n; });
  const anchor = p => {
    if (Array.isArray(p)) return p;
    const [id, side] = p.split('.');
    const n = byId[id];
    const w = n.w || 150, h = n.h || 40;
    if (side === 't') return [n.x, n.y - h / 2];
    if (side === 'b') return [n.x, n.y + h / 2];
    if (side === 'l') return [n.x - w / 2, n.y];
    if (side === 'r') return [n.x + w / 2, n.y];
    return [n.x, n.y];
  };
  let s = `<svg class="diagram" viewBox="0 0 ${spec.w} ${spec.h}" width="${spec.w}" style="max-width:100%">
    <defs><marker id="fah" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="currentColor" style="color:var(--muted)"/></marker></defs>`;
  spec.edges.forEach(e => {
    const pts = e.pts.map(anchor);
    s += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" class="edge" marker-end="url(#fah)"/>`;
    if (e.label) {
      const lx = e.lx !== undefined ? e.lx : pts[0][0] + 6;
      const ly = e.ly !== undefined ? e.ly : pts[0][1] + 14;
      s += `<text x="${lx}" y="${ly}" font-size="12" font-weight="700" class="muted">${esc(e.label)}</text>`;
    }
  });
  const act = spec.nodes.find(n => n.id === active);
  if (act) {
    const w = (act.w || 150) + 14, h = (act.h || 40) + 14;
    s += `<rect data-k="fc:glow" class="fc-glow" x="${act.x - w / 2}" y="${act.y - h / 2}" width="${w}" height="${h}" rx="12"/>`;
  }
  spec.nodes.forEach(n => {
    const w = n.w || 150, h = n.h || 40;
    const x = n.x - w / 2, y = n.y - h / 2;
    const c = 'fc' + (n.id === active ? ' active' : '');
    if (n.type === 'term') s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" class="${c}"/>`;
    else if (n.type === 'proc') s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
    else if (n.type === 'io') s += `<polygon points="${x + 14},${y} ${x + w},${y} ${x + w - 14},${y + h} ${x},${y + h}" class="${c}"/>`;
    else if (n.type === 'dec') s += `<polygon points="${n.x},${y} ${x + w},${n.y} ${n.x},${y + h} ${x},${n.y}" class="${c}"/>`;
    const lines = String(n.text).split('\n');
    lines.forEach((t, i) => {
      s += `<text class="in${n.id === active ? ' act' : ''}" x="${n.x}" y="${n.y + 4 + (i - (lines.length - 1) / 2) * 15}" text-anchor="middle" font-size="12.5">${esc(t)}</text>`;
    });
  });
  return s + '</svg>';
};
