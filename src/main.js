// ============================================================
//  LJW-OS // ENTRY POINT
//  Orchestrates WebGL scene, scroll engine, UI and effects.
// ============================================================
import './styles/main.css';
import { populate } from './ui/populate.js';
import { initScene } from './three/scene.js';
import { initScroll } from './animations/scroll.js';
import {
  runPreloader,
  initCursor,
  initClock,
  initMenu,
  scramble,
} from './ui/effects.js';
import { identity } from './data/content.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function boot() {
  // 1. Inject real content
  populate();
  initMenu();
  initClock();

  // 2. WebGL scene
  const canvas = document.getElementById('webgl');
  let scene = null;
  try {
    scene = initScene(canvas);
  } catch (err) {
    console.warn('WebGL unavailable — running flat fallback.', err);
    canvas.style.display = 'none';
  }

  if (scene) {
    const renderLoop = () => {
      scene.render();
      requestAnimationFrame(renderLoop);
    };
    requestAnimationFrame(renderLoop);

    window.addEventListener('resize', () => scene.resize(), { passive: true });

    if (!reduced) {
      window.addEventListener(
        'mousemove',
        (e) => {
          const nx = (e.clientX / window.innerWidth) * 2 - 1;
          const ny = (e.clientY / window.innerHeight) * 2 - 1;
          scene.onMouse(nx, ny);
        },
        { passive: true }
      );
    }

    // pause render when tab hidden (perf)
    document.addEventListener('visibilitychange', () => {
      document.hidden ? scene.pause() : scene.resume();
    });
  }

  // 3. Scroll engine (reports progress to WebGL)
  //    Dim the canvas past the hero so content stays crisp.
  initScroll({
    onScroll: (progress, velocity) => {
      if (!scene) return;
      scene.setScroll(progress, velocity);
      // Fade the sphere out as the hero scrolls away — measured in real
      // viewport units (not page-progress) so it behaves the same on a
      // short or tall page. On wide screens the sphere lives in the right
      // margin, so we keep a faint ambient presence; on phones/tablets
      // it's centred, so we fade to pure black for a clean content backdrop.
      const wide = window.innerWidth > 900;
      const floor = wide ? 0.22 : 0;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const scrolled = progress * total;
      const k = Math.min(scrolled / (window.innerHeight * 0.8), 1);
      const op = 1 - k * (1 - floor);
      canvas.style.opacity = op.toFixed(3);
    },
  });

  // 4. Cursor
  initCursor();

  // 4b. Showreel — playback is scroll-scrubbed in scroll.js. Here we only
  // make sure it's paused (scroll drives currentTime) and, under reduced
  // motion, parked on its first frame as a static still.
  const reel = document.querySelector('[data-showreel-video]');
  if (reel) {
    reel.pause();
    if (reduced) {
      const park = () => {
        try {
          reel.currentTime = 0.04;
        } catch {}
      };
      if (reel.readyState >= 1) park();
      else reel.addEventListener('loadedmetadata', park, { once: true });
    }
  }

  // 5. Preloader → reveal
  runPreloader(() => {
    document.body.classList.add('is-ready');
    const pre = document.querySelector('[data-preloader]');
    if (pre) {
      pre.style.transition = 'opacity 0.6s ease, visibility 0.6s';
      pre.style.opacity = '0';
      pre.style.visibility = 'hidden';
      setTimeout(() => (pre.style.display = 'none'), 650);
    }
    // scramble the hero role text on entry
    const roleEl = document.querySelector('[data-scramble]');
    if (roleEl) setTimeout(() => scramble(roleEl, identity.role, 900), 250);

    // fire hero intro timeline
    document.dispatchEvent(new Event('ljw:enter'));
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
