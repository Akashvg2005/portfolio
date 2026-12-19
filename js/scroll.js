/**
 * AKASH V G - MOTION & SCROLL SYSTEM
 * 
 * Cinematic Camera Motion:
 * - Lenis smooth inertia scrolling synced to GSAP ScrollTrigger
 * - Entrance reveals: masked line slide-ups (80ms stagger), silver curtain wipes
 * - 3D Gyro / Mousemove Parallax across hero elements, lenses, and floating section numbers
 * - Overflow-hidden frame image shift with perspective tilt on project film frames
 * - 3D card tilt with moving specular highlight on brushed metal and film chassis
 * - Magnetic CTAs & buttons (60px proximity pull)
 * - Telemetry exposure HUD tracking (top bar & side telemetry readout)
 * - Vertical leadership timeline drawing silver line
 * - Tactile acoustic shutter audio feedback on micro-interactions
 */

export function initScrollSystem() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Reuse single shared Lenis instance initialized by loader.js (or create fallback)
  let lenis = window.__lenis || null;
  if (!lenis && !prefersReducedMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });
    window.__lenis = lenis;

    // Sync Lenis with GSAP ScrollTrigger
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);

      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  } else if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // 2. Section Telemetry HUD Tracking (Side readout & Top Bar ISO/Shutter)
  initSideTelemetry();

  // 2b. Keep sticky Hero and department sheets aligned across any viewport height
  window.__getSectionScrollTop = getSectionScrollTop;
  syncStickySections();

  // 3. Entrance Reveals & GSAP ScrollTriggers
  if (!prefersReducedMotion && typeof gsap !== 'undefined') {
    initScrollAnimations();
  }

  // 4. Hero Mousemove Parallax
  if (!prefersReducedMotion) {
    initHeroParallax();
  }

  // 5. 3D Card Tilt with Brushed Specular Light Sheen & Image Parallax Shift
  if (!prefersReducedMotion) {
    initCardTilt();
  }

  // 6. Magnetic CTA Buttons (60px proximity pull)
  if (!prefersReducedMotion) {
    initMagneticButtons();
  }

  // 7. Leadership Timeline Continuous Line Draw
  initTimelineLineDraw();

  // 8. Smooth Scroll Anchor Links with Audio Feedback
  initSmoothScrollLinks(lenis);

  if (typeof ScrollTrigger !== 'undefined') {
    ScrollTrigger.refresh();
    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
    }, { once: true });
  }

  return lenis;
}

function getSectionScrollTop(targetEl) {
  if (!targetEl || targetEl.id === 'hero') return 0;
  const coverSheet = document.getElementById('sections-cover-sheet');
  if (!coverSheet || !coverSheet.contains(targetEl)) {
    return targetEl.getBoundingClientRect().top + window.scrollY;
  }
  let top = coverSheet.offsetTop;
  for (const child of coverSheet.children) {
    if (child === targetEl) break;
    top += child.offsetHeight;
  }
  return top;
}

function syncStickySections() {
  const frames = Array.from(document.querySelectorAll('.section-camera-frame'));
  if (frames.length === 0) return;

  function updateOffsets() {
    const vh = window.innerHeight;
    frames.forEach((sec) => {
      const overflowY = sec.offsetHeight - vh;
      sec.style.top = overflowY > 0 ? `${-overflowY}px` : '0px';
    });
  }

  updateOffsets();
  window.addEventListener('resize', updateOffsets, { passive: true });
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(updateOffsets);
    frames.forEach((sec) => ro.observe(sec));
  }
}

