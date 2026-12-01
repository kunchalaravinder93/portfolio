import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Dynamic Year & Live Hyderabad IST Clocks
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function updateISTClocks() {
    const now = new Date();
    const fullTime = now.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const shortTime = now.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    const heroClock = document.getElementById('heroClock');
    const footerClock = document.getElementById('footerClock');
    if (heroClock) heroClock.textContent = `${fullTime} IST`;
    if (footerClock) footerClock.textContent = shortTime;
  }
  updateISTClocks();
  setInterval(updateISTClocks, 1000);

  // 2. RollText Character Splits
  document.querySelectorAll('[data-roll]').forEach((el) => {
    const label = el.getAttribute('data-roll') || el.textContent.trim();
    el.setAttribute('aria-label', label);
    el.textContent = '';
    [...label].forEach((ch, idx) => {
      if (ch === ' ') {
        const sp = document.createElement('span');
        sp.className = 'roll-space';
        sp.setAttribute('aria-hidden', 'true');
        el.appendChild(sp);
        return;
      }
      const wrap = document.createElement('span');
      wrap.className = 'roll-letter';
      wrap.style.setProperty('--i', idx);
      wrap.setAttribute('aria-hidden', 'true');
      const main = document.createElement('span');
      main.textContent = ch;
      const copy = document.createElement('span');
      copy.className = 'roll-letter-copy';
      copy.textContent = ch;
      wrap.append(main, copy);
      el.appendChild(wrap);
    });
  });

  // 3. Preloader Odometer Curtain (waits for 3D avatar or max 3.5s)
  const preloader = document.getElementById('preloader');
  const siteNav = document.getElementById('siteNav');
  const dHundreds = document.getElementById('digitHundreds');
  const dTens = document.getElementById('digitTens');
  const dOnes = document.getElementById('digitOnes');
  let preloaderDone = false;

  function finishPreloader() {
    if (preloaderDone) return;
    preloaderDone = true;
    if (dOnes) dOnes.style.transform = 'translateY(-10em)';
    if (dTens) dTens.style.transform = 'translateY(-10em)';
    if (dHundreds) dHundreds.style.transform = 'translateY(-1em)';
    setTimeout(() => {
      preloader?.classList.add('is-done');
      siteNav?.removeAttribute('data-hidden');
    }, 380);
  }

  if (preloader && !prefersReducedMotion) {
    requestAnimationFrame(() => {
      if (dOnes) dOnes.style.transform = 'translateY(-7em)';
      if (dTens) dTens.style.transform = 'translateY(-7em)';
    });
    setTimeout(finishPreloader, 3500);
  } else {
    finishPreloader();
  }

  // 4. Lenis Smooth Scroll
  let lenis = null;
  if (typeof window.Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  function scrollToTarget(target) {
    if (!target) return;
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: 'smooth' });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id && id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          scrollToTarget(target);
        }
      }
    });
  });

  document.getElementById('backTop')?.addEventListener('click', () => {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 5. Corner Menu Drawer + Magnetic Buttons
  const menuToggle = document.getElementById('menuToggle');
  const siteMenu = document.getElementById('siteMenu');
  const menuScrim = document.getElementById('menuScrim');

  function setMenuOpen(open) {
    if (!siteMenu || !menuScrim || !menuToggle || !siteNav) return;
    siteMenu.classList.toggle('is-open', open);
    menuScrim.classList.toggle('is-open', open);
    siteNav.classList.toggle('is-open', open);
    siteMenu.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  menuToggle?.addEventListener('click', () => setMenuOpen(!siteMenu.classList.contains('is-open')));
  menuScrim?.addEventListener('click', () => setMenuOpen(false));
  document.querySelectorAll('[data-menu-link]').forEach((l) => l.addEventListener('click', () => setMenuOpen(false)));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setMenuOpen(false);
      closeProjectModal();
    }
  });

  const navLinks = document.querySelectorAll('[data-nav-target]');
  const trackedSections = ['top', 'about', 'work', 'services', 'craft', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && trackedSections.length) {
    const secObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((l) => l.classList.toggle('is-current', l.getAttribute('data-nav-target') === id));
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );
    trackedSections.forEach((s) => secObserver.observe(s));
  }

  if (!prefersReducedMotion) {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const strength = parseFloat(el.getAttribute('data-magnetic')) || 0.2;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * strength}px, ${(e.clientY - (r.top + r.height / 2)) * strength}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  // 6. Generative Ambient Sound Toggle
  const soundToggle = document.getElementById('soundToggle');
  let audioCtx = null;
  let masterGain = null;
  let isSoundOn = false;

  soundToggle?.addEventListener('click', () => {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audioCtx = new AudioContext();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(audioCtx.destination);
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.connect(masterGain);

      [130.81, 196.0, 293.66].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        g.gain.value = idx === 0 ? 0.05 : 0.022;
        osc.connect(g);
        g.connect(filter);
        osc.start();
      });
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    isSoundOn = !isSoundOn;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(isSoundOn ? 0.65 : 0.0001, now, 0.35);
    soundToggle.classList.toggle('is-playing', isSoundOn);
    soundToggle.setAttribute('aria-pressed', String(isSoundOn));
  });

  // 7. Hero Sky Dial (Day / Sunset / Night)
  const skyPositions = { day: '16.66%', sunset: '50%', night: '83.33%' };
  const skyDot = document.getElementById('skyDot');
  const skyButtons = document.querySelectorAll('[data-sky-mode]');
  let onSkyChange = null;

  function setSkyMode(mode) {
    if (!skyPositions[mode]) return;
    document.documentElement.setAttribute('data-sky', mode);
    if (skyDot) skyDot.style.left = skyPositions[mode];
    skyButtons.forEach((btn) => {
      const active = btn.getAttribute('data-sky-mode') === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (typeof onSkyChange === 'function') onSkyChange(mode);
  }
  skyButtons.forEach((btn) => btn.addEventListener('click', () => setSkyMode(btn.getAttribute('data-sky-mode'))));

  // =========================================================
  // 8. UNIFIED PERSISTENT 3D WEBGL STAGE WITH REAL RPM AVATAR
  // =========================================================
  (async function initUnified3DStage() {
    const canvas = document.getElementById('webglStage');
    if (!canvas) { finishPreloader(); return; }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.set(0, 0.85, 6.2);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Studio IBL Environment Lighting (makes skin, clothes, laptop & stone look realistic!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0x8994a6, 0.55);
    scene.add(hemiLight);
    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.35);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xbcd2ff, 0.65);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // -------------------------------------------------------
    // A. MOSSY CREATION-OF-ADAM STONE HANDS + CLOUDS
    // -------------------------------------------------------
    function createGraniteTextures() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#38362e';
      ctx.fillRect(0, 0, 512, 512);

      const b = document.createElement('canvas');
      b.width = 512; b.height = 512;
      const bctx = b.getContext('2d');
      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, 512, 512);

      for (let i = 0; i < 6000; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const r = 0.6 + Math.random() * 3.2;
        const light = Math.random() > 0.5;
        ctx.fillStyle = light ? 'rgba(116,110,94,0.22)' : 'rgba(16,15,12,0.32)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        bctx.fillStyle = light ? 'rgba(210,210,210,0.25)' : 'rgba(40,40,40,0.25)';
        bctx.beginPath(); bctx.arc(x, y, r, 0, Math.PI * 2); bctx.fill();
      }
      // Subtle weathered moss streaks
      for (let i = 0; i < 55; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const r = 6 + Math.random() * 18;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(56, 86, 26, 0.58)');
        g.addColorStop(1, 'rgba(56, 86, 26, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      const bump = new THREE.CanvasTexture(b);
      map.wrapS = map.wrapT = bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
      return { map, bump };
    }
    const { map: stoneMap, bump: stoneBump } = createGraniteTextures();
    const stoneMat = new THREE.MeshStandardMaterial({
      map: stoneMap,
      bumpMap: stoneBump,
      bumpScale: 0.045,
      roughness: 0.78,
      metalness: 0.14
    });

    function buildStoneHand(isLeft) {
      const group = new THREE.Group();
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-8.5, -2.85, -0.55),
        new THREE.Vector3(-2.1, -0.68, -0.12),
        new THREE.Vector3(-0.45, -0.11, 0),
        new THREE.Vector3(0.05, -0.04, 0)
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 40, 0.29, 20, false), stoneMat));

      const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.30, 20, 16), stoneMat);
      wrist.scale.set(1.28, 0.86, 0.96);
      wrist.position.set(-0.46, -0.10, 0);
      group.add(wrist);

      const palmJoin = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 16), stoneMat);
      palmJoin.scale.set(1.2, 0.78, 0.92);
      palmJoin.position.set(-0.30, -0.06, 0);
      group.add(palmJoin);

      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), stoneMat);
      palm.scale.set(1.3, 0.68, 0.9);
      palm.position.set(-0.12, -0.04, 0);
      group.add(palm);

      const indexCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.22, 0.09, 0.04),
        new THREE.Vector3(0.82, 0.16, 0.04),
        new THREE.Vector3(1.38, 0.09, 0.02)
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(indexCurve, 20, 0.135, 14, false), stoneMat));
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), stoneMat);
      tip.position.set(1.4, 0.09, 0.02);
      group.add(tip);

      [
        { z: 0.17, y: -0.04, len: 0.96, r: 0.125, drop: -0.38 },
        { z: 0.3, y: -0.15, len: 0.82, r: 0.11, drop: -0.45 },
        { z: 0.42, y: -0.24, len: 0.66, r: 0.095, drop: -0.42 }
      ].forEach((f) => {
        const kn = new THREE.Mesh(new THREE.SphereGeometry(f.r * 1.05, 12, 10), stoneMat);
        kn.position.set(0.16, f.y, f.z);
        group.add(kn);
        const c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.16, f.y, f.z),
          new THREE.Vector3(0.16 + f.len * 0.55, f.y - 0.08, f.z),
          new THREE.Vector3(0.16 + f.len * 0.82, f.y + f.drop, f.z - 0.03)
        ]);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(c, 14, f.r, 12, false), stoneMat));
      });

      const thumbC = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.14, -0.12, 0.32),
        new THREE.Vector3(0.24, -0.3, 0.42),
        new THREE.Vector3(0.52, -0.38, 0.3)
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(thumbC, 12, 0.13, 12, false), stoneMat));

      const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf4f1e6, roughness: 0.6 });
      const mossMat = new THREE.MeshStandardMaterial({ color: 0x3b5b22, roughness: 0.92 });
      for (let i = 0; i < 18; i++) {
        const pt = armCurve.getPointAt(0.3 + Math.random() * 0.65);
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.045 + Math.random() * 0.04, 0), i % 4 === 0 ? flowerMat : mossMat);
        m.position.set(pt.x, pt.y + 0.32, pt.z + (Math.random() - 0.5) * 0.22);
        group.add(m);
      }

      if (!isLeft) group.scale.x = -1;
      return group;
    }

    const heroEnvGroup = new THREE.Group();
    const leftHand = buildStoneHand(true);
    leftHand.position.set(-1.55, -0.35, 0);
    leftHand.rotation.set(0.08, 0.15, 0.12);
    heroEnvGroup.add(leftHand);

    const rightHand = buildStoneHand(false);
    rightHand.position.set(1.95, 1.35, -0.35);
    rightHand.rotation.set(0.08, -0.18, 0.3);
    heroEnvGroup.add(rightHand);

    function createCloudTex() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
      g.addColorStop(0, 'rgba(255,255,255,0.72)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.28)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    }
    const cloudTex = createCloudTex();
    const clouds = [];
    for (let i = 0; i < 16; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }));
      const s = 3.2 + Math.random() * 3.8;
      sp.scale.set(s * 1.5, s * 0.85, 1);
      sp.position.set((Math.random() - 0.5) * 12, 0.5 + (Math.random() - 0.5) * 4.5, -2.5 - Math.random() * 5);
      sp.userData = { bx: sp.position.x, by: sp.position.y, speed: 0.1 + Math.random() * 0.12, ph: Math.random() * 6.28 };
      heroEnvGroup.add(sp);
      clouds.push(sp);
    }
    scene.add(heroEnvGroup);

    // -------------------------------------------------------
    // B. SILVER MACBOOK + DESK + GRASS TURF + MOSSY BOULDER
    // -------------------------------------------------------
    function buildMacBook() {
      const g = new THREE.Group();
      const alum = new THREE.MeshStandardMaterial({ color: 0xe3e5ea, metalness: 0.72, roughness: 0.22 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x16171d, roughness: 0.55 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.015, 0.26), alum);
      const keys = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.006, 0.16), dark);
      keys.position.set(0, 0.009, -0.02);
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.008, -0.125);
      lidPivot.rotation.x = -0.25;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.25, 0.012), alum);
      lid.position.set(0, 0.125, 0);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.22), new THREE.MeshBasicMaterial({ color: 0x102826 }));
      scr.position.set(0, 0.125, 0.007);
      lidPivot.add(lid, scr);
      g.add(base, keys, lidPivot);
      g.userData.lidPivot = lidPivot;
      g.userData.screenMat = scr.material;
      return g;
    }

    const heroLaptop = buildMacBook();
    scene.add(heroLaptop);

    // Grass Mound + Instanced Blades (with optional clear center for laptop/chair!)
    function buildGrassPatch(radius = 1.45, clearCenter = 0.0) {
      const grp = new THREE.Group();
      const turfCanvas = document.createElement('canvas');
      turfCanvas.width = 256; turfCanvas.height = 256;
      const tctx = turfCanvas.getContext('2d');
      tctx.fillStyle = '#486a24';
      tctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2400; i++) {
        tctx.fillStyle = Math.random() > 0.5 ? 'rgba(116,158,52,0.38)' : 'rgba(34,50,18,0.38)';
        tctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
      }
      const turfTex = new THREE.CanvasTexture(turfCanvas);
      turfTex.colorSpace = THREE.SRGBColorSpace;
      const mound = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius * 1.08, 0.09, 32),
        new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.92 })
      );
      mound.scale.set(1.15, 1, 0.92);
      mound.receiveShadow = true;
      grp.add(mound);

      const bladeGeo = new THREE.ConeGeometry(0.016, 0.13, 3);
      bladeGeo.translate(0, 0.065, 0);
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0x5c8a2c, roughness: 0.85 });
      const count = 360;
      const inst = new THREE.InstancedMesh(bladeGeo, bladeMat, count);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const tRand = Math.random();
        const rr = clearCenter + Math.sqrt(tRand) * (radius * 0.95 - clearCenter);
        dummy.position.set(Math.cos(a) * rr * 1.1, 0.04, Math.sin(a) * rr * 0.88);
        dummy.rotation.set((Math.random() - 0.5) * 0.35, Math.random() * Math.PI, (Math.random() - 0.5) * 0.35);
        dummy.scale.setScalar(0.75 + Math.random() * 0.8);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      grp.add(inst);
      return grp;
    }

    // 3D Desk Setup (reused for Sky Push, Workspace #about, and Sketching #craft!)
    const deskGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xdab98d, roughness: 0.58 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x18191e, roughness: 0.42, metalness: 0.45 });

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.055, 0.86), woodMat);
    deskTop.position.set(0, 0.72, 0);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    const deskLegs = new THREE.Group();
    [[-0.78, -0.36], [0.78, -0.36], [-0.78, 0.36], [0.78, 0.36]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), darkMetalMat);
      leg.position.set(lx, 0.36, lz);
      leg.castShadow = true;
      deskLegs.add(leg);
    });
    deskGroup.add(deskLegs);

    // Wide Monitor + Terminal Screen
    const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.06), darkMetalMat);
    monStand.position.set(-0.14, 0.86, -0.2);
    const monPanel = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.48, 0.032), darkMetalMat);
    monPanel.position.set(-0.14, 1.1, -0.18);
    const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.83, 0.43), new THREE.MeshBasicMaterial({ color: 0x111820 }));
    monScreen.position.set(-0.14, 1.1, -0.162);
    deskGroup.add(monStand, monPanel, monScreen);

    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.32 + i * 0.06, 0.02), new THREE.MeshBasicMaterial({ color: 0xdde4c3 }));
      bar.position.set(-0.2, 1.2 - i * 0.065, -0.16);
      deskGroup.add(bar);
    }

    // Keyboard + Speakers + RGB PC Tower
    const deskKb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.14), darkMetalMat);
    deskKb.position.set(-0.14, 0.755, 0.12);
    deskGroup.add(deskKb);

    [-0.6, 0.28].forEach((sx) => {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.17, 0.11), darkMetalMat);
      spk.position.set(sx, 0.83, -0.12);
      deskGroup.add(spk);
    });

    const pcCase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.44), darkMetalMat);
    pcCase.position.set(-0.68, 0.96, -0.18);
    const pcGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.34), new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.5 }));
    pcGlow.rotation.y = Math.PI / 2;
    pcGlow.position.set(-0.558, 0.96, -0.18);
    const pcRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 10, 20), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
    pcRing.rotation.y = Math.PI / 2;
    pcRing.position.set(-0.556, 1.0, -0.1);
    deskGroup.add(pcCase, pcGlow, pcRing);

    // Ergonomic Rolling Chair
    const chairGroup = new THREE.Group();
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.065, 0.44), darkMetalMat);
    chairSeat.position.set(0, 0.48, 0);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.065), darkMetalMat);
    chairBack.position.set(0, 0.78, 0.2);
    chairBack.rotation.x = -0.1;
    const chairPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), darkMetalMat);
    chairPost.position.set(0, 0.25, 0);
    chairGroup.add(chairSeat, chairBack, chairPost);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.28), darkMetalMat);
      bar.position.set(Math.sin(a) * 0.14, 0.05, Math.cos(a) * 0.14);
      bar.rotation.y = a;
      chairGroup.add(bar);
    }
    chairGroup.position.set(-0.14, 0, 0.54);
    deskGroup.add(chairGroup);

    const deskGrass = buildGrassPatch(1.25);
    deskGrass.position.set(-0.05, 0.02, 0.15);
    deskGroup.add(deskGrass);

    // Sketchpad + Pencil for "Where Code Meets Art."
    const sketchPad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.012, 0.24), new THREE.MeshStandardMaterial({ color: 0xfaf8f2 }));
    sketchPad.position.set(-0.12, 0.755, 0.14);
    sketchPad.visible = false;
    deskGroup.add(sketchPad);

    deskGroup.visible = false;
    scene.add(deskGroup);

    // -------------------------------------------------------
    // C. CURVED 3D ORBITING PROJECT CARDS ("Selected Work.")
    // -------------------------------------------------------
    const orbitProjects = [
      { title: 'Multiplayer Game Infra', sub: 'AWS EC2 · 4v4 Photon Fusion · 1,000 CCU', tag: '01 / GAME INFRA', key: 'game-infra', bg: '#161b22', accent: '#dde4c3' },
      { title: 'AWS Cloud Cost FinOps', sub: '~35–40% Savings · Spot & Savings Plans', tag: '02 / FINOPS', key: 'finops', bg: '#1a1e18', accent: '#dde4c3' },
      { title: 'Automated DevSecOps', sub: 'Jenkins · SonarQube · Docker · OWASP ZAP', tag: '03 / DEVSECOPS', key: 'devsecops', bg: '#1e1824', accent: '#f6f4d4' },
      { title: "What's Next Engine", sub: '2nd Place Hackathon · Career Platform', tag: '04 / FULL STACK', key: 'whats-next', bg: '#181c24', accent: '#dde4c3' }
    ];

    function makeCardTexture(p) {
      const c = document.createElement('canvas');
      c.width = 640; c.height = 420;
      const ctx = c.getContext('2d');
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, 640, 420);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, 620, 400);
      ctx.fillStyle = p.accent;
      ctx.font = 'bold 20px "Space Mono", monospace';
      ctx.fillText(p.tag, 36, 56);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px "Space Grotesk", sans-serif';
      ctx.fillText(p.title, 36, 200);
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.font = '500 22px "Space Grotesk", sans-serif';
      ctx.fillText(p.sub, 36, 250);
      ctx.fillStyle = p.accent;
      ctx.fillRect(36, 330, 180, 42);
      ctx.fillStyle = '#0f0f0f';
      ctx.font = 'bold 18px "Space Grotesk", sans-serif';
      ctx.fillText('See project ↗', 58, 357);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    const orbitRingGroup = new THREE.Group();
    const orbitRadius = 2.05;
    orbitProjects.forEach((p, idx) => {
      const cardHolder = new THREE.Group();
      const arcGeo = new THREE.CylinderGeometry(orbitRadius, orbitRadius, 0.82, 24, 1, true, -0.32, 0.64);
      const frontMat = new THREE.MeshBasicMaterial({ map: makeCardTexture(p), side: THREE.FrontSide });
      const backMat = new THREE.MeshBasicMaterial({ color: 0x16161a, side: THREE.BackSide });
      cardHolder.add(new THREE.Mesh(arcGeo, frontMat));
      cardHolder.add(new THREE.Mesh(arcGeo, backMat));
      cardHolder.rotation.y = (idx / orbitProjects.length) * Math.PI * 2;
      orbitRingGroup.add(cardHolder);
    });
    orbitRingGroup.visible = false;
    scene.add(orbitRingGroup);

    // -------------------------------------------------------
    // D. LAPTOP-ON-GRASS PORTAL + MOSSY BOULDER ROCK
    // -------------------------------------------------------
    const portalGroup = new THREE.Group();
    const portalGrass = buildGrassPatch(1.55, 0.62);
    portalGroup.add(portalGrass);
    const portalLaptop = buildMacBook();
    portalLaptop.scale.setScalar(2.35);
    portalLaptop.position.set(0, 0.08, 0.08);
    portalGroup.add(portalLaptop);
    portalGroup.visible = false;
    scene.add(portalGroup);

    const boulderRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 2), stoneMat);
    boulderRock.scale.set(1.2, 0.9, 1.05);
    boulderRock.visible = false;
    scene.add(boulderRock);

    // -------------------------------------------------------
    // E. 3D DIAGONAL PAGE-CURL + AURORA BOREALIS SHADER
    // -------------------------------------------------------
    const curlUniforms = { uProgress: { value: 0 } };
    const pageCurlMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 10, 48, 32),
      new THREE.ShaderMaterial({
        uniforms: curlUniforms,
        transparent: true,
        side: THREE.DoubleSide,
        vertexShader: `
          uniform float uProgress;
          varying vec2 vUv; varying float vCurl;
          void main() {
            vUv = uv; vec3 pos = position;
            float diag = (uv.x * 0.72 + uv.y * 0.28);
            float edge = mix(-0.35, 1.35, uProgress);
            float dist = diag - edge;
            vCurl = 0.0;
            if (dist < 0.0) {
              float amt = clamp(-dist * 3.8, 0.0, 3.14159);
              pos.z += sin(amt) * 1.1; pos.x += (1.0 - cos(amt)) * 0.35; vCurl = sin(amt);
            }
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uProgress;
          varying vec2 vUv; varying float vCurl;
          void main() {
            float diag = (vUv.x * 0.72 + vUv.y * 0.28);
            float edge = mix(-0.35, 1.35, uProgress);
            if (diag > edge + 0.01) discard;
            float alpha = smoothstep(0.0, 0.15, uProgress) * (1.0 - smoothstep(0.85, 1.0, uProgress));
            vec3 paper = mix(vec3(0.84, 0.86, 0.89), vec3(0.99, 0.99, 1.0), 1.0 - vCurl * 0.5) - vCurl * 0.18;
            gl_FragColor = vec4(paper, alpha * 0.96);
          }
        `
      })
    );
    pageCurlMesh.position.z = 2.0;
    pageCurlMesh.visible = false;
    scene.add(pageCurlMesh);

    const auroraUniforms = { uTime: { value: 0 }, uOpacity: { value: 0 } };
    const auroraPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 15),
      new THREE.ShaderMaterial({
        uniforms: auroraUniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform float uTime; uniform float uOpacity; varying vec2 vUv;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
          float noise(vec2 p) {
            vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          void main() {
            vec2 uv = vUv;
            vec3 bg = mix(vec3(0.025, 0.05, 0.12), vec3(0.02, 0.08, 0.14), uv.y);
            float w1 = noise(vec2(uv.x * 4.5 + uTime * 0.08, uv.y * 1.6 - uTime * 0.05));
            float w2 = noise(vec2(uv.x * 7.2 - uTime * 0.06, uv.y * 2.4 + uTime * 0.04));
            float curtain = smoothstep(0.32, 0.88, w1 * 0.65 + w2 * 0.45);
            float band = smoothstep(0.12, 0.58, uv.y) * smoothstep(0.98, 0.48, uv.y);
            vec3 col = bg + mix(vec3(0.24, 0.34, 0.85), vec3(0.08, 0.92, 0.56), curtain) * curtain * band * 0.95;
            float star = step(0.9965, hash(floor(uv * 220.0)));
            col += vec3(0.92, 0.96, 1.0) * star * (0.45 + 0.55 * sin(uTime * 2.0 + uv.x * 40.0));
            gl_FragColor = vec4(col, uOpacity);
          }
        `
      })
    );
    auroraPlane.position.set(0, 0.8, -5.5);
    auroraPlane.visible = false;
    scene.add(auroraPlane);

    // -------------------------------------------------------
    // F. LOAD REAL READY PLAYER ME AVATAR + MOCAP ANIMATIONS
    // -------------------------------------------------------
    const loader = new GLTFLoader();
    const avatarUrl = 'https://cdn.jsdelivr.net/gh/readyplayerme/animation-library-demo@master/Assets/Ready%20Player%20Me/Avatars/64e49f0ce0d08c465057866c/2fac66e374c947c41bc74325c6e3d934/64e49f0ce0d08c465057866c.glb';
    const animUrls = {
      idle: 'https://cdn.jsdelivr.net/gh/readyplayerme/animation-library@master/masculine/glb/idle/M_Standing_Idle_001.glb',
      stretch: 'https://cdn.jsdelivr.net/gh/readyplayerme/animation-library@master/masculine/glb/expression/M_Standing_Expressions_001.glb',
      jump: 'https://cdn.jsdelivr.net/gh/readyplayerme/animation-library@master/masculine/glb/locomotion/M_Run_Jump_001.glb',
      fall: 'https://cdn.jsdelivr.net/gh/readyplayerme/animation-library@master/masculine/glb/locomotion/M_Falling_Idle_002.glb',
      walk: 'https://cdn.jsdelivr.net/gh/readyplayerme/animation-library@master/masculine/glb/locomotion/M_Walk_001.glb'
    };

    let avatarRoot = new THREE.Group();
    let bones = {};
    let mixer = null;
    const actions = {};
    let currentActionName = null;

    try {
      const [av, ...animResults] = await Promise.all([
        loader.loadAsync(avatarUrl),
        ...Object.values(animUrls).map((u) => loader.loadAsync(u))
      ]);

      avatarRoot = av.scene;
      avatarRoot.traverse((o) => {
        if (o.isBone) bones[o.name] = o;
        if (o.isMesh) {
          o.castShadow = true;
          if (o.name === 'Wolf3D_Hair' || o.name === 'Wolf3D_Beard') o.material.color.setHex(0x1b1a1f);
          if (o.name === 'Wolf3D_Outfit_Top') o.material.color.setHex(0xcfd4dc);
        }
      });

      // Attach sleek black eyeglasses onto Head bone
      if (bones.Head) {
        const glassGrp = new THREE.Group();
        const gMat = new THREE.MeshStandardMaterial({ color: 0x111115, roughness: 0.25, metalness: 0.65 });
        const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.15, roughness: 0.05 });
        [-0.033, 0.033].forEach((x) => {
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0028, 10, 24), gMat);
          rim.position.set(x, 0.084, 0.114);
          const lens = new THREE.Mesh(new THREE.CircleGeometry(0.02, 20), lensMat);
          lens.position.set(x, 0.084, 0.114);
          glassGrp.add(rim, lens);
        });
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.004, 0.004), gMat);
        bridge.position.set(0, 0.087, 0.115);
        glassGrp.add(bridge);
        bones.Head.add(glassGrp);
      }

      mixer = new THREE.AnimationMixer(avatarRoot);
      Object.keys(animUrls).forEach((key, idx) => {
        const clip = animResults[idx]?.animations?.[0];
        if (clip) actions[key] = mixer.clipAction(clip);
      });
      if (actions.idle) {
        actions.idle.play();
        currentActionName = 'idle';
      }
      scene.add(avatarRoot);
    } catch (err) {
      console.warn('GLB avatar failed to load, continuing cleanly:', err);
    }
    finishPreloader();

    function playClip(name) {
      if (!mixer || !actions[name] || currentActionName === name) return;
      const prev = actions[currentActionName];
      const next = actions[name];
      next.reset().fadeIn(0.28).play();
      if (prev) prev.fadeOut(0.28);
      currentActionName = name;
    }

    function applySeatedOffsets(typingWave, lean = 0.14) {
      if (!bones.LeftUpLeg) return;
      bones.Hips.position.y = 0.56;
      bones.LeftUpLeg.rotation.x -= 1.05;
      bones.RightUpLeg.rotation.x -= 1.05;
      bones.LeftLeg.rotation.x -= 1.38;
      bones.RightLeg.rotation.x -= 1.38;
      bones.LeftFoot.rotation.x += 0.52;
      bones.RightFoot.rotation.x += 0.52;
      // Ready Player Me world-measured shoulder flexion (+Z Left, -Z Right swings arms forward into +Z)
      bones.LeftArm.rotation.z += 0.52;
      bones.RightArm.rotation.z -= 0.52;
      bones.LeftArm.rotation.y += 0.16;
      bones.RightArm.rotation.y -= 0.16;
      bones.LeftForeArm.rotation.z += 0.78 + typingWave;
      bones.RightForeArm.rotation.z -= 0.78 - typingWave;
      bones.LeftForeArm.rotation.x -= 0.18;
      bones.RightForeArm.rotation.x += 0.18;
      bones.Spine.rotation.x += lean;
    }

    function applyPushOffsets() {
      if (!bones.LeftArm) return;
      bones.Spine.rotation.x += 0.36;
      bones.LeftArm.rotation.z += 1.08;
      bones.RightArm.rotation.z -= 1.08;
      bones.LeftArm.rotation.y += 0.12;
      bones.RightArm.rotation.y -= 0.12;
      bones.LeftForeArm.rotation.z += 0.42;
      bones.RightForeArm.rotation.z -= 0.42;
      // Athletic brace stance when pushing the heavy desk shelf
      bones.LeftUpLeg.rotation.x -= 0.24;
      bones.RightUpLeg.rotation.x += 0.28;
      bones.RightLeg.rotation.x += 0.32;
    }

    // Sky Palette Updates
    const skyPalettes = { day: 0xffffff, sunset: 0xffcfb4, night: 0x6b7fb3 };
    let targetCloudHex = skyPalettes.day;
    onSkyChange = (mode) => { targetCloudHex = skyPalettes[mode] || skyPalettes.day; };

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener('mousemove', (e) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const secHero = document.getElementById('hero');
    const secAbout = document.getElementById('about');
    const secIntro = document.getElementById('introBand');
    const secWorkIntro = document.getElementById('workIntro');
    const secLaptop = document.getElementById('laptopPortal');
    const secAurora = document.getElementById('auroraSection');
    const secServices = document.getElementById('services');
    const secWork = document.getElementById('work');
    const secCraft = document.getElementById('craft');

    const heroHeadlineWrap = document.getElementById('heroHeadlineWrap');
    const heroCoffeeNote = document.getElementById('heroCoffeeNote');
    const heroIntroWrap = document.getElementById('heroIntroWrap');
    const heroNameLayer = document.getElementById('heroNameLayer');
    const heroMottoLayer = document.getElementById('heroMottoLayer');
    const auroraOops = document.getElementById('auroraOops');

    function getElProgress(el) {
      if (!el) return { inView: false, p: 0, rect: null };
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = Math.max(1, r.height - vh);
      const p = Math.min(1, Math.max(0, -r.top / total));
      return { inView: r.bottom > 0 && r.top < vh, p, rect: r };
    }

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;

      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;

      const targetCloudCol = new THREE.Color(targetCloudHex);
      clouds.forEach((c) => {
        c.material.color.lerp(targetCloudCol, 0.05);
        if (!prefersReducedMotion) {
          c.position.x = c.userData.bx + Math.sin(t * c.userData.speed + c.userData.ph) * 0.7;
          c.position.y = c.userData.by + Math.cos(t * c.userData.speed * 0.8 + c.userData.ph) * 0.2;
        }
      });

      const h = getElProgress(secHero);
      const a = getElProgress(secAbout);
      const ib = getElProgress(secIntro);
      const wi = getElProgress(secWorkIntro);
      const lp = getElProgress(secLaptop);
      const au = getElProgress(secAurora);
      const sv = getElProgress(secServices);
      const wk = getElProgress(secWork);
      const cr = getElProgress(secCraft);

      // Hero Text Choreography (0..0.32 hero, 0.32..0.72 sky push across name, 0.72..1 motto)
      const heroCopyAlpha = Math.max(0, 1 - h.p * 4.0);
      if (heroHeadlineWrap) heroHeadlineWrap.style.opacity = heroCopyAlpha.toFixed(3);
      if (heroCoffeeNote) heroCoffeeNote.style.opacity = heroCopyAlpha.toFixed(3);
      if (heroIntroWrap) heroIntroWrap.style.opacity = heroCopyAlpha.toFixed(3);

      const nameAlpha = Math.min(Math.max(0, (h.p - 0.3) / 0.1), Math.max(0, (0.72 - h.p) / 0.1));
      if (heroNameLayer) heroNameLayer.style.opacity = nameAlpha.toFixed(3);

      const mottoAlpha = Math.min(Math.max(0, (h.p - 0.72) / 0.12), Math.max(0, (1.0 - h.p) / 0.08));
      if (heroMottoLayer) heroMottoLayer.style.opacity = mottoAlpha.toFixed(3);

      // Hero Hands
      const showHeroEnv = secHero && secHero.getBoundingClientRect().bottom > 0;
      heroEnvGroup.visible = Boolean(showHeroEnv);
      if (showHeroEnv) {
        const spread = Math.min(1, h.p * 3.8) * 4.4;
        leftHand.position.set(-1.55 - spread, -0.35 - h.p * 0.8, 0);
        rightHand.position.set(1.95 + spread, 1.35 + h.p * 0.6, -0.35);
      }

      // Page Curl
      const aboutRect = secAbout?.getBoundingClientRect();
      const curlRange = aboutRect ? Math.min(1, Math.max(0, (window.innerHeight - aboutRect.top) / (window.innerHeight * 0.85))) : 0;
      if (curlRange > 0.02 && curlRange < 0.96 && secHero.getBoundingClientRect().bottom > -200) {
        pageCurlMesh.visible = true;
        curlUniforms.uProgress.value = curlRange;
      } else {
        pageCurlMesh.visible = false;
      }

      // Reset optional props before state machine
      heroLaptop.visible = false;
      deskGroup.visible = false;
      deskLegs.visible = true;
      chairGroup.visible = true;
      deskGrass.visible = true;
      sketchPad.visible = false;
      orbitRingGroup.visible = false;
      portalGroup.visible = false;
      boulderRock.visible = false;
      auroraPlane.visible = false;
      auroraOops?.classList.remove('is-on');

      let showAvatar = true;
      let poseMode = 'idle';
      let targetPos = new THREE.Vector3(0, 0, 0);
      let targetRotY = 0;
      let targetRotX = 0;
      let targetRotZ = 0;
      let targetScale = 1;

      if (h.inView && h.p < 0.30) {
        // 1) HERO: Sitting on left hand's extended index finger typing on laptop!
        poseMode = 'sit';
        heroLaptop.visible = true;
        targetPos.set(-0.56, 0.02, 0.2);
        targetRotY = 0.42 + mouse.x * 0.08;
        targetScale = 0.96;
        heroLaptop.position.set(-0.36, 0.58, 0.52);
        heroLaptop.rotation.set(0.08, 0.42 + mouse.x * 0.08 + Math.PI, 0);
      } else if (h.inView && h.p >= 0.30 && h.p < 0.72) {
        // 2) SKY PUSH: Pushing floating desk shelf horizontally across "RAVINDER KUNCHALA"!
        const pushT = (h.p - 0.30) / 0.42;
        const xPos = -2.2 + pushT * 4.4;
        poseMode = 'push';
        deskGroup.visible = true;
        deskLegs.visible = false;
        chairGroup.visible = false;
        deskGrass.visible = false;
        deskGroup.position.set(xPos + 0.65, 0.14, 0);
        deskGroup.rotation.set(0, -Math.PI / 2, 0);
        deskGroup.scale.setScalar(0.75);
        targetPos.set(xPos, 0.06, 0);
        targetRotY = Math.PI / 2;
        targetScale = 0.92;
      } else if (h.inView && h.p >= 0.72 && (!a.inView || curlRange < 0.45)) {
        showAvatar = false;
      } else if (a.inView && (!ib.inView || ib.rect.top > window.innerHeight * 0.55)) {
        // 3) ABOUT: Sitting in rolling chair on left side of desk facing front-right!
        poseMode = 'sit';
        deskGroup.visible = true;
        deskGroup.position.set(-0.54, -0.08, 0);
        deskGroup.rotation.set(0, -1.78, 0);
        deskGroup.scale.setScalar(1.0);
        deskGroup.updateMatrixWorld(true);
        const seatWorld = new THREE.Vector3(-0.14, 0.02, 0.54).applyMatrix4(deskGroup.matrixWorld);
        targetPos.copy(seatWorld);
        targetRotY = deskGroup.rotation.y + Math.PI + mouse.x * 0.04;
        targetScale = 0.96;
      } else if (ib.inView && (!wi.inView || wi.rect.top > window.innerHeight * 0.6)) {
        // 4) INTRO BAND ("DevOps Engineer."): Lands & runs stretch/idle mocap!
        poseMode = ib.p < 0.35 ? 'jump' : 'stretch';
        targetPos.set(-0.08, 0.02 + Math.sin(ib.p * Math.PI) * 0.18, 0.4);
        targetRotY = 0.15 + mouse.x * 0.15;
        targetScale = 1.0;
      } else if (wi.inView && (!lp.inView || lp.rect.top > window.innerHeight * 0.55)) {
        // 5) SELECTED WORK ORBIT: Character surrounded by curved 3D orbiting project cards!
        poseMode = wi.p < 0.3 ? 'jump' : 'idle';
        orbitRingGroup.visible = true;
        orbitRingGroup.position.set(0, 0.62, 0.15);
        orbitRingGroup.rotation.y = t * 0.25 + mouse.x * 0.4;
        targetPos.set(0, -0.14, 0.15);
        targetRotY = mouse.x * 0.25;
        targetScale = 0.98;
      } else if (lp.inView && (!au.inView || au.rect.top > window.innerHeight * 0.65)) {
        // 6) MACBOOK-ON-GRASS PORTAL: Lid opens smoothly revealing Aurora screen!
        showAvatar = false;
        portalGroup.visible = true;
        portalGroup.position.set(0, 0.15, 1.35);
        portalGroup.rotation.set(0.18, 0, 0);
        const openAmt = Math.min(1, Math.max(0, (lp.p - 0.15) / 0.65));
        portalLaptop.userData.lidPivot.rotation.x = -Math.PI * 0.5 + openAmt * 1.35;
        portalLaptop.userData.screenMat.color.setHex(openAmt > 0.3 ? 0x136f5a : 0x102826);
      } else if (au.inView && (!sv.inView || sv.rect.top > window.innerHeight * 0.45)) {
        // 7) AURORA BOREALIS: Night sky + walking + "Oops!" fall!
        auroraPlane.visible = true;
        auroraUniforms.uTime.value = t;
        auroraUniforms.uOpacity.value = 1;
        if (au.p < 0.46) {
          showAvatar = false;
        } else {
          const walkT = (au.p - 0.46) / 0.54;
          if (walkT < 0.48) {
            poseMode = 'walk';
            targetPos.set(1.8 - (walkT / 0.48) * 2.9, -0.05, 0.4);
            targetRotY = -Math.PI / 2;
            targetScale = 0.95;
          } else {
            poseMode = 'fall';
            auroraOops?.classList.add('is-on');
            targetPos.set(-1.35, 0.1, 0.5);
            targetRotY = 0.6;
            targetRotZ = -0.82;
            targetScale = 0.95;
          }
        }
      } else if (sv.inView && (!wk.inView || wk.rect.top > window.innerHeight * 0.65)) {
        // 8) ROCK SERVICES ("Things I Do For You"): Sitting cleanly on 3D mossy boulder bottom-left!
        poseMode = 'sit';
        boulderRock.visible = true;
        boulderRock.position.set(-1.62, 0.14, 0.15);
        heroLaptop.visible = true;
        targetPos.set(-1.60, -0.14, 0.25);
        targetRotY = 0.52;
        targetScale = 0.94;
        heroLaptop.position.set(-1.38, 0.42, 0.55);
        heroLaptop.rotation.set(0.08, 0.52 + Math.PI, 0);
      } else if (cr.inView) {
        // 9) CRAFT SKETCHING DESK ("Where Code Meets Art.")
        poseMode = 'sit';
        deskGroup.visible = true;
        deskGrass.visible = false;
        sketchPad.visible = true;
        deskGroup.position.set(0.12, -0.05, 0.25);
        deskGroup.rotation.set(0, -1.78, 0);
        deskGroup.scale.setScalar(1.0);
        deskGroup.updateMatrixWorld(true);
        const seatWorld = new THREE.Vector3(-0.14, 0.02, 0.54).applyMatrix4(deskGroup.matrixWorld);
        targetPos.copy(seatWorld);
        targetRotY = deskGroup.rotation.y + Math.PI + mouse.x * 0.04;
        targetScale = 0.96;
      } else {
        showAvatar = false;
      }

      if (avatarRoot) {
        avatarRoot.visible = showAvatar;
        if (showAvatar) {
          if (poseMode === 'sit' || poseMode === 'push') playClip('idle');
          else playClip(poseMode);

          if (mixer) mixer.update(dt);

          if (poseMode === 'sit') applySeatedOffsets(Math.sin(t * 9) * 0.08, 0.14);
          else if (poseMode === 'push') applyPushOffsets();

          const jumpDist = avatarRoot.position.distanceTo(targetPos);
          const posAlpha = jumpDist > 1.1 ? 0.5 : 0.24;
          avatarRoot.position.lerp(targetPos, posAlpha);
          avatarRoot.rotation.y += (targetRotY - avatarRoot.rotation.y) * posAlpha;
          avatarRoot.rotation.x += (targetRotX - avatarRoot.rotation.x) * posAlpha;
          avatarRoot.rotation.z += (targetRotZ - avatarRoot.rotation.z) * 0.18;
          avatarRoot.scale.setScalar(targetScale);
        }
      }

      camera.position.x = mouse.x * 0.12;
      camera.position.y = 0.85 + mouse.y * 0.08;
      renderer.render(scene, camera);
    }
    animate();
  })();

  // 9. Auto-Advancing Experience Carousel
  const experiences = [
    {
      badge: 'FREELANCE',
      role: 'Freelance DevOps & Cloud Consultant',
      meta: 'JAN 2024 — PRESENT · HYDERABAD',
      quote: '“Designing AWS cloud infrastructure, CI/CD automation, Linux hardening, FinOps cost optimization, and 24/7 production incident support.”'
    },
    {
      badge: 'WIPRO',
      role: 'Cloud & DevOps Engineer · Wipro',
      meta: 'DEC 2022 — JAN 2024 · ENTERPRISE CLOUD',
      quote: '“Engineered AWS infrastructure, Jenkins & GitHub Actions pipelines, Docker container workflows, Linux automation, monitoring, and DR readiness.”'
    },
    {
      badge: 'CONCENTRIX',
      role: 'Cloud Engineer · Concentrix',
      meta: 'MAY 2021 — SEP 2022 · CLOUD OPS',
      quote: '“Managed cloud and infrastructure operations, automated deployment support, and maintained high-availability production environments.”'
    },
    {
      badge: 'WIPRO',
      role: 'Senior Associate · Wipro',
      meta: 'APR 2017 — AUG 2018 · ENTERPRISE OPS',
      quote: '“Delivered enterprise technical support, root-cause issue resolution, and production-focused operational reliability.”'
    }
  ];

  let expIdx = 0;
  let expTimer = null;
  const expQuote = document.getElementById('expQuote');
  const expBadge = document.getElementById('expBadge');
  const expRole = document.getElementById('expRole');
  const expMeta = document.getElementById('expMeta');
  const expCounter = document.getElementById('expCounter');
  const expProgressBar = document.getElementById('expProgressBar');
  const expCard = document.getElementById('expCard');

  function renderExperience(index) {
    expIdx = (index + experiences.length) % experiences.length;
    const item = experiences[expIdx];
    if (expQuote) expQuote.textContent = item.quote;
    if (expBadge) expBadge.textContent = item.badge;
    if (expRole) expRole.textContent = item.role;
    if (expMeta) expMeta.textContent = item.meta;
    if (expCounter) expCounter.textContent = `0${expIdx + 1}/0${experiences.length}`;

    if (expCard) { expCard.style.animation = 'none'; void expCard.offsetWidth; expCard.style.animation = ''; }
    if (expProgressBar) { expProgressBar.classList.remove('is-running'); void expProgressBar.offsetWidth; expProgressBar.classList.add('is-running'); }
    clearTimeout(expTimer);
    if (!prefersReducedMotion) expTimer = setTimeout(() => renderExperience(expIdx + 1), 6000);
  }
  document.getElementById('expPrev')?.addEventListener('click', () => renderExperience(expIdx - 1));
  document.getElementById('expNext')?.addEventListener('click', () => renderExperience(expIdx + 1));
  renderExperience(0);

  // 10. Interactive Process Steps
  const processStepData = [
    {
      path: '~/infra/01-audit.sh',
      kicker: 'STEP 01 · AUDIT & BASELINE',
      lines: [
        '$ aws ec2 describe-instances --filters Name=instance-state-name,Values=running',
        '$ top -H -b -n 1 | head -n 12'
      ],
      result: '→ Profiling vCPU, memory headroom, idle NAT/EBS waste, and single points of failure before touching config.'
    },
    {
      path: '~/infra/02-architect.tf',
      kicker: 'STEP 02 · ARCHITECT RESILIENCE',
      lines: [
        'module "vpc_prod" { azs = ["ap-south-1a", "ap-south-1b"] }',
        'resource "aws_lb" "ingress" { internal = false, cross_zone = true }'
      ],
      result: '→ Isolating private subnets, defining least-privilege IAM boundaries, and sizing deterministic Auto Scaling tiers.'
    },
    {
      path: '~/infra/03-automate.groovy',
      kicker: 'STEP 03 · AUTOMATE CI/CD & SECURITY',
      lines: [
        'stage("Quality & DAST") { sh "sonar-scanner && zap-baseline.py -t $STAGE_URL" }',
        'stage("Deploy EKS") { sh "argocd app sync prod-workload --prune" }'
      ],
      result: '→ Every push passes static analysis, container image checks, and OWASP ZAP scans before touching production.'
    },
    {
      path: '~/infra/04-operate.prom',
      kicker: 'STEP 04 · OBSERVE & OPERATE',
      lines: [
        'sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))',
        'alert: HighPodRestartRate for: 2m -> Pager/Slack'
      ],
      result: '→ High-signal Prometheus/Grafana alerts and centralized ELK/CloudWatch logs catch regressions early.'
    }
  ];

  const monitorPath = document.getElementById('processMonitorPath');
  const monitorBody = document.getElementById('processMonitorBody');
  const stepItems = document.querySelectorAll('.process-steps li');

  stepItems.forEach((li) => {
    li.querySelector('.process-word')?.addEventListener('click', () => {
      const idx = parseInt(li.getAttribute('data-step'), 10);
      stepItems.forEach((item, i) => {
        item.setAttribute('data-state', i === idx ? 'on' : 'next');
        item.querySelector('.process-word')?.setAttribute('aria-pressed', String(i === idx));
      });
      const data = processStepData[idx];
      if (data && monitorPath && monitorBody) {
        monitorPath.textContent = data.path;
        monitorBody.innerHTML = `
          <p class="monitor-kicker">${data.kicker}</p>
          ${data.lines.map((l) => `<p class="monitor-line">${l}</p>`).join('')}
          <p class="monitor-result">${data.result}</p>
        `;
      }
    });
  });

  // 11. Project Case Study Modal
  const projects = {
    'game-infra': {
      eyebrow: '01 / GAME INFRASTRUCTURE · AWS · LINUX · UNITY',
      title: 'Multiplayer Game Infrastructure',
      summary: 'Benchmarked self-hosted Photon Fusion servers on AWS—profiling vCPU, RAM, and burst thresholds across concurrent 4v4 game rooms to design deterministic Auto Scaling tiers.',
      metrics: [
        { val: '4v4', label: 'Photon Fusion' },
        { val: '1,000 CCU', label: 'Scale Target' },
        { val: 'AWS EC2', label: 'Deterministic ASG' }
      ],
      details: [
        '• Measured per-room CPU utilization, network packet throughput, and memory footprint under simulated concurrent player bursts.',
        '• Designed predictable Auto Scaling warm-pool thresholds to avoid match-start latency spikes.',
        '• Hardened Linux server images and automated health-check telemetry for zero-drop room orchestration.'
      ],
      links: []
    },
    finops: {
      eyebrow: '02 / COST OPTIMISATION · AWS FINOPS',
      title: 'AWS Cloud Cost Optimisation',
      summary: 'Right-sized over-provisioned compute, introduced Spot & Savings Plan coverage, and automated idle resource cleanup across AWS workloads.',
      metrics: [
        { val: '~35–40%', label: 'Savings Identified*' },
        { val: 'Spot + SP', label: 'Compute Strategy' },
        { val: 'Automated', label: 'Idle Cleanup' }
      ],
      details: [
        '• Audited EC2, EBS, NAT Gateway, and RDS utilization metrics to eliminate over-provisioned capacity.',
        '• Combined Compute Savings Plans with fault-tolerant Spot tiers for non-critical and burst workloads.',
        '• *Workload-dependent estimate based on baseline audit findings.'
      ],
      links: []
    },
    devsecops: {
      eyebrow: '03 / AUTOMATED SECURITY · JENKINS · DOCKER · OWASP ZAP',
      title: 'Automated DevSecOps Platform',
      summary: 'Embedded static code quality gates, container image scanning, and dynamic OWASP ZAP security audits directly into automated release pipelines.',
      metrics: [
        { val: 'Zero-Trust', label: 'CI/CD Gates' },
        { val: 'SonarQube', label: 'SAST Quality' },
        { val: 'OWASP ZAP', label: 'DAST Audit' }
      ],
      details: [
        '• Integrated Jenkins pipelines with automated build, test, SonarQube quality-gate enforcement, and Docker image hardening.',
        '• Automated dynamic OWASP ZAP scans against staging containers prior to production promotion.',
        '• Standardized repeatable rollback & artifact provenance across releases.'
      ],
      links: []
    },
    'whats-next': {
      eyebrow: '04 / FULL STACK PLATFORM · NARESH IT HACKATHON',
      title: 'What’s Next — Career Decision Engine',
      summary: 'Interactive career guidance engine helping students after 10th and 12th explore academic streams, entrance exams, and skill roadmaps.',
      metrics: [
        { val: '2nd Place', label: 'Hackathon Winner' },
        { val: '10th & 12th', label: 'Student Focus' },
        { val: 'Live App', label: 'Deployed on Vercel' }
      ],
      details: [
        '• Built an interactive decision-tree workflow mapping student interests to verified streams, entrance exams, and career paths.',
        '• Awarded 2nd Place at the Naresh IT Hackathon for clarity, UX speed, and practical impact.'
      ],
      links: [
        { label: 'Live Demo', href: 'https://careertownvercel.vercel.app/' },
        { label: 'Hackathon Post', href: 'https://lnkd.in/p/dzs9gPXF' }
      ]
    }
  };

  const modal = document.getElementById('projectModal');
  const modalEyebrow = document.getElementById('modalEyebrow');
  const modalTitle = document.getElementById('modalTitle');
  const modalSummary = document.getElementById('modalSummary');
  const modalMetrics = document.getElementById('modalMetrics');
  const modalDetails = document.getElementById('modalDetails');
  const modalLinks = document.getElementById('modalLinks');

  function openProjectModal(key) {
    const p = projects[key];
    if (!p || !modal) return;
    modalEyebrow.textContent = p.eyebrow;
    modalTitle.textContent = p.title;
    modalSummary.textContent = p.summary;
    modalMetrics.innerHTML = p.metrics.map((m) => `<div class="modal-metric"><strong>${m.val}</strong><span>${m.label}</span></div>`).join('');
    modalDetails.innerHTML = p.details.map((d) => `<p>${d}</p>`).join('');
    modalLinks.innerHTML = p.links.map((l) => `<a href="${l.href}" target="_blank" rel="noreferrer" class="btn">${l.label}</a>`).join('');
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-open-project]').forEach((btn) => btn.addEventListener('click', () => openProjectModal(btn.getAttribute('data-open-project'))));
  document.getElementById('closeModalBtn')?.addEventListener('click', closeProjectModal);
  document.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeProjectModal));
})();
