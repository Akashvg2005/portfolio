/**
 * AKASH V G - FILM STRIP + FOCUS RING SLIDER
 *
 * Mechanical 35mm film strip slider:
 * - Zero-reflow 1:1 pointer capture dragging with rubber-band edge resistance & momentum snap
 * - Click side frames to focus & center smoothly
 * - Click or drag anywhere along the calibrated focus scale ruler
 * - Wheel / trackpad horizontal support & keyboard arrow navigation
 * - Demand-driven rAF animation loop (0% idle CPU/GPU when settled)
 */

export class FilmStripSlider {
  constructor(containerEl) {
    this.container = containerEl;
    if (!this.container) return;

    this.track = this.container.querySelector('.film-strip-track');
    this.slides = Array.from(this.container.querySelectorAll('.film-frame'));
    this.counterEl = this.container.querySelector('.slider-frame-counter');
    this.focusScale = this.container.querySelector('.focus-scale');
    this.focusKnob = this.container.querySelector('.focus-scale-knob');
    this.focusTicksContainer = this.container.querySelector('.focus-scale-ticks');
    this.prevBtn = this.container.querySelector('.slider-prev-btn');
    this.nextBtn = this.container.querySelector('.slider-next-btn');

    this.slideCount = this.slides.length;
    if (this.slideCount === 0 || !this.track) return;

    this.currentIndex = 0;
    this.targetPosition = 0;
    this.currentPosition = 0;
    this.slideWidth = 480;
    this.slideGap = 32;
    this.stepSize = 512;
    this.centerOffset = 0;
    this.minPos = 0;
    this.maxPos = 0;

    this.isDragging = false;
    this.activePointerId = null;
    this.dragStartX = 0;
    this.dragStartPos = 0;
    this.dragVelocity = 0;
    this.lastDragX = 0;
    this.lastDragTime = 0;
    this.totalDragDist = 0;
    this.didJustDrag = false;
    this.isKnobDragging = false;
    this.rafId = null;

    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.init();
  }

  init() {
    this.buildFocusRuler();
    this.bindEvents();
    this.updateLayout();
    this.goToIndex(0, true);

    window.addEventListener('resize', () => {
      this.updateLayout();
      this.goToIndex(this.currentIndex, true);
    }, { passive: true });
  }

  buildFocusRuler() {
    if (!this.focusTicksContainer) return;
    this.focusTicksContainer.innerHTML = '';

    const totalTicks = 60;
    for (let i = 0; i <= totalTicks; i++) {
      const tick = document.createElement('span');
      tick.className = 'focus-tick';
      if (i % 10 === 0) tick.classList.add('tick-major');
      else if (i % 5 === 0) tick.classList.add('tick-medium');
      else tick.classList.add('tick-minor');
      this.focusTicksContainer.appendChild(tick);
    }
  }

  updateLayout() {
    if (!this.track || this.slides.length === 0) return;
    const containerWidth = this.container.clientWidth || window.innerWidth;
    this.slideWidth = this.slides[0].offsetWidth;
    this.slideGap = parseFloat(window.getComputedStyle(this.track).gap || '32') || 32;
    this.stepSize = Math.max(1, this.slideWidth + this.slideGap);
    this.centerOffset = (containerWidth - this.slideWidth) / 2;
    this.maxPos = this.centerOffset;
    this.minPos = -((this.slideCount - 1) * this.stepSize) + this.centerOffset;
  }

  goToIndex(index, immediate = false) {
    const prev = this.currentIndex;
    this.currentIndex = Math.max(0, Math.min(index, this.slideCount - 1));
    this.targetPosition = -(this.currentIndex * this.stepSize) + this.centerOffset;

    if (immediate || this.prefersReducedMotion) {
      this.currentPosition = this.targetPosition;
      this.applyTransform();
    } else {
      if (prev !== this.currentIndex) {
        window.__playFilmAdvanceSound?.();
      }
      this.wakeLoop();
    }

    this.updateCounter();
    this.updateFocusKnob();
  }

  updateCounter() {
    if (this.counterEl) {
      const current = String(this.currentIndex + 1).padStart(2, '0');
      const total = String(this.slideCount).padStart(2, '0');
      this.counterEl.textContent = `FRAME ${current} / ${total}`;
    }
  }

  updateFocusKnob(progressOverride = null) {
    if (!this.focusScale || !this.focusKnob) return;
    const scaleWidth = this.focusScale.clientWidth;
    if (scaleWidth <= 28) return;
    const progress =
      progressOverride !== null
        ? Math.max(0, Math.min(1, progressOverride))
        : this.slideCount > 1
          ? this.currentIndex / (this.slideCount - 1)
          : 0;
    const knobX = progress * (scaleWidth - 28);
    this.focusKnob.style.transform = `translate3d(${knobX.toFixed(1)}px, 0, 0)`;
    this.applyFisheyeMagnification(knobX + 14);
  }