function initSideTelemetry() {
  const sideIndexEl = document.getElementById('side-telemetry-index');
  const sideLabelEl = document.getElementById('side-telemetry-label');
  const topTelemetry = document.querySelector('.telemetry-readout');
  const dialWheelEl = document.getElementById('dial-wheel-ring');
  const dialModeCodeEl = document.getElementById('dial-mode-code');
  const dialStopLinks = Array.from(document.querySelectorAll('.dial-stop-link'));
  const sections = Array.from(document.querySelectorAll('section[data-section-id]'));
  const coverSheet = document.getElementById('sections-cover-sheet');
  if (sections.length === 0) return;

  const sectionMeta = {
    hero: { dialIndex: 0, index: '01', label: 'EXPOSURE', telemetry: 'ISO 100 · 1/250s · f/1.4' },
    about: { dialIndex: 1, index: '02', label: 'VIEWFINDER', telemetry: 'ISO 200 · 1/125s · f/2.0' },
    work: { dialIndex: 2, index: '03', label: 'PORTFOLIO', telemetry: 'ISO 400 · 1/500s · f/2.8' },
    skills: { dialIndex: 3, index: '04', label: 'OPTICS', telemetry: 'ISO 100 · 1/1000s · f/1.4' },
    arcade: { dialIndex: 6, index: '07', label: 'ARCADE', telemetry: 'ISO 800 · 1/60s · f/1.2' },
    leadership: { dialIndex: 4, index: '05', label: 'EXPERIENCE', telemetry: 'ISO 400 · 1/250s · f/2.0' },
    certifications: { dialIndex: 5, index: '06', label: 'ARCHIVE', telemetry: 'ISO 100 · 1/60s · f/4.0' },
    contact: { dialIndex: 7, index: '08', label: 'SHUTTER', telemetry: 'ISO 1600 · 1/30s · f/1.4' },
  };

  let currentActiveId = 'hero';

  function syncCameraModeDial(meta, id) {
    if (dialWheelEl) {
      const targetAngle = meta.dialIndex * 45;
      dialWheelEl.dataset.activeAngle = String(targetAngle);
      dialWheelEl.style.transform = `rotate(${targetAngle}deg)`;
    }
    if (dialModeCodeEl) {
      dialModeCodeEl.textContent = `M${meta.index}`;
    }
    dialStopLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-target-id') === id;
      link.classList.toggle('is-active', isMatch);
      if (isMatch && window.innerWidth <= 768) {
        const track = link.closest('.dial-scale-list');
        if (track) {
          const targetLeft = link.offsetLeft - (track.clientWidth / 2) + (link.offsetWidth / 2);
          track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        }
      }
    });
  }

  function applyTelemetry(id) {
    if (!id || id === currentActiveId) return;
    const meta = sectionMeta[id];
    if (!meta) return;
    currentActiveId = id;

    // Sync bottom rotary camera mode dial
    syncCameraModeDial(meta, id);

    // Trigger mechanical flip transition on side readout
    if (sideIndexEl && sideLabelEl) {
      sideIndexEl.classList.add('telemetry-flip');
      sideLabelEl.classList.add('telemetry-flip');

      setTimeout(() => {
        sideIndexEl.textContent = meta.index;
        sideLabelEl.textContent = meta.label;
        sideIndexEl.classList.remove('telemetry-flip');
        sideLabelEl.classList.remove('telemetry-flip');
      }, 120);
    }

    // Top bar exposure telemetry update with soft fade
    if (topTelemetry && meta.telemetry) {
      topTelemetry.style.transition = 'opacity 0.2s ease';
      topTelemetry.style.opacity = '0.35';
      setTimeout(() => {
        topTelemetry.textContent = meta.telemetry;
        topTelemetry.style.opacity = '1';
      }, 150);
    }
  }

  function updateActiveSection() {
    const vh = window.innerHeight;
    // While #hero is visible above the rising cover sheet, keep telemetry locked on 01 EXPOSURE
    if (coverSheet && coverSheet.getBoundingClientRect().top > vh * 0.48) {
      applyTelemetry('hero');
      return;
    }

    const focalLine = vh * 0.45;
    let matchedId = null;
    // Reverse scan picks the highest stacked sheet that has slid upward past the focal line
    for (let i = sections.length - 1; i >= 1; i--) {
      const sec = sections[i];
      const rect = sec.getBoundingClientRect();
      if (rect.top <= focalLine) {
        matchedId = sec.getAttribute('data-section-id');
        break;
      }
    }

    if (matchedId) {
      applyTelemetry(matchedId);
    }
  }

  window.addEventListener('scroll', updateActiveSection, { passive: true });
  updateActiveSection();
}

