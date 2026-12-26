'use strict';

/* Playlist "Cơ Sở Lập Trình | C++ cơ bản" — kênh Nhà Văn Viết Code.
   Mỗi video nhúng riêng (không nhúng cả playlist). */
const VIDEOS = [
  ['PaapIW4HJaA', 'Giới thiệu', '1:10'],
  ['xVwUuBe_w7k', 'Bài 1: Cấu trúc chương trình C++, cout, comment, xuống dòng', '11:40'],
  ['UspKdp0gmbU', 'Bài 2: Biến và hằng', '10:25'],
  ['bkRW4n-D5Nw', 'Bài 3: Câu lệnh cin', '7:22'],
  ['TqQt10pH4Z8', 'Bài 4: Số nguyên, số thực, setprecision', '16:36'],
  ['p94zyCR7pXg', 'Bài 5: Kí tự, bảng mã ASCII', '11:04'],
  ['NZ9MA8p0Iys', 'Bài 6: Kiểu dữ liệu string', '13:34'],
  ['ck4uXc8djLA', 'Bài 7: Kiểu bool, toán tử so sánh', '10:30'],
  ['stmd4fQbdWc', 'Bài 8: Toán tử logic', '19:32'],
  ['SCis2K93QMI', 'Bài 9: Câu lệnh if-else', '15:55'],
  ['tViouXAZ81Q', 'Bài 10: Switch case', '14:35'],
  ['DLm0IkROX1Y', 'Bài 11: Vòng lặp for', '18:06'],
  ['z_2HyiRIpTw', 'Bài 12: Vòng lặp while', '18:19'],
  ['qqny0n2ZoPg', 'Bài 13: do-while, break, continue', '17:00'],
  ['g3pitORZVzE', 'Bài 14: Hàm', '29:46'],
  ['d6I8LvPgeRE', 'Bài 15: Con trỏ, truyền tham chiếu', '30:22'],
  ['_AT9hCPhGiw', 'Bài 16: Mảng', '22:25'],
  ['f3krE81Qlgc', 'Bài 17: Mảng động', '15:26'],
  ['wYinH_Jd328', 'Bài 18: Mảng 2 chiều', '15:43'],
  ['m72NHFPIvy0', 'Bài 19: Con trỏ đa cấp', '16:51'],
  ['mYWfNFrVluE', 'Bài 20: Mảng động 2 chiều', '15:31'],
  ['rysd5SXRxA8', 'Ôn thi cuối kì Cơ sở lập trình 2025', '2:59:37'],
  ['mDViB8WbDJI', 'Giải đề thi cuối kì CSLT chính quy K24', '2:37:53'],
].map(([id, title, dur], i) => ({ id, title, dur, i, src: 'nvvc' }));

/* Kênh 28tech — cho struct, DSLK, stack/queue (playlist trên không có). Lượt xem lấy ngày 26/12/2026. */
const TECH28 = [
  ['F2OplwShEdk', '28tech #38 [C++]: Kiểu cấu trúc (struct) trong C++', '36:29', 127000],
  ['i1c-BG0LJmc', '28tech #11 [C]: Struct và các bài toán thường gặp', '39:37', 151000],
  ['CO3b8Ns3_IU', '28tech #39 [C++]: Giải bài tập struct', '41:54', 54000],
  ['mdG5TEiJTx8', '28tech #46 [C++]: DSLK đơn, quản lý sinh viên bằng DSLK', '1:39:28', 215000],
  ['tLZypRFV-Xk', '28tech DSLK bài 1: Giới thiệu, ưu nhược điểm', '17:04', 150000],
  ['rhr874Z8jCc', '28tech DSLK bài 2: Cấu trúc tự trỏ, cấp phát node', '11:23', 67000],
  ['V1vGAplbxUY', '28tech DSLK bài 3: Thêm vào đầu, duyệt danh sách', '19:29', 73000],
  ['VYx1HjA4QnE', '28tech DSLK bài 4: Thêm vào cuối', '11:56', 36000],
  ['hVpG34sxq8w', '28tech DSLK bài 5: Chèn node vào giữa', '13:45', 31000],
  ['0s5finKz8bY', '28tech DSLK bài 6: Xoá node đầu và cuối', '14:49', 25000],
  ['NvD_fFg-nPY', '28tech DSLK bài 7: Xoá node ở giữa', '10:44', 19000],
  ['2BcPm4yGWEo', '28tech DSLK bài 10: Sắp xếp DSLK', '12:52', 20000],
  ['MQZ1TH0l7sk', '28tech #31 [C++]: Ngăn xếp (stack), cách hoạt động', '50:04', 118000],
  ['gYG70ULXbW4', '28tech #32 [C++]: Hàng đợi (queue), cách hoạt động', '1:08:27', 78000],
  ['ejriCox6FJE', '28tech DSLK bài 8: Cài đặt stack bằng DSLK và mảng', '22:32', 31000],
  ['Y4JgOv6N_WY', '28tech DSLK bài 9: Cài đặt queue bằng DSLK và mảng', '17:33', 19000],
].map(([id, title, dur, views], k) => ({ id, title, dur, views, i: VIDEOS.length + k, src: '28tech' }));
const ALL_VIDEOS = VIDEOS.concat(TECH28);
const vById = id => ALL_VIDEOS.find(v => v.id === id);
const vRef = x => typeof x === 'number' ? VIDEOS[x] : vById(x);
const fmtViews = n => n >= 1000 ? Math.round(n / 1000) + 'K lượt xem' : n + ' lượt xem';
const vLabel = v => v.src === '28tech' ? '28tech · ' + fmtViews(v.views) : (v.i === 0 ? 'Mở đầu' : 'Nhà Văn Viết Code #' + v.i);

const VIDEO_NOTES = {
  TqQt10pH4Z8: 'Video dùng <code>setprecision</code> của &lt;iomanip&gt;: đề KHÔNG cho include iomanip. Thay bằng <code>cout &lt;&lt; fixed; cout.precision(2);</code> (có sẵn trong &lt;iostream&gt;).',
  rysd5SXRxA8: 'Video dài: dùng danh sách chương (nút ⚙ / thanh tiến trình của YouTube) để nhảy tới phần cần ôn.',
  'i1c-BG0LJmc': 'Video dạy bằng ngôn ngữ C (printf/scanf, typedef struct). Khái niệm struct giống hệt C++; khi thi viết theo cú pháp C++ (cin/cout, không cần typedef).',
  MQZ1TH0l7sk: 'Video có dùng <code>stack</code> của STL (#include &lt;stack&gt;): đề KHÔNG cho include thư viện này. Học cách hoạt động, còn khi thi tự cài đặt bằng mảng hoặc DSLK như bài DSLK 8 / trang Stack và Queue.',
  gYG70ULXbW4: 'Video có dùng <code>queue</code> của STL (#include &lt;queue&gt;): đề KHÔNG cho include thư viện này. Khi thi tự cài đặt bằng mảng vòng hoặc DSLK (xem bài DSLK 9).',
  mdG5TEiJTx8: 'Video dài: phần lý thuyết DSLK ở đầu, phần sau là bài quản lý sinh viên (giống dạng đề TCTA câu 4). Các bài DSLK 1–7 bên dưới là bản ngắn, chia nhỏ theo từng thao tác.',
  mDViB8WbDJI: 'Đề chính quy K24 — đối chiếu với trang <a href="#/exam-cq">Đề Chính quy &amp; CNTN</a> của web này.',
};

// bài học -> số thứ tự video liên quan (0 = Giới thiệu)
const LESSON_VIDEOS = {
  basics: [1, 2, 3, 4, 5, 7, 8],
  branch: [9, 10],
  loop: [11, 12, 13],
  function: [14, 15],
  array1d: [16],
  array2d: [18, 21],
  string: [6],
  pointer: [15, 19],
  dynamic: [17, 20],
  'exam-tcta': [21, 22],
  'exam-cq': [22, 21],
  'exam-senior': [21],
  struct: ['F2OplwShEdk', 'i1c-BG0LJmc', 'CO3b8Ns3_IU'],
  linkedlist: ['mdG5TEiJTx8', 'tLZypRFV-Xk', 'rhr874Z8jCc', 'V1vGAplbxUY', 'VYx1HjA4QnE', 'hVpG34sxq8w', '0s5finKz8bY', 'NvD_fFg-nPY', '2BcPm4yGWEo'],
  stackqueue: ['MQZ1TH0l7sk', 'gYG70ULXbW4', 'ejriCox6FJE', 'Y4JgOv6N_WY'],
};

const ytThumb = id => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
const onFile = () => location.protocol === 'file:';