  applyFisheyeMagnification(knobCenterX) {
    if (!this.focusTicksContainer) return;
    const ticks = this.focusTicksContainer.children;
    const radius = 56;
    const len = ticks.length;
    if (len === 0) return;

    const scaleW = this.focusScale.clientWidth;
    const innerW = Math.max(1, scaleW - 28);

    for (let i = 0; i < len; i++) {
      const tick = ticks[i];
      const tickX = 14 + (i / (len - 1)) * innerW;
      const dist = Math.abs(knobCenterX - tickX);

      if (dist < radius) {
        const factor = 1 - dist / radius;
        const scaleY = 1 + factor * 1.45;
        const brightness = 0.48 + factor * 0.52;
        tick.style.transform = `scaleY(${scaleY.toFixed(2)})`;
        tick.style.backgroundColor = `rgba(246, 247, 248, ${brightness.toFixed(2)})`;
      } else if (tick.style.transform !== 'scaleY(1)') {
        tick.style.transform = 'scaleY(1)';
        tick.style.backgroundColor = '';
      }
    }
  }

  bindEvents() {
    // 1. Pointer drag on track (Direct 1:1 with pointer capture)
    this.track.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', (e) => this.onPointerUp(e));

    // Prevent browser native drag ghost on images/links while grabbing strip
    this.track.addEventListener('dragstart', (e) => e.preventDefault());

    // 2. Click side frame to focus it cleanly
    this.slides.forEach((slide, idx) => {
      slide.addEventListener('click', (e) => {
        if (this.didJustDrag) {
          e.preventDefault();
          return;
        }
        if (idx !== this.currentIndex && !e.target.closest('a, button')) {
          this.goToIndex(idx);
        }
      });
    });

    // 3. Horizontal wheel / trackpad gesture scroll
    let wheelSnapTimer = null;
    this.container.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        e.preventDefault();
        const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
        this.targetPosition -= delta * 0.95;
        this.targetPosition = Math.max(this.minPos - 70, Math.min(this.targetPosition, this.maxPos + 70));
        this.wakeLoop();

        clearTimeout(wheelSnapTimer);
        wheelSnapTimer = setTimeout(() => {
          const nearest = Math.round((this.centerOffset - this.targetPosition) / this.stepSize);
          this.goToIndex(nearest);
        }, 120);
      }
    }, { passive: false });

    // 4. Arrow buttons
    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => {
        this.goToIndex(this.currentIndex - 1);
      });
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.goToIndex(this.currentIndex + 1);
      });
    }

    // 5. Keyboard arrows
    this.container.setAttribute('tabindex', '0');
    this.container.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        this.goToIndex(this.currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        this.goToIndex(this.currentIndex + 1);
      }
    });

    // 6. Click or drag anywhere along focus scale ruler
    if (this.focusScale) {
      const scrubFocusScale = (clientX) => {
        const rect = this.focusScale.getBoundingClientRect();
        const usable = Math.max(1, rect.width - 28);
        const offsetX = Math.max(0, Math.min(clientX - rect.left - 14, usable));
        const progress = offsetX / usable;
        this.targetPosition = this.maxPos - progress * (this.maxPos - this.minPos);
        this.updateFocusKnob(progress);
        this.wakeLoop();
      };

      this.focusScale.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        this.isKnobDragging = true;
        try {
          this.focusScale.setPointerCapture(e.pointerId);
        } catch (_) {}
        scrubFocusScale(e.clientX);
      });

      this.focusScale.addEventListener('pointermove', (e) => {
        if (!this.isKnobDragging) return;
        scrubFocusScale(e.clientX);
      });

      const releaseScale = () => {
        if (!this.isKnobDragging) return;
        this.isKnobDragging = false;
        const nearest = Math.round((this.centerOffset - this.targetPosition) / this.stepSize);
        this.goToIndex(nearest);
      };

      this.focusScale.addEventListener('pointerup', releaseScale);
      this.focusScale.addEventListener('pointercancel', releaseScale);
    }
  }

  onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    this.totalDragDist = 0;
    this.didJustDrag = false;
    if (e.target.closest('button, a, input')) return;

    this.isDragging = true;
    this.activePointerId = e.pointerId;
    this.dragStartX = e.clientX;
    this.dragStartPos = this.currentPosition;
    this.lastDragX = e.clientX;
    this.lastDragTime = performance.now();
    this.dragVelocity = 0;
    this.totalDragDist = 0;

    try {
      this.track.setPointerCapture(e.pointerId);
    } catch (_) {}

    this.track.classList.add('is-dragging');
    this.wakeLoop();
  }

  onPointerMove(e) {
    if (!this.isDragging || (this.activePointerId !== null && e.pointerId !== this.activePointerId)) return;

    const now = performance.now();
    const deltaX = e.clientX - this.dragStartX;
    this.totalDragDist = Math.abs(deltaX);
    if (this.totalDragDist > 6) {
      this.didJustDrag = true;
    }

    let rawPos = this.dragStartPos + deltaX;
    // Smooth elastic rubber-band resistance beyond ends
    if (rawPos > this.maxPos) {
      rawPos = this.maxPos + (rawPos - this.maxPos) * 0.28;
    } else if (rawPos < this.minPos) {
      rawPos = this.minPos + (rawPos - this.minPos) * 0.28;
    }

    this.targetPosition = rawPos;
    this.currentPosition = rawPos; // Instant 1:1 response with pointer

    const dt = now - this.lastDragTime;
    if (dt > 0) {
      const instantVel = (e.clientX - this.lastDragX) / dt;
      this.dragVelocity = this.dragVelocity * 0.45 + instantVel * 0.55;
    }
    this.lastDragX = e.clientX;
    this.lastDragTime = now;

    // Live sync focus knob while dragging strip
    const totalSpan = Math.max(1, this.maxPos - this.minPos);
    const dragProgress = (this.maxPos - this.currentPosition) / totalSpan;
    this.updateFocusKnob(dragProgress);
    this.applyTransform();
  }

  onPointerUp(e) {
    if (!this.isDragging) return;
    if (e && this.activePointerId !== null && e.pointerId !== this.activePointerId) return;

    this.isDragging = false;
    this.activePointerId = null;
    this.track.classList.remove('is-dragging');

    // Flick velocity inertia projection into nearest frame
    const timeSinceMove = performance.now() - this.lastDragTime;
    const effectiveVel = timeSinceMove < 80 ? this.dragVelocity : 0;
    const projectedTarget = this.currentPosition + effectiveVel * 175;
    const relativePos = this.centerOffset - projectedTarget;
    let nearestIndex = Math.round(relativePos / this.stepSize);
    nearestIndex = Math.max(0, Math.min(nearestIndex, this.slideCount - 1));

    this.goToIndex(nearestIndex);

    // Clear post-drag click suppression right after the browser finishes the click event turn
    setTimeout(() => {
      this.didJustDrag = false;
      this.totalDragDist = 0;
    }, 60);
  }

  applyTransform() {
    this.track.style.transform = `translate3d(${this.currentPosition.toFixed(2)}px, 0, 0)`;

    const totalSpan = this.stepSize;
    for (let idx = 0; idx < this.slideCount; idx++) {
      const slide = this.slides[idx];
      // Pure analytical distance — zero forced DOM reflow / getBoundingClientRect()
      const distFromCenter = idx * totalSpan + this.currentPosition - this.centerOffset;
      const norm = distFromCenter / totalSpan;
      const clamped = Math.max(-1.35, Math.min(norm, 1.35));
      const absNorm = Math.abs(clamped);

      if (this.prefersReducedMotion) {
        slide.style.transform = 'none';
        slide.style.opacity = absNorm < 0.5 ? '1' : '0.6';
      } else {
        const rotY = clamped * -9.5;
        const scale = Math.max(0.89, 1 - absNorm * 0.085);
        const opacity = Math.max(0.42, 1 - absNorm * 0.48);
        slide.style.transform = `perspective(1000px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        slide.style.opacity = `${opacity.toFixed(3)}`;
      }

      if (absNorm < 0.42) {
        slide.classList.add('is-active-frame');
        if (this.currentIndex !== idx && !this.isDragging && !this.isKnobDragging) {
          this.currentIndex = idx;
          this.updateCounter();
          if (!this.isKnobDragging) this.updateFocusKnob();
        }
      } else {
        slide.classList.remove('is-active-frame');
      }
    }
  }

  wakeLoop() {
    if (this.rafId) return;
    const tick = () => {
      if (!this.isDragging) {
        const diff = this.targetPosition - this.currentPosition;
        this.currentPosition += diff * 0.16;
        this.applyTransform();

        if (!this.isKnobDragging && Math.abs(diff) < 0.12) {
          this.currentPosition = this.targetPosition;
          this.applyTransform();
          this.rafId = null;
          return;
        }
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }
}

export function initSliders() {
  const sliderContainers = document.querySelectorAll('.film-strip-slider');
  const instances = [];
  sliderContainers.forEach((container) => {
    instances.push(new FilmStripSlider(container));
  });
  return instances;
}
