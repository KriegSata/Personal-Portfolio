document.documentElement.classList.add('js-enabled');

function initNavToggle() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  // Close the mobile menu after picking a link
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

function initFadeIn() {
  const sections = document.querySelectorAll('[data-fade]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    sections.forEach((s) => s.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  sections.forEach((s) => observer.observe(s));
}

// One button pauses all long-running motion (WebGL + marquee). WCAG 2.2.2.
function initMotionToggle() {
  const button = document.querySelector('.motion-toggle');
  let paused = false;
  button.addEventListener('click', () => {
    paused = !paused;
    document.body.classList.toggle('paused', paused);
    button.textContent = paused ? 'Play animation' : 'Pause animation';
    button.setAttribute('aria-pressed', String(paused));
    window.dispatchEvent(new CustomEvent('portfolio:motion', { detail: { paused } }));
  });
}

initNavToggle();
initFadeIn();
initMotionToggle();
document.querySelectorAll('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });
