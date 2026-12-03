(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    lenis.stop();
  }

  /* ---------- Mobile menu ---------- */
  const toggle = $('#menuToggle');
  const menu = $('#menu');
  function openMenu() {
    menu.hidden = false;
    body.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    if (lenis) lenis.stop();
  }
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    body.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    if (lenis) lenis.start();
  }
  if (toggle && menu) {
    toggle.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- Anchor links ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(target, { duration: 1.3 });
      else if (target === 0) scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Nav: background + hide on scroll down ---------- */
  const nav = $('#nav');
  let lastY = 0;
  function onScroll(y) {
    nav.classList.toggle('is-scrolled', y > 20);
    if (!body.classList.contains('menu-open')) nav.classList.toggle('is-hidden', y > lastY && y > 240);
    lastY = y;
  }
  if (lenis) lenis.on('scroll', (e) => onScroll(e.scroll));
  else addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));

  /* Active link */
  const links = $$('.nav__links a');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => io.observe(s));

  /* ---------- Hero: headline generated token by token ---------- */
  const TOKENS = ['I', ' fine', '-t', 'une', ' language', ' models', ' on', ' a', ' laptop', ' GPU', '.'];
  const title = $('#heroTitle');
  const fullText = title.textContent.trim();
  title.textContent = '';
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = fullText;
  const wrap = document.createElement('span');
  wrap.setAttribute('aria-hidden', 'true');
  const caret = document.createElement('span');
  caret.className = 'caret';
  wrap.appendChild(caret);
  const spans = TOKENS.map((t) => {
    const s = document.createElement('span');
    s.className = 'tok';
    s.textContent = t;
    wrap.appendChild(s);
    return s;
  });
  title.append(sr, wrap);

  function startHero() {
    const meta = $('#heroMeta');
    const vram = $('#vram');
    if (reduce) {
      spans.forEach((s) => s.classList.add('on'));
      wrap.appendChild(caret);
      meta.textContent = `Generated ${TOKENS.length} tokens`;
      vram.classList.add('is-filled');
      return;
    }
    meta.textContent = 'Generating…';
    const t0 = performance.now();
    let i = 0;
    (function next() {
      const s = spans[i];
      s.classList.add('on', 'fresh');
      s.after(caret);
      setTimeout(() => s.classList.remove('fresh'), 110);
      i += 1;
      if (i < spans.length) {
        setTimeout(next, 55 + Math.random() * 95);
      } else {
        const secs = ((performance.now() - t0) / 1000).toFixed(2);
        meta.textContent = `Generated ${TOKENS.length} tokens in ${secs} s`;
        vram.classList.add('is-filled');
      }
    })();
  }

  /* ---------- Loader ---------- */
  function runLoader() {
    return new Promise((resolve) => {
      const el = $('#loader');
      if (!el || reduce) { if (el) el.remove(); resolve(); return; }
      const count = $('#loaderCount');
      const bar = $('#loaderBar');
      const t0 = performance.now();
      const dur = 1200;
      (function step(now) {
        const p = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        count.textContent = Math.round(e * 100);
        bar.style.transform = `scaleX(${e})`;
        if (p < 1) requestAnimationFrame(step); else resolve();
      })(t0);
    });
  }
  const fontsReady = document.fonts
    ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))])
    : Promise.resolve();

  Promise.all([runLoader(), fontsReady]).then(() => {
    const el = $('#loader');
    if (el) { el.classList.add('is-done'); setTimeout(() => el.remove(), 950); }
    body.classList.remove('is-loading');
    if (lenis) lenis.start();
    setTimeout(startHero, reduce ? 0 : 500);
    if (hasGsap) ScrollTrigger.refresh();
  });

  /* ---------- Scroll-linked motion ---------- */
  const story = $('#storyText');
  if (story) {
    const words = story.textContent.trim().split(/\s+/);
    story.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      story.appendChild(s);
      if (i < words.length - 1) story.appendChild(document.createTextNode(' '));
    });
    if (hasGsap && !reduce) {
      gsap.fromTo($$('.w', story), { opacity: 0.16 }, {
        opacity: 1, ease: 'none', stagger: 0.08,
        scrollTrigger: { trigger: story, start: 'top 78%', end: 'bottom 42%', scrub: 0.6 },
      });
    }
  }
  if (hasGsap && !reduce) {
    gsap.to('.hero__main', {
      yPercent: -14, opacity: 0.25, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
  }

  /* ---------- Projects: accordion ---------- */
  const projects = $$('.proj');
  const preview = $('#preview');
  const previewText = $('#previewText');
  let pOn = false;
  const hidePreview = () => { pOn = false; preview.classList.remove('is-on'); };

  projects.forEach((p) => {
    const btn = $('.proj__row', p);
    const panel = $('.proj__body', p);
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      p.classList.toggle('is-open', !open);
      panel.inert = open;
      hidePreview();
    });
    panel.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'grid-template-rows' && hasGsap) ScrollTrigger.refresh();
    });
  });

  /* ---------- Projects: preview card follows the cursor ---------- */
  if (finePointer && !reduce && preview) {
    let px = 0, py = 0, tx = 0, ty = 0, raf = null;
    const loop = () => {
      px += (tx - px) * 0.15;
      py += (ty - py) * 0.15;
      const x = Math.min(px + 24, innerWidth - preview.offsetWidth - 16);
      const y = Math.min(py + 24, innerHeight - preview.offsetHeight - 16);
      preview.style.translate = `${x}px ${y}px`;
      raf = (pOn || Math.abs(tx - px) > 0.5) ? requestAnimationFrame(loop) : null;
    };
    projects.forEach((p) => {
      const row = $('.proj__row', p);
      row.addEventListener('mouseenter', (e) => {
        if (p.classList.contains('is-open')) return;
        previewText.textContent = p.dataset.preview;
        tx = e.clientX; ty = e.clientY;
        if (!pOn) { px = tx; py = ty; }
        pOn = true;
        preview.classList.add('is-on');
        if (!raf) raf = requestAnimationFrame(loop);
      });
      row.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
      row.addEventListener('mouseleave', hidePreview);
    });
  }

  /* ---------- Custom cursor ---------- */
  if (finePointer && !reduce) {
    const cur = $('.cursor');
    let cx = -100, cy = -100, mx = -100, my = -100;
    addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; cur.classList.add('is-on'); }, { passive: true });
    document.addEventListener('mouseleave', () => cur.classList.remove('is-on'));
    document.addEventListener('mouseover', (e) => cur.classList.toggle('is-hover', !!e.target.closest('a, button')));
    (function tick() {
      cx += (mx - cx) * 0.2;
      cy += (my - cy) * 0.2;
      cur.style.translate = `${cx}px ${cy}px`;
      requestAnimationFrame(tick);
    })();
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduce) {
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.translate = `${x * 0.3}px ${y * 0.4}px`;
      });
      el.addEventListener('mouseleave', () => { el.style.translate = ''; });
    });
  }

  /* ---------- Hero dot field ---------- */
  const field = $('#field');
  if (field && field.getContext) {
    const ctx = field.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const dotCol = css.getPropertyValue('--line').trim() || '#BFC6CE';
    const hotCol = css.getPropertyValue('--signal').trim() || '#2F3CFF';
    const GAP = 28, R = 170;
    const m = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let w = 0, h = 0, pts = [], visible = true, raf = null;

    function draw() {
      m.x += (m.tx - m.x) * 0.12;
      m.y += (m.ty - m.y) * 0.12;
      ctx.clearRect(0, 0, w, h);
      const hot = [];
      ctx.fillStyle = dotCol;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 2) {
        const x = pts[i], y = pts[i + 1];
        const dx = x - m.x, dy = y - m.y;
        const d = Math.hypot(dx, dy);
        if (d < R) { hot.push(x, y, dx, dy, d || 1); continue; }
        ctx.moveTo(x + 1.1, y);
        ctx.arc(x, y, 1.1, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.fillStyle = hotCol;
      for (let i = 0; i < hot.length; i += 5) {
        const d = hot[i + 4];
        const k = 1 - d / R;
        const x = hot[i] + (hot[i + 2] / d) * k * 12;
        const y = hot[i + 1] + (hot[i + 3] / d) * k * 12;
        ctx.globalAlpha = 0.25 + k * 0.75;
        ctx.beginPath();
        ctx.arc(x, y, 1.1 + k * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = field.clientWidth; h = field.clientHeight;
      field.width = w * dpr; field.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      for (let y = GAP / 2; y < h; y += GAP) for (let x = GAP / 2; x < w; x += GAP) pts.push(x, y);
      draw();
    }
    function loop() { draw(); raf = visible ? requestAnimationFrame(loop) : null; }

    resize();
    addEventListener('resize', debounce(resize, 150));
    if (!reduce && finePointer) {
      addEventListener('mousemove', (e) => {
        const r = field.getBoundingClientRect();
        m.tx = e.clientX - r.left; m.ty = e.clientY - r.top;
        if (m.x < -9000) { m.x = m.tx; m.y = m.ty; }
      }, { passive: true });
      document.addEventListener('mouseleave', () => { m.tx = m.ty = m.x = m.y = -9999; });
      new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(loop);
      }).observe(field);
    }
  }

  /* ---------- Copy email ---------- */
  const copyBtn = $('#copyEmail');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('aryanpatil2903@gmail.com');
        copyBtn.textContent = 'Copied';
      } catch {
        copyBtn.textContent = "Couldn't copy. Use the email link.";
      }
      setTimeout(() => { copyBtn.textContent = 'Copy email'; }, 2200);
    });
  }

  /* ---------- Footer clock + year ---------- */
  const clock = $('#clock');
  const fmt = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
  const tickClock = () => { if (clock) clock.textContent = `${fmt.format(new Date())} IST`; };
  tickClock();
  setInterval(tickClock, 30000);
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
