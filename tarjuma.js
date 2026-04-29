/* ═══════════════════════════════════════════════
   TARJUMA — Shared JavaScript
   ═══════════════════════════════════════════════ */

/* ── TYPEWRITER SOUND ENGINE ─────────────────── */
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function getCtx() {
  if (!audioCtx) audioCtx = new AudioCtx();
  return audioCtx;
}

function playKeyClick() {
  try {
    const ctx = getCtx();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 8);
    }
    const src  = ctx.createBufferSource();
    const gain = ctx.createGain();
    const bq   = ctx.createBiquadFilter();
    bq.type = 'bandpass';
    bq.frequency.value = 900 + Math.random() * 400;
    bq.Q.value = 0.8;
    gain.gain.setValueAtTime(0.18 + Math.random() * 0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.055);
    src.buffer = buf;
    src.connect(bq);
    bq.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch(e) {}
}

function playCarriageReturn() {
  try {
    const ctx  = getCtx();
    const dur  = 0.18;
    const buf  = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3) * 0.5
              + Math.sin(i * 0.08) * 0.15 * (1 - t);
    }
    const src  = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.buffer = buf;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch(e) {}
}

/* Attach typewriter sounds to all textareas and inputs on the page */
function initTypewriterSounds() {
  document.querySelectorAll('textarea, input[type=text], input[type=email], input[type=password]')
    .forEach(el => {
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          playCarriageReturn();
        } else if (e.key.length === 1 || e.key === 'Backspace') {
          playKeyClick();
        }
      });
    });
}

/* ── CUSTOM CURSOR ───────────────────────────── */
function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  // Ring follows with lag
  function animateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Expand on hoverable elements
  const hoverables = 'a, button, .btn, .chip, .card, .poem-card, textarea, input, select, .tab-btn, .listen-btn';
  document.addEventListener('mouseover', e => {
    if (e.target.matches(hoverables) || e.target.closest(hoverables)) {
      ring.classList.add('hovering');
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.matches(hoverables) || e.target.closest(hoverables)) {
      ring.classList.remove('hovering');
    }
  });

  document.addEventListener('mouseleave', () => {
    dot.style.opacity  = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity  = '1';
    ring.style.opacity = '0.6';
  });
}

/* ── NAV SCROLL BEHAVIOUR ────────────────────── */
function initNav() {
  const nav = document.getElementById('siteNav');
  if (!nav) return;
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hamburger
  const btn  = document.getElementById('hamburger');
  const menu = document.getElementById('navMenu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      menu.classList.toggle('open');
      playKeyClick();
    });
    document.addEventListener('click', e => {
      if (!btn.contains(e.target) && !menu.contains(e.target))
        menu.classList.remove('open');
    });
  }
}

/* ── SCROLL-TRIGGERED ANIMATIONS ────────────── */
function initScrollAnimations() {
  // Reveal lines
  document.querySelectorAll('.reveal-line').forEach(el => {
    el.classList.add('revealed');  // trigger on load for hero
  });

  // Animate-in elements
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.animate-in').forEach(el => obs.observe(el));
}

/* ── ROTATING WORDS ──────────────────────────── */
function initRotatingWords() {
  document.querySelectorAll('.rotating-words').forEach(container => {
    const words = container.querySelectorAll('span');
    if (!words.length) return;
    let i = 0;
    words[0].classList.add('active');
    setInterval(() => {
      words[i].classList.remove('active');
      i = (i + 1) % words.length;
      words[i].classList.add('active');
    }, 2200);
  });
}

/* ── PAGE TRANSITION ─────────────────────────── */
function initPageTransitions() {
  const overlay = document.getElementById('pageTransition');
  if (!overlay) return;

  // Animate out on load
  overlay.classList.add('leaving');
  setTimeout(() => overlay.classList.remove('leaving'), 700);

  // Intercept same-origin links
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto')) return;
    link.addEventListener('click', e => {
      e.preventDefault();
      playCarriageReturn();
      overlay.classList.add('entering');
      setTimeout(() => { window.location.href = href; }, 620);
    });
  });
}

/* ── PAPER HOVER TILT ────────────────────────── */
function initTilt() {
  document.querySelectorAll('.card, .poem-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r   = card.getBoundingClientRect();
      const x   = (e.clientX - r.left) / r.width  - 0.5;
      const y   = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform = `perspective(600px) rotateY(${x * 6}deg) rotateX(${-y * 4}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ── MAIN INIT ───────────────────────────────── */
function initPage(page) {
  initCursor();
  initNav();
  initScrollAnimations();
  initRotatingWords();
  initPageTransitions();
  initTilt();
  initTypewriterSounds();
}
