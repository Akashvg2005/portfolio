/**
 * AKASH V G — 3D 35mm STUDIO CINEMA CAMERA RIG (01 / EXPOSURE)
 *
 * Monochromatic Three.js motion-picture cinema camera assembly:
 * - Anodized billet chassis with brushed chrome bevel trim & side footage dial
 * - Dual top-mounted 35mm coaxial film magazine reels with rotating spoked hubs
 * - Rear optical viewfinder eyepiece & machined top carry handle
 * - 15mm chrome support rods, bridge baseplate & side follow-focus cine wheel
 * - Stepped cinema prime lens with 36-tooth instanced gear ring, 8-blade iris & convex glass
 * - Clip-on matte box with articulated top French flag sunshade
 * - Procedural studio softbox PMREM environment reflection map (theme-aware Noir / Chrome)
 * - Pointer-capture drag-to-orbit + hover parallax + GSAP ScrollTrigger + Lenis scrub choreography
 */

export function initThreeScene() {
  const canvas = document.getElementById('hero-lens-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const container = canvas.parentElement;
  let width = container.clientWidth || window.innerWidth;
  let height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0.12, 8.2);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    return;
  }

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  // =========================================================================
  // 1. PROCEDURAL STUDIO SOFTBOX ENVIRONMENT & MONOCHROME LIGHTING
  // =========================================================================
  let envRT = null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0b0c0e);

    const panelGeo = new THREE.PlaneGeometry(10, 10);
    const panelBright = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const panelSoft = new THREE.MeshBasicMaterial({ color: 0x9aa0a8, side: THREE.DoubleSide });
    const panelStrip = new THREE.MeshBasicMaterial({ color: 0xe6e8ec, side: THREE.DoubleSide });

    const topSoftbox = new THREE.Mesh(panelGeo, panelBright);
    topSoftbox.position.set(0, 7, 2);
    topSoftbox.rotation.x = Math.PI / 2;
    envScene.add(topSoftbox);

    const keySoftbox = new THREE.Mesh(new THREE.PlaneGeometry(8, 12), panelStrip);
    keySoftbox.position.set(7, 2, 6);
    keySoftbox.lookAt(0, 0, 0);
    envScene.add(keySoftbox);

    const rimSoftbox = new THREE.Mesh(new THREE.PlaneGeometry(6, 11), panelSoft);
    rimSoftbox.position.set(-7, -1, 4);
    rimSoftbox.lookAt(0, 0, 0);
    envScene.add(rimSoftbox);

    envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();
  } catch (_) {
    // Safe fallback to direct studio lights only
  }

  const hemiLight = new THREE.HemisphereLight(0xf2f4f7, 0x1c1e22, 1.05);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.7);
  keyLight.position.set(5.5, 6.5, 8.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xaab0b8, 2.0);
  rimLight.position.set(-6.5, -2.5, 4.5);
  scene.add(rimLight);

  const topEdgeLight = new THREE.DirectionalLight(0xe4e6ea, 1.45);
  topEdgeLight.position.set(0.5, 8.0, -3.5);
  scene.add(topEdgeLight);

  // =========================================================================
  // 2. MONOCHROME CAMERA HARDWARE MATERIALS
  // =========================================================================
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e5e9,
    metalness: 0.94,
    roughness: 0.16,
    envMapIntensity: 1.25
  });

  const satinAluminiumMat = new THREE.MeshStandardMaterial({
    color: 0xb6bbc2,
    metalness: 0.88,
    roughness: 0.28,
    envMapIntensity: 1.1
  });

  const anodizedBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d21,
    metalness: 0.72,
    roughness: 0.38,
    envMapIntensity: 0.95
  });

  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x343840,
    metalness: 0.84,
    roughness: 0.34,
    envMapIntensity: 1.05
  });

  const matteBaffleMat = new THREE.MeshStandardMaterial({
    color: 0x101114,
    metalness: 0.28,
    roughness: 0.78
  });

  const filmRibbonMat = new THREE.MeshStandardMaterial({
    color: 0x24262b,
    metalness: 0.35,
    roughness: 0.24,
    side: THREE.DoubleSide
  });

  const opticalGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f6f8,
    metalness: 0.06,
    roughness: 0.04,
    transmission: 0.82,
    thickness: 0.9,
    ior: 1.52,
    reflectivity: 0.96,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.72
  });

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xc8ccd2,
    metalness: 0.92,
    roughness: 0.24,
    side: THREE.DoubleSide
  });

  // =========================================================================
  // 3. BUILD 35mm MOTION PICTURE CINEMA CAMERA RIG
  // =========================================================================
  const rigGroup = new THREE.Group();
  rigGroup.position.set(0, -0.22, 0);

  // --- A. Main Anodized Chassis Body ---
  const chassisGroup = new THREE.Group();
  const bodyCore = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.38, 2.05), anodizedBlackMat);
  chassisGroup.add(bodyCore);

  // Machined Chrome Edge Rails on chassis top & bottom
  const railGeo = new THREE.BoxGeometry(1.54, 0.07, 2.1);
  const topRail = new THREE.Mesh(railGeo, chromeMat);
  topRail.position.y = 0.7;
  chassisGroup.add(topRail);

  const bottomRail = new THREE.Mesh(railGeo, satinAluminiumMat);
  bottomRail.position.y = -0.7;
  chassisGroup.add(bottomRail);

  // Operator-side (+X) Recessed Film Chamber Door Plate & Footage Counter Dial
  const doorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.06, 1.62), gunmetalMat);
  doorPlate.position.set(0.75, 0, -0.04);
  chassisGroup.add(doorPlate);

  const latchBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.09), chromeMat);
  latchBar.position.set(0.79, 0.02, -0.68);
  chassisGroup.add(latchBar);

  // Side Telemetry & Footage Counter Gauge Dial
  const dialHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.08, 32),
    chromeMat
  );
  dialHousing.rotation.z = Math.PI / 2;
  dialHousing.position.set(0.77, 0.22, 0.34);
  chassisGroup.add(dialHousing);

  const dialFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.09, 24),
    matteBaffleMat
  );
  dialFace.rotation.z = Math.PI / 2;
  dialFace.position.set(0.775, 0.22, 0.34);
  chassisGroup.add(dialFace);

  const dialNeedlePivot = new THREE.Group();
  dialNeedlePivot.position.set(0.825, 0.22, 0.34);
  const dialNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.02), chromeMat);
  dialNeedle.position.y = 0.05;
  dialNeedlePivot.add(dialNeedle);
  chassisGroup.add(dialNeedlePivot);

  // Secondary exposure knob below footage dial
  const sideKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.11, 20),
    satinAluminiumMat
  );
  sideKnob.rotation.z = Math.PI / 2;
  sideKnob.position.set(0.79, -0.24, 0.34);
  chassisGroup.add(sideKnob);

  // Opposite (-X) ventilation cooling fins
  for (let v = 0; v < 5; v++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 1.18), satinAluminiumMat);
    fin.position.set(-0.75, -0.32 + v * 0.16, -0.06);
    chassisGroup.add(fin);
  }

  // --- B. Rear Optical Viewfinder Eyepiece (-Z, angled out to operator side) ---
  const viewfinderGroup = new THREE.Group();
  viewfinderGroup.position.set(0.32, 0.26, -1.04);
  viewfinderGroup.rotation.y = 0.22;

  const vfTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.72, 24),
    gunmetalMat
  );
  vfTube.rotation.x = Math.PI / 2;
  vfTube.position.z = -0.34;
  viewfinderGroup.add(vfTube);

  const vfRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.032, 16, 32), chromeMat);
  vfRing.position.z = -0.68;
  viewfinderGroup.add(vfRing);

  const vfEyecup = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 16, 32), matteBaffleMat);
  vfEyecup.position.z = -0.74;
  viewfinderGroup.add(vfEyecup);

  chassisGroup.add(viewfinderGroup);

  // --- C. Machined Top Carry Handle & Magazine Deck ---
  const handleGroup = new THREE.Group();
  handleGroup.position.set(0, 0.74, 0.56);

  const postGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.32, 16);
  const frontPost = new THREE.Mesh(postGeo, chromeMat);
  frontPost.position.set(0, 0.16, 0.36);
  handleGroup.add(frontPost);

  const midPost = new THREE.Mesh(postGeo, chromeMat);
  midPost.position.set(0, 0.16, -0.14);
  handleGroup.add(midPost);

  const gripBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.88), gunmetalMat);
  gripBar.position.set(0, 0.34, 0.14);
  handleGroup.add(gripBar);

  const gripTopTrim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.82), chromeMat);
  gripTopTrim.position.set(0, 0.4, 0.14);
  handleGroup.add(gripTopTrim);

  chassisGroup.add(handleGroup);

  // --- D. Dual Coaxial 35mm Film Magazine Reels (Signature Cinema Silhouette) ---
  function createFilmReel(radius) {
    const reel = new THREE.Group();

    // Outer metallic flange ring
    const outerRim = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.055, 16, 48),
      chromeMat
    );
    outerRim.rotation.y = Math.PI / 2;
    reel.add(outerRim);

    // Side disc rim with inner film core
    const filmPack = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.76, radius * 0.76, 0.24, 36),
      filmRibbonMat
    );
    filmPack.rotation.z = Math.PI / 2;
    reel.add(filmPack);

    // Dual spoked faceplates (left and right sides of the reel)
    const spokeGeo = new THREE.BoxGeometry(0.025, radius * 1.88, 0.085);
    for (const sideX of [-0.14, 0.14]) {
      const sideFlange = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.94, 0.028, 12, 40),
        satinAluminiumMat
      );
      sideFlange.rotation.y = Math.PI / 2;
      sideFlange.position.x = sideX;
      reel.add(sideFlange);

      for (let s = 0; s < 3; s++) {
        const spoke = new THREE.Mesh(spokeGeo, chromeMat);
        spoke.position.x = sideX;
        spoke.rotation.x = (s / 3) * Math.PI;
        reel.add(spoke);
      }
    }

    // Center spindle lock hub
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.36, 20),
      chromeMat
    );
    hub.rotation.z = Math.PI / 2;
    reel.add(hub);

    const hubCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.4, 16),
      anodizedBlackMat
    );
    hubCap.rotation.z = Math.PI / 2;
    reel.add(hubCap);

    return reel;
  }

  const magazineDeck = new THREE.Group();
  magazineDeck.position.set(0, 0.76, -0.35);

  // Magazine throat adapter connecting chassis to twin reels
  const magThroat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.96), anodizedBlackMat);
  magThroat.position.set(0, 0.16, 0);
  magazineDeck.add(magThroat);

  const feedReel = createFilmReel(0.72);
  feedReel.position.set(0, 0.88, -0.52);
  magazineDeck.add(feedReel);

  const takeupReel = createFilmReel(0.72);
  takeupReel.position.set(0, 0.78, 0.38);
  magazineDeck.add(takeupReel);

  // Film bridge strip tensioned between the two reels
  const filmBridge = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.92), filmRibbonMat);
  filmBridge.position.set(0, 0.25, -0.06);
  filmBridge.rotation.x = Math.PI / 2;
  magazineDeck.add(filmBridge);

  chassisGroup.add(magazineDeck);
  rigGroup.add(chassisGroup);

  // --- E. Bridge Baseplate & Dual 15mm Chrome Support Rods ---
  const baseplate = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.18, 2.38), anodizedBlackMat);
  baseplate.position.set(0, -0.82, 0.24);
  rigGroup.add(baseplate);

  const rodGeo = new THREE.CylinderGeometry(0.055, 0.055, 3.05, 18);
  for (const rodX of [-0.46, 0.46]) {
    const rod = new THREE.Mesh(rodGeo, chromeMat);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(rodX, -0.82, 1.38);
    rigGroup.add(rod);

    const endCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.08, 16),
      anodizedBlackMat
    );
    endCap.rotation.x = Math.PI / 2;
    endCap.position.set(rodX, -0.82, 2.91);
    rigGroup.add(endCap);
  }

  // --- F. Cinema Prime Lens Assembly (+Z front mount) ---
  const lensAssembly = new THREE.Group();
  lensAssembly.position.set(0, 0.04, 1.03);

  // PL Mount Flange
  const plMount = new THREE.Mesh(
    new THREE.CylinderGeometry(0.74, 0.78, 0.22, 48),
    chromeMat
  );
  plMount.rotation.x = Math.PI / 2;
  plMount.position.z = 0.11;
  lensAssembly.add(plMount);

  // Main Anodized Lens Barrel
  const lensBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 0.68, 1.02, 48),
    anodizedBlackMat
  );
  lensBarrel.rotation.x = Math.PI / 2;
  lensBarrel.position.z = 0.72;
  lensAssembly.add(lensBarrel);

  // Knurled Focus Gear Ring (InstancedMesh of 36 precision teeth for 60fps efficiency)
  const focusGearRing = new THREE.Group();
  focusGearRing.position.z = 0.68;

  const gearBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.70, 0.70, 0.28, 48),
    gunmetalMat
  );
  gearBase.rotation.x = Math.PI / 2;
  focusGearRing.add(gearBase);

  const toothCount = 36;
  const toothGeo = new THREE.BoxGeometry(0.036, 0.06, 0.27);
  const teethMesh = new THREE.InstancedMesh(toothGeo, chromeMat, toothCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < toothCount; i++) {
    const a = (i / toothCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.71, Math.sin(a) * 0.71, 0);
    dummy.rotation.set(0, 0, a);
    dummy.updateMatrix();
    teethMesh.setMatrixAt(i, dummy.matrix);
  }
  teethMesh.instanceMatrix.needsUpdate = true;
  focusGearRing.add(teethMesh);
  lensAssembly.add(focusGearRing);

  // Front Chrome Filter Bezel Ring
  const frontBezel = new THREE.Mesh(new THREE.TorusGeometry(0.67, 0.055, 20, 48), chromeMat);
  frontBezel.position.z = 1.24;
  lensAssembly.add(frontBezel);

  // Convex Front Optical Glass Element
  const frontGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.36),
    opticalGlassMat
  );
  frontGlass.rotation.x = Math.PI / 2;
  frontGlass.position.z = 0.88;
  lensAssembly.add(frontGlass);

  // 8-Blade Mechanical Iris Diaphragm inside Lens
  const irisGroup = new THREE.Group();
  irisGroup.position.z = 1.02;
  const irisBladeShape = new THREE.Shape();
  irisBladeShape.moveTo(0, 0);
  irisBladeShape.lineTo(0.46, 0.09);
  irisBladeShape.lineTo(0.38, 0.42);
  irisBladeShape.lineTo(-0.04, 0.28);
  irisBladeShape.closePath();

  const irisBladeGeo = new THREE.ShapeGeometry(irisBladeShape);
  const irisBlades = [];
  const bladeCount = 8;
  for (let b = 0; b < bladeCount; b++) {
    const pivot = new THREE.Group();
    const angle = (b / bladeCount) * Math.PI * 2;
    pivot.position.set(Math.cos(angle) * 0.46, Math.sin(angle) * 0.46, 0);
    pivot.rotation.z = angle + 2.38;
    const mesh = new THREE.Mesh(irisBladeGeo, bladeMat);
    pivot.add(mesh);
    irisGroup.add(pivot);
    irisBlades.push({ pivot, baseRot: angle + 2.38 });
  }
  lensAssembly.add(irisGroup);

  function setIrisOpen(openAmount) {
    const clamped = Math.max(0.08, Math.min(1, openAmount));
    // Open rotates blades outward (-0.58 rad), Closed swings them inward (+0.12 rad)
    const swing = (1 - clamped) * 0.68 - 0.56;
    for (let i = 0; i < irisBlades.length; i++) {
      irisBlades[i].pivot.rotation.z = irisBlades[i].baseRot + swing;
    }
  }
  setIrisOpen(0.82);

  // --- G. Clip-On Matte Box & Hinged Top French Flag ---
  const matteBoxGroup = new THREE.Group();
  matteBoxGroup.position.z = 1.38;

  // Matte-black rectangular cinema hood (4 walls with chamfered front look)
  const mbWidth = 1.68;
  const mbHeight = 1.18;
  const mbDepth = 0.52;
  const wallT = 0.06;

  const mbTop = new THREE.Mesh(new THREE.BoxGeometry(mbWidth, wallT, mbDepth), matteBaffleMat);
  mbTop.position.set(0, mbHeight / 2, 0);
  matteBoxGroup.add(mbTop);

  const mbBottom = new THREE.Mesh(new THREE.BoxGeometry(mbWidth, wallT, mbDepth), matteBaffleMat);
  mbBottom.position.set(0, -mbHeight / 2, 0);
  matteBoxGroup.add(mbBottom);

  const mbLeft = new THREE.Mesh(new THREE.BoxGeometry(wallT, mbHeight + wallT, mbDepth), matteBaffleMat);
  mbLeft.position.set(-mbWidth / 2, 0, 0);
  matteBoxGroup.add(mbLeft);

  const mbRight = new THREE.Mesh(new THREE.BoxGeometry(wallT, mbHeight + wallT, mbDepth), matteBaffleMat);
  mbRight.position.set(mbWidth / 2, 0, 0);
  matteBoxGroup.add(mbRight);

  // Thin Brushed Silver Border Bevel around front face of Matte Box
  const mbFrontFrameH = new THREE.BoxGeometry(mbWidth + 0.07, 0.032, 0.03);
  const mbFrontFrameV = new THREE.BoxGeometry(0.032, mbHeight + 0.07, 0.03);

  const trimTop = new THREE.Mesh(mbFrontFrameH, chromeMat);
  trimTop.position.set(0, mbHeight / 2, mbDepth / 2);
  matteBoxGroup.add(trimTop);

  const trimBot = new THREE.Mesh(mbFrontFrameH, satinAluminiumMat);
  trimBot.position.set(0, -mbHeight / 2, mbDepth / 2);
  matteBoxGroup.add(trimBot);

  const trimL = new THREE.Mesh(mbFrontFrameV, satinAluminiumMat);
  trimL.position.set(-mbWidth / 2, 0, mbDepth / 2);
  matteBoxGroup.add(trimL);

  const trimR = new THREE.Mesh(mbFrontFrameV, chromeMat);
  trimR.position.set(mbWidth / 2, 0, mbDepth / 2);
  matteBoxGroup.add(trimR);

  // Articulated Top French Flag (Eyebrow Glare Shield)
  const flagPivot = new THREE.Group();
  flagPivot.position.set(0, mbHeight / 2 + 0.03, mbDepth / 2 - 0.02);
  flagPivot.rotation.x = -0.32;

  const flagPlate = new THREE.Mesh(new THREE.BoxGeometry(mbWidth + 0.14, 0.035, 0.62), matteBaffleMat);
  flagPlate.position.z = 0.31;
  flagPivot.add(flagPlate);

  const flagHinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, mbWidth * 0.72, 14),
    chromeMat
  );
  flagHinge.rotation.z = Math.PI / 2;
  flagPivot.add(flagHinge);

  matteBoxGroup.add(flagPivot);
  lensAssembly.add(matteBoxGroup);
  rigGroup.add(lensAssembly);

  // --- H. Side Follow-Focus Cine Wheel (Operator +X Side on 15mm Rod) ---
  const followFocusGroup = new THREE.Group();
  followFocusGroup.position.set(0.76, -0.52, 1.72);

  const ffBridge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.28), gunmetalMat);
  ffBridge.position.set(-0.22, -0.18, 0);
  followFocusGroup.add(ffBridge);

  const ffWheelPivot = new THREE.Group();
  ffWheelPivot.position.set(0.18, 0.02, 0);
  ffWheelPivot.rotation.z = -0.18;

  const ffDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.18, 32), chromeMat);
  ffDrum.rotation.z = Math.PI / 2;
  ffWheelPivot.add(ffDrum);

  const ffMarkRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 12, 32), anodizedBlackMat);
  ffMarkRing.rotation.y = Math.PI / 2;
  ffMarkRing.position.x = 0.095;
  ffWheelPivot.add(ffMarkRing);

  const ffCrank = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 14), satinAluminiumMat);
  ffCrank.rotation.z = Math.PI / 2;
  ffCrank.position.set(0.14, 0.2, 0);
  ffWheelPivot.add(ffCrank);

  followFocusGroup.add(ffWheelPivot);
  rigGroup.add(followFocusGroup);

  // Base hero framing: angled left toward headline while exposing operator controls
  const baseRotX = 0.22;
  const baseRotY = -0.58;
  rigGroup.rotation.set(baseRotX, baseRotY, 0.02);
  scene.add(rigGroup);

  // =========================================================================
  // 4. INTERACTIVE DRAG-TO-ORBIT + CURSOR PARALLAX
  // =========================================================================
  let hoverTargetX = 0;
  let hoverTargetY = 0;
  let userOrbitYaw = 0;
  let userOrbitPitch = 0;
  let targetOrbitYaw = 0;
  let targetOrbitPitch = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragOriginYaw = 0;
  let dragOriginPitch = 0;

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragOriginYaw = targetOrbitYaw;
    dragOriginPitch = targetOrbitPitch;
    canvas.classList.add('is-dragging');
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    targetOrbitYaw = dragOriginYaw + dx * 0.0095;
    targetOrbitPitch = Math.max(-0.55, Math.min(0.55, dragOriginPitch + dy * 0.0075));
  });

  function stopDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    canvas.classList.remove('is-dragging');
    try {
      if (e && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}
  }

  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  window.addEventListener(
    'mousemove',
    (e) => {
      if (isDragging) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      hoverTargetY = nx * 0.28;
      hoverTargetX = -ny * 0.18;
    },
    { passive: true }
  );

  // =========================================================================
  // 5. GSAP SCROLLTRIGGER + LENIS CHOREOGRAPHY
  // =========================================================================
  const scrollState = {
    orbitYaw: 0,
    orbitPitch: 0,
    dollyZ: 8.2,
    rigY: -0.22,
    irisOpen: 0.84,
    flagTilt: -0.32,
    focusSpin: 0,
    reelBoost: 0
  };

  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    const coverSheet = document.getElementById('sections-cover-sheet');
    if (coverSheet) {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: coverSheet,
            start: 'top bottom',
            end: 'top top',
            scrub: 0.65
          }
        })
        .to(
          scrollState,
          {
            orbitYaw: 0.92,
            orbitPitch: 0.16,
            dollyZ: 9.6,
            rigY: 0.25,
            irisOpen: 0.24,
            flagTilt: -0.02,
            focusSpin: Math.PI * 1.4,
            reelBoost: Math.PI * 3.0,
            ease: 'none'
          },
          0
        );
    }
  }

  // Theme Sync (Noir vs Chrome Finish)
  function syncThemeLighting() {
    const isChrome = document.body.classList.contains('theme-chrome');
    if (isChrome) {
      renderer.toneMappingExposure = 1.05;
      hemiLight.intensity = 1.25;
      keyLight.intensity = 2.25;
    } else {
      renderer.toneMappingExposure = 1.18;
      hemiLight.intensity = 1.05;
      keyLight.intensity = 2.7;
    }
  }
  syncThemeLighting();

  const themeObserver = new MutationObserver(() => syncThemeLighting());
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // =========================================================================
  // 6. PERFORMANCE: VISIBILITY OBSERVER & ANIMATION LOOP
  // =========================================================================
  let isVisible = true;
  const coverSheetEl = document.getElementById('sections-cover-sheet');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
      });
    },
    { threshold: 0.02 }
  );
  observer.observe(canvas);

  let lastTime = performance.now();
  let reelPhase = 0;
  let floatPhase = 0;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animate(now) {
    requestAnimationFrame(animate);
    if (document.hidden || !isVisible) return;
    if (!document.body.classList.contains('site-entered')) return;
    if (coverSheetEl && coverSheetEl.getBoundingClientRect().top <= -2) return;

    const delta = Math.min(0.05, (now - lastTime) * 0.001);
    lastTime = now;

    if (!prefersReducedMotion) {
      floatPhase += delta * 1.1;
      reelPhase += delta * 0.95;

      // Gently relax user orbit offset back toward base when not actively dragging
      if (!isDragging) {
        targetOrbitYaw *= 0.988;
        targetOrbitPitch *= 0.988;
      }

      userOrbitYaw += (targetOrbitYaw - userOrbitYaw) * 0.1;
      userOrbitPitch += (targetOrbitPitch - userOrbitPitch) * 0.1;

      const desiredRotY = baseRotY + hoverTargetY + userOrbitYaw + scrollState.orbitYaw;
      const desiredRotX = baseRotX + hoverTargetX + userOrbitPitch + scrollState.orbitPitch;

      rigGroup.rotation.y += (desiredRotY - rigGroup.rotation.y) * 0.08;
      rigGroup.rotation.x += (desiredRotX - rigGroup.rotation.x) * 0.08;
      rigGroup.position.y = scrollState.rigY + Math.sin(floatPhase) * 0.065;

      camera.position.z += (scrollState.dollyZ - camera.position.z) * 0.1;

      // Mechanical Articulations: Reels, Footage Gauge, Focus Gear, French Flag & Iris
      const totalReelRot = reelPhase + scrollState.reelBoost;
      feedReel.rotation.x = totalReelRot;
      takeupReel.rotation.x = totalReelRot * 1.08;
      dialNeedlePivot.rotation.x = totalReelRot * 0.35;

      focusGearRing.rotation.z = scrollState.focusSpin + hoverTargetY * 0.8;
      ffWheelPivot.rotation.x = -(scrollState.focusSpin * 1.4 + hoverTargetY * 1.2);

      flagPivot.rotation.x = scrollState.flagTilt + Math.sin(floatPhase * 0.7) * 0.03;
      setIrisOpen(scrollState.irisOpen);
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  // =========================================================================
  // 7. RESPONSIVE RESIZING
  // =========================================================================
  function onResize() {
    width = container.clientWidth || window.innerWidth;
    height = container.clientHeight || window.innerHeight;
    if (width <= 0 || height <= 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
  window.addEventListener('resize', onResize, { passive: true });
}