function initScrollAnimations() {
  // A. Masked line reveal for headings
  const splitHeadings = document.querySelectorAll('.reveal-masked-heading');
  splitHeadings.forEach((heading) => {
    const lines = heading.querySelectorAll('.mask-line');
    if (lines.length > 0) {
      gsap.fromTo(lines, 
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: heading,
            start: 'top 85%',
            toggleActions: 'play none none none'
          }
        }
      );
    }
  });

  // B. Silver Curtain Wipe for Images
  const curtainWipes = document.querySelectorAll('.curtain-reveal-box');
  curtainWipes.forEach((box) => {
    const curtain = box.querySelector('.silver-curtain');
    const img = box.querySelector('img');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: box,
        start: 'top 80%',
        toggleActions: 'play none none none'
      }
    });

    if (curtain) {
      tl.to(curtain, {
        scaleX: 0,
        transformOrigin: 'right center',
        duration: 1.1,
        ease: 'power3.inOut'
      });
    }

    if (img) {
      tl.fromTo(img, 
        { scale: 1.15 },
        { scale: 1.0, duration: 1.2, ease: 'power2.out' },
        '-=0.9'
      );
    }
  });

  // C. Parallax for background outlined section numbers (exclude stationary #hero)
  const parallaxNums = document.querySelectorAll('.section-camera-frame:not(#hero) .parallax-number');
  parallaxNums.forEach((num) => {
    gsap.fromTo(num,
      { y: -40 },
      {
        y: 60,
        ease: 'none',
        scrollTrigger: {
          trigger: num.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1
        }
      }
    );
  });

  // D. Stationary Hero fade-out & depth exit as #about glides upward over it
  const coverSheet = document.getElementById('sections-cover-sheet');
  const heroScrim = document.querySelector('.hero-cover-scrim');
  const heroContentBox = document.querySelector('.hero-content-box');
  const heroTerminalStage = document.querySelector('#hero .t-stage');
  const heroScrollCue = document.querySelector('.hero-scroll-cue');
  if (coverSheet && heroScrim) {
    gsap.fromTo(heroScrim,
      { opacity: 0 },
      {
        opacity: 0.86,
        ease: 'none',
        scrollTrigger: {
          trigger: coverSheet,
          start: 'top bottom',
          end: 'top top',
          scrub: true
        }
      }
    );
  }
  const heroExitTargets = [heroContentBox, heroTerminalStage].filter(Boolean);
  if (coverSheet && heroExitTargets.length > 0) {
    gsap.to(heroExitTargets, {
      y: -36,
      scale: 0.965,
      opacity: 0,
      ease: 'none',
      immediateRender: false,
      scrollTrigger: {
        trigger: coverSheet,
        start: 'top bottom',
        end: 'top 12%',
        scrub: true
      }
    });
  }
  if (coverSheet && heroScrollCue) {
    gsap.to(heroScrollCue, {
      opacity: 0,
      y: 14,
      ease: 'none',
      scrollTrigger: {
        trigger: coverSheet,
        start: 'top 92%',
        end: 'top 65%',
        scrub: true
      }
    });
  }

  // E. Stacking-card cross-fade transitions across all departments (02->03 ... 07->08)
  const stackedFrames = Array.from(document.querySelectorAll('.section-camera-frame:not(#hero)'));
  stackedFrames.forEach((card, i) => {
    const contentEls = Array.from(card.children).filter(
      (el) => !el.classList.contains('section-cover-scrim') && !el.classList.contains('parallax-number')
    );

    if (contentEls.length > 0) {
      gsap.fromTo(contentEls,
        { opacity: 0.15, y: 26 },
        {
          opacity: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            start: 'top 96%',
            end: 'top 36%',
            scrub: true
          }
        }
      );
    }

    if (i < stackedFrames.length - 1) {
      const nextCard = stackedFrames[i + 1];
      let scrim = card.querySelector('.section-cover-scrim');
      if (!scrim) {
        scrim = document.createElement('div');
        scrim.className = 'section-cover-scrim';
        scrim.setAttribute('aria-hidden', 'true');
        card.appendChild(scrim);
      }

      gsap.fromTo(scrim,
        { opacity: 0 },
        {
          opacity: 0.86,
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top bottom',
            end: 'top top',
            scrub: true
          }
        }
      );

      if (contentEls.length > 0) {
        gsap.to(contentEls, {
          opacity: 0,
          y: -34,
          scale: 0.965,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: nextCard,
            start: 'top bottom',
            end: 'top 12%',
            scrub: true
          }
        });
      }

      const bgNum = card.querySelector('.parallax-number');
      if (bgNum) {
        gsap.to(bgNum, {
          opacity: 0.08,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: nextCard,
            start: 'top bottom',
            end: 'top 15%',
            scrub: true
          }
        });
      }
    }
  });

  // F. Progressive staggered entrance animations for section texts, cards & tiles
  const revealGroup = (triggerSel, itemSel, fromVars = {}, opts = {}) => {
    const triggerEl = document.querySelector(triggerSel);
    const items = document.querySelectorAll(itemSel);
    if (!triggerEl || items.length === 0) return;

    gsap.fromTo(items,
      { opacity: 0, y: 24, ...fromVars },
      {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration: opts.duration || 0.78,
        stagger: opts.stagger ?? 0.085,
        ease: 'power3.out',
        clearProps: opts.clearProps || 'transform',
        scrollTrigger: {
          trigger: triggerEl,
          start: opts.start || 'top 82%',
          toggleActions: 'play none none none'
        }
      }
    );
  };

  // Eyebrows across all department frames
  document.querySelectorAll('.section-camera-frame:not(#hero) .section-eyebrow').forEach((eyebrow) => {
    gsap.fromTo(eyebrow,
      { opacity: 0, x: -16 },
      {
        opacity: 1,
        x: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: eyebrow,
          start: 'top 88%',
          toggleActions: 'play none none none'
        }
      }
    );
  });

  // 02 / About texts, viewfinder portrait frame & metric tiles
  revealGroup('#about', '#about .viewfinder-portrait-frame', { y: 26, scale: 0.97 }, { duration: 0.85, stagger: 0 });
  revealGroup('#about', '#about .about-bio-lead, #about .about-bio-text', { y: 22 }, { stagger: 0.1 });
  revealGroup('#about', '#about .spec-tile', { y: 24, scale: 0.96 }, { stagger: 0.08 });

  // 03 / Work & 06 / Archive sliders (avoid setting transform on .film-frame managed by FilmStripSlider)
  revealGroup('#work', '#work .film-strip-viewport, #work .slider-bottom-controls', { y: 24 }, { stagger: 0.12 });
  revealGroup('#certifications', '#certifications .film-strip-viewport, #certifications .slider-bottom-controls', { y: 24 }, { stagger: 0.12 });

  // 04 / Optics lens tiles
  revealGroup('#skills', '#skills .tilt-metal-card', { y: 28, scale: 0.96 }, { duration: 0.72, stagger: 0.075 });

  // 05 / Leadership timeline cards & inner text lines
  revealGroup('#leadership', '#leadership .timeline-node', { x: -16, y: 22 }, { duration: 0.8, stagger: 0.14 });

  // 07 / Arcade console & tabs
  revealGroup('#arcade', '#arcade .arcade-header-plate, #arcade .arcade-viewport', { y: 22 }, { stagger: 0.12 });
  revealGroup('#arcade', '#arcade .arcade-tab-btn', { y: 12 }, { duration: 0.55, stagger: 0.06 });

  // 08 / Contact heading, subtext, shutter CTA & social pills
  revealGroup('#contact', '#contact .contact-hero-heading, #contact .contact-subtext, #contact .contact-shutter-cta, #contact .contact-link-pill', { y: 24 }, { duration: 0.78, stagger: 0.09 });
}

