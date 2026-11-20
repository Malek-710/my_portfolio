document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Dark / light theme (saved in localStorage) ----------
const themeBtn = document.querySelector('.theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
  themeBtn.setAttribute('aria-pressed', String(theme === 'dark'));
  if (themeMeta) themeMeta.content = theme === 'dark' ? '#0b1120' : '#f8fafc';
}
applyTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

themeBtn.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
});

// ---------- Mobile menu ----------
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');

function closeMenu() {
  links.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
links.addEventListener('click', (e) => { if (e.target.tagName === 'A') closeMenu(); });

// ---------- Scroll reveal with stagger ----------
document.querySelectorAll('.cards, .timeline, .skills, .facts, .tags').forEach((group) => {
  [...group.children].forEach((child, i) => {
    child.classList.add('stagger');
    child.style.setProperty('--i', i);
  });
});

const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('visible'));
}

// ---------- Counters ----------
function animateCount(el) {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  if (reduceMotion) { el.textContent = target + suffix; return; }
  const duration = 1400;
  const start = performance.now();
  (function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}
setTimeout(() => document.querySelectorAll('[data-count]').forEach(animateCount), 800);

// ---------- Scroll progress, back-to-top, active nav ----------
const progress = document.querySelector('.progress');
const toTop = document.querySelector('.to-top');
const navLinks = [...document.querySelectorAll('.nav-links a')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href')));

let ticking = false;
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  toTop.classList.toggle('show', window.scrollY > 600);

  const pos = window.scrollY + window.innerHeight * 0.35;
  let current = -1;
  sections.forEach((s, i) => { if (s && s.offsetTop <= pos) current = i; });
  navLinks.forEach((a, i) => a.classList.toggle('active', i === current));
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();

toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

// ---------- Contact form (front-end demo) ----------
const form = document.getElementById('contact-form');
const status = form.querySelector('.form-status');
const submitBtn = form.querySelector('.btn');
const label = submitBtn.querySelector('.btn-label');

function showStatus(text, isError) {
  status.textContent = text;
  status.classList.toggle('error', isError);
  status.classList.add('show');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const fields = [form.name, form.email, form.message];
  fields.forEach((f) => f.classList.remove('invalid'));

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim());
  const bad = [];
  if (!form.name.value.trim()) bad.push(form.name);
  if (!emailOk) bad.push(form.email);
  if (!form.message.value.trim()) bad.push(form.message);

  if (bad.length) {
    void form.offsetWidth; // restart shake animation
    bad.forEach((f) => f.classList.add('invalid'));
    bad[0].focus();
    showStatus('Veuillez remplir tous les champs avec un email valide.', true);
    return;
  }

  submitBtn.classList.add('loading');
  label.textContent = 'Envoi…';
  setTimeout(() => {
    submitBtn.classList.remove('loading');
    label.textContent = 'Envoyer';
    showStatus('✓ Merci ! Votre message est prêt (connectez un service de formulaire pour l\'envoyer).', false);
    form.reset();
  }, 900);
});
form.addEventListener('input', (e) => e.target.classList.remove('invalid'));

// ---------- Footer year ----------
document.getElementById('year').textContent = new Date().getFullYear();
