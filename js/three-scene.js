/**
 * AKASH V G — ORIGINAL COLORED 3D 35mm STUDIO CINEMA CAMERA RIG (01 / EXPOSURE)
 *
 * True-to-life 35mm cinema camera assembly with authentic original material finishes:
 * - Matte-black wrinkle-anodized magnesium chassis with brushed silver bevel rails & brass hardware
 * - Rich walnut / saddle-leatherette ergonomic handle wrap & operator side grip
 * - Dual top-mounted 35mm coaxial film magazine reels with champagne-aluminum spokes & amber celluloid film bridge
 * - Glowing crimson REC tally indicator light & Leica-red PL mount index dot
 * - Cinema prime lens with engraved scale markings, 36-tooth gear ring, 8-blade iris & sapphire multi-coated glass
 * - Carbon-matte clip-on matte box with articulated French flag & side follow-focus handwheel (yellow witness marker)
 * - Auto-fit bounding-sphere camera framing (never clips on any viewport)
 * - Pointer-capture drag-to-orbit + hover parallax + GSAP ScrollTrigger + Lenis scrub choreography
 */

function createWoodLeatherTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5c361e';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 600; i++) {
    const x = (i * 47) % 128;
    const y = (i * 83) % 128;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(30, 16, 8, 0.28)' : 'rgba(138, 86, 48, 0.22)';
    ctx.fillRect(x, y, 4, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createLensScaleTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 512, 64);

  const stops = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16', '22', '0.8m', '1.5m', '3m', '∞'];
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  for (let i = 0; i < stops.length; i++) {
    const x = (i / stops.length) * 512 + 20;
    ctx.fillStyle = i < 4 ? '#f4c430' : '#f2f4f7';
    ctx.fillText(stops[i], x, 30);
    ctx.fillStyle = '#d62828';
    ctx.fillRect(x - 1, 40, 2, 14);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createFilmStripTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Classic Kodak-amber cellulose film base
  ctx.fillStyle = '#7c4720';
  ctx.fillRect(0, 0, 128, 256);

  // Subtle exposed frame boxes down the center
  ctx.fillStyle = '#4a2810';
  for (let y = 12; y < 256; y += 64) {
    ctx.fillRect(24, y, 80, 48);
  }

  // Sprocket perforations along left & right edges
  ctx.fillStyle = '#151210';
  for (let y = 6; y < 256; y += 20) {
    ctx.fillRect(7, y, 10, 12);
    ctx.fillRect(111, y, 10, 12);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function initThreeScene() {
  const canvas = document.getElementById('hero-lens-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const container = canvas.parentElement;
  let width = container.clientWidth || window.innerWidth;
  let height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  let baseCamZ = 7.4;

  function computeFitDistance() {
    const boundingRadius = 1.98;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const aspect = Math.max(0.45, width / Math.max(1, height));
    const distV = boundingRadius / Math.sin(vFov / 2);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const distH = boundingRadius / Math.sin(hFov / 2);
    return Math.max(distV, distH) * 1.06;
  }

  baseCamZ = computeFitDistance();
  camera.position.set(0, 0.04, baseCamZ);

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
  renderer.toneMappingExposure = 1.15;

  // =========================================================================
  // 1. STUDIO SOFTBOX ENVIRONMENT & ORIGINAL 5600K DAYLIGHT + RIM LIGHTING
  // =========================================================================
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x101216);

    const topSoftbox = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfffbf2, side: THREE.DoubleSide })
    );
    topSoftbox.position.set(0, 7, 2);
    topSoftbox.rotation.x = Math.PI / 2;
    envScene.add(topSoftbox);

    const keySoftbox = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 12),
      new THREE.MeshBasicMaterial({ color: 0xf4f8ff, side: THREE.DoubleSide })
    );
    keySoftbox.position.set(7, 2, 6);
    keySoftbox.lookAt(0, 0, 0);
    envScene.add(keySoftbox);

    const rimSoftbox = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 11),
      new THREE.MeshBasicMaterial({ color: 0x8fb8de, side: THREE.DoubleSide })
    );
    rimSoftbox.position.set(-7, -1, 4);
    rimSoftbox.lookAt(0, 0, 0);
    envScene.add(rimSoftbox);

    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();
  } catch (_) {}

  const hemiLight = new THREE.HemisphereLight(0xf8fbff, 0x262422, 1.1);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff7ec, 2.55);
  keyLight.position.set(5.5, 6.5, 8.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x8ec5fc, 1.75);
  rimLight.position.set(-6.5, -2.0, 4.5);
  scene.add(rimLight);

  const topEdgeLight = new THREE.DirectionalLight(0xffffff, 1.35);
  topEdgeLight.position.set(0.5, 8.0, -3.5);
  scene.add(topEdgeLight);

  // =========================================================================
  // 2. AUTHENTIC ORIGINAL CAMERA MATERIALS (REAL METALS, LEATHER, OPTICS)
  // =========================================================================
  const leatherTex = createWoodLeatherTexture();
  const lensScaleTex = createLensScaleTexture();
  const filmStripTex = createFilmStripTexture();

  const anodizedBodyMat = new THREE.MeshStandardMaterial({
    color: 0x1d1f24,
    metalness: 0.55,
    roughness: 0.52,
    envMapIntensity: 0.9
  });

  const darkGunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x333740,
    metalness: 0.82,
    roughness: 0.34,
    envMapIntensity: 1.05
  });

  const brushedChromeMat = new THREE.MeshStandardMaterial({
    color: 0xdcdfe5,
    metalness: 0.94,
    roughness: 0.17,
    envMapIntensity: 1.25
  });

  const champagneAlumMat = new THREE.MeshStandardMaterial({
    color: 0xc9c2b2,
    metalness: 0.88,
    roughness: 0.25,
    envMapIntensity: 1.15
  });

  const machinedBrassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a44a,
    metalness: 0.92,
    roughness: 0.22,
    envMapIntensity: 1.2
  });

  const walnutLeatherMat = new THREE.MeshStandardMaterial({
    map: leatherTex,
    color: 0x8a5230,
    metalness: 0.08,
    roughness: 0.68
  });

  const matteCarbonMat = new THREE.MeshStandardMaterial({
    color: 0x131418,
    metalness: 0.22,
    roughness: 0.82
  });

  const crimsonAccentMat = new THREE.MeshStandardMaterial({
    color: 0xd92b2b,
    metalness: 0.35,
    roughness: 0.3,
    emissive: 0x380505,
    emissiveIntensity: 0.5
  });

  const recLedMat = new THREE.MeshStandardMaterial({
    color: 0xff2a3c,
    emissive: 0xff1e32,
    emissiveIntensity: 1.85,
    roughness: 0.15,
    metalness: 0.1
  });

  const cineYellowMat = new THREE.MeshStandardMaterial({
    color: 0xf4c430,
    metalness: 0.25,
    roughness: 0.38
  });

  const witnessWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f5f7,
    metalness: 0.05,
    roughness: 0.45
  });

  const filmAmberMat = new THREE.MeshStandardMaterial({
    map: filmStripTex,
    color: 0xd99b66,
    metalness: 0.18,
    roughness: 0.28,
    side: THREE.DoubleSide
  });

  const scaleCollarMat = new THREE.MeshStandardMaterial({
    map: lensScaleTex,
    metalness: 0.45,
    roughness: 0.38
  });

  // Sapphire / Cobalt-Cyan Multi-Coated Cinema Optical Glass
  const coatedGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x4ea8de,
    metalness: 0.08,
    roughness: 0.04,
    transmission: 0.78,
    thickness: 0.85,
    ior: 1.54,
    reflectivity: 0.96,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.78
  });

  const innerCoatingGlintMat = new THREE.MeshStandardMaterial({
    color: 0x2ec4b6,
    emissive: 0x16425b,
    emissiveIntensity: 0.65,
    metalness: 0.85,
    roughness: 0.15,
    transparent: true,
    opacity: 0.42
  });

  const irisBladeMat = new THREE.MeshStandardMaterial({
    color: 0x5c626d,
    metalness: 0.9,
    roughness: 0.28,
    side: THREE.DoubleSide
  });

  // =========================================================================
  // 3. BUILD COMPACT PROPORTIONED 35mm MOTION PICTURE CINEMA CAMERA RIG
  // =========================================================================
  const rigGroup = new THREE.Group();
  rigGroup.position.set(0, -0.14, 0.08);

  // --- A. Main Anodized Chassis Body ---
  const chassisGroup = new THREE.Group();
  const bodyCore = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.04, 1.52), anodizedBodyMat);
  chassisGroup.add(bodyCore);

  // Brushed Chrome Top & Bottom Edge Rails
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 1.56), brushedChromeMat);
  topRail.position.y = 0.53;
  chassisGroup.add(topRail);

  const bottomRail = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 1.56), champagneAlumMat);
  bottomRail.position.y = -0.53;
  chassisGroup.add(bottomRail);

  // Operator-side (+X) Leatherette Side Panel, Brass Hinge & Telemetry Gauge
  const sideDoorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.82, 1.24), walnutLeatherMat);
  sideDoorPlate.position.set(0.6, 0, -0.02);
  chassisGroup.add(sideDoorPlate);

  const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.86, 0.06), brushedChromeMat);
  doorTrim.position.set(0.605, 0, -0.62);
  chassisGroup.add(doorTrim);

  const brassLatch = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.2, 0.075), machinedBrassMat);
  brassLatch.position.set(0.62, 0, -0.52);
  chassisGroup.add(brassLatch);

  // Footage / Frame Counter Gauge Dial
  const dialBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 28), brushedChromeMat);
  dialBezel.rotation.z = Math.PI / 2;
  dialBezel.position.set(0.61, 0.17, 0.28);
  chassisGroup.add(dialBezel);

  const dialFace = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.08, 24), matteCarbonMat);
  dialFace.rotation.z = Math.PI / 2;
  dialFace.position.set(0.615, 0.17, 0.28);
  chassisGroup.add(dialFace);

  const dialNeedlePivot = new THREE.Group();
  dialNeedlePivot.position.set(0.66, 0.17, 0.28);
  const dialNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.11, 0.018), crimsonAccentMat);
  dialNeedle.position.y = 0.04;
  dialNeedlePivot.add(dialNeedle);
  chassisGroup.add(dialNeedlePivot);

  // Brass ISO / Shutter Rotary Knob
  const brassDialKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 20), machinedBrassMat);
  brassDialKnob.rotation.z = Math.PI / 2;
  brassDialKnob.position.set(0.63, -0.2, 0.28);
  chassisGroup.add(brassDialKnob);

  // Glowing Red REC Tally Lamp on Front-Top Corner
  const recHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.06, 16), brushedChromeMat);
  recHousing.position.set(0.46, 0.58, 0.62);
  chassisGroup.add(recHousing);

  const recLamp = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), recLedMat);
  recLamp.position.set(0.46, 0.615, 0.62);
  chassisGroup.add(recLamp);

  // Opposite (-X) Chrome Cooling Fins
  for (let v = 0; v < 4; v++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.92), darkGunmetalMat);
    fin.position.set(-0.6, -0.24 + v * 0.16, -0.05);
    chassisGroup.add(fin);
  }

  // --- B. Rear Optical Viewfinder Eyepiece (-Z) ---
  const viewfinderGroup = new THREE.Group();
  viewfinderGroup.position.set(0.24, 0.18, -0.78);
  viewfinderGroup.rotation.y = 0.2;

  const vfTube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.56, 24), darkGunmetalMat);
  vfTube.rotation.x = Math.PI / 2;
  vfTube.position.z = -0.26;
  viewfinderGroup.add(vfTube);

  const vfBrassBand = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.022, 12, 28), machinedBrassMat);
  vfBrassBand.position.z = -0.45;
  viewfinderGroup.add(vfBrassBand);

  const vfEyecup = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 16, 28), matteCarbonMat);
  vfEyecup.position.z = -0.58;
  viewfinderGroup.add(vfEyecup);

  chassisGroup.add(viewfinderGroup);

  // --- C. Machined Top Carry Handle with Walnut Grip ---
  const handleGroup = new THREE.Group();
  handleGroup.position.set(0, 0.56, 0.44);

  const postGeo = new THREE.CylinderGeometry(0.045, 0.052, 0.25, 14);
  const frontPost = new THREE.Mesh(postGeo, brushedChromeMat);
  frontPost.position.set(0, 0.12, 0.26);
  handleGroup.add(frontPost);

  const midPost = new THREE.Mesh(postGeo, brushedChromeMat);
  midPost.position.set(0, 0.12, -0.14);
  handleGroup.add(midPost);

  const gripBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.68), walnutLeatherMat);
  gripBar.position.set(0, 0.26, 0.06);
  handleGroup.add(gripBar);

  const gripCap = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.025, 0.62), champagneAlumMat);
  gripCap.position.set(0, 0.31, 0.06);
  handleGroup.add(gripCap);

  chassisGroup.add(handleGroup);

  // --- D. Dual Coaxial 35mm Film Magazine Reels (Compact Top Deck) ---
  function createFilmReel(radius) {
    const reel = new THREE.Group();

    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.042, 14, 42), champagneAlumMat);
    outerRim.rotation.y = Math.PI / 2;
    reel.add(outerRim);

    // Amber-brown coiled 35mm celluloid film roll core
    const filmPack = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 0.19, 32),
      filmAmberMat
    );
    filmPack.rotation.z = Math.PI / 2;
    reel.add(filmPack);

    const spokeGeo = new THREE.BoxGeometry(0.022, radius * 1.88, 0.068);
    for (const sideX of [-0.11, 0.11]) {
      const sideFlange = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.94, 0.022, 10, 36),
        brushedChromeMat
      );
      sideFlange.rotation.y = Math.PI / 2;
      sideFlange.position.x = sideX;
      reel.add(sideFlange);

      for (let s = 0; s < 3; s++) {
        const spoke = new THREE.Mesh(spokeGeo, brushedChromeMat);
        spoke.position.x = sideX;
        spoke.rotation.x = (s / 3) * Math.PI;
        reel.add(spoke);
      }
    }

    // Brass center spindle locking hub
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.29, 18), machinedBrassMat);
    hub.rotation.z = Math.PI / 2;
    reel.add(hub);

    const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 14), anodizedBodyMat);
    hubCap.rotation.z = Math.PI / 2;
    reel.add(hubCap);

    return reel;
  }

  const magazineDeck = new THREE.Group();
  magazineDeck.position.set(0, 0.56, -0.26);

  const magThroat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.74), darkGunmetalMat);
  magThroat.position.set(0, 0.12, 0);
  magazineDeck.add(magThroat);

  const feedReel = createFilmReel(0.5);
  feedReel.position.set(0, 0.62, -0.38);
  magazineDeck.add(feedReel);

  const takeupReel = createFilmReel(0.5);
  takeupReel.position.set(0, 0.54, 0.28);
  magazineDeck.add(takeupReel);

  // Visible perforated amber 35mm film bridge ribbon
  const filmBridge = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.72), filmAmberMat);
  filmBridge.position.set(0, 0.2, -0.05);
  filmBridge.rotation.x = Math.PI / 2;
  magazineDeck.add(filmBridge);

  chassisGroup.add(magazineDeck);
  rigGroup.add(chassisGroup);

  // --- E. Bridge Baseplate & Dual 15mm Support Rods ---
  const baseplate = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.14, 1.82), anodizedBodyMat);
  baseplate.position.set(0, -0.64, 0.18);
  rigGroup.add(baseplate);

  const rodGeo = new THREE.CylinderGeometry(0.044, 0.044, 2.28, 16);
  for (const rodX of [-0.36, 0.36]) {
    const rod = new THREE.Mesh(rodGeo, brushedChromeMat);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(rodX, -0.64, 1.02);
    rigGroup.add(rod);

    const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 14), machinedBrassMat);
    endCap.rotation.x = Math.PI / 2;
    endCap.position.set(rodX, -0.64, 2.16);
    rigGroup.add(endCap);
  }

  // --- F. Cinema Prime Lens Assembly (+Z Front) ---
  const lensAssembly = new THREE.Group();
  lensAssembly.position.set(0, 0.02, 0.77);

  // PL Mount Flange + Crimson Index Accent Ring
  const plMount = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.61, 0.18, 44), brushedChromeMat);
  plMount.rotation.x = Math.PI / 2;
  plMount.position.z = 0.09;
  lensAssembly.add(plMount);

  const redIndexRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.018, 12, 44), crimsonAccentMat);
  redIndexRing.position.z = 0.19;
  lensAssembly.add(redIndexRing);

  // Engraved Aperture / Distance Scale Barrel
  const scaleBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.52, 0.42, 44), scaleCollarMat);
  scaleBarrel.rotation.x = Math.PI / 2;
  scaleBarrel.position.z = 0.38;
  lensAssembly.add(scaleBarrel);

  // Forward Barrel
  const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.42, 44), anodizedBodyMat);
  lensBarrel.rotation.x = Math.PI / 2;
  lensBarrel.position.z = 0.78;
  lensAssembly.add(lensBarrel);

  // Knurled Focus Gear Ring (32 instanced chrome teeth)
  const focusGearRing = new THREE.Group();
  focusGearRing.position.z = 0.62;

  const gearCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.545, 0.545, 0.21, 44), darkGunmetalMat);
  gearCollar.rotation.x = Math.PI / 2;
  focusGearRing.add(gearCollar);

  const toothCount = 32;
  const toothGeo = new THREE.BoxGeometry(0.028, 0.048, 0.20);
  const teethMesh = new THREE.InstancedMesh(toothGeo, brushedChromeMat, toothCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < toothCount; i++) {
    const a = (i / toothCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.555, Math.sin(a) * 0.555, 0);
    dummy.rotation.set(0, 0, a);
    dummy.updateMatrix();
    teethMesh.setMatrixAt(i, dummy.matrix);
  }
  teethMesh.instanceMatrix.needsUpdate = true;
  focusGearRing.add(teethMesh);
  lensAssembly.add(focusGearRing);

  // Front Brass & Chrome Filter Ring
  const frontBezel = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.04, 18, 44), brushedChromeMat);
  frontBezel.position.z = 0.99;
  lensAssembly.add(frontBezel);

  // Inner Anti-Reflective Optical Coating Disc
  const innerGlint = new THREE.Mesh(new THREE.CircleGeometry(0.44, 32), innerCoatingGlintMat);
  innerGlint.position.z = 0.72;
  lensAssembly.add(innerGlint);

  // Sapphire / Cobalt Multi-Coated Front Convex Glass
  const frontGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.36),
    coatedGlassMat
  );
  frontGlass.rotation.x = Math.PI / 2;
  frontGlass.position.z = 0.71;
  lensAssembly.add(frontGlass);

  // 8-Blade Mechanical Iris Diaphragm inside Lens
  const irisGroup = new THREE.Group();
  irisGroup.position.z = 0.82;
  const irisBladeShape = new THREE.Shape();
  irisBladeShape.moveTo(0, 0);
  irisBladeShape.lineTo(0.36, 0.07);
  irisBladeShape.lineTo(0.30, 0.33);
  irisBladeShape.lineTo(-0.03, 0.22);
  irisBladeShape.closePath();

  const irisBladeGeo = new THREE.ShapeGeometry(irisBladeShape);
  const irisBlades = [];
  for (let b = 0; b < 8; b++) {
    const pivot = new THREE.Group();
    const angle = (b / 8) * Math.PI * 2;
    pivot.position.set(Math.cos(angle) * 0.36, Math.sin(angle) * 0.36, 0);
    pivot.rotation.z = angle + 2.38;
    pivot.add(new THREE.Mesh(irisBladeGeo, irisBladeMat));
    irisGroup.add(pivot);
    irisBlades.push({ pivot, baseRot: angle + 2.38 });
  }
  lensAssembly.add(irisGroup);

  function setIrisOpen(openAmount) {
    const clamped = Math.max(0.1, Math.min(1, openAmount));
    const swing = (1 - clamped) * 0.66 - 0.55;
    for (let i = 0; i < irisBlades.length; i++) {
      irisBlades[i].pivot.rotation.z = irisBlades[i].baseRot + swing;
    }
  }
  setIrisOpen(0.84);

  // --- G. Clip-On Carbon Matte Box & Hinged Top French Flag ---
  const matteBoxGroup = new THREE.Group();
  matteBoxGroup.position.z = 1.09;

  const mbWidth = 1.28;
  const mbHeight = 0.90;
  const mbDepth = 0.40;
  const wallT = 0.048;

  const mbTop = new THREE.Mesh(new THREE.BoxGeometry(mbWidth, wallT, mbDepth), matteCarbonMat);
  mbTop.position.set(0, mbHeight / 2, 0);
  matteBoxGroup.add(mbTop);

  const mbBottom = new THREE.Mesh(new THREE.BoxGeometry(mbWidth, wallT, mbDepth), matteCarbonMat);
  mbBottom.position.set(0, -mbHeight / 2, 0);
  matteBoxGroup.add(mbBottom);

  const mbLeft = new THREE.Mesh(new THREE.BoxGeometry(wallT, mbHeight + wallT, mbDepth), matteCarbonMat);
  mbLeft.position.set(-mbWidth / 2, 0, 0);
  matteBoxGroup.add(mbLeft);

  const mbRight = new THREE.Mesh(new THREE.BoxGeometry(wallT, mbHeight + wallT, mbDepth), matteCarbonMat);
  mbRight.position.set(mbWidth / 2, 0, 0);
  matteBoxGroup.add(mbRight);

  // Thin Brushed Silver + Yellow Corner Accent Frame on Matte Box
  const mbFrameH = new THREE.BoxGeometry(mbWidth + 0.05, 0.025, 0.025);
  const mbFrameV = new THREE.BoxGeometry(0.025, mbHeight + 0.05, 0.025);

  const trimTop = new THREE.Mesh(mbFrameH, brushedChromeMat);
  trimTop.position.set(0, mbHeight / 2, mbDepth / 2);
  matteBoxGroup.add(trimTop);

  const trimBot = new THREE.Mesh(mbFrameH, champagneAlumMat);
  trimBot.position.set(0, -mbHeight / 2, mbDepth / 2);
  matteBoxGroup.add(trimBot);

  const trimL = new THREE.Mesh(mbFrameV, champagneAlumMat);
  trimL.position.set(-mbWidth / 2, 0, mbDepth / 2);
  matteBoxGroup.add(trimL);

  const trimR = new THREE.Mesh(mbFrameV, brushedChromeMat);
  trimR.position.set(mbWidth / 2, 0, mbDepth / 2);
  matteBoxGroup.add(trimR);

  // Articulated Top French Flag
  const flagPivot = new THREE.Group();
  flagPivot.position.set(0, mbHeight / 2 + 0.024, mbDepth / 2 - 0.015);
  flagPivot.rotation.x = -0.32;

  const flagPlate = new THREE.Mesh(new THREE.BoxGeometry(mbWidth + 0.1, 0.028, 0.48), matteCarbonMat);
  flagPlate.position.z = 0.24;
  flagPivot.add(flagPlate);

  const flagHinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, mbWidth * 0.72, 12),
    machinedBrassMat
  );
  flagHinge.rotation.z = Math.PI / 2;
  flagPivot.add(flagHinge);

  matteBoxGroup.add(flagPivot);
  lensAssembly.add(matteBoxGroup);
  rigGroup.add(lensAssembly);

  // --- H. Side Follow-Focus Cine Wheel (with White Marking Disc & Yellow Witness Marker) ---
  const followFocusGroup = new THREE.Group();
  followFocusGroup.position.set(0.61, -0.4, 1.32);

  const ffBridge = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.22), darkGunmetalMat);
  ffBridge.position.set(-0.18, -0.15, 0);
  followFocusGroup.add(ffBridge);

  const ffWheelPivot = new THREE.Group();
  ffWheelPivot.position.set(0.14, 0.02, 0);
  ffWheelPivot.rotation.z = -0.18;

  const ffDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.14, 28), darkGunmetalMat);
  ffDrum.rotation.z = Math.PI / 2;
  ffWheelPivot.add(ffDrum);

  const ffMarkingDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.02, 24), witnessWhiteMat);
  ffMarkingDisc.rotation.z = Math.PI / 2;
  ffMarkingDisc.position.x = 0.072;
  ffWheelPivot.add(ffMarkingDisc);

  const ffYellowTab = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.045), cineYellowMat);
  ffYellowTab.position.set(0.085, 0.18, 0);
  ffWheelPivot.add(ffYellowTab);

  const ffCrank = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 12), brushedChromeMat);
  ffCrank.rotation.z = Math.PI / 2;
  ffCrank.position.set(0.11, -0.16, 0);
  ffWheelPivot.add(ffCrank);

  followFocusGroup.add(ffWheelPivot);
  rigGroup.add(followFocusGroup);

  // Base hero framing: 3/4 cinematographer angle facing left toward headline
  const baseRotX = 0.20;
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
      hoverTargetY = nx * 0.24;
      hoverTargetX = -ny * 0.15;
    },
    { passive: true }
  );

  // =========================================================================
  // 5. GSAP SCROLLTRIGGER + LENIS CHOREOGRAPHY
  // =========================================================================
  const scrollState = {
    orbitYaw: 0,
    orbitPitch: 0,
    dollyOffset: 0,
    rigY: -0.14,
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
            orbitYaw: 0.86,
            orbitPitch: 0.14,
            dollyOffset: 1.25,
            rigY: 0.08,
            irisOpen: 0.24,
            flagTilt: -0.04,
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
      hemiLight.intensity = 1.22;
      keyLight.intensity = 2.25;
    } else {
      renderer.toneMappingExposure = 1.15;
      hemiLight.intensity = 1.1;
      keyLight.intensity = 2.55;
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

      // Subtle REC Tally LED pulse
      recLedMat.emissiveIntensity = 1.45 + Math.sin(floatPhase * 2.2) * 0.55;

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
      rigGroup.position.y = scrollState.rigY + Math.sin(floatPhase) * 0.045;

      camera.position.z += (baseCamZ + scrollState.dollyOffset - camera.position.z) * 0.1;

      // Mechanical Articulations: Reels, Footage Gauge, Focus Gear, French Flag & Iris
      const totalReelRot = reelPhase + scrollState.reelBoost;
      feedReel.rotation.x = totalReelRot;
      takeupReel.rotation.x = totalReelRot * 1.08;
      dialNeedlePivot.rotation.x = totalReelRot * 0.35;

      focusGearRing.rotation.z = scrollState.focusSpin + hoverTargetY * 0.8;
      ffWheelPivot.rotation.x = -(scrollState.focusSpin * 1.4 + hoverTargetY * 1.2);

      flagPivot.rotation.x = scrollState.flagTilt + Math.sin(floatPhase * 0.7) * 0.025;
      setIrisOpen(scrollState.irisOpen);
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  // =========================================================================
  // 7. RESPONSIVE RESIZING (AUTO-FIT CAMERA TO CONTAINER)
  // =========================================================================
  function onResize() {
    width = container.clientWidth || window.innerWidth;
    height = container.clientHeight || window.innerHeight;
    if (width <= 0 || height <= 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    baseCamZ = computeFitDistance();
    renderer.setSize(width, height);
  }
  window.addEventListener('resize', onResize, { passive: true });
}