/**
 * Silky Damped Mousemove Parallax for Hero Typography & Backdrop Number
 */
function initHeroParallax() {
  if (typeof gsap === 'undefined' || window.matchMedia('(pointer: coarse)').matches) return;
  const heroSection = document.getElementById('hero');
  const heroName = document.querySelector('#hero .hero-name');
  const parallaxNum = document.querySelector('#hero .parallax-number');

  if (!heroSection || (!heroName && !parallaxNum)) return;

  const moveNameX = heroName ? gsap.quickTo(heroName, 'x', { duration: 0.85, ease: 'power3.out' }) : null;
  const moveNameY = heroName ? gsap.quickTo(heroName, 'y', { duration: 0.85, ease: 'power3.out' }) : null;
  const moveNumX = parallaxNum ? gsap.quickTo(parallaxNum, 'x', { duration: 1.1, ease: 'power3.out' }) : null;
  const moveNumY = parallaxNum ? gsap.quickTo(parallaxNum, 'y', { duration: 1.1, ease: 'power3.out' }) : null;

  heroSection.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;

    moveNameX?.(nx * 5);
    moveNameY?.(ny * 3.5);
    moveNumX?.(nx * 16);
    moveNumY?.(ny * 12);
  }, { passive: true });

  heroSection.addEventListener('mouseleave', () => {
    moveNameX?.(0);
    moveNameY?.(0);
    moveNumX?.(0);
    moveNumY?.(0);
  });
}