const ytEmbed = (id, autoplay) => `<iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1${autoplay ? '&autoplay=1' : ''}" title="Video bài giảng"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
const ytPoster = v => onFile()
  ? `<a class="vposter" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt=""><span class="vplay">▶</span><span class="vcap">Mở trên YouTube (chạy Mo-website.bat để xem ngay trong web)</span></a>`
  : `<button class="vposter" data-play="${v.id}" title="Phát video"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt=""><span class="vplay">▶</span><span class="vcap">${esc(v.title)} · ${v.dur}</span></button>`;

// Khung video nhúng ở đầu mỗi bài có video tương ứng
function videoPanel(lessonId) {
  const nums = LESSON_VIDEOS[lessonId];
  if (!nums) return '';
  const vs = nums.map(vRef);
  const closed = localStorage.getItem('cslt-vp-closed') === '1';
  return `<section class="vpanel${closed ? ' closed' : ''}" id="video-bai-giang">
  <div class="vp-head"><b>🎬 Video bài giảng cho bài này</b><span class="muted">${vs.length} video · nên xem trước rồi làm mô phỏng bên dưới</span>
    <button class="ghost vp-toggle">${closed ? 'Mở ▾' : 'Thu gọn ▴'}</button></div>
  <div class="vp-body">
    <div class="vp-main"><div class="vplayer">${ytPoster(vs[0])}</div><div class="vp-note"></div></div>
    ${vs.length > 1 ? `<div class="vp-list">${vs.map((v, k) => `<button class="vp-item${k === 0 ? ' active' : ''}" data-id="${v.id}">
      <span class="vthumb"><img loading="lazy" src="${ytThumb(v.id)}" alt=""><em>${v.dur}</em></span><span class="vtext"><b>${esc(v.title)}</b><small>${vLabel(v)}</small></span></button>`).join('')}</div>` : ''}
  </div>
</section>`;
}
function mountVideoPanel(root) {
  const p = root.querySelector('.vpanel');
  if (!p) return;
  const player = p.querySelector('.vplayer'), note = p.querySelector('.vp-note');
  const setNote = id => { note.innerHTML = VIDEO_NOTES[id] ? box('warn', 'Lưu ý', VIDEO_NOTES[id]) : ''; };
  const vids = (LESSON_VIDEOS[APP_CURRENT_LESSON()] || [0]).map(vRef);
  let curId = vids[0].id;
  setNote(curId);
  p.addEventListener('click', e => {
    const play = e.target.closest('[data-play]');
    if (play) { player.innerHTML = ytEmbed(play.dataset.play, true); return; }
    const it = e.target.closest('.vp-item');
    if (it) {
      const v = vById(it.dataset.id);
      const playing = !!player.querySelector('iframe');
      curId = v.id;
      player.innerHTML = playing ? ytEmbed(v.id, true) : ytPoster(v);
      p.querySelectorAll('.vp-item').forEach(x => x.classList.toggle('active', x === it));
      setNote(v.id);
      return;
    }
    if (e.target.closest('.vp-toggle')) {
      const closed = p.classList.toggle('closed');
      if (closed) player.innerHTML = ytPoster(vById(curId)); // dừng video khi thu gọn
      e.target.closest('.vp-toggle').textContent = closed ? 'Mở ▾' : 'Thu gọn ▴';
      localStorage.setItem('cslt-vp-closed', closed ? '1' : '0');
    }
  });
}
const APP_CURRENT_LESSON = () => location.hash.replace(/^#\/?/, '').split('/')[0];

lesson({
  id: 'videos', group: 'Bắt đầu', title: 'Video bài giảng', noProgress: true,
  lead: 'Hai nguồn: playlist "Cơ Sở Lập Trình | C++ cơ bản" (kênh Nhà Văn Viết Code, 23 video) và các video của kênh 28tech cho struct, DSLK, stack/queue (chọn video nhiều lượt xem). Mỗi bài ôn cũng có khung video riêng ở đầu bài. Web nhớ video bạn xem gần nhất và đánh dấu video đã xem.',
  html: () => R`
<div class="vbanner" id="vFileWarn" hidden>
  <b>Đang mở web trực tiếp từ file</b> nên YouTube có thể chặn trình phát nhúng (báo "Lỗi 153 / Video không khả dụng").
  Cách sửa: đóng tab này, mở thư mục <code>review-site</code> và chạy <code>Mo-website.bat</code> (nhấp đúp). Web sẽ mở lại ở
  <code>http://localhost:8123</code> và video phát bình thường. Trong lúc chưa đổi, bấm vào ảnh video để mở trên YouTube.
