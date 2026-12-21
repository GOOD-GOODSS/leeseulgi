/* 동작 스크립트 — 보통은 수정할 필요 없습니다. 작업물은 works.js 에서 바꾸세요. */
(() => {
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad = (n) => String(n).padStart(2, '0');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 공통 조각 ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const phHtml = (w) => `<div class="ph" style="--h:${w.hue ?? 220}"><span>${esc(w.category)}</span></div>`;
  const shotHtml = (w) => (w.thumb ? `<img src="${esc(w.thumb)}" alt="${esc(w.title)}" loading="lazy">` : phHtml(w));

  $('#year').textContent = new Date().getFullYear();

  /* ---------- 시계 ---------- */
  const clock = $('#clock');
  const tick = () => {
    const d = new Date();
    clock.textContent = `${esc(SITE.city)} · ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };
  tick(); setInterval(tick, 1000);

  /* ---------- 1. 히어로 3D 스택 ---------- */
  const hero = $('.hero');
  const pin = $('#heroPin');
  const stack = $('#stack');
  const heroCopy = $('#heroCopy');
  const hint = $('#scrollHint');

  const slabsData = [];
  while (slabsData.length < 9) slabsData.push(...WORKS);
  slabsData.length = 9;

  const slabs = slabsData.map((w, i) => {
    const el = document.createElement('div');
    el.className = 'slab';
    el.innerHTML = `<div class="bar mono"><span>${esc(w.title)}</span><span>${pad(i + 1)}</span></div>${shotHtml(w)}`;
    stack.appendChild(el);
    return el;
  });

  const GAP = 300;
  const TRAVEL = (slabs.length + 1) * GAP;

  function updateHero() {
    const r = hero.getBoundingClientRect();
    const total = hero.offsetHeight - innerHeight;
    const p = clamp(-r.top / total);
    const ease = reduced ? 0 : p;

    slabs.forEach((el, i) => {
      const z = -i * GAP + ease * TRAVEL + 80;
      let o = 1;
      if (z > 420) o = clamp(1 - (z - 420) / 260);
      if (z < -1500) o = clamp(1 - (-1500 - z) / 900);
      el.style.opacity = o;
      el.style.visibility = o <= 0.01 ? 'hidden' : 'visible';
      el.style.transform = `translate3d(-50%, -50%, ${z}px)`;
    });

    /* 배경 어두움 → 흰색 */
    const t = clamp((p - 0.72) / 0.26);
    const c = Math.round(lerp(14, 255, t));
    pin.style.background = `rgb(${c},${c},${c})`;

    heroCopy.style.opacity = clamp(1 - p * 5);
    heroCopy.style.transform = `translateY(${p * -60}px)`;
    hint.style.opacity = clamp(0.6 - p * 4);
  }

  /* ---------- 6. 연락처 상자 ---------- */
  const contact = $('#contact');
  const box = $('#box');
  const boxInner = $('#boxInner');
  const pre = $('#contactPre');
  const dots = document.querySelectorAll('.dot');

  function updateContact() {
    const r = contact.getBoundingClientRect();
    const total = contact.offsetHeight - innerHeight;
    const p = clamp(-r.top / total);
    const g = clamp(p / 0.7);
    const e = g * g * (3 - 2 * g);
    const w = lerp(220, innerWidth, e);
    const h = lerp(290, innerHeight, e);
    box.style.width = w + 'px';
    box.style.height = h + 'px';
    boxInner.style.opacity = clamp((p - 0.55) / 0.25);
    pre.style.opacity = clamp(1 - p * 4);
    dots.forEach((d) => (d.style.opacity = clamp(1 - (e - 0.8) / 0.2)));
  }

  /* ---------- 스크롤 루프 ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateHero(); updateContact(); ticking = false; });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  updateHero(); updateContact();

  /* ---------- 등장 효과 ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const delay = Number(el.dataset.delay || 0);
      setTimeout(() => el.classList.add('in'), delay);
      io.unobserve(el);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* ---------- 3. 작업물 카드 ---------- */
  const grid = $('#grid');
  const filtersEl = $('#filters');
  const categories = ['All', ...new Set(WORKS.map((w) => w.category))];
  let current = 'All';

  function renderFilters() {
    filtersEl.innerHTML = '';
    categories.forEach((c) => {
      const b = document.createElement('button');
      b.textContent = c;
      if (c === current) b.className = 'on';
      b.onclick = () => { current = c; renderFilters(); renderGrid(); };
      filtersEl.appendChild(b);
    });
  }

  function renderGrid() {
    grid.innerHTML = '';
    const list = WORKS.map((w, i) => ({ w, i })).filter(({ w }) => current === 'All' || w.category === current);
    list.forEach(({ w, i }, k) => {
      const card = document.createElement('button');
      card.className = 'card';
      card.dataset.delay = (k % 4) * 110;
      card.innerHTML = `
        <h3>${esc(w.title)}</h3>
        <span class="idx mono">${pad(i + 1)}</span>
        <div class="shot">${shotHtml(w)}</div>
        <p class="cap mono"><b>${esc(w.category)}</b>${esc((w.desc || '').slice(0, 70))}</p>`;
      card.onclick = () => openModal(w);
      grid.appendChild(card);
      io.observe(card);
    });
  }
  renderFilters(); renderGrid();

  /* ---------- 4. 컬러 카드 띠 ---------- */
  const colors = ['#ff8fd2', '#c9f0ea', '#9fe0ff', '#c8f58c', '#ffd27a', '#c9b8ff'];
  const tiles = [];
  TILES.forEach((t, i) => {
    tiles.push(`<div class="tile" style="background:${colors[i % colors.length]}"><p>${esc(t.text)}</p><span class="mono">${esc(t.label)}</span></div>`);
    const w = WORKS.find((x) => x.category === t.label);
    if (w) tiles.push(`<div class="tile photo">${shotHtml(w)}</div>`);
  });
  $('#beltTrack').innerHTML = tiles.join('') + tiles.join('');

  /* ---------- 5. 마우스 궤적 단어 ---------- */
  const st = $('#statement');
  const layer = $('#trailLayer');
  const trailHint = $('#trailHint');
  const pastel = ['#ff8fd2', '#c9f0ea', '#9fe0ff', '#c8f58c', '#ffd27a', '#c9b8ff'];
  let last = null, wi = 0;

  function spawn(x, y) {
    const el = document.createElement('span');
    el.className = 'trail';
    el.textContent = WORDS[wi++ % WORDS.length];
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.background = pastel[wi % pastel.length];
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1700);
  }
  function move(cx, cy) {
    const r = st.getBoundingClientRect();
    const x = cx - r.left, y = cy - r.top;
    if (!last || Math.hypot(x - last.x, y - last.y) > 56) {
      spawn(x, y);
      last = { x, y };
      trailHint.style.opacity = 0;
    }
  }
  if (!reduced) {
    st.addEventListener('mousemove', (e) => move(e.clientX, e.clientY));
    st.addEventListener('touchmove', (e) => { const t = e.touches[0]; move(t.clientX, t.clientY); }, { passive: true });
  }

  /* ---------- 상세 모달 ---------- */
  const modal = $('#modal');
  const media = $('#modalMedia');

  function embed(url) {
    const yt = url.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
    if (yt) return `<iframe src="https://www.youtube.com/embed/${yt[1]}" allowfullscreen></iframe>`;
    if (/\.(mp4|webm)$/i.test(url)) return `<video src="${esc(url)}" controls playsinline></video>`;
    return '';
  }
  function openModal(w) {
    let html = '';
    if (w.video) html += embed(w.video);
    (w.images || []).forEach((src) => (html += `<img src="${esc(src)}" alt="${esc(w.title)}">`));
    if (!html) html = shotHtml(w);
    media.innerHTML = html;
    $('#modalTag').textContent = `[ ${w.category} ]`;
    $('#modalTitle').textContent = w.title;
    $('#modalDesc').textContent = w.desc || '';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.hidden = true; media.innerHTML = ''; document.body.style.overflow = '';
  }
  modal.addEventListener('click', (e) => { if (e.target.hasAttribute('data-close')) closeModal(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
})();
