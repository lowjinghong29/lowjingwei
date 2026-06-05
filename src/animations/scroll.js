// ============================================================
//  SCROLL — Lenis smooth scroll + GSAP ScrollTrigger
//  Cinematic reveals, glitch transitions, parallax storytelling
// ============================================================
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { glitchBurst } from '../ui/effects.js';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initScroll({ onScroll } = {}) {
  let lenis = null;

  if (!reduced) {
    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      lerp: 0.1,
    });

    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? e.scroll / max : 0;
      onScroll && onScroll(progress, e.velocity || 0);
    });

    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  } else {
    // reduced-motion: report native scroll progress only
    window.addEventListener('scroll', () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      onScroll && onScroll(max > 0 ? window.scrollY / max : 0, 0);
    });
  }

  buildAnimations(lenis);
  return lenis;
}

function buildAnimations(lenis) {
  // ---- Nav active state + smooth anchor jumps ----
  $$('[data-navlink]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const id = link.getAttribute('data-navlink');
      const target = document.getElementById(id);
      if (!target) return;
      if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.2 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  $('[data-magnetic]')?.addEventListener('click', (e) => {
    const href = e.currentTarget.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const t = document.querySelector(href);
      if (lenis) lenis.scrollTo(t, { duration: 1.2 });
    }
  });

  if (reduced) {
    // Make everything visible immediately, no motion
    gsap.set('[data-reveal], .reveal-line > span, .hero__word', {
      clearProps: 'all',
    });
    return;
  }

  // ---- Infinite marquee (seamless, duplicated track) ----
  const marquee = $('[data-marquee]');
  if (marquee) {
    const mq = gsap.to(marquee, {
      xPercent: -50,
      duration: 24,
      ease: 'none',
      repeat: -1,
    });
    // subtle speed reaction to scroll velocity
    ScrollTrigger.create({
      trigger: '.marquee',
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const boost = 1 + Math.min(Math.abs(self.getVelocity() / 400), 6);
        gsap.to(mq, { timeScale: boost, duration: 0.3, overwrite: true });
      },
    });
  }

  // ---- HERO intro (runs after preloader via custom event) ----
  document.addEventListener('ljw:enter', () => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__word', {
      yPercent: 120,
      opacity: 0,
      duration: 1,
      stagger: 0.09,
    })
      .from(
        '.hero__eyebrow span, .hero__tag span',
        { yPercent: 110, opacity: 0, duration: 0.8, stagger: 0.1 },
        '-=0.7'
      )
      .from(
        '.hero__meta > *',
        { y: 24, opacity: 0, duration: 0.7, stagger: 0.08 },
        '-=0.6'
      )
      .from(
        '.hero__foot',
        { opacity: 0, duration: 0.6 },
        '-=0.4'
      )
      .add(() => glitchBurst($('.hero__word--accent'), 5, 55), '-=0.5');
  });

  // ---- Hero parallax out on scroll ----
  gsap.to('.hero__grid', {
    yPercent: -18,
    opacity: 0.15,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  // ---- Section title char-split reveals ----
  $$('[data-split]').forEach((title) => {
    const text = title.textContent.trim();
    title.innerHTML = text
      .split('')
      .map((c) =>
        c === ' '
          ? '<span class="char">&nbsp;</span>'
          : `<span class="char">${c}</span>`
      )
      .join('');
    gsap.from(title.querySelectorAll('.char'), {
      yPercent: 110,
      opacity: 0,
      duration: 0.7,
      ease: 'expo.out',
      stagger: 0.03,
      scrollTrigger: {
        trigger: title,
        start: 'top 85%',
        onEnter: () => glitchBurst(title, 3, 50),
      },
    });
  });

  // ---- Section number counters glitch ----
  $$('.section__n').forEach((n) => {
    gsap.from(n, {
      opacity: 0,
      x: -20,
      duration: 0.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: n, start: 'top 88%' },
    });
  });

  // ---- Generic reveal items (cards, log rows, creds) ----
  $$('[data-reveal]').forEach((el, i) => {
    gsap.from(el, {
      y: 60,
      opacity: 0,
      duration: 0.8,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
      },
      delay: (i % 3) * 0.05,
    });
  });

  // ---- Showreel: scroll-scrubbed video (seamless) ----
  // Pin the framed clip and map scroll progress onto the video timeline so
  // the footage advances as the user scrolls. The clip is encoded all-intra
  // (every frame a keyframe) so every seek is instant — no stutter.
  const reelVideo = $('[data-showreel-video]');
  const reelFrame = $('[data-showreel-frame]');
  if (reelVideo && reelFrame) {
    reelVideo.pause();
    const buildReel = () => {
      const dur = reelVideo.duration;
      if (!dur || !isFinite(dur)) return;
      gsap.fromTo(
        reelVideo,
        { currentTime: 0 },
        {
          currentTime: Math.max(0, dur - 0.05),
          ease: 'none',
          scrollTrigger: {
            trigger: reelFrame,
            start: 'center center',
            end: '+=160%',
            scrub: 0.6,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        }
      );
      ScrollTrigger.refresh();
    };
    if (reelVideo.readyState >= 1) buildReel();
    else reelVideo.addEventListener('loadedmetadata', buildReel, { once: true });
  }

  // ---- About lead word-by-word ----
  const lead = $('[data-split-lines]');
  if (lead) {
    const words = lead.textContent.trim().split(' ');
    lead.innerHTML = words.map((w) => `<span class="word">${w}</span>`).join(' ');
    gsap.from(lead.querySelectorAll('.word'), {
      opacity: 0.08,
      duration: 0.6,
      ease: 'none',
      stagger: 0.04,
      scrollTrigger: {
        trigger: lead,
        start: 'top 80%',
        end: 'bottom 60%',
        scrub: true,
      },
    });
  }

  // ---- About panel parallax tilt-in ----
  gsap.from('[data-tilt]', {
    y: 80,
    rotateX: 8,
    opacity: 0,
    duration: 1,
    ease: 'expo.out',
    scrollTrigger: { trigger: '[data-tilt]', start: 'top 85%' },
  });

  // ---- Contact title scale-in + glitch ----
  ScrollTrigger.create({
    trigger: '.contact',
    start: 'top 60%',
    once: true,
    onEnter: () => {
      const t = $('[data-contact-title]');
      gsap.from(t, { scale: 0.9, opacity: 0, duration: 0.9, ease: 'expo.out' });
    },
  });

  // ---- Nav active highlight per section ----
  $$('section[data-section]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (self.isActive) {
          $$('[data-navlink]').forEach((l) =>
            l.classList.toggle(
              'is-active',
              l.getAttribute('data-navlink') === sec.id
            )
          );
        }
      },
    });
  });

  ScrollTrigger.refresh();
}
