/**
 * AKASH V G - 2.39:1 CINEMATIC FILM INTRO & SHARED CLOCK ORCHESTRATOR
 *
 * Libraries:
 *  - Three.js (via initIntro3D on #intro-3d-canvas)
 *  - GSAP + ScrollTrigger (7-second master intro timeline + scrub scroll handoff)
 *  - Lenis (Single shared smooth-scroll instance locked during intro, synced to GSAP ticker)
 */

import { initIntro3D } from './intro-3d.js';

// Exact CSS cubic-bezier(x1, y1, x2, y2) solver for GSAP mattes
function createCubicBezierEase(x1, y1, x2, y2) {
  return function (t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let u = t;
    for (let i = 0; i < 6; i++) {
      const inv = 1 - u;
      const x = 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
      const dx = 3 * inv * inv * x1 + 6 * inv * u * (x2 - x1) + 3 * u * u * (1 - x2);
      if (Math.abs(dx) < 1e-5) break;
      u = Math.max(0, Math.min(1, u - (x - t) / dx));
    }
    const inv = 1 - u;
    return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
  };
}

function formatTimecodeFrames(totalFrames) {
  const clamped = Math.max(0, Math.round(totalFrames));
  const ff = clamped % 24;
  const totalSec = Math.floor(clamped / 24);
  const ss = totalSec % 60;
  const mm = Math.floor(totalSec / 60) % 60;
  return `00:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
}

export function initLoader(onComplete) {
  const introEl = document.getElementById('cinematic-intro');
  const skipBtn = document.getElementById('intro-skip-btn');
  const enterCueEl = document.getElementById('intro-enter-cue');
  const recalibrateBtn = document.getElementById('btn-recalibrate-optics');
  const coverSheet = document.getElementById('sections-cover-sheet');

  // =========================================================================
  // 1. SINGLE SHARED LENIS INSTANCE + GSAP CLOCK
  // =========================================================================
  const hasGSAP = typeof gsap !== 'undefined';
  const hasScrollTrigger = typeof ScrollTrigger !== 'undefined';
  if (hasGSAP && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  let lenis = window.__lenis || null;
  if (!lenis && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true
    });
    window.__lenis = lenis;

    if (hasGSAP && hasScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function fallbackRaf(time) {
        lenis.raf(time);
        requestAnimationFrame(fallbackRaf);
      }
      requestAnimationFrame(fallbackRaf);
    }
  }

  if (!introEl) {
    document.body.classList.add('exposed', 'site-entered');
    lenis?.start();
    if (typeof onComplete === 'function') onComplete();
    return;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const skipRequested =
    urlParams.get('skipIntro') === '1' ||
    urlParams.get('skipIntro') === 'true' ||
    urlParams.get('skip') === '1';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const leaderOverlay = document.getElementById('intro-leader-overlay');
  const leaderSweepRing = document.getElementById('leader-sweep-ring');
  const leaderCountEl = document.getElementById('intro-leader-count');
  const timecodeEl = document.getElementById('intro-hud-timecode');
  const telemetryEl = document.getElementById('intro-hud-telemetry');
  const topMatte = introEl.querySelector('.intro-letterbox-top');
  const bottomMatte = introEl.querySelector('.intro-letterbox-bottom');
  const titleFrame = document.getElementById('intro-title-frame');
  const nameWrap = document.getElementById('intro-name-wrap');
  const titleName = document.getElementById('intro-title-name');
  const nameReflection = document.getElementById('intro-name-reflection');
  const chars = introEl.querySelectorAll('.intro-char');
  const primaryChars = introEl.querySelectorAll('.intro-name-line-primary .intro-char');
  const secondaryChars = introEl.querySelectorAll('.intro-name-line-secondary .intro-char');
  const hairlines = introEl.querySelectorAll('.intro-hairline');
  const creditTop = document.getElementById('intro-credit-top');
  const creditBottom = document.getElementById('intro-credit-bottom');
  const roleLine = introEl.querySelector('.intro-role-line');
  const reticle = introEl.querySelector('.intro-focus-reticle');
  const bloom = introEl.querySelector('.intro-lens-bloom');
  const transparentGlow = introEl.querySelector('.intro-transparent-glow');
  const bgStage = introEl.querySelector('.intro-bg-stage');
  const canvas3D = document.getElementById('intro-3d-canvas');

  // Initialize Three.js Intro Engine (WebGL2 -> WebGL1 -> Static SVG Fallback)
  const intro3D = initIntro3D({
    onLowFps: () => {
      intro3D?.setSoftRack(false);
    }
  });

  let introTimeline = null;
  let handoffTrigger = null;
  let manuallyDismissed = false;
  let timelineCompleted = false;
  let isDismissing = false;

  // Parallax cursor state for settled waiting phase
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafParallaxId = null;

  // Optional crisp 1kHz leader countdown beep (silent if AudioContext not yet unlocked)
  let sharedBeepCtx = null;
  function playLeaderBeep(freq = 920) {
    if (localStorage.getItem('silver_audio_enabled') === 'false') return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedBeepCtx) sharedBeepCtx = new AudioCtx();
      if (sharedBeepCtx.state === 'suspended') return;
      const t = sharedBeepCtx.currentTime;
      const osc = sharedBeepCtx.createOscillator();
      const gain = sharedBeepCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.035, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      osc.connect(gain);
      gain.connect(sharedBeepCtx.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    } catch (_) {}
  }

  function playSynthesizedClap() {
    if (typeof window.__playClapperSound === 'function') {
      window.__playClapperSound('in');
      return;
    }
    if (localStorage.getItem('silver_audio_enabled') === 'false') return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedBeepCtx) sharedBeepCtx = new AudioCtx();
      if (sharedBeepCtx.state === 'suspended') return;
      const t = sharedBeepCtx.currentTime;
      const osc = sharedBeepCtx.createOscillator();
      const gain = sharedBeepCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, t);
      osc.frequency.exponentialRampToValueAtTime(120, t + 0.05);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      osc.connect(gain);
      gain.connect(sharedBeepCtx.destination);
      osc.start(t);
      osc.stop(t + 0.065);
    } catch (_) {}
  }

  // =========================================================================
  // 2. FAST-PATH: ?skipIntro=1
  // =========================================================================
  if (skipRequested) {
    introEl.style.display = 'none';
    introEl.setAttribute('aria-hidden', 'true');
    intro3D?.disposeSlate();
    intro3D?.pause();
    document.body.classList.add('exposed', 'site-entered');
    lenis?.start();
    if (typeof onComplete === 'function') onComplete();
    setupReplayTrigger();
    return;
  }

  // =========================================================================
  // 3. REDUCED MOTION PATH: Final static frame only (no dolly or iris motion)
  // =========================================================================
  function applyFinalStaticIntroState() {
    if (leaderOverlay) leaderOverlay.style.display = 'none';
    if (timecodeEl) timecodeEl.textContent = '00:00:05:00';
    if (topMatte) topMatte.style.transform = 'translateY(0)';
    if (bottomMatte) bottomMatte.style.transform = 'translateY(0)';
    chars.forEach((c) => {
      c.style.opacity = '1';
      c.style.filter = 'none';
      c.style.transform = 'none';
    });
    if (nameReflection) {
      nameReflection.style.opacity = '0.42';
    }
    hairlines.forEach((h) => {
      h.style.opacity = '1';
      h.style.transform = 'scaleX(1)';
    });
    [creditTop, creditBottom].forEach((el) => {
      if (!el) return;
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    if (roleLine) {
      roleLine.style.opacity = '0.85';
      roleLine.style.transform = 'none';
    }
    if (reticle) reticle.style.opacity = '0.85';
    if (enterCueEl) enterCueEl.style.opacity = '0.85';
    intro3D?.setFinalStaticFrame();
  }

  if (prefersReducedMotion) {
    applyFinalStaticIntroState();
    lenis?.start();
    bindInteractiveEntry();
    setupReplayTrigger();
    window.addEventListener('scroll', () => {
      if (window.scrollY > 12 && introEl.style.display !== 'none') {
        document.body.classList.add('exposed', 'site-entered');
        introEl.style.display = 'none';
        introEl.setAttribute('aria-hidden', 'true');
        if (typeof onComplete === 'function') onComplete();
      }
    }, { passive: true });
    return;
  }

  // =========================================================================
  // 4. MASTER 7-SECOND GSAP INTRO TIMELINE (Desktop Choreography)
  // =========================================================================
  const matteEase = createCubicBezierEase(0.2, 0.7, 0.2, 1);

  function buildAndPlayTimeline() {
    if (introTimeline) {
      introTimeline.kill();
      introTimeline = null;
    }

    timelineCompleted = false;
    manuallyDismissed = false;
    isDismissing = false;

    // Lock scrolling while intro timeline controls timing
    lenis?.stop();

    intro3D?.ensureSlate();
    intro3D?.resume();
    intro3D?.setOpenAmount(0.0);
    intro3D?.setBreatheAmplitude(0.0);
    intro3D?.setDolly(10.8);
    intro3D?.setLightLeak(-6.0, 0.0);
    intro3D?.setSoftRack(false);

    const tlState = {
      timecodeFrame: 0,
      leaderSweep: 553,
      slateOpacity: 0,
      slateArmAngle: 0.46,
      slateScale: 0.92,
      openAmount: 0,
      dollyDistance: 10.8,
      lightLeakX: -6.0,
      lightLeakOpacity: 0
    };

    if (!hasGSAP) {
      applyFinalStaticIntroState();
      timelineCompleted = true;
      lenis?.start();
      return;
    }

    // Reset DOM properties before timeline starts
    gsap.set(introEl, { opacity: 1, display: 'flex', pointerEvents: 'auto' });
    gsap.set([topMatte, bottomMatte], { yPercent: (i) => (i === 0 ? -100 : 100) });

    // Primary line ("Akash"): Symmetrical wide-tracked optical shutter + 3D turn from center
    primaryChars.forEach((c, idx) => {
      const offsetFromCenter = idx - 2; // -2, -1, 0, +1, +2
      gsap.set(c, {
        opacity: 0,
        x: offsetFromCenter * 34,
        y: idx % 2 === 0 ? -22 : 22,
        scale: 1.3,
        rotateX: 58,
        rotateY: offsetFromCenter * -14,
        filter: 'blur(18px) brightness(2.3)'
      });
    });

    // Secondary line ("V G"): Symmetrical counter-slide from outer lens edges
    secondaryChars.forEach((c, idx) => {
      gsap.set(c, {
        opacity: 0,
        x: idx === 0 ? -28 : 28,
        y: 18,
        scale: 0.85,
        rotateX: -48,
        rotateY: 0,
        filter: 'blur(14px) brightness(2.0)'
      });
    });

    if (nameReflection) gsap.set(nameReflection, { opacity: 0, y: 10 });
    if (bloom) gsap.set(bloom, { opacity: 0, scale: 0.55 });
    if (transparentGlow) gsap.set(transparentGlow, { opacity: 0, scale: 0.45 });
    gsap.set(hairlines, { scaleX: 0, opacity: 0 });
    gsap.set([creditTop, roleLine, creditBottom], { opacity: 0, y: 6 });
    gsap.set([enterCueEl, reticle], { opacity: 0 });
    gsap.set(nameWrap, { scale: 1, filter: 'none', opacity: 1 });
    if (leaderOverlay) {
      leaderOverlay.style.display = 'flex';
      gsap.set(leaderOverlay, { opacity: 1, scale: 1 });
    }
    if (leaderCountEl) leaderCountEl.textContent = '3';
    if (leaderSweepRing) leaderSweepRing.setAttribute('stroke-dashoffset', '553');
    if (timecodeEl) timecodeEl.textContent = '00:00:00:00';

    let lastLeaderDigit = '3';

    introTimeline = gsap.timeline({
      onComplete: () => {
        timelineCompleted = true;
        intro3D?.disposeSlate();
        intro3D?.setBreatheAmplitude(0.032);
        lenis?.start();
      }
    });

    // 0.0s - 5.0s: 24fps Stepped Timecode HUD (steps(120))
    introTimeline.to(tlState, {
      timecodeFrame: 120,
      duration: 5.0,
      ease: 'steps(120)',
      onUpdate: () => {
        if (timecodeEl) {
          timecodeEl.textContent = formatTimecodeFrames(tlState.timecodeFrame);
        }
      }
    }, 0.0);

    // 0.0s - 1.2s: Film Leader Countdown (3 - 2 - 1 over circular wipe)
    introTimeline.to(tlState, {
      leaderSweep: 0,
      duration: 1.15,
      ease: 'none',
      onStart: () => {
        lastLeaderDigit = '3';
        if (leaderCountEl) leaderCountEl.textContent = '3';
        playLeaderBeep(880);
      },
      onUpdate: () => {
        if (leaderSweepRing) {
          leaderSweepRing.setAttribute('stroke-dashoffset', tlState.leaderSweep.toFixed(1));
        }
        const progress = 1 - tlState.leaderSweep / 553;
        const digit = progress < 0.34 ? '3' : progress < 0.68 ? '2' : '1';
        if (digit !== lastLeaderDigit) {
          lastLeaderDigit = digit;
          if (leaderCountEl) leaderCountEl.textContent = digit;
          playLeaderBeep(digit === '1' ? 1120 : 940);
        }
      }
    }, 0.0);

    if (leaderOverlay) {
      introTimeline.to(leaderOverlay, {
        opacity: 0,
        scale: 1.06,
        duration: 0.25,
        ease: 'power2.out',
        onComplete: () => {
          leaderOverlay.style.display = 'none';
        }
      }, 1.08);
    }

    // 1.2s - 2.2s: Three.js Clapboard Slate Hinges Shut
    introTimeline.to(tlState, {
      slateOpacity: 1,
      slateScale: 1.0,
      duration: 0.28,
      ease: 'power2.out',
      onUpdate: () => {
        intro3D?.setSlateState({
          opacity: tlState.slateOpacity,
          armAngle: tlState.slateArmAngle,
          scale: tlState.slateScale,
          visible: true
        });
      }
    }, 1.2);

    introTimeline.to(tlState, {
      slateArmAngle: 0,
      duration: 0.14,
      ease: 'power4.in',
      onUpdate: () => {
        intro3D?.setSlateState({
          opacity: tlState.slateOpacity,
          armAngle: tlState.slateArmAngle,
          scale: tlState.slateScale,
          visible: true
        });
      },
      onComplete: () => {
        playSynthesizedClap();
      }
    }, 1.62);

    introTimeline.to(tlState, {
      slateOpacity: 0,
      slateScale: 0.94,
      duration: 0.32,
      ease: 'power2.in',
      onUpdate: () => {
        intro3D?.setSlateState({
          opacity: tlState.slateOpacity,
          armAngle: tlState.slateArmAngle,
          scale: tlState.slateScale,
          visible: tlState.slateOpacity > 0.01
        });
      }
    }, 1.88);

    // 1.8s - 2.8s: Iris Open (Single openAmount 0 -> 0.84) + Light-Leak Sweep
    introTimeline.to(tlState, {
      openAmount: 0.84,
      duration: 1.0,
      ease: 'power2.inOut',
      onUpdate: () => {
        intro3D?.setOpenAmount(tlState.openAmount);
      }
    }, 1.8);

    introTimeline.to(tlState, {
      lightLeakX: 6.2,
      duration: 1.1,
      ease: 'power1.inOut',
      onUpdate: () => {
        const arc = Math.sin(((tlState.lightLeakX + 6.0) / 12.2) * Math.PI);
        intro3D?.setLightLeak(tlState.lightLeakX, Math.max(0, arc * 0.95));
      },
      onComplete: () => {
        intro3D?.setLightLeak(6.2, 0);
      }
    }, 1.8);

    // 2.0s - 2.8s: 2.39:1 Anamorphic Letterbox Mattes (cubic-bezier(0.2, 0.7, 0.2, 1))
    introTimeline.to([topMatte, bottomMatte], {
      yPercent: 0,
      duration: 0.8,
      ease: matteEase
    }, 2.0);

    // 2.35s - 3.2s: Projector optical exposure pulse behind name
    if (transparentGlow) {
      introTimeline.to(transparentGlow, {
        opacity: 0.95,
        scale: 1.25,
        duration: 0.45,
        ease: 'power2.out'
      }, 2.35);
      introTimeline.to(transparentGlow, {
        opacity: 0.78,
        scale: 1.0,
        duration: 0.9,
        ease: 'power2.inOut'
      }, 2.85);
    }
    if (bloom) {
      introTimeline.to(bloom, {
        opacity: 0.72,
        scale: 1.0,
        duration: 1.1,
        ease: 'power2.out'
      }, 2.4);
    }

    // 2.45s: Mono pre-title credit ("A FILM BY")
    if (creditTop) {
      introTimeline.to(creditTop, {
        opacity: 1,
        y: 0,
        duration: 0.75,
        ease: 'power2.out'
      }, 2.45);
    }

    // 2.5s - 3.4s: Title card hairlines draw outward with matte easing
    if (hairlines.length > 0) {
      introTimeline.to(hairlines, {
        scaleX: 1,
        opacity: 1,
        duration: 0.9,
        ease: matteEase
      }, 2.5);
    }

    // 2.5s - 4.18s: Signature Center-Out Optical Turn & Tracking Contraction on "Akash" + Counter-Slide on "V G"
    introTimeline.call(() => {
      intro3D?.setSoftRack(true);
    }, null, 2.5);
    introTimeline.call(() => {
      intro3D?.setSoftRack(false);
    }, null, 4.55);

    introTimeline.to(primaryChars, {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      rotateX: 0,
      rotateY: 0,
      filter: 'blur(0px) brightness(1)',
      duration: 1.15,
      stagger: { each: 0.085, from: 'center' },
      ease: 'expo.out'
    }, 2.5);

    introTimeline.to(secondaryChars, {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      rotateX: 0,
      filter: 'blur(0px) brightness(1)',
      duration: 0.88,
      stagger: 0.08,
      ease: 'power3.out'
    }, 3.22);

    if (nameReflection) {
      introTimeline.to(nameReflection, {
        opacity: 0.45,
        y: 0,
        duration: 0.95,
        ease: 'power2.out'
      }, 3.65);
    }

    // 4.58s (0.4s after name settles): Italic role line fades gently in
    if (roleLine) {
      introTimeline.to(roleLine, {
        opacity: 0.85,
        y: 0,
        duration: 0.85,
        ease: 'power2.out'
      }, 4.58);
    }

    // 4.85s: Mono credit block below role line
    if (creditBottom) {
      introTimeline.to(creditBottom, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power2.out'
      }, 4.85);
    }

    // 3.0s - 5.0s: Hitchcock Dolly Zoom (counter-animates Z position & FOV)
    introTimeline.to(tlState, {
      dollyDistance: 6.2,
      duration: 2.0,
      ease: 'power2.inOut',
      onUpdate: () => {
        intro3D?.setDolly(tlState.dollyDistance);
      }
    }, 3.0);

    // 4.8s - 5.5s: Viewfinder Focus Reticle Lock
    if (reticle) {
      introTimeline.fromTo(reticle,
        { opacity: 0, scale: 1.14 },
        { opacity: 0.85, scale: 1.0, duration: 0.65, ease: 'power3.out' },
        4.75
      );
    }

    // 5.0s - 7.0s: Lock and Cue ([ ROLL WHEEL ↓ ] appears & timeline finishes at 7.0s)
    if (enterCueEl) {
      introTimeline.fromTo(enterCueEl,
        { opacity: 0, y: 8 },
        { opacity: 0.85, y: 0, duration: 0.85, ease: 'power2.out' },
        5.0
      );
    }

    // Hold final locked frame until 7.0s mark before unlocking Lenis
    introTimeline.to({}, { duration: 1.15 }, 5.85);
  }

  // =========================================================================
  // 5. DEMAND-DRIVEN CURSOR PARALLAX DURING SETTLED INTRO VIEW (Idles at rest)
  // =========================================================================
  function renderParallax() {
    if (isDismissing || introEl.style.display === 'none') {
      rafParallaxId = null;
      return;
    }

    const dx = targetX - currentX;
    const dy = targetY - currentY;
    currentX += dx * 0.1;
    currentY += dy * 0.1;

    if (bgStage) {
      bgStage.style.transform = `translate3d(${-currentX * 8}px, ${-currentY * 8}px, 0)`;
    }
    if (titleFrame) {
      titleFrame.style.transform = `perspective(1000px) rotateX(${-currentY * 3}deg) rotateY(${currentX * 4}deg) translate3d(${currentX * 6}px, ${currentY * 4}px, 0)`;
    }
    intro3D?.setTilt(currentX, currentY);

    if (Math.abs(dx) < 0.002 && Math.abs(dy) < 0.002) {
      rafParallaxId = null;
      return;
    }

    rafParallaxId = requestAnimationFrame(renderParallax);
  }

  function onIntroMouseMove(e) {
    if (isDismissing || introEl.style.display === 'none') return;
    const { innerWidth: w, innerHeight: h } = window;
    const nx = (e.clientX / w - 0.5) * 2;
    const ny = (e.clientY / h - 0.5) * 2;
    targetX = nx;
    targetY = ny;

    if (telemetryEl) {
      telemetryEl.textContent = `TILT: ${(-ny * 6).toFixed(1)}° • PAN: ${(nx * 8).toFixed(1)}°`;
    }

    if (!rafParallaxId) {
      rafParallaxId = requestAnimationFrame(renderParallax);
    }
  }

  // =========================================================================
  // 6. CLICK / SKIP ENTRY TRANSITION (Lands Cleanly on Sticky #hero)
  // =========================================================================
  function dismissIntroToHero() {
    if (isDismissing) return;
    isDismissing = true;
    manuallyDismissed = true;

    if (introTimeline) {
      introTimeline.kill();
      introTimeline = null;
    }
    intro3D?.disposeSlate();
    intro3D?.setSoftRack(false);
    intro3D?.pause();

    if (rafParallaxId) {
      cancelAnimationFrame(rafParallaxId);
      rafParallaxId = null;
    }

    if (leaderOverlay) leaderOverlay.style.display = 'none';
    if (titleFrame) titleFrame.style.transform = '';
    if (bgStage) bgStage.style.transform = '';
    if (bloom) bloom.style.transform = '';
    if (transparentGlow) transparentGlow.style.transform = '';
    if (reticle) reticle.style.transform = '';
    if (canvas3D) canvas3D.style.transform = '';

    window.__playShutterSound?.();

    document.body.classList.add('exposed', 'site-entered');
    introEl.classList.add('intro-dismissing', 'intro-flowing');
    lenis?.start();

    setTimeout(() => {
      introEl.style.display = 'none';
      introEl.setAttribute('aria-hidden', 'true');
      introEl.classList.remove('intro-dismissing', 'intro-flowing');
      if (typeof onComplete === 'function') onComplete();
    }, 850);
  }

  // =========================================================================
  // 7. SCROLLTRIGGER HANDOFF ACROSS FIRST VIEWPORT HEIGHT (NO GSAP PIN!)
  // Drives openAmount, name focus blur & dolly distance smoothly with scrub: true
  // =========================================================================
  function setupScrollHandoff() {
    if (!hasGSAP || !hasScrollTrigger || !coverSheet || prefersReducedMotion) return;
    if (handoffTrigger) handoffTrigger.kill();

    handoffTrigger = ScrollTrigger.create({
      trigger: coverSheet,
      start: 'top bottom',
      end: 'top top',
      scrub: true,
      onUpdate: (self) => {
        if (manuallyDismissed) {
          if (self.progress >= 0.99) {
            intro3D?.pause();
          }
          return;
        }

        const p = self.progress;

        // Protect active 0.0s - 7.0s intro timeline when sitting at scrollY = 0
        if (p <= 0.005) {
          if (timelineCompleted && !isDismissing) {
            document.body.classList.remove('exposed', 'site-entered');
            introEl.style.opacity = '1';
            introEl.style.visibility = 'visible';
            introEl.style.pointerEvents = 'auto';
            if (nameWrap) {
              nameWrap.style.filter = 'none';
              nameWrap.style.opacity = '1';
              nameWrap.style.transform = 'scale(1)';
            }
            if (topMatte) topMatte.style.transform = 'translateY(0)';
            if (bottomMatte) bottomMatte.style.transform = 'translateY(0)';
            intro3D?.setOpenAmount(0.84);
            intro3D?.setDolly(6.2);
            intro3D?.resume();
          }
          return;
        }

        // Scroll seamlessly dissolves settled intro into #hero across the first viewport height
        document.body.classList.add('exposed', 'site-entered');
        if (introTimeline && !timelineCompleted) {
          timelineCompleted = true;
          introTimeline.progress(1);
        }

        // Scrub 3D aperture openAmount (0.84 -> 1.0) & dolly forward (6.2 -> 3.6)
        intro3D?.setOpenAmount(0.84 + p * 0.16);
        intro3D?.setDolly(6.2 - p * 2.6);

        // Scrub foreground name blur & scale blend out
        const blurPx = p * 32;
        const nameOpacity = Math.max(0, 1 - p * 2.1);
        if (nameWrap) {
          nameWrap.style.filter = p > 0.01 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
          nameWrap.style.opacity = String(nameOpacity);
          nameWrap.style.transform = `scale(${(1 + p * 1.35).toFixed(3)})`;
        }

        // Scrub mattes & intro container fade so #hero reveals cleanly beneath cover sheet
        const introFade = Math.max(0, 1 - p * 2.3);
        if (topMatte) topMatte.style.transform = `translateY(${(-p * 180).toFixed(1)}%)`;
        if (bottomMatte) bottomMatte.style.transform = `translateY(${(p * 180).toFixed(1)}%)`;
        introEl.style.opacity = String(introFade);
        introEl.style.pointerEvents = p > 0.02 ? 'none' : 'auto';
        introEl.style.visibility = introFade <= 0.01 ? 'hidden' : 'visible';

        // Pause 3D render loop when cover sheet completely hides the canvas
        if (p >= 0.99 || introFade <= 0.01) {
          intro3D?.pause();
        } else {
          intro3D?.resume();
        }
      }
    });
  }

  function bindInteractiveEntry() {
    window.addEventListener('mousemove', onIntroMouseMove, { passive: true });
    if (!prefersReducedMotion) {
      rafParallaxId = requestAnimationFrame(renderParallax);
    }

    introEl.addEventListener('click', () => {
      dismissIntroToHero();
    });

    if (skipBtn) {
      skipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dismissIntroToHero();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (introEl.style.display === 'none' || introEl.style.visibility === 'hidden' || isDismissing) return;
      if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space' || e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        dismissIntroToHero();
      }
    });
  }

  // =========================================================================
  // 8. REPLAY TRIGGER ("• REPLAY INTRO" on #hero)
  // =========================================================================
  function setupReplayTrigger() {
    window.__replayCinematicShot = function () {
      window.scrollTo({ top: 0, behavior: 'auto' });
      lenis?.scrollTo(0, { immediate: true });
      document.body.classList.remove('exposed', 'site-entered');

      introEl.style.display = 'flex';
      introEl.style.visibility = 'visible';
      introEl.style.opacity = '1';
      introEl.style.pointerEvents = 'auto';
      introEl.removeAttribute('aria-hidden');
      introEl.classList.remove('intro-flowing', 'intro-dismissing');

      targetX = 0;
      targetY = 0;
      currentX = 0;
      currentY = 0;

      if (prefersReducedMotion) {
        applyFinalStaticIntroState();
        lenis?.start();
        return;
      }

      if (!rafParallaxId) {
        rafParallaxId = requestAnimationFrame(renderParallax);
      }

      buildAndPlayTimeline();
    };

    if (recalibrateBtn) {
      recalibrateBtn.onclick = () => {
        window.__playShutterSound?.();
        window.__replayCinematicShot();
      };
    }
  }

  // Boot standard sequence
  buildAndPlayTimeline();
  setupScrollHandoff();
  bindInteractiveEntry();
  setupReplayTrigger();
}
