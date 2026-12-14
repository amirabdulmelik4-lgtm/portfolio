/* ============================================================
   Portfolio interactions: theme, nav, reveals, counters, form
   ============================================================ */
(function () {
  'use strict';

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme toggle ---------- */
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = themeToggle.querySelector('.theme-label');

function applyTheme(theme) {
    root.dataset.theme = theme;
    const next = theme === 'dark' ? 'light' : 'dark';
    themeLabel.textContent = next.charAt(0).toUpperCase() + next.slice(1);
    themeToggle.setAttribute('aria-label', 'Switch to ' + next + ' mode');
    // Change portrait according to theme
    document.querySelector('.dark-photo').classList.toggle('active', theme === 'dark');
    document.querySelector('.light-photo').classList.toggle('active', theme === 'light');
    try {
        localStorage.setItem('student-portfolio-theme', theme);
    } catch (e) {}
}

  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');

  themeToggle.addEventListener('click', function () {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  /* ---------- Mobile navigation ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  function closeNav() {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation menu');
  }

  navToggle.addEventListener('click', function () {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  });

  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeNav);
  });

  document.addEventListener('click', function (event) {
    if (!event.target.closest('.nav')) closeNav();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeNav();
  });

  /* ---------- Reveal on scroll ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  }

  /* ---------- Animated stat counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  function animateCounter(el) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (prefersReducedMotion) { el.textContent = target.toLocaleString() + suffix; return; }
    const duration = 1400;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const statsBlock = document.querySelector('.stats');
  if (statsBlock && 'IntersectionObserver' in window) {
    const statObserver = new IntersectionObserver(function (entries, observer) {
      if (entries[0].isIntersecting) {
        counters.forEach(animateCounter);
        observer.disconnect();
      }
    }, { threshold: 0.4 });
    statObserver.observe(statsBlock);
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- Highlight active nav link ---------- */
  const sectionLinks = document.querySelectorAll('.nav-links > a');
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    ['home', 'about', 'skills', 'work', 'contact'].forEach(function (id) {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* ---------- Contact form (front-end demo, no backend) ---------- */
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  const nameField = document.getElementById('name');
  const emailField = document.getElementById('email');
  const messageField = document.getElementById('message');

  function setInvalid(field, invalid) {
    field.classList.toggle('invalid', invalid);
    field.setAttribute('aria-invalid', String(invalid));
  }

  [nameField, emailField, messageField].forEach(function (field) {
    field.addEventListener('input', function () { setInvalid(field, false); note.textContent = ''; });
  });

  form.addEventListener('submit', function (event) {
    /*event.preventDefault();*/
    const name = nameField.value.trim();
    const email = emailField.value.trim();
    const message = messageField.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    setInvalid(nameField, name.length < 2);
    setInvalid(emailField, !emailOk);
    setInvalid(messageField, message.length < 10);

    if (name.length < 2) { note.textContent = 'Please enter your name.'; nameField.focus(); return; }
    if (!emailOk) { note.textContent = 'Please enter a valid email address.'; emailField.focus(); return; }
    if (message.length < 10) { note.textContent = 'Please write a slightly longer message.'; messageField.focus(); return; }

    note.textContent = 'Thanks, ' + name + '! Your message looks good, It has been sent.';
    form.reset();
  });

  /* ---------- Footer year ---------- */
  document.getElementById('year').textContent = String(new Date().getFullYear());
})();
