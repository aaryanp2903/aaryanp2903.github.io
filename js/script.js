(() => {
  'use strict';

  /* ================= Helpers ================= */
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const ease = (k) => k * k * (3 - 2 * k);
  const TAU = Math.PI * 2;

  const css = getComputedStyle(root);
  const C = {};
  ['paper', 'ink', 'tomato', 'cobalt', 'mint', 'sun', 'pink'].forEach((k) => { C[k] = css.getPropertyValue('--' + k).trim(); });
  const refresh = debounce(() => { if (hasGsap) ScrollTrigger.refresh(); }, 120);

  /* ================= Smooth scroll ================= */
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
  }

  // scroll velocity (used by the marquee)
  let vel = 0, dir = 1, lastScroll = scrollY;
  if (lenis) {
    lenis.on('scroll', (e) => { vel = e.velocity; if (e.direction) dir = e.direction; });
  } else {
    addEventListener('scroll', () => {
      const y = scrollY; vel = y - lastScroll; if (vel) dir = Math.sign(vel); lastScroll = y;
    }, { passive: true });
  }

  /* ================= Menu ================= */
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

  /* ================= Anchor links ================= */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(target, { duration: 1.4 });
      else if (target === 0) scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ================= Section colours + active link ================= */
  const navLinks = $$('.nav__links a');
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      body.style.setProperty('--bg', en.target.dataset.bg);
      body.style.setProperty('--fg', en.target.dataset.fg);
      navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  $$('[data-bg]').forEach((s) => sectionIO.observe(s));

  /* ================= Hero: particle name ================= */
  const heroCanvas = $('#heroCanvas');
  const hint = $('#heroHint');
  if (hint && !finePointer) hint.textContent = 'Tap the letters to scatter them.';

  if (heroCanvas && heroCanvas.getContext) {
    const ctx = heroCanvas.getContext('2d');
    const palette = [C.tomato, C.cobalt, C.mint, C.sun, C.pink];
    const R = 110;
    const m = { x: -1e4, y: -1e4 };
    let w = 0, h = 0, parts = [], groups = [], raf = null, visible = true, builtW = 0, builtH = 0;

    function build() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = heroCanvas.clientWidth; h = heroCanvas.clientHeight;
      builtW = w; builtH = h;
      heroCanvas.width = Math.round(w * dpr);
      heroCanvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = w; off.height = h;
      const o = off.getContext('2d');
      const lines = ['ARYAN', 'PATIL'];
      let size = 100;
      o.font = `900 ${size}px Unbounded, sans-serif`;
      const mw = Math.max(...lines.map((l) => o.measureText(l).width));
      size = Math.min((size * w * 0.88) / mw, h * 0.3);
      o.font = `900 ${size}px Unbounded, sans-serif`;
      o.textAlign = 'center';
      o.textBaseline = 'middle';
      o.fillStyle = '#000';
      const lh = size * 0.95;
      const cy = h * 0.42;
      o.fillText(lines[0], w / 2, cy - lh / 2);
      o.fillText(lines[1], w / 2, cy + lh / 2);

      const data = o.getImageData(0, 0, w, h).data;
      const step = Math.max(4, Math.round(size / 20));
      parts = [];
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          if (data[(y * w + x) * 4 + 3] > 128) {
            const colored = Math.random() < 0.28;
            parts.push({
              hx: x, hy: y,
              x: reduce ? x : Math.random() * w,
              y: reduce ? y : Math.random() * h,
              vx: 0, vy: 0,
              c: colored ? palette[(Math.random() * palette.length) | 0] : C.ink,
              sq: Math.random() < 0.35,
              r: step * (colored ? 0.5 : 0.38),
            });
          }
        }
      }
      const map = new Map();
      parts.forEach((p) => { if (!map.has(p.c)) map.set(p.c, []); map.get(p.c).push(p); });
      groups = [...map];
    }

    function paint() {
      ctx.clearRect(0, 0, w, h);
      for (const [col, arr] of groups) {
        ctx.fillStyle = col;
        ctx.beginPath();
        for (const p of arr) {
          if (p.sq) ctx.rect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
          else { ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, TAU); }
        }
        ctx.fill();
      }
    }

    function frame() {
      for (const p of parts) {
        const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 5;
          p.vx += (dx / d) * f; p.vy += (dy / d) * f;
        }
        p.vx += (p.hx - p.x) * 0.04;
        p.vy += (p.hy - p.y) * 0.04;
        p.vx *= 0.85; p.vy *= 0.85;
        p.x += p.vx; p.y += p.vy;
      }
      paint();
      raf = visible ? requestAnimationFrame(frame) : null;
    }

    function scatter() {
      parts.forEach((p) => {
        const a = Math.random() * TAU, s = 10 + Math.random() * 32;
        p.vx += Math.cos(a) * s; p.vy += Math.sin(a) * s;
      });
    }

    const fontReady = document.fonts
      ? Promise.race([document.fonts.load('900 100px Unbounded'), new Promise((r) => setTimeout(r, 2500))])
      : Promise.resolve();

    fontReady.then(() => {
      build();
      root.classList.add('has-particles');
      if (reduce) { paint(); return; }
      heroCanvas.addEventListener('pointermove', (e) => {
        const r = heroCanvas.getBoundingClientRect();
        m.x = e.clientX - r.left; m.y = e.clientY - r.top;
      });
      heroCanvas.addEventListener('pointerleave', () => { m.x = m.y = -1e4; });
      heroCanvas.addEventListener('click', scatter);
      new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      }).observe(heroCanvas);
    });

    addEventListener('resize', debounce(() => {
      if (!root.classList.contains('has-particles')) return;
      if (Math.abs(heroCanvas.clientWidth - builtW) > 40 || Math.abs(heroCanvas.clientHeight - builtH) > 120) {
        build();
        if (reduce) paint();
      }
    }, 200));
  }

  /* ================= Marquee (reacts to scroll speed) ================= */
  const mq = $('.marquee__track');
