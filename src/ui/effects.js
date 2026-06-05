// ============================================================
//  EFFECTS — preloader boot, custom cursor, magnetic,
//  text scramble, glitch bursts, live clock
// ============================================================

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SCRAMBLE = '!<>-_\\/[]{}—=+*^?#01';

/* ---------- PRELOADER BOOT SEQUENCE ---------- */
export function runPreloader(onDone) {
  const el = $('[data-preloader]');
  const logEl = $('[data-preload-log]');
  const pctEl = $('[data-preload-pct]');
  const barEl = $('[data-preload-bar]');

  const lines = [
    'LOADING KERNEL ............ OK',
    'MOUNTING /subject/ljw ..... OK',
    'DECRYPTING DOSSIER ........ OK',
    'CALIBRATING WEBGL ......... OK',
    'LINKING NEURAL UI ......... OK',
    'SUBJECT PROFILE READY',
  ];

  if (reduced) {
    logEl.innerHTML = lines
      .map((l) => l.replace('OK', '<span class="ok">OK</span>'))
      .join('\n');
    pctEl.textContent = '100';
    barEl.style.width = '100%';
    el.classList.add('is-done');
    el.style.display = 'none';
    onDone();
    return;
  }

  let i = 0;
  let pct = 0;
  const printer = setInterval(() => {
    if (i < lines.length) {
      const html = lines[i].replace('OK', '<span class="ok">OK</span>');
      logEl.innerHTML += (i ? '\n' : '') + html;
      i++;
    }
  }, 230);

  const ticker = setInterval(() => {
    pct = Math.min(100, pct + Math.random() * 9 + 3);
    pctEl.textContent = String(Math.floor(pct)).padStart(2, '0');
    barEl.style.width = pct + '%';
    if (pct >= 100) {
      clearInterval(ticker);
      clearInterval(printer);
      logEl.innerHTML = lines
        .map((l) => l.replace('OK', '<span class="ok">OK</span>'))
        .join('\n');
      setTimeout(() => {
        el.classList.add('is-done');
        onDone();
      }, 420);
    }
  }, 150);
}

/* ---------- CUSTOM CURSOR + MAGNETIC ---------- */
export function initCursor() {
  if (reduced || window.matchMedia('(max-width: 560px)').matches) return;
  const cursor = $('[data-cursor]');
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let cx = x;
  let cy = y;

  window.addEventListener('mousemove', (e) => {
    x = e.clientX;
    y = e.clientY;
  });

  function loop() {
    cx += (x - cx) * 0.2;
    cy += (y - cy) * 0.2;
    cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(loop);
  }
  loop();

  const hoverSel = 'a, button, [data-magnetic], [data-magnetic-soft], .sys-card';
  $$(hoverSel).forEach((elm) => {
    elm.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
    elm.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
  });

  // magnetic pull
  $$('[data-magnetic]').forEach((m) => {
    m.addEventListener('mousemove', (e) => {
      const r = m.getBoundingClientRect();
      const mx = e.clientX - (r.left + r.width / 2);
      const my = e.clientY - (r.top + r.height / 2);
      m.style.transform = `translate(${mx * 0.3}px, ${my * 0.3}px)`;
    });
    m.addEventListener('mouseleave', () => {
      m.style.transform = '';
    });
  });
}

/* ---------- TEXT SCRAMBLE ---------- */
export function scramble(el, finalText, duration = 900) {
  if (reduced) {
    el.textContent = finalText;
    return;
  }
  const chars = finalText.split('');
  const start = performance.now();
  function frame(now) {
    const p = Math.min(1, (now - start) / duration);
    const revealed = Math.floor(p * chars.length);
    let out = '';
    for (let i = 0; i < chars.length; i++) {
      if (i < revealed || chars[i] === ' ') out += chars[i];
      else out += SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(frame);
    else el.textContent = finalText;
  }
  requestAnimationFrame(frame);
}

/* ---------- GLITCH BURST on element ---------- */
export function glitchBurst(el, times = 6, gap = 60) {
  if (reduced) return;
  el.setAttribute('data-text', el.textContent);
  el.classList.add('glitch');
  let n = 0;
  const id = setInterval(() => {
    el.classList.toggle('is-glitching');
    if (++n >= times * 2) {
      clearInterval(id);
      el.classList.remove('is-glitching');
    }
  }, gap);
}

/* ---------- LIVE CLOCK ---------- */
export function initClock() {
  const el = $('[data-clock]');
  if (!el) return;
  const tick = () => {
    const d = new Date();
    el.textContent = d.toLocaleTimeString('en-GB', { hour12: false });
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------- MOBILE NAV TOGGLE ---------- */
export function initMenu() {
  const btn = $('[data-menu-toggle]');
  const navEl = $('[data-nav]');
  if (!btn) return;
  btn.addEventListener('click', () => {
    navEl.classList.toggle('is-open');
    btn.classList.toggle('is-open');
  });
  navEl.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      navEl.classList.remove('is-open');
      btn.classList.remove('is-open');
    }
  });
}