</div>
<div class="vpage">
  <div class="vmain">
    <div class="vplayer" id="vPlayer"></div>
    <div class="vinfo">
      <div class="vtitle" id="vTitle"></div>
      <div class="vnav">
        <button id="vPrev">◀ Video trước</button>
        <button id="vSeen" class="ghost"></button>
        <a id="vOpen" target="_blank" rel="noopener" class="btn ghost">Mở trên YouTube ↗</a>
        <button id="vNext" class="primary">Video sau ▶</button>
      </div>
      <div id="vNote"></div>
    </div>
  </div>
  <div class="vlist" id="vList">
    ${ALL_VIDEOS.map(v => (v.i === 0 ? '<div class="vgroup">Nhà Văn Viết Code · C++ cơ bản</div>' : v === TECH28[0] ? '<div class="vgroup">28tech · struct, DSLK, stack/queue</div>' : '') + `<a href="#/videos/${v.id}" class="vitem" data-id="${v.id}">
      <span class="vthumb"><img loading="lazy" src="${ytThumb(v.id)}" alt=""><em>${v.dur}</em></span>
      <span class="vtext"><b>${esc(v.title)}</b><small>${vLabel(v)}<i class="seen-dot">✔ đã xem</i></small></span></a>`).join('')}
  </div>
</div>`,
  mount(root) {
    const KEY_LAST = 'cslt-video-last', KEY_SEEN = 'cslt-video-seen';
    const seen = new Set(JSON.parse(localStorage.getItem(KEY_SEEN) || '[]'));
    const saveSeen = () => localStorage.setItem(KEY_SEEN, JSON.stringify([...seen]));
    const $ = s => root.querySelector(s);
    if (onFile()) $('#vFileWarn').hidden = false;
    let cur = null;

    function markList() {
      root.querySelectorAll('.vitem').forEach(a => {
        a.classList.toggle('active', a.dataset.id === cur.id);
        a.classList.toggle('seen', seen.has(a.dataset.id));
      });
      $('#vSeen').textContent = seen.has(cur.id) ? '✔ Đã xem' : 'Đánh dấu đã xem';
    }
    function select(v, scrollList) {
      cur = v;
      localStorage.setItem(KEY_LAST, v.id);
      const player = $('#vPlayer');
      if (onFile()) {
        player.innerHTML = `<a class="vposter" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">
          <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt=""><span class="vplay">▶</span><span class="vcap">Mở trên YouTube</span></a>`;
      } else {
        player.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?rel=0&modestbranding=1" title="${esc(v.title)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
      }
      $('#vTitle').innerHTML = `<span class="muted">${vLabel(v)} · ${v.dur}</span><br>${esc(v.title)}`;
      $('#vOpen').href = `https://www.youtube.com/watch?v=${v.id}` + (v.src === 'nvvc' ? '&list=PL86QCj9QlsNyLaHneN8aFpW066Wl8H7dL' : '');
      $('#vNote').innerHTML = VIDEO_NOTES[v.id] ? box('warn', 'Lưu ý', VIDEO_NOTES[v.id]) : '';
      $('#vPrev').disabled = v.i === 0;
      $('#vNext').disabled = v.i === ALL_VIDEOS.length - 1;
      markList();
      if (scrollList) {
        const it = root.querySelector(`.vitem[data-id="${v.id}"]`);
        const list = $('#vList');
        if (it && list.scrollHeight > list.clientHeight) list.scrollTop = it.offsetTop - list.offsetTop - 80;
      }
      if (history.replaceState) history.replaceState(null, '', '#/videos/' + v.id);
    }
    const byId = vById;
    $('#vList').addEventListener('click', e => {
      const a = e.target.closest('.vitem');
      if (!a) return;
      e.preventDefault();
      select(byId(a.dataset.id), false);
      if (window.innerWidth < 900) $('#vPlayer').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#vPrev').onclick = () => select(ALL_VIDEOS[cur.i - 1], true);
    $('#vNext').onclick = () => {
      seen.add(cur.id); saveSeen();
      select(ALL_VIDEOS[cur.i + 1], true);
    };
    $('#vSeen').onclick = () => {
      if (seen.has(cur.id)) seen.delete(cur.id); else seen.add(cur.id);
      saveSeen(); markList();
    };
    const fromHash = location.hash.split('/')[2];
    select(byId(fromHash) || byId(localStorage.getItem(KEY_LAST)) || VIDEOS[0], true);
  },
});
