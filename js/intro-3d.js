/**
 * AKASH V G - 3D CINEMATIC INTRO ENGINE (Three.js)
 * Renders into existing #intro-3d-canvas:
 *  - WebGL2 -> WebGL1 -> Static Aperture SVG fallback detection
 *  - Procedural 3D clapboard slate with diagonal stripe hinge + GPU disposal on completion
 *  - 8-blade mechanical aperture iris driven by a single openAmount (0 -> 1) + 24 radial tick notches
 *  - Hitchcock Dolly Zoom (camera.position.z & fov = 2 * atan(h / (2 * d)) * 180 / PI)
 *  - Faint monochrome light-leak gradient sweep during iris opening
 *  - Fullscreen ShaderMaterial pass for stepped 24fps film grain & radial vignette
 *  - Auto-throttle under 40 FPS (drops to PR 1, disables grain & light-leak sweep)
 *  - Pauses automatically on visibilitychange and when sections cover sheet hides canvas
 */

export function initIntro3D(options = {}) {
  const canvas = document.getElementById('intro-3d-canvas');
  const fallbackEl = document.getElementById('intro-aperture-fallback');
  const coverSheet = document.getElementById('sections-cover-sheet');

  if (!canvas) return null;

  function activateFallback(reason) {
    if (reason) console.warn('Intro 3D fallback active:', reason);
    canvas.style.display = 'none';
    if (fallbackEl) fallbackEl.classList.add('is-visible');
    return null;
  }

  if (typeof THREE === 'undefined') {
    return activateFallback('Three.js not loaded');
  }

  // Try WebGL2 first, then WebGL1, then fallback to static SVG
  const ctxAttrs = {
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
    stencil: false,
    depth: true
  };
  let gl = canvas.getContext('webgl2', ctxAttrs);
  if (!gl) {
    gl = canvas.getContext('webgl', ctxAttrs) || canvas.getContext('experimental-webgl', ctxAttrs);
  }
  if (!gl) {
    return activateFallback('Neither WebGL2 nor WebGL1 context is available');
  }

  let width = canvas.clientWidth || window.innerWidth;
  let height = canvas.clientHeight || window.innerHeight;
  let maxPixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
  let lowQualityMode = false;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      context: gl,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    return activateFallback(err);
  }

  renderer.autoClear = false;
  renderer.setPixelRatio(maxPixelRatio);
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  // =========================================================================
  // 1. PRIMARY 3D SCENE & DOLLY CAMERA
  // =========================================================================
  const scene = new THREE.Scene();

  // Reference height kept constant at Z=0 during Hitchcock dolly zoom
  const DOLLY_SUBJECT_HEIGHT = 6.8;
  let dollyDistance = 10.8;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
  function applyDollyCamera(d) {
    dollyDistance = Math.max(2.0, d);
    camera.position.set(0, 0, dollyDistance);
    camera.fov = 2 * Math.atan(DOLLY_SUBJECT_HEIGHT / (2 * dollyDistance)) * (180 / Math.PI);
    camera.updateProjectionMatrix();
  }
  applyDollyCamera(dollyDistance);

  // Monochromatic Studio Lighting
  const ambientLight = new THREE.AmbientLight(0x3a3f47, 1.65);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xf6f7f8, 3.2);
  keyLight.position.set(6, 7, 9);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x8e96a3, 2.3);
  rimLight.position.set(-7, -5, 5);
  scene.add(rimLight);

  const coreLight = new THREE.PointLight(0xc9d6e4, 1.4, 9.0);
  coreLight.position.set(0, 0, -1.2);
  scene.add(coreLight);

  // Shared Monochrome Metallic & Optical Materials
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdcdfe3,
    metalness: 0.94,
    roughness: 0.17
  });

  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x262930,
    metalness: 0.9,
    roughness: 0.34
  });

  const platinumMat = new THREE.MeshStandardMaterial({
    color: 0xbec5cf,
    metalness: 0.92,
    roughness: 0.22,
    side: THREE.DoubleSide
  });

  const bladeSteelMat = new THREE.MeshStandardMaterial({
    color: 0x353942,
    metalness: 0.88,
    roughness: 0.28,
    side: THREE.DoubleSide
  });

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xb8c4d2,
    wireframe: true,
    transparent: true,
    opacity: 0.42
  });

  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xeef1f5
  });

  // =========================================================================
  // 2. APERTURE OPTIC & BACKGROUND DEPTH STAGES (Affected by Dolly FOV Shift)
  // =========================================================================
  const masterGroup = new THREE.Group();
  scene.add(masterGroup);

  // Foreground Lens Plane (Z = 0 — keeps apparent scale locked during dolly)
  const apertureAssembly = new THREE.Group();
  masterGroup.add(apertureAssembly);

  const outerGroup = new THREE.Group();
  apertureAssembly.add(outerGroup);

  const outerBezelGeo = new THREE.TorusGeometry(2.85, 0.06, 14, 48);
  const outerBezel = new THREE.Mesh(outerBezelGeo, chromeMat);
  outerGroup.add(outerBezel);

  // Keep 24 Calibrated Radial Tick Notches
  const tickGeo = new THREE.BoxGeometry(0.032, 0.13, 0.045);
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, i % 6 === 0 ? chromeMat : darkSteelMat);
    tick.position.set(Math.cos(angle) * 2.85, Math.sin(angle) * 2.85, 0.02);
    tick.rotation.z = angle;
    outerGroup.add(tick);
  }

  // Inner Housing Ring
  const innerHousingGeo = new THREE.TorusGeometry(2.05, 0.042, 12, 48);
  const innerHousing = new THREE.Mesh(innerHousingGeo, platinumMat);
  apertureAssembly.add(innerHousing);

  // 8 Mechanical Aperture Blades driven by ONE single openAmount (0 to 1)
  const bladeGroup = new THREE.Group();
  apertureAssembly.add(bladeGroup);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.lineTo(-1.82, 0.42);
  bladeShape.lineTo(-1.32, 1.42);
  bladeShape.lineTo(-0.22, 1.05);
  bladeShape.closePath();

  const bladeGeo = new THREE.ShapeGeometry(bladeShape);
  const bladePivots = [];
  const pinRadius = 1.98;

  for (let b = 0; b < 8; b++) {
    const baseAngle = (b / 8) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(
      Math.cos(baseAngle) * pinRadius,
      Math.sin(baseAngle) * pinRadius,
      0.04 + (b % 2) * 0.015
    );
    pivot.rotation.z = baseAngle;

    const leaf = new THREE.Mesh(bladeGeo, bladeSteelMat);
    pivot.add(leaf);
    bladeGroup.add(pivot);
    bladePivots.push({ pivot, baseAngle });
  }

  // Deep Background Optical Elements (Offset at Z < 0 so Dolly Zoom visibly shifts perspective!)
  const deepStageGroup = new THREE.Group();
  masterGroup.add(deepStageGroup);

  const gimbalRingGeo = new THREE.TorusGeometry(3.25, 0.05, 12, 48);
  const gimbalRing = new THREE.Mesh(gimbalRingGeo, darkSteelMat);
  gimbalRing.position.z = -2.2;
  deepStageGroup.add(gimbalRing);

  const rearRingGeo = new THREE.TorusGeometry(4.1, 0.035, 12, 48);
  const rearRing = new THREE.Mesh(rearRingGeo, chromeMat);
  rearRing.position.z = -3.8;
  deepStageGroup.add(rearRing);

  const prismGroup = new THREE.Group();
  prismGroup.position.z = -1.6;
  deepStageGroup.add(prismGroup);

  const prismGeo = new THREE.IcosahedronGeometry(1.18, 0);
  const prismWire = new THREE.Mesh(prismGeo, wireMat);
  prismGroup.add(prismWire);

  // Orbiting Spark Nodes
  const sparkGeo = new THREE.SphereGeometry(0.042, 12, 12);
  const sparkA = new THREE.Mesh(sparkGeo, sparkMat);
  const sparkB = new THREE.Mesh(sparkGeo, sparkMat);
  deepStageGroup.add(sparkA);
  deepStageGroup.add(sparkB);

  // =========================================================================
  // 3. FAINT MONOCHROME LIGHT-LEAK GRADIENT PLANE (Sweeps on Iris Open)
  // =========================================================================
  const lightLeakUniforms = {
    uOpacity: { value: 0.0 }
  };
  const lightLeakGeo = new THREE.PlaneGeometry(5.5, 12.0);
  const lightLeakMat = new THREE.ShaderMaterial({
    uniforms: lightLeakUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float horiz = exp(-pow((vUv.x - 0.5) * 3.1, 2.0));
        float vert = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
        float intensity = horiz * vert * uOpacity * 0.22;
        gl_FragColor = vec4(vec3(0.92, 0.94, 0.97), intensity);
      }
    `
  });
  const lightLeakMesh = new THREE.Mesh(lightLeakGeo, lightLeakMat);
  lightLeakMesh.position.set(-6.0, 0, -0.8);
  lightLeakMesh.rotation.z = -0.34;
  lightLeakMesh.visible = false;
  scene.add(lightLeakMesh);

  // =========================================================================
  // 4. PROCEDURAL THREE.JS CLAPBOARD SLATE (1.2s - 2.2s, Disposed After)
  // =========================================================================
  let slateResources = null;

  function createStripeTexture() {
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 512;
    texCanvas.height = 128;
    const ctx = texCanvas.getContext('2d');
    ctx.fillStyle = '#121417';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#dfe4ec';
    for (let x = -128; x < 640; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 128);
      ctx.lineTo(x + 32, 128);
      ctx.lineTo(x + 96, 0);
      ctx.lineTo(x + 64, 0);
      ctx.closePath();
      ctx.fill();
    }
    const texture = new THREE.CanvasTexture(texCanvas);
    texture.needsUpdate = true;
    return texture;
  }

  function createSlateBodyTexture() {
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 512;
    texCanvas.height = 320;
    const ctx = texCanvas.getContext('2d');

    ctx.fillStyle = '#121316';
    ctx.fillRect(0, 0, 512, 320);

    ctx.strokeStyle = '#6b717b';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, 496, 304);

    // Horizontal rule dividers
    ctx.strokeStyle = '#34373c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 90);
    ctx.lineTo(488, 90);
    ctx.moveTo(24, 175);
    ctx.lineTo(488, 175);
    ctx.moveTo(256, 175);
    ctx.lineTo(256, 290);
    ctx.stroke();

    ctx.fillStyle = '#eef1f5';
    ctx.font = '600 28px monospace';
    ctx.fillText('AKASH V G // 35MM', 28, 56);

    ctx.fillStyle = '#9aa1ad';
    ctx.font = '500 18px monospace';
    ctx.fillText('ANAMORPHIC 2.39:1 // 24 FPS', 28, 138);

    ctx.fillStyle = '#eef1f5';
    ctx.font = '600 22px monospace';
    ctx.fillText('SCENE 01', 28, 224);
    ctx.fillText('TAKE 01', 278, 224);

    ctx.fillStyle = '#8b929c';
    ctx.font = '500 16px monospace';
    ctx.fillText('DIR. AKASH V G', 28, 268);
    ctx.fillText('35MM T1.4', 278, 268);

    const texture = new THREE.CanvasTexture(texCanvas);
    texture.needsUpdate = true;
    return texture;
  }

  function buildSlate() {
    if (slateResources) return slateResources;

    const group = new THREE.Group();
    group.position.set(0, 0, 2.2);
    group.visible = false;

    const stripeTex = createStripeTexture();
    const bodyTex = createSlateBodyTexture();

    const bodyGeo = new THREE.PlaneGeometry(3.2, 2.0);
    const bodyMat = new THREE.MeshStandardMaterial({
      map: bodyTex,
      roughness: 0.45,
      metalness: 0.25,
      transparent: true,
      opacity: 0
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.set(0, -0.22, 0);
    group.add(bodyMesh);

    const baseBarGeo = new THREE.PlaneGeometry(3.2, 0.34);
    const stripeMat = new THREE.MeshStandardMaterial({
      map: stripeTex,
      roughness: 0.38,
      metalness: 0.35,
      transparent: true,
      opacity: 0
    });
    const baseBarMesh = new THREE.Mesh(baseBarGeo, stripeMat);
    baseBarMesh.position.set(0, 0.96, 0.01);
    group.add(baseBarMesh);

    // Hinged top clapper arm pivoting cleanly from left side (-1.6, 1.13)
    const armPivot = new THREE.Group();
    armPivot.position.set(-1.6, 1.14, 0.02);
    const armGeo = new THREE.PlaneGeometry(3.2, 0.34);
    const armMesh = new THREE.Mesh(armGeo, stripeMat);
    armMesh.position.set(1.6, 0.17, 0);
    armPivot.add(armMesh);
    group.add(armPivot);

    scene.add(group);
    slateResources = {
      group,
      armPivot,
      bodyMat,
      stripeMat,
      geometries: [bodyGeo, baseBarGeo, armGeo],
      textures: [stripeTex, bodyTex]
    };
    return slateResources;
  }

  function disposeSlate() {
    if (!slateResources) return;
    scene.remove(slateResources.group);
    slateResources.geometries.forEach((g) => g.dispose());
    slateResources.textures.forEach((t) => t.dispose());
    slateResources.bodyMat.dispose();
    slateResources.stripeMat.dispose();
    slateResources = null;
  }

  buildSlate();

  // =========================================================================
  // 5. FULLSCREEN SHADERMATERIAL PASS (OPTICAL GROUND-GLASS GRID & VIGNETTE)
  // Smooth anti-aliased rangefinder focal rings, safe-area grid & studio vignette
  // =========================================================================
  const grainScene = new THREE.Scene();
  const grainCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const grainUniforms = {
    uTime: { value: 0 },
    uGrainEnabled: { value: 1.0 },
    uResolution: { value: new THREE.Vector2(width, height) }
  };

  const grainQuadGeo = new THREE.PlaneGeometry(2, 2);
  const grainQuadMat = new THREE.ShaderMaterial({
    uniforms: grainUniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uGrainEnabled;
      uniform vec2 uResolution;
      varying vec2 vUv;

      void main() {
        vec2 centered = vUv - 0.5;
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 p = vec2(centered.x * aspect, centered.y);
        float dist = length(p);

        // Smooth satin obsidian studio vignette (no static noise or flicker)
        float vignetteAlpha = smoothstep(0.28, 0.98, dist) * 0.80;

        // Precision optical viewfinder ground-glass rings & rule-of-thirds ticks
        float px = 1.5 / max(uResolution.y, 1.0);
        float ringOuter = 1.0 - smoothstep(0.0, px * 1.4, abs(dist - 0.42));
        float ringInner = 1.0 - smoothstep(0.0, px * 1.4, abs(dist - 0.25));

        float thirdV = 1.0 - smoothstep(0.0, px, abs(abs(centered.x) - 0.1667));
        float thirdH = 1.0 - smoothstep(0.0, px, abs(abs(centered.y) - 0.1667));
        float gridMask = smoothstep(0.45, 0.12, dist);

        // Gentle, eye-friendly slow satin light drift
        float silkWave = (sin((p.x + p.y) * 2.2 + uTime * 0.28) * 0.5 + 0.5) * 0.025 * uGrainEnabled;

        float reticleGlow = (ringOuter * 0.055 + ringInner * 0.04 + (thirdV + thirdH) * 0.018 * gridMask) * uGrainEnabled;
        vec3 col = mix(vec3(0.02, 0.025, 0.03), vec3(0.80, 0.85, 0.92), clamp((reticleGlow + silkWave) * 5.0, 0.0, 1.0));
        float totalAlpha = clamp(vignetteAlpha + reticleGlow + silkWave, 0.0, 0.86);

        gl_FragColor = vec4(col, totalAlpha);
      }
    `
  });
  const grainQuad = new THREE.Mesh(grainQuadGeo, grainQuadMat);
  grainScene.add(grainQuad);

  // =========================================================================
  // 6. APERTURE & RUNTIME CONTROL STATE
  // =========================================================================
  let openAmount = 0.0; // Single source of truth for iris blades (0 -> 1)
  let breatheAmplitude = 0.0;
  let continuousMotion = true;
  let pausedExternally = false;
  let pausedByHidden = document.hidden;
  let rafId = null;

  let targetTiltX = 0;
  let targetTiltY = 0;
  let currentTiltX = 0;
  let currentTiltY = 0;
  let clockSec = 0;

  // FPS auto-throttle tracking (<40 FPS continuously for 2 seconds)
  let lastFrameMs = performance.now();
  let lowFpsAccumMs = 0;

  function updateIrisBlades(effectiveOpen) {
    const clamped = Math.max(0, Math.min(1, effectiveOpen));
    // Closed angle sweeps inward (+0.08 rad), open swings outward (-0.84 rad)
    const swing = 0.08 - clamped * 0.92;
    for (let i = 0; i < bladePivots.length; i++) {
      const item = bladePivots[i];
      item.pivot.rotation.z = item.baseAngle + swing;
    }
  }
  updateIrisBlades(openAmount);

  function renderFrameNow() {
    renderer.clear();
    renderer.render(scene, camera);
    renderer.clearDepth();
    renderer.render(grainScene, grainCamera);
  }

  function tick(now) {
    if (pausedExternally || pausedByHidden) {
      rafId = null;
      return;
    }

    // Pause automatically when sections cover sheet hides the canvas
    if (coverSheet && coverSheet.getBoundingClientRect().top <= 0) {
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(tick);

    const deltaMs = Math.min(100, Math.max(1, now - lastFrameMs));
    lastFrameMs = now;
    const currentFps = 1000 / deltaMs;

    // Auto-throttle check: < 40 FPS continuously for 2000ms
    if (!lowQualityMode) {
      if (currentFps < 40) {
        lowFpsAccumMs += deltaMs;
        if (lowFpsAccumMs >= 2000) {
          lowQualityMode = true;
          maxPixelRatio = 1;
          renderer.setPixelRatio(1);
          renderer.setSize(width, height, false);
          grainUniforms.uGrainEnabled.value = 0.0;
          lightLeakMesh.visible = false;
          lightLeakUniforms.uOpacity.value = 0.0;
          canvas.classList.remove('is-soft-rack');
          canvas.classList.add('is-low-fps');
          options.onLowFps?.();
        }
      } else {
        lowFpsAccumMs = 0;
      }
    }

    clockSec += deltaMs * 0.001;
    grainUniforms.uTime.value = clockSec;

    if (continuousMotion) {
      outerGroup.rotation.z += 0.0022;
      gimbalRing.rotation.x += 0.0038;
      gimbalRing.rotation.y += 0.003;
      rearRing.rotation.z -= 0.0028;
      prismGroup.rotation.x -= 0.0055;
      prismGroup.rotation.y += 0.0065;

      // Single openAmount + optional subtle breathing pulse
      const pulse = breatheAmplitude > 0 ? Math.sin(clockSec * 1.9) * breatheAmplitude : 0;
      updateIrisBlades(openAmount + pulse);

      sparkA.position.set(
        Math.cos(clockSec * 1.3) * 2.55,
        Math.sin(clockSec * 1.3) * 2.55,
        -1.2 + Math.sin(clockSec * 1.8) * 0.7
      );
      sparkB.position.set(
        Math.cos(-clockSec * 1.05 + Math.PI) * 2.1,
        Math.sin(-clockSec * 1.05 + Math.PI) * 2.1,
        -2.0 + Math.cos(clockSec * 1.5) * 0.65
      );

      currentTiltX += (targetTiltX - currentTiltX) * 0.06;
      currentTiltY += (targetTiltY - currentTiltY) * 0.06;
      masterGroup.rotation.x = currentTiltY * 0.32;
      masterGroup.rotation.y = currentTiltX * 0.42;
    }

    renderFrameNow();
  }

  function startLoop() {
    if (pausedExternally || pausedByHidden || rafId) return;
    if (coverSheet && coverSheet.getBoundingClientRect().top <= 0) return;
    lastFrameMs = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function onVisibilityChange() {
    pausedByHidden = document.hidden;
    if (pausedByHidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!pausedByHidden && continuousMotion) {
      startLoop();
    }
  }
  document.addEventListener('visibilitychange', onVisibilityChange);

  function onResize() {
    if (!canvas) return;
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    grainUniforms.uResolution.value.set(width, height);
    renderer.setPixelRatio(lowQualityMode ? 1 : maxPixelRatio);
    renderer.setSize(width, height, false);
    if (!continuousMotion || pausedExternally) {
      renderFrameNow();
    }
  }
  window.addEventListener('resize', onResize, { passive: true });

  startLoop();

  // =========================================================================
  // 7. PUBLIC API FOR LOADER TIMELINE & SCROLL HANDOFF
  // =========================================================================
  return {
    setOpenAmount(val) {
      openAmount = Math.max(0, Math.min(1, val));
      const pulse = breatheAmplitude > 0 ? Math.sin(clockSec * 1.9) * breatheAmplitude : 0;
      updateIrisBlades(openAmount + pulse);
    },
    setBreatheAmplitude(val) {
      breatheAmplitude = Math.max(0, Math.min(0.12, val));
    },
    setDolly(distance) {
      applyDollyCamera(distance);
    },
    setSlateState({ opacity = 0, armAngle = 0, scale = 1, visible = true } = {}) {
      const slate = slateResources || buildSlate();
      slate.group.visible = visible && opacity > 0.005;
      slate.bodyMat.opacity = opacity;
      slate.stripeMat.opacity = opacity;
      slate.armPivot.rotation.z = armAngle;
      slate.group.scale.setScalar(scale);
    },
    ensureSlate() {
      return buildSlate();
    },
    disposeSlate,
    setLightLeak(xPos, opacity) {
      if (lowQualityMode || opacity <= 0.005) {
        lightLeakMesh.visible = false;
        lightLeakUniforms.uOpacity.value = 0;
        return;
      }
      lightLeakMesh.visible = true;
      lightLeakMesh.position.x = xPos;
      lightLeakUniforms.uOpacity.value = opacity;
    },
    setSoftRack(enabled) {
      if (lowQualityMode) {
        canvas.classList.remove('is-soft-rack');
        return;
      }
      canvas.classList.toggle('is-soft-rack', Boolean(enabled));
    },
    isLowQualityMode() {
      return lowQualityMode;
    },
    setTilt(nx, ny) {
      targetTiltX = nx;
      targetTiltY = -ny;
    },
    setFinalStaticFrame() {
      continuousMotion = false;
      disposeSlate();
      lightLeakMesh.visible = false;
      grainUniforms.uGrainEnabled.value = 0.0;
      canvas.classList.remove('is-soft-rack');
      openAmount = 0.85;
      breatheAmplitude = 0;
      updateIrisBlades(openAmount);
      applyDollyCamera(6.2);
      masterGroup.rotation.set(0, 0, 0);
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      renderFrameNow();
    },
    pause() {
      pausedExternally = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    resume() {
      pausedExternally = false;
      continuousMotion = true;
      if (!pausedByHidden) {
        startLoop();
      }
    },
    destroy() {
      pausedExternally = true;
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      disposeSlate();
      outerBezelGeo.dispose();
      tickGeo.dispose();
      innerHousingGeo.dispose();
      bladeGeo.dispose();
      gimbalRingGeo.dispose();
      rearRingGeo.dispose();
      prismGeo.dispose();
      sparkGeo.dispose();
      lightLeakGeo.dispose();
      lightLeakMat.dispose();
      grainQuadGeo.dispose();
      grainQuadMat.dispose();
      chromeMat.dispose();
      darkSteelMat.dispose();
      platinumMat.dispose();
      bladeSteelMat.dispose();
      wireMat.dispose();
      sparkMat.dispose();
      renderer.dispose();
    }
  };
}