/**
 * 3D Card Tilt with Specular Glare & Photo Parallax Shift
 */
function initCardTilt() {
  const cards = document.querySelectorAll('.tilt-metal-card, .leadership-card, .spec-tile');
  cards.forEach((card) => {
    const img = card.querySelector('.frame-media-box img, img');

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Max 6.5 degree tilt
      const rotX = ((y - centerY) / centerY) * -6.5;
      const rotY = ((x - centerX) / centerX) * 6.5;

      card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.018, 1.018, 1.018)`;

      // Specular highlight coordinate
      card.style.setProperty('--sheen-x', `${((x / rect.width) * 100).toFixed(1)}%`);
      card.style.setProperty('--sheen-y', `${((y / rect.height) * 100).toFixed(1)}%`);

      // Parallax image shift inside frame
      if (img) {
        const imgShiftX = ((x - centerX) / centerX) * -8;
        const imgShiftY = ((y - centerY) / centerY) * -8;
        img.style.transform = `scale(1.08) translate3d(${imgShiftX.toFixed(1)}px, ${imgShiftY.toFixed(1)}px, 0)`;
      }
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      if (img) {
        img.style.transform = 'scale(1.0) translate3d(0, 0, 0)';
      }
    });
  });

  // Specular glare tracking on .film-frame without conflicting with FilmStripSlider transforms
  document.querySelectorAll('.film-frame').forEach((frame) => {
    frame.addEventListener('mousemove', (e) => {
      const rect = frame.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      frame.style.setProperty('--sheen-x', `${((x / rect.width) * 100).toFixed(1)}%`);
      frame.style.setProperty('--sheen-y', `${((y / rect.height) * 100).toFixed(1)}%`);
    }, { passive: true });
  });
}

/**
 * Magnetic CTA Buttons (60px proximity pull)
 */
function initMagneticButtons() {
  const magnetics = document.querySelectorAll(
    '.btn-magnetic, .btn-machined-silver, .hero-scroll-cue, .btn-arcade-shutter, .frame-link, .btn-label-swap'
  );
  const radius = 60; // 60px pull radius

  magnetics.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const btnCenterX = rect.left + rect.width / 2;
      const btnCenterY = rect.top + rect.height / 2;

      const distX = e.clientX - btnCenterX;
      const distY = e.clientY - btnCenterY;
      const distance = Math.hypot(distX, distY);

      if (distance < radius) {
        const pullFactor = 0.32;
        btn.style.transform = `translate3d(${distX * pullFactor}px, ${distY * pullFactor}px, 0)`;
      }
    }, { passive: true });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate3d(0, 0, 0)';
    });
  });
}

function initTimelineLineDraw() {
  const lineEl = document.querySelector('.timeline-silver-line-fill');
  const trackEl = document.querySelector('.timeline-track');
  if (!lineEl || !trackEl) return;

  window.addEventListener('scroll', () => {
    const rect = trackEl.getBoundingClientRect();
    const windowH = window.innerHeight;
    
    // Calculate progress as timeline traverses viewport
    const start = windowH * 0.75;
    const end = windowH * 0.25;
    const totalDist = rect.height + (start - end);
    const scrolled = start - rect.top;

    const progress = Math.max(0, Math.min(scrolled / totalDist, 1));
    lineEl.style.height = `${progress * 100}%`;
  }, { passive: true });
}

/**
 * Smooth Scroll Links with Audio Shutter Feedback
 */
function initSmoothScrollLinks(lenis) {
  const links = document.querySelectorAll('a[href^="#"]');
  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          window.__playShutterSound?.();
          const scrollY = getSectionScrollTop(targetEl);
          if (lenis) {
            lenis.scrollTo(scrollY, { duration: 1.2 });
          } else {
            window.scrollTo({ top: scrollY, behavior: 'smooth' });
          }
        }
      }
    });
  });
}
