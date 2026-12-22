/* 동작 스크립트 — 보통은 수정할 필요 없습니다. 작업물은 works.js 에서 바꾸세요. */
(() => {
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad = (n) => String(n).padStart(2, '0');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 부드러운 스크롤 (관성) ---------- */
  let lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1.15, smoothWheel: true });
    /* 강약 조절 : 내용이 화면 가운데 있을 땐 천천히(약), 내용 사이를 지날 땐 빠르게(강)
       숫자만 바꾸면 느낌이 달라집니다. wheel = 휠 한 칸 이동량, lerp = 작을수록 길게 미끄러짐 */
    const PACE = {
      fast: { wheel: 1.9, lerp: 0.15 },
      slow: { wheel: 0.62, lerp: 0.055 },
      radius: 0.62            /* 화면 높이 대비, 내용 중심에서 이 거리 안이면 느려지기 시작 */
    };
    /* [요소, 최대 느림 정도(0~1)] — 긴 작업물 목록은 중간 정도만 느리게 */
    const HOLDS = [['.intro-text', 1], ['.works-head', 1], ['.grid', 0.55], ['.what-head', 1], ['.belt', 0.8], ['.statement-text', 1]];
    let slowness = 0.2, curWheel = PACE.fast.wheel, curLerp = PACE.fast.lerp;

    function targetSlowness() {
      const vh = innerHeight, vc = vh / 2;
      let s = 0.15;                                   /* 기본: 조금 빠른 쪽 */
      HOLDS.forEach(([sel, cap]) => {
        const el = document.querySelector(sel);
        if (!el) return;
        const r = el.getBoundingClientRect();
        /* 큰 요소는 '화면 가운데에 걸쳐 있으면' 중심에 있는 것으로 침 */
        const dist = (r.top <= vc && r.bottom >= vc) ? 0 : Math.min(Math.abs(r.top - vc), Math.abs(r.bottom - vc));
        const w = clamp(1 - dist / (vh * PACE.radius));
        s = Math.max(s, cap * w * w * (3 - 2 * w));
      });
      /* 연락처 상자가 커지는 구간은 천천히 */
      const cr = contactEl.getBoundingClientRect();
      if (cr.top < vh * 0.6 && cr.bottom > vh) s = Math.max(s, 0.95);
      /* 맨 위 히어로 구간은 빠르게 */
      const hr = document.querySelector('.hero').getBoundingClientRect();
      if (hr.bottom > vh * 0.4 && hr.top < 0) s = Math.min(s, 0.1);
      return s;
    }
    const contactEl = document.querySelector('#contact');

    function updatePace() {
      slowness += (targetSlowness() - slowness) * 0.1;      /* 속도 변화도 부드럽게 */
      const wheel = lerp(PACE.fast.wheel, PACE.slow.wheel, slowness);
      const lp = lerp(PACE.fast.lerp, PACE.slow.lerp, slowness);
      curWheel += (wheel - curWheel) * 0.2; curLerp += (lp - curLerp) * 0.2;
      lenis.options.lerp = curLerp;
      lenis.virtualScroll.options.wheelMultiplier = curWheel;
    }

    const raf = (t) => { updatePace(); lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        const target = id.length > 1 ? document.querySelector(id) : null;
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { duration: 1.5 });
      });
    });
  }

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

  /* ---------- 1. 히어로 : 쌓인 카드 + 마우스 오버 펼침 ---------- */
  const hero = $('.hero');
  const pin = $('#heroPin');
  const stage = $('#stage');
  const stack = $('#stack');
  const veil = $('#veil');
  const hl = $('#hl'), hlCat = $('#hlCat'), hlTitle = $('#hlTitle'), hrEl = $('#hr');
  const heroTag = $('#heroTag'), heroBl = $('#heroBl'), heroBr = $('#heroBr'), hint = $('#scrollHint');

  const list = [];
  while (list.length < 10) list.push(...WORKS);
  list.length = Math.max(10, Math.min(WORKS.length, 14));
  const N = list.length;
  const defaultRight = `${N} projects`;
  hrEl.textContent = defaultRight;

  const slabs = list.map((w, i) => {
    const el = document.createElement('div');
    el.className = 'slab';
    el.dataset.i = i;
    el.innerHTML = `<div class="page"><div class="bar"><b>${esc(w.title)}</b><span>${esc(w.category)} · ${pad(i + 1)}</span></div>${shotHtml(w)}</div>`;
    el.addEventListener('click', () => openModal(w));
    stack.appendChild(el);
    return el;
  });

  let active = -1;
  let ready = false;
  const DZ = 55;

  function layout() {
    const vh = pin.clientHeight;
    const H = slabs[0].offsetHeight;
    const step = clamp(vh * 0.066, 32, 56);
    const frontTop = vh * 0.64;
    slabs.forEach((el, i) => {
      let y = frontTop - i * step, z = -i * DZ, rx = 6, o = 1;
      if (!ready) { y += 220; o = 0; }
      else if (active >= 0) {
        if (i === active) { y = (vh - H) / 2 + 12; z = 90; rx = 0; }
        else if (i < active) { y += H * 0.3; }
        else { y -= H * 0.08; }
      }
      el.style.transitionDelay = ready ? '0ms' : `${i * 55}ms`;
      el.style.opacity = o;
      el.style.zIndex = i === active ? 100 : N - i;
      el.style.transform = `translate3d(-50%, ${y}px, ${z}px) rotateX(${rx}deg)`;
    });
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    if (i >= 0) {
      hlCat.textContent = list[i].category;
      hlTitle.textContent = list[i].title;
      hrEl.textContent = `${pad(i + 1)} / ${N}`;
    } else {
      hlCat.textContent = 'Selected';
      hlTitle.textContent = 'Works';
      hrEl.textContent = defaultRight;
    }
    layout();
  }

  /* 펼치기 전(접힌 상태)의 카드 위치로 어떤 카드인지 판단 → 펼쳐져도 흔들리지 않음 */
  let rafMove = 0, mx = 0, my = 0, tops = [], bounds = [0, 0];
  function measure() {
    tops = slabs.map((s) => s.getBoundingClientRect().top);
    const r0 = slabs[0].getBoundingClientRect();
    bounds = [r0.left, r0.right];
  }
  function hoverCheck() {
    rafMove = 0;
    if (active < 0) measure();
    if (mx < bounds[0] || mx > bounds[1] || my < tops[N - 1] - 24) return setActive(-1);
    let j = N - 1;
    for (let i = 0; i < N; i++) {
      const next = i > 0 ? tops[i - 1] : Infinity;
      if (my >= tops[i] && my < next) { j = i; break; }
    }
    setActive(j);
  }
  if (matchMedia('(hover: hover)').matches && !reduced) {
    pin.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!rafMove) rafMove = requestAnimationFrame(hoverCheck);
    });
    pin.addEventListener('pointerleave', () => setActive(-1));
    addEventListener('scroll', () => { if (active >= 0) setActive(-1); }, { passive: true });
  }

  layout();
  requestAnimationFrame(() => requestAnimationFrame(() => { ready = true; layout(); }));
  addEventListener('resize', layout);

  const ease = (t) => t * t * (3 - 2 * t);

  /* 접속하면 스크롤 없이 자동으로 검정 → 흰색, 크게 → 작게 */
  let auto = reduced ? 1 : 0;
  if (!reduced) {
    const DELAY = 1100, DUR = 2400;
    const t0 = performance.now();
    const run = (now) => {
      auto = clamp((now - t0 - DELAY) / DUR);
      updateHero();
      if (auto < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }

  function updateHero() {
    const r = hero.getBoundingClientRect();
    const total = hero.offsetHeight - innerHeight;
    const p = clamp(-r.top / total);
    const a = ease(auto);

    const bgT = Math.max(ease(clamp(p / 0.45)), a);
    const c = Math.round(lerp(14, 255, bgT));
    pin.style.background = `rgb(${c},${c},${c})`;

    const e = Math.max(ease(clamp(p / 0.5)), a);
    const scale = lerp(1.0, 0.86, e);
    const lift = lerp(0, -6, e) - clamp((p - 0.65) / 0.35) * 40;
    stage.style.transform = `translateY(${lift}vh) scale(${scale})`;
    veil.style.opacity = clamp((p - 0.78) / 0.22);

    const lab = Math.max(clamp((p - 0.22) / 0.25), clamp((a - 0.45) / 0.55));
    hl.style.opacity = lab; hrEl.style.opacity = lab; heroBl.style.opacity = lab * 0.8; heroBr.style.opacity = lab;
    heroTag.style.opacity = clamp(0.8 - Math.max(p * 3, a));
    hint.style.opacity = clamp(0.6 - Math.max(p * 5, a * 1.5));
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
        <div class="shot">${shotHtml(w)}<span class="view mono">자세히 보기 ↗</span></div>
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
    if (lenis) lenis.stop();
  }
  function closeModal() {
    modal.hidden = true; media.innerHTML = ''; document.body.style.overflow = '';
    if (lenis) lenis.start();
  }
  modal.addEventListener('click', (e) => { if (e.target.hasAttribute('data-close')) closeModal(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
})();
