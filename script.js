/**
 * Anandu EP · Portfolio
 * Libraries: GSAP + ScrollTrigger (animation), Lenis (smooth scroll), Lucide (icons)
 */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const hasGSAP = typeof window.gsap !== 'undefined';

document.documentElement.classList.add('js');
if (!hasGSAP) document.documentElement.classList.remove('js'); // show content if CDN fails

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();
  document.getElementById('year').textContent = new Date().getFullYear();

  const lenis = initSmoothScroll();
  initTheme();
  initNav(lenis);
  initFilters();
  initCertModal(lenis);
  initContactForm();
  if (isFinePointer && !prefersReducedMotion) {
    initCursor();
    initMagnetic();
  }

  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    runIntro().then(() => initScrollAnimations());
  } else {
    document.querySelector('.loader')?.remove();
  }
});

/* ---------- Smooth scroll (Lenis) ---------- */
function initSmoothScroll() {
  if (prefersReducedMotion || typeof window.Lenis === 'undefined') return null;
  const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });

  if (hasGSAP) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // Anchor links go through Lenis
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -70 });
    });
  });
  return lenis;
}

/* ---------- Theme ---------- */
function initTheme() {
  const btn = document.getElementById('theme-toggle');
  btn.addEventListener('click', () => {
    const light = document.documentElement.getAttribute('data-theme') === 'light';
    if (light) document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('portfolio-theme', light ? 'dark' : 'light');
  });
}

/* ---------- Nav: hide on scroll down, mobile menu, active link ---------- */
function initNav(lenis) {
  const nav = document.querySelector('.nav');
  const menuBtn = document.getElementById('menu-btn');
  const links = document.querySelectorAll('.nav-links a');
  let lastY = window.scrollY;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    if (!nav.classList.contains('menu-open')) nav.classList.toggle('is-hidden', y > lastY && y > 300);
    lastY = y;
  }, { passive: true });

  const setMenu = (open) => {
    nav.classList.toggle('menu-open', open);
    nav.classList.remove('is-hidden');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuBtn.innerHTML = `<i data-lucide="${open ? 'x' : 'menu'}"></i>`;
    if (window.lucide) lucide.createIcons();
    if (lenis) open ? lenis.stop() : lenis.start();
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('menu-open')));
  links.forEach((l) => l.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('menu-open')) setMenu(false); });

  // Active section highlight
  const sections = [...links].map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));
}

/* ---------- Intro / preloader ---------- */
function runIntro() {
  const loader = document.querySelector('.loader');
  if (!loader || prefersReducedMotion) {
    loader?.remove();
    return Promise.resolve();
  }
  document.body.classList.add('is-loading');

  return new Promise((resolve) => {
    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => { loader.remove(); document.body.classList.remove('is-loading'); resolve(); },
    });
    tl.to('.loader-word span', { y: 0, duration: 0.9, stagger: 0.05 })
      .to('.loader-bar i', { scaleX: 1, duration: 0.8, ease: 'power2.inOut' }, '-=0.5')
      .to('.loader-word span', { y: '-110%', duration: 0.6, stagger: 0.03, ease: 'expo.in' })
      .to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.2')
      .from('.hero-title .word', { yPercent: 110, duration: 1.2, stagger: 0.09 }, '-=0.45')
      .from('.hero-eyebrow', { opacity: 0, y: -16, duration: 0.8 }, '<0.2')
      .from('.nav', { opacity: 0, duration: 0.8, clearProps: 'opacity' }, '<')
      .from('.hero-portrait-frame', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' }, '<-0.3')
      .from('.hero-portrait-frame img', { scale: 1.3, duration: 1.6 }, '<')
      .from('.hero-portrait-tag', { opacity: 0, x: -20, duration: 0.8 }, '-=0.6')
      .from('.hero-bottom > *', { opacity: 0, y: 30, duration: 0.9, stagger: 0.08 }, '<0.1')
      .from('.marquee', { opacity: 0, duration: 1 }, '<0.2');
  });
}

