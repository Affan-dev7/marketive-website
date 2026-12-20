// Marketive site behaviour. Plain JS, no libraries.
(function () {
  const cfg = window.MARKETIVE || {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Contact links from config.js (never hardcode a number here) ----
  const digits = String(cfg.whatsapp || '').replace(/\D/g, '');
  const ctaHref = digits
    ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(cfg.whatsappMessage || '')
    : cfg.email ? 'mailto:' + cfg.email : '#contact';
  document.querySelectorAll('[data-cta]').forEach((link) => {
    link.href = ctaHref;
    if (digits) { link.target = '_blank'; link.rel = 'noopener'; }
  });
  // Without a WhatsApp number the big button must not promise WhatsApp
  if (!digits) {
    document.querySelectorAll('.cta [data-cta]').forEach((b) => { b.textContent = cfg.email ? 'Email us' : 'Get your first ad free'; });
    const float = document.querySelector('.float');
    if (float && !cfg.email) float.hidden = true;
  }
  if (cfg.email && digits) {
    const line = document.querySelector('[data-email-line]');
    const a = document.querySelector('[data-email]');
    if (line && a) { a.href = 'mailto:' + cfg.email; a.textContent = cfg.email; line.hidden = false; }
  }
  if (!digits && !cfg.email) {
    const missing = document.querySelector('[data-missing]');
    if (missing) missing.hidden = false;
  }
  const ig = document.querySelector('[data-instagram]');
  if (ig && cfg.instagram) { ig.href = cfg.instagram; ig.hidden = false; }
  const city = document.querySelector('[data-city]');
  if (city && cfg.city) city.textContent = cfg.city + '.';

  // ---- Portfolio from config.js ----
  const grid = document.querySelector('[data-portfolio]');
  const empty = document.querySelector('[data-portfolio-empty]');
  const items = Array.isArray(cfg.portfolio) ? cfg.portfolio.filter((x) => x && x.file) : [];
  if (grid) {
    if (!items.length) { if (empty) empty.hidden = false; grid.hidden = true; }
    items.forEach((item) => {
      const fig = document.createElement('figure');
      fig.className = 'portfolio__item';
      const video = document.createElement('video');
      video.src = item.file; video.muted = true; video.loop = true; video.playsInline = true;
      video.preload = 'metadata'; video.setAttribute('aria-label', item.title || 'Ad');
      // play on hover (desktop) or tap (phone); tapping again shows controls with sound
      fig.addEventListener('mouseenter', () => video.play().catch(() => {}));
      fig.addEventListener('mouseleave', () => { if (!video.controls) video.pause(); });
      video.addEventListener('click', () => { video.controls = true; video.muted = false; video.play().catch(() => {}); });
      const cap = document.createElement('figcaption');
      const tag = document.createElement('span'); tag.className = 'mono'; tag.textContent = (item.label || 'Sample') + (item.product ? ' · ' + item.product : '');
      const h = document.createElement('h3'); h.textContent = item.title || '';
      cap.append(tag, h);
      fig.append(video, cap);
      grid.append(fig);
    });
  }

  // ---- Mobile menu ----
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  if (menu && nav) {
    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('menu-open', open);
    };
    menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  // ---- The five beats of an ad (timeline tabs + the phone in the hero) ----
  const beats = [
    { title: 'Hook', caption: 'Your skin feels tight by noon?',
      text: 'The first two seconds decide if anyone watches the rest. We open with a question, a close-up or a movement your customer recognises, never a logo.' },
    { title: 'Problem', caption: 'Dry again by lunchtime?',
      text: 'We name the problem the way your customer would say it. If they nod here, they keep watching.' },
    { title: 'Product', caption: 'Meet your new barrier cream.',
      text: 'Your real product, shown up close and in use. This is the longest part, because it is the reason the ad exists.' },
    { title: 'Proof', caption: 'Your real reviews go here.',
      text: 'Only proof you can back up: your real reviews, numbers or a demo. We never invent reviews or results.' },
    { title: 'Ask', caption: 'Tap Shop Now. Free delivery.',
      text: 'One clear action with a reason to do it today. Ads without a clear ask get views and no sales.' }
  ];
  // Note for Affan: the phone captions are an example of a skincare ad, not a real brand's claims.

  const tabs = Array.from(document.querySelectorAll('.timeline [data-beat]'));
  const beatTitle = document.querySelector('.beat__title');
  const beatText = document.querySelector('.beat__text');
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    const i = Number(tab.dataset.beat);
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    beatTitle.textContent = beats[i].title;
    beatText.textContent = beats[i].text;
  }));

  // Phone "plays" a 15 s ad on loop: progress bar, time and caption follow the beats
  const bar = document.querySelector('.phone__bar span');
  const time = document.querySelector('.phone__time');
  const caption = document.querySelector('.phone__caption');
  const beatLabel = document.querySelector('.phone__beat');
  const edges = [0, 2, 5, 10, 13, 15];
  if (bar && !reduceMotion) {
    const start = performance.now();
    let last = -1;
    const tick = (now) => {
      const t = ((now - start) / 1000) % 15;
      bar.style.width = (t / 15 * 100) + '%';
      time.textContent = '0:' + String(Math.floor(t)).padStart(2, '0') + ' / 0:15';
      const i = edges.findIndex((e, k) => t >= e && t < edges[k + 1]);
      if (i !== last && i >= 0) {
        last = i;
        caption.textContent = beats[i].caption;
        beatLabel.textContent = beats[i].title.toUpperCase();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ---- Scroll progress, back to top, reveal ----
  const progress = document.querySelector('.progress span');
  const toTop = document.querySelector('.totop');
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    if (progress) progress.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + '%';
    if (toTop) toTop.hidden = h.scrollTop < 900;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  if ('IntersectionObserver' in window && !reduceMotion) {
    const items = document.querySelectorAll('.section h2, .band h2, .rows li, .steps li, .work__item, .faq details, .beat');
    items.forEach((el) => el.classList.add('reveal'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach((el) => io.observe(el));
  }
})();