if (mq && !reduce) {
  let x = 0, skew = 0, on = true, raf = null;
  const tick = () => {
    const half = mq.scrollWidth / 2;
    x -= (0.7 + Math.min(Math.abs(vel), 60) * 0.12) * dir;
    if (x <= -half) x += half;
    if (x > 0) x -= half;
    skew += (clamp(vel * 0.4, -10, 10) - skew) * 0.1;
    vel *= 0.92;
    mq.style.transform = `translate3d(${x}px,0,0) skewX(${-skew}deg)`;
    raf = on ? requestAnimationFrame(tick) : null;
  };
  new IntersectionObserver(([en]) => {
    on = en.isIntersecting;
    if (on && !raf) raf = requestAnimationFrame(tick);
  }).observe(mq);
}

   /* ================= Work: horizontal gallery on desktop ================= */
  if (hasGsap) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      root.classList.add('has-hscroll');
      const track = $('.work__track');
      const pin = $('.work__pin');
      const bar = $('.work__bar span');
      const dist = () => track.scrollWidth - innerWidth;
      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin, start: 'top top', end: () => '+=' + dist(),
          pin: true, scrub: 0.8, invalidateOnRefresh: true,
          onUpdate: (s) => { if (bar) bar.style.transform = `scaleX(${s.progress})`; },
        },
      });
      const onFocus = (e) => {
        const card = e.target.closest('.card, .work__end');
        if (!card) return;
        const st = tween.scrollTrigger;
        const x = clamp(card.offsetLeft - innerWidth * 0.12, 0, dist());
        const y = st.start + (x / dist()) * (st.end - st.start);
        if (lenis) lenis.scrollTo(y, { immediate: true }); else scrollTo(0, y);
      };
      track.addEventListener('focusin', onFocus);
      return () => {
        track.removeEventListener('focusin', onFocus);
        root.classList.remove('has-hscroll');
      };
    });
  }

  /* ================= Generative project art ================= */
  const HAND_A = [[.5,.92],[.38,.85],[.29,.75],[.23,.66],[.18,.58],[.40,.55],[.38,.40],[.37,.30],[.36,.21],[.50,.53],[.50,.36],[.50,.25],[.50,.15],[.60,.55],[.62,.40],[.63,.31],[.64,.23],[.69,.60],[.73,.49],[.75,.42],[.77,.35]];
  const HAND_B = [[.5,.92],[.40,.84],[.36,.75],[.42,.68],[.48,.66],[.42,.55],[.36,.40],[.32,.30],[.28,.21],[.50,.53],[.54,.37],[.57,.27],[.60,.17],[.60,.56],[.63,.47],[.60,.55],[.57,.60],[.68,.61],[.71,.53],[.68,.59],[.65,.63]];
  const BONES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];

  const ARTS = {
    /* StockBot: live candlesticks + two comparison lines */
    stock: {
      init(w, h) {
        const step = 10, n = Math.ceil(w / step) + 3;
        const mk = (base) => { let v = h * base; return Array.from({ length: n }, () => (v = clamp(v + (Math.random() - .5) * h * .05, h * .15, h * .85))); };
        return { step, s: [mk(.5), mk(.32), mk(.68)], off: 0, last: null };
      },
      draw(ctx, w, h, t, st) {
        if (st.last === null) st.last = t;
        const dt = Math.min(.05, t - st.last); st.last = t;
        st.off += dt * 36;
        while (st.off >= st.step) {
          st.off -= st.step;
          st.s.forEach((a) => { a.shift(); a.push(clamp(a[a.length - 1] + (Math.random() - .5) * h * .06, h * .15, h * .85)); });
        }
        ctx.fillStyle = C.cobalt; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1; ctx.beginPath();
        for (let x = 0; x < w; x += 40) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, h); }
        for (let y = 0; y < h; y += 40) { ctx.moveTo(0, y + .5); ctx.lineTo(w, y + .5); }
        ctx.stroke();
        const [a, b, c] = st.s;
        [[b, C.pink], [c, C.mint]].forEach(([arr, col]) => {
          ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath();
          arr.forEach((v, i) => { const x = i * st.step - st.off; i ? ctx.lineTo(x, v) : ctx.moveTo(x, v); });
          ctx.stroke();
        });
        for (let i = 1; i < a.length; i++) {
          const x = i * st.step - st.off, o = a[i - 1], cl = a[i];
          const col = cl < o ? C.sun : C.paper;
          ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x, Math.min(o, cl) - 6); ctx.lineTo(x, Math.max(o, cl) + 6); ctx.stroke();
          ctx.fillRect(x - 3, Math.min(o, cl), 6, Math.max(2, Math.abs(cl - o)));
        }
      },
    },

    /* SignTalkAI: hand landmarks morphing between two signs */
    hand: {
      init() { return {}; },
      draw(ctx, w, h, t) {
        ctx.fillStyle = C.mint; ctx.fillRect(0, 0, w, h);
        const s = Math.min(w, h) * .9, ox = (w - s) / 2, oy = (h - s) / 2 + s * .03;
        const k = ease((Math.sin(t * 1.1) + 1) / 2);
        const P = HAND_A.map((p, i) => {
          const q = HAND_B[i];
          return [ox + (p[0] + (q[0] - p[0]) * k) * s + Math.sin(t * 2 + i) * 2,
                  oy + (p[1] + (q[1] - p[1]) * k) * s + Math.cos(t * 1.7 + i) * 2];
        });
        const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
        const bx = Math.min(...xs) - 22, by = Math.min(...ys) - 22;
        const bw = Math.max(...xs) - bx + 22, bh = Math.max(...ys) - by + 22;
        ctx.setLineDash([8, 6]); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, bw, bh); ctx.setLineDash([]);
        ctx.fillStyle = C.ink; ctx.fillRect(bx, by - 32, 56, 32);
        ctx.fillStyle = C.mint; ctx.font = '800 18px Unbounded, sans-serif'; ctx.textBaseline = 'middle';
        ctx.fillText(k < .5 ? '5' : 'V', bx + 20, by - 15);
        const scan = oy + ((t * .35) % 1) * s;
        ctx.strokeStyle = 'rgba(22,18,43,.25)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, scan); ctx.lineTo(w, scan); ctx.stroke();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath();
        BONES.forEach(([i, j]) => { ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); });
        ctx.stroke();
        P.forEach((p, i) => {
          const tip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
          ctx.beginPath(); ctx.arc(p[0], p[1], tip ? 7.5 : 5.5, 0, TAU);
          ctx.fillStyle = tip ? C.tomato : C.paper; ctx.fill();
          ctx.lineWidth = 2; ctx.stroke();
        });
      },
    },

    /* MedLLM: heartbeat line */
    ecg: {
      init() { return {}; },
      draw(ctx, w, h, t) {
        ctx.fillStyle = C.tomato; ctx.fillRect(0, 0, w, h);
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(22,18,43,.08)'; ctx.beginPath();
        for (let x = 0; x < w; x += 16) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, h); }
        for (let y = 0; y < h; y += 16) { ctx.moveTo(0, y + .5); ctx.lineTo(w, y + .5); }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(22,18,43,.18)'; ctx.beginPath();
        for (let x = 0; x < w; x += 80) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, h); }
        for (let y = 0; y < h; y += 80) { ctx.moveTo(0, y + .5); ctx.lineTo(w, y + .5); }
        ctx.stroke();
        const g = (p, mu, s, a) => a * Math.exp(-(((p - mu) / s) ** 2));
        const beat = (p) => g(p, .15, .03, .12) + g(p, .30, .008, -.15) + g(p, .33, .01, 1) + g(p, .36, .01, -.3) + g(p, .58, .05, .28);
        const beatW = Math.max(220, w * .45), y0 = h * .68, amp = h * .3;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const v = x / beatW - t * .9;
          const p = ((v % 1) + 1) % 1;
          const y = y0 - beat(p) * amp;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = C.ink; ctx.textBaseline = 'alphabetic';
        ctx.font = `800 ${Math.round(Math.min(w, h) * .16)}px Unbounded, sans-serif`;
        ctx.fillText('3B', 24, Math.min(w, h) * .22);
        ctx.font = `600 ${Math.round(Math.min(w, h) * .045)}px Geist, sans-serif`;
        ctx.fillText('4-bit, under 4 GB', 28, Math.min(w, h) * .22 + Math.min(w, h) * .07);
      },
    },

    /* Spam Classifier: envelopes sorted into inbox and spam */
    spam: {
      init() { return { items: [], acc: 0, last: null }; },
      draw(ctx, w, h, t, st) {
        if (st.last === null) st.last = t;
        const dt = Math.min(.05, t - st.last); st.last = t;
        st.acc += dt;
        while (st.acc > .18) {
          st.acc -= .18;
          if (st.items.length < 120) st.items.push({ x: w * (.3 + Math.random() * .4), y: -20, vx: 0, vy: h * (.25 + Math.random() * .15), spam: Math.random() < .3, sorted: false, rot: (Math.random() - .5) * .5 });
        }
        const line = h * .45;
        st.items.forEach((it) => {
          it.y += it.vy * dt; it.x += it.vx * dt;
          if (!it.sorted && it.y > line) { it.sorted = true; it.vx = (it.spam ? 1 : -1) * w * (.25 + Math.random() * .15); }
        });
        st.items = st.items.filter((it) => it.y < h + 30 && it.x > -40 && it.x < w + 40);

        ctx.fillStyle = C.sun; ctx.fillRect(0, 0, w, h);
        ctx.setLineDash([10, 8]); ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(w * .12, line); ctx.lineTo(w * .88, line); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.ink; ctx.font = '600 14px Geist, sans-serif'; ctx.textBaseline = 'bottom';
        ctx.fillText('classifier', w * .12, line - 8);
        ctx.font = '800 18px Unbounded, sans-serif';
        ctx.fillText('inbox', 24, h - 20);
        const sw = ctx.measureText('spam').width;
        ctx.fillText('spam', w - 24 - sw, h - 20);
        st.items.forEach((it) => {
          ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot);
          ctx.fillStyle = it.sorted && it.spam ? C.tomato : C.paper;
          ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
          ctx.fillRect(-14, -10, 28, 20); ctx.strokeRect(-14, -10, 28, 20);
          ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(0, 2); ctx.lineTo(14, -10); ctx.stroke();
          ctx.restore();
        });
      },
    },

    /* Marks Predictor: regression line fitting itself */
    reg: {
      init() { return { gen: -1, pts: [], a: 0, b: 0, mean: 0 }; },
      draw(ctx, w, h, t, st) {
        const period = 7, cyc = Math.floor(t / period), p = (t % period) / period;
        if (cyc !== st.gen) {
          st.gen = cyc;
          st.b = .35 + Math.random() * .5; st.a = .08 + Math.random() * .15;
          st.pts = Array.from({ length: 42 }, () => { const x = Math.random(); return [x, clamp(st.a + st.b * x + (Math.random() - .5) * .25, .03, .97)]; });
          st.mean = st.pts.reduce((s, q) => s + q[1], 0) / st.pts.length;
        }
        const m = Math.min(w, h) * .12;
        const X = (x) => m + x * (w - 2 * m), Y = (y) => h - m - y * (h - 2 * m);
        ctx.fillStyle = C.pink; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(m, m * .6); ctx.lineTo(m, h - m); ctx.lineTo(w - m * .6, h - m); ctx.stroke();
        const shown = Math.floor(clamp(p / .35, 0, 1) * st.pts.length);
        const k = ease(clamp((p - .35) / .3, 0, 1));
        const ly = (x) => st.mean + (st.a + st.b * x - st.mean) * k;
        if (k > 0) {
          ctx.strokeStyle = 'rgba(46,59,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
          st.pts.forEach(([x, y]) => { ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(x), Y(ly(x))); });
          ctx.stroke();
          ctx.strokeStyle = C.cobalt; ctx.lineWidth = 4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(X(0), Y(ly(0))); ctx.lineTo(X(1), Y(ly(1))); ctx.stroke();
        }
        ctx.fillStyle = C.ink;
        for (let i = 0; i < shown; i++) {
          const [x, y] = st.pts[i];
          ctx.beginPath(); ctx.arc(X(x), Y(y), 4.5, 0, TAU); ctx.fill();
        }
      },
    },
  };

  function mountArt(canvas, art) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, st = null, visible = false, raf = null;
    const t0 = performance.now();
    function size() {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st = art.init(w, h);
      art.draw(ctx, w, h, reduce ? 2.2 : (performance.now() - t0) / 1000, st);
    }
    function loop(now) {
      if (st) art.draw(ctx, w, h, (now - t0) / 1000, st);
      raf = visible ? requestAnimationFrame(loop) : null;
    }
    size();
    new ResizeObserver(debounce(size, 120)).observe(canvas);
    if (!reduce) {
      new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(loop);
      }).observe(canvas);
    }
  }
  const startArts = () => $$('canvas[data-art]').forEach((c) => { const a = ARTS[c.dataset.art]; if (a) mountArt(c, a); });
  if (document.fonts) document.fonts.ready.then(startArts); else startArts();

  /* ================= Toolbox: draggable chips ================= */
  const box = $('#toolbox');
  if (box) {
    const chips = $$('.chip', box);
    let free = false, z = 10;
    const randRot = () => (Math.random() * 16 - 8).toFixed(1) + 'deg';

    function layout() {
      free = box.clientWidth >= 700;
      box.classList.toggle('is-free', free);
      if (!free) {
        chips.forEach((c) => { c.style.left = ''; c.style.top = ''; c.style.setProperty('--r', '0deg'); });
        return;
      }
      const W = box.clientWidth, H = box.clientHeight, placed = [];
      chips.forEach((c) => {
        const cw = c.offsetWidth, ch = c.offsetHeight;
        let x, y, tries = 0;
        do {
          x = 16 + Math.random() * (W - cw - 32);
          y = 16 + Math.random() * (H - ch - 32);
          tries++;
        } while (tries < 80 && placed.some((p) => x < p.x + p.w + 8 && x + cw + 8 > p.x && y < p.y + p.h + 8 && y + ch + 8 > p.y));
        placed.push({ x, y, w: cw, h: ch });
        c.style.left = x + 'px'; c.style.top = y + 'px';
        c.style.setProperty('--r', randRot());
      });
    }

    chips.forEach((c) => {
      c.addEventListener('pointerdown', (e) => {
        if (!free) return;
        e.preventDefault();
        c.setPointerCapture(e.pointerId);
        const r = box.getBoundingClientRect();
        const sx = e.clientX - r.left - c.offsetLeft;
        const sy = e.clientY - r.top - c.offsetTop;
        c.classList.add('is-drag');
        c.style.zIndex = ++z;
        const move = (ev) => {
          c.style.left = clamp(ev.clientX - r.left - sx, 0, box.clientWidth - c.offsetWidth) + 'px';
          c.style.top = clamp(ev.clientY - r.top - sy, 0, box.clientHeight - c.offsetHeight) + 'px';
        };
        const up = () => {
          c.classList.remove('is-drag');
          c.style.setProperty('--r', randRot());
          c.removeEventListener('pointermove', move);
          c.removeEventListener('pointerup', up);
          c.removeEventListener('pointercancel', up);
        };
        c.addEventListener('pointermove', move);
        c.addEventListener('pointerup', up);
        c.addEventListener('pointercancel', up);
      });
    });

    const shuffle = $('#shuffle');
    if (shuffle) shuffle.addEventListener('click', () => { if (free) layout(); else chips.sort(() => Math.random() - .5).forEach((c) => box.appendChild(c)); });
    const doLayout = () => { layout(); refresh(); };
    if (document.fonts) document.fonts.ready.then(doLayout); else doLayout();
    addEventListener('resize', debounce(doLayout, 200));
  }

  /* ================= Contact title: bouncy letters ================= */
  const ct = $('#contactTitle');
  if (ct) {
    const text = ct.textContent;
    ct.setAttribute('aria-label', text);
    ct.textContent = '';
    [...text].forEach((ch) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch === ' ' ? '\u00A0' : ch;
      ct.appendChild(s);
    });
  }

  /* ================= Cursor ================= */
  if (finePointer && !reduce) {
    const cur = $('.cursor');
    const label = $('.cursor__label');
    let cx = -100, cy = -100, mx = -100, my = -100;
    addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; cur.classList.add('is-on'); }, { passive: true });
    document.addEventListener('mouseleave', () => cur.classList.remove('is-on'));
    document.addEventListener('mouseover', (e) => {
      const lab = e.target.closest('[data-cursor]');
      if (lab) {
        label.textContent = lab.dataset.cursor;
        cur.classList.add('has-label');
        cur.classList.remove('is-hover');
      } else {
        cur.classList.remove('has-label');
        cur.classList.toggle('is-hover', !!e.target.closest('a, button'));
      }
    });
    (function tick() {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.translate = `${cx}px ${cy}px`;
      requestAnimationFrame(tick);
    })();

    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - (r.left + r.width / 2)) * 0.3}px ${(e.clientY - (r.top + r.height / 2)) * 0.4}px`;
      });
      el.addEventListener('mouseleave', () => { el.style.translate = ''; });
    });
  }

  /* ================= Copy email, clock, year ================= */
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
  const clock = $('#clock');
  const fmt = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
  const tickClock = () => { if (clock) clock.textContent = `${fmt.format(new Date())} IST`; };
  tickClock();
  setInterval(tickClock, 30000);
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  if (document.fonts) document.fonts.ready.then(refresh);
})();