/* ---------- Scroll animations ---------- */
function initScrollAnimations() {
  if (prefersReducedMotion) {
    gsap.set('.reveal', { opacity: 1, y: 0 });
    countUp(true);
    return;
  }

  // Generic fade-up
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
  });

  // Big section titles: slide up from a mask
  document.querySelectorAll('.reveal-text').forEach((el) => {
    const html = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = html.map((part) => `<span class="split-line"><span>${part}</span></span>`).join('');
    gsap.from(el.querySelectorAll('.split-line > span'), {
      yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // About paragraph: words light up as you scroll
  document.querySelectorAll('.reveal-words').forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
    gsap.to(el.querySelectorAll('.w'), {
      opacity: 1, stagger: 0.05, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
  });

  // Parallax on project screenshots
  document.querySelectorAll('.work-media img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -4 }, {
      yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: img.closest('.work-card'), start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Hero title drifts and fades as you leave
  gsap.to('.hero-title', {
    yPercent: -18, opacity: 0.25, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  // Portrait drifts slower than the page
  gsap.to('.hero-portrait', {
    yPercent: 12, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  // Marquee speeds up / reverses with scroll direction
  const track = document.querySelector('.marquee-track');
  if (track) {
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300);
        gsap.to(track, { skewX: -v, duration: 0.4, overwrite: true, onComplete: () => gsap.to(track, { skewX: 0, duration: 0.6 }) });
      },
    });
  }

  countUp(false);
}

function countUp(instant) {
  document.querySelectorAll('.stat-num').forEach((el) => {
    const end = +el.dataset.count;
    if (instant) { el.textContent = end; return; }
    const obj = { v: 0 };
    gsap.to(obj, {
      v: end, duration: 1.8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => { el.textContent = Math.round(obj.v); },
    });
  });
}

/* ---------- Archive filters ---------- */
function initFilters() {
  const buttons = document.querySelectorAll('.filter');
  const rows = document.querySelectorAll('.archive-list .row');

  buttons.forEach((btn) => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    buttons.forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    const shown = [];
    rows.forEach((row) => {
      const match = f === 'all' || row.dataset.cat === f;
      row.classList.toggle('is-hidden', !match);
      if (match) shown.push(row);
    });
    if (hasGSAP && !prefersReducedMotion) {
      gsap.fromTo(shown, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.04, ease: 'power3.out' });
    }
    if (hasGSAP) ScrollTrigger.refresh();
  }));
}

/* ---------- Certificate modal ---------- */
function initCertModal(lenis) {
  const modal = document.getElementById('cert-modal');
  const img = document.getElementById('cert-modal-img');
  const title = document.getElementById('cert-modal-title');
  const org = document.getElementById('cert-modal-org');
  let lastFocus = null;

  const open = (btn) => {
    lastFocus = btn;
    img.src = btn.dataset.img;
    img.alt = `${btn.dataset.title} certificate`;
    title.textContent = btn.dataset.title;
    org.textContent = btn.dataset.org;
    modal.hidden = false;
    lenis?.stop();
    if (hasGSAP && !prefersReducedMotion) {
      gsap.fromTo('.modal-backdrop', { opacity: 0 }, { opacity: 1, duration: 0.3 });
      gsap.fromTo('.modal-panel', { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'expo.out' });
    }
    modal.querySelector('.modal-close').focus();
  };
  const close = () => {
    modal.hidden = true;
    img.src = '';
    lenis?.start();
    lastFocus?.focus();
  };

  document.querySelectorAll('.cert').forEach((btn) => btn.addEventListener('click', () => open(btn)));
  modal.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });
}

/* ---------- Contact form → opens the visitor's email app ---------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const note = document.getElementById('form-note');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('input, textarea').forEach((field) => {
      const valid = field.value.trim() !== '' && field.checkValidity();
      field.closest('.field').classList.toggle('invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { note.textContent = 'Please fill in every field with a valid email.'; return; }

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:ananduep93@gmail.com?subject=${subject}&body=${body}`;
    note.textContent = 'Opening your email app… if nothing happens, email ananduep93@gmail.com directly.';
  });
}

/* ---------- Custom cursor ---------- */
function initCursor() {
  const cursor = document.querySelector('.cursor');
  const label = cursor.querySelector('.cursor-label');
  if (!hasGSAP) { cursor.remove(); return; }

  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
  window.addEventListener('mousemove', (e) => {
    cursor.style.opacity = 1;
    xTo(e.clientX); yTo(e.clientY);
  });
  document.addEventListener('mouseleave', () => { cursor.style.opacity = 0; });

  document.querySelectorAll('[data-cursor]').forEach((el) => {
    el.addEventListener('mouseenter', () => { label.textContent = el.dataset.cursor; cursor.classList.add('is-big'); });
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-big'));
  });
  document.querySelectorAll('a:not(.work-link), button').forEach((el) => {
    if (el.closest('[data-cursor]') && !el.closest('.work-links')) return;
    el.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
  });
  document.querySelectorAll('.work-links a').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.remove('is-big'));
    el.addEventListener('mouseleave', () => cursor.classList.add('is-big'));
  });
}

/* ---------- Magnetic buttons ---------- */
function initMagnetic() {
  if (!hasGSAP) return;
  document.querySelectorAll('.magnetic').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.4);
    });
    el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
}
