/* main.js — điều hướng, sidebar, tiến độ, theme */
'use strict';

(function () {
  const sidebar = document.getElementById('sidebar');
  const content = document.getElementById('content');
  const lessons = APP.lessons;

  function renderSidebar(activeId) {
    const done = Progress.get();
    let html = '';
    let group = null;
    lessons.forEach(l => {
      if (l.group !== group) {
        group = l.group;
        html += `<h4>${group}</h4>`;
      }
      html += `<a href="#/${l.id}" class="${l.id === activeId ? 'active' : ''}">${l.title}${done.has(l.id) ? '<span class="done">✔</span>' : ''}</a>`;
    });
    sidebar.innerHTML = html;
    const countable = lessons.filter(l => !l.noProgress);
    const n = countable.filter(l => done.has(l.id)).length;
    document.getElementById('progressText').textContent = `Đã học ${n}/${countable.length}`;
  }

  function route() {
    const hash = location.hash.replace(/^#\/?/, '');
    const [id, anchor] = hash.split('/');
    const l = APP.byId[id] || lessons[0];
    const i = lessons.indexOf(l);
    const prev = lessons[i - 1], next = lessons[i + 1];
    const done = Progress.get().has(l.id);
    let body;
    try {
      body = l.html();
    } catch (e) {
      console.error(e);
      body = `<p style="color:var(--bad)">Lỗi khi hiển thị bài: ${esc(e.message)}</p>`;
    }
    content.innerHTML = `<h1>${l.title}</h1>${l.lead ? `<p class="lead">${l.lead}</p>` : ''}${typeof videoPanel === 'function' ? videoPanel(l.id) : ''}${body}
      ${l.noProgress ? '' : `<button class="done-btn ${done ? '' : 'primary'}" id="doneBtn">${done ? '✔ Đã học xong (bấm để bỏ đánh dấu)' : 'Đánh dấu đã học xong bài này'}</button>`}
      <div class="pager">${prev ? `<a href="#/${prev.id}">← ${prev.title}</a>` : '<span></span>'}${next ? `<a href="#/${next.id}">${next.title} →</a>` : ''}</div>`;
    content.querySelectorAll('[data-w]').forEach(el => {
      const fn = APP.widgets[el.dataset.w];
      if (!fn) { el.innerHTML = `<p style="color:var(--bad)">Thiếu widget: ${esc(el.dataset.w)}</p>`; return; }
      try {
        fn(el, el.dataset.x ? JSON.parse(el.dataset.x) : undefined);
      } catch (e) {
        console.error(e);
        el.innerHTML = `<p style="color:var(--bad)">Lỗi widget ${esc(el.dataset.w)}: ${esc(e.message)}</p>`;
      }
    });
    if (l.mount) l.mount(content);
    if (typeof mountVideoPanel === 'function') mountVideoPanel(content);
    if (typeof HL !== 'undefined') HL.apply(content, l.id);
    if (typeof QM !== 'undefined') QM.apply(content, l.id);
    Reveal.watch(content);
    content.classList.remove('enter');
    void content.offsetWidth;
    content.classList.add('enter');
    const btn = document.getElementById('doneBtn');
    if (btn) btn.onclick = () => {
      Progress.toggle(l.id);
      btn.className = 'done-btn' + (Progress.get().has(l.id) ? '' : ' primary');
      void btn.offsetWidth;
      btn.classList.add('just');
      btn.textContent = Progress.get().has(l.id) ? '✔ Đã học xong (bấm để bỏ đánh dấu)' : 'Đánh dấu đã học xong bài này';
      renderSidebar(l.id);
    };
    renderSidebar(l.id);
    sidebar.classList.remove('open');
    if (anchor) {
      const t = document.getElementById(anchor);
      if (t) {
        t.scrollIntoView({ block: t.matches('mark') ? 'center' : 'start' });
        if (t.matches('mark')) content.querySelectorAll(`mark.hl[data-hid="${t.dataset.hid}"]`).forEach(x => { x.classList.remove('flash'); void x.offsetWidth; x.classList.add('flash'); });
        document.title = l.title.replace(/<[^>]+>/g, '') + ' · Ôn thi CSLT';
        return;
      }
    }
    window.scrollTo(0, 0);
    document.title = l.title.replace(/<[^>]+>/g, '') + ' · Ôn thi CSLT';
  }

  content.addEventListener('click', e => {
    const a = e.target.closest('a[data-scroll]');
    if (a) {
      e.preventDefault();
      const t = document.getElementById(a.dataset.scroll);
      if (t) t.scrollIntoView({ behavior: 'smooth' });
    }
  });
  // Màn hình hẹp: mục lục trượt ra đè lên. Màn hình rộng: ẩn hẳn để nội dung chiếm full trang.
  const NAV_KEY = 'cslt-nav-hidden';
  if (localStorage.getItem(NAV_KEY) === '1') document.body.classList.add('nav-hidden');
  function toggleNav() {
    if (window.innerWidth <= 900) { sidebar.classList.toggle('open'); return; }
    const on = document.body.classList.toggle('nav-hidden');
    localStorage.setItem(NAV_KEY, on ? '1' : '0');
  }
  document.getElementById('menuBtn').onclick = toggleNav;
  document.addEventListener('keydown', e => {
    if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) toggleNav();
  });
  const themeBtn = document.getElementById('themeBtn');
  const applyTheme = t => { document.documentElement.dataset.theme = t; localStorage.setItem('cslt-theme', t); };
  applyTheme(localStorage.getItem('cslt-theme') || 'light');
  themeBtn.onclick = () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

  window.addEventListener('hashchange', route);
  route();
})();
