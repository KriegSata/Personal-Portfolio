document.documentElement.classList.add('js-enabled');

function initNavToggle() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  // Close the mobile menu after picking a link, or with Escape
  const close = () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      close();
      toggle.focus();
    }
  });
}

function initFadeIn() {
  const sections = document.querySelectorAll('[data-fade]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Stagger siblings so cards and list items rise one after another.
  sections.forEach((el) => {
    const i = [...el.parentElement.children].indexOf(el);
    el.style.transitionDelay = Math.min(i, 4) * 80 + 'ms';
  });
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

// Split an element's text into masked word spans for the reveal animations,
// keeping accent/gold classes on the words that had them.
function splitWords(el) {
  const wrapWords = (text, extraClasses) => {
    const frag = document.createDocumentFragment();
    text.split(/(\s+)/).forEach((part) => {
      if (!part.trim()) {
        frag.append(part);
        return;
      }
      const mask = document.createElement('span');
      mask.className = 'w-mask';
      const word = document.createElement('span');
      word.className = 'w';
      if (extraClasses) word.classList.add(...extraClasses);
      word.textContent = part;
      mask.append(word);
      frag.append(mask);
    });
    return frag;
  };
  [...el.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      el.replaceChild(wrapWords(node.textContent), node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      [...node.childNodes].forEach((inner) => {
        if (inner.nodeType === Node.TEXT_NODE) {
          node.replaceChild(wrapWords(inner.textContent, node.classList), inner);
        }
      });
    }
  });
  return [...el.querySelectorAll('.w')];
}

// Loader wipe -> hero title reveal, like the reference's intro sequence.
// The promise resolves 250ms after the wipe starts, so the hero title begins
// rising while the panel is still leaving.
function initLoader() {
  const loader = document.getElementById('loader');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!loader || reduced) {
    loader?.remove();
    return Promise.resolve();
  }
  document.body.classList.add('loading');
  let finished = false;
  return new Promise((resolve) => {
    const finish = () => {
      if (finished) return;
      finished = true;
      loader.classList.add('done');
      setTimeout(resolve, 250); // hero starts while the panel is mid-wipe
      setTimeout(() => {
        loader.remove();
        document.body.classList.remove('loading');
      }, 1000);
    };
    if (document.readyState === 'complete') setTimeout(finish, 600);
    else window.addEventListener('load', () => setTimeout(finish, 600), { once: true });
    setTimeout(finish, 4000); // never trap the user behind the loader
  });
}

function initHeroReveal() {
  const hero = document.querySelector('.hero');
  const title = document.querySelector('.hero-title');
  if (!hero || !title) return;
  const words = splitWords(title);
  void title.offsetWidth; // paint the hidden state first so the transition actually runs
  words.forEach((w, i) => {
    w.style.transitionDelay = i * 70 + 'ms';
    w.classList.add('on');
  });
  setTimeout(() => words.forEach((w) => { w.style.transitionDelay = ''; }), words.length * 70 + 700);
  setTimeout(() => hero.classList.remove('pre'), 150);
}

// Scroll-scrubbed word reveals for section headings + the pinned statement checklist.
// Values are written continuously from scroll position (no CSS transition), so the
// text follows the wheel in both directions like the reference's GSAP scrub.
function initScrub() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headings = [...document.querySelectorAll('[data-scrub]')].map((el) => ({ el, words: splitWords(el) }));
  const statement = document.querySelector('.statement');
  const checks = statement ? [...statement.querySelectorAll('.checklist li')] : [];
  if (reduced) {
    headings.forEach(({ words }) => words.forEach((w) => w.classList.add('on')));
    checks.forEach((li) => li.classList.add('on'));
    return;
  }
  // Scrub-controlled elements are driven directly every frame; masks hide the words,
  // so opacity stays 1 and only the y position moves.
  headings.forEach(({ words }) => words.forEach((w) => {
    w.style.transition = 'none';
    w.style.opacity = '1';
  }));
  checks.forEach((li) => { li.style.transition = 'none'; });
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const scrubWords = (words, p) => {
    const n = words.length;
    words.forEach((w, i) => {
      const lp = clamp01(p * (n * 0.55 + 1) - i * 0.55); // each word trails the previous one
      w.style.transform = `translateY(${(1 - lp) * 115}%)`;
    });
  };
  const update = () => {
    const vh = window.innerHeight;
    headings.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      scrubWords(words, clamp01((vh * 0.92 - r.top) / (vh * 0.6)));
    });
    if (statement) {
      const r = statement.getBoundingClientRect();
      const span = r.height - vh;
      const p = span > 0 ? clamp01(-r.top / span) : 1;
      const n = checks.length;
      checks.forEach((li, i) => {
        const lp = clamp01(p * 1.15 * (n * 0.5 + 1) - i * 0.5);
        li.style.opacity = String(lp);
        li.style.transform = `translateY(${(1 - lp) * 18}px)`;
      });
    }
  };
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        update();
        ticking = false;
      });
    }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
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

// The fixed header sits over alternating dark/light sections: flip its theme
// so the brand stays readable (white on dark, ink on light).
function initHeaderTheme() {
  const header = document.querySelector('.site-header');
  const themed = [...document.querySelectorAll('[data-theme]')];
  const links = [...document.querySelectorAll('.nav-menu a')];
  const update = () => {
    const y = 36; // probe just under the header
    const section = themed.find((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= y && r.bottom > y;
    });
    header.dataset.on = section ? section.dataset.theme : 'light';
    const id = section ? section.id : '';
    links.forEach((a) => {
      const active = id !== '' && a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

initNavToggle();
initFadeIn();
initMotionToggle();
initHeaderTheme();
initScrub();
document.querySelector('.hero')?.classList.add('pre'); // hero sub-elements wait for the loader
initLoader().then(initHeroReveal);
document.querySelectorAll('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });
