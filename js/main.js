(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => Math.floor(n).toLocaleString('ru-RU').replace(/[ ,]/g, ' ');

  /* scroll progress + nav */
  const progress = $('#scrollProgress');
  const nav = $('#nav');
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    nav.classList.toggle('scrolled', h.scrollTop > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* trailer intro */
  const hero = $('.hero');
  const trailer = $('#trailer');
  const lines = $$('p', trailer);
  const finishTrailer = () => {
    trailer.classList.add('done');
    hero.classList.add('revealed');
  };
  if (reduced) {
    finishTrailer();
  } else {
    let i = 0;
    const step = () => {
      lines.forEach((l) => l.classList.remove('on'));
      if (i < lines.length) {
        lines[i].classList.add('on');
        i += 1;
        setTimeout(step, i === lines.length ? 2200 : 1700);
      } else {
        setTimeout(finishTrailer, 500);
      }
    };
    setTimeout(step, 400);
    // скролл или клик пропускают интро
    const skip = () => { if (!hero.classList.contains('revealed')) finishTrailer(); };
    window.addEventListener('scroll', skip, { once: true, passive: true });
    hero.addEventListener('click', skip, { once: true });
  }

  /* reveal on scroll */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  /* counters */
  const animate = (el, target, dur, suffix = '') => {
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      if (e.target.id === 'compare') animate($('#match'), 97, 2600, '%');
      else animate(e.target, Number(e.target.dataset.target), 1800);
      cio.unobserve(e.target);
    });
  }, { threshold: 0.5 });
  $$('.counter').forEach((el) => cio.observe(el));
  cio.observe($('#compare'));

  /* net worth keeps growing without its owner */
  const nw = $('#netWorth');
  const base = 47_300_000_000;
  const perSecond = 15_850;
  const t0 = performance.now();
  setInterval(() => {
    nw.textContent = '$' + fmt(base + ((performance.now() - t0) / 1000) * perSecond);
  }, 100);

  /* redacted text */
  $$('.redact').forEach((r) => {
    const toggle = () => r.classList.toggle('open');
    r.addEventListener('click', toggle);
    r.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });

  /* days since the yacht was found: night of 23–24 September, fifteen years before 2026 */
  const days = $('#days');
  if (days) {
    const gone = new Date(2011, 8, 24);
    days.textContent = fmt((Date.now() - gone) / 86400000);
  }

  /* lightbox */
  const lb = $('#lightbox');
  const lbImg = $('img', lb);
  const lbCap = $('.lb-caption', lb);
  const open = (src, cap) => {
    lbImg.src = src;
    lbCap.textContent = cap || '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; };
  $$('.asset, .filmstrip figure, .evidence-photo, .bio-photo').forEach((f) => f.addEventListener('click', () => open($('img', f).src, $('figcaption', f).textContent)));
  $$('.paper').forEach((p) => p.addEventListener('click', () => open($('img', p).src, $('h3', p).textContent + ' — ' + $('.caption', p).textContent)));
  $$('.sight').forEach((s) => $('.sight-photo', s).addEventListener('click', () => open($('img', s).src, $('h3', s).textContent)));
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb-close')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) close(); });
})();
