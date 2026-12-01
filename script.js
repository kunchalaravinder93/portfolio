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

      wrap.appendChild(main);
      wrap.appendChild(copy);
      el.appendChild(wrap);
    });
  });

  // 3. Preloader Odometer Curtain
  const preloader = document.getElementById('preloader');
  const siteNav = document.getElementById('siteNav');
  const dHundreds = document.getElementById('digitHundreds');
  const dTens = document.getElementById('digitTens');
  const dOnes = document.getElementById('digitOnes');

  function finishPreloader() {
    if (preloader) preloader.classList.add('is-done');
    if (siteNav) siteNav.removeAttribute('data-hidden');
  }

  if (preloader && !prefersReducedMotion) {
    requestAnimationFrame(() => {
      if (dOnes) dOnes.style.transform = 'translateY(-10em)';
      if (dTens) dTens.style.transform = 'translateY(-10em)';
      if (dHundreds) dHundreds.style.transform = 'translateY(-1em)';
    });
    setTimeout(finishPreloader, 800);
  } else {
    finishPreloader();
  }

  // 4. Lenis Smooth Scroll
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new Lenis({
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
  const trackedSections = ['top', 'about', 'work', 'services', 'process', 'contact']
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
  // 8. UNIFIED PERSISTENT 3D WEBGL STAGE
  //    - Creation-of-Adam Mossy Stone Hands + Clouds
  //    - Articulated Stylized 3D Character + Laptop
  //    - 3D Diagonal Page-Curl Transition
  //    - 3D Ergonomic Chair, Birch Desk, Monitor & RGB PC
  //    - GLSL Aurora Borealis Night Sky + Twinkling Stars
  // =========================================================
  (function initUnified3DStage() {
    const canvas = document.getElementById('webglStage');
    if (!canvas || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.3, 10.5);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;

    // Studio Lighting (balanced contrast so hoodie & skin retain 3D depth on white paper)
    const hemiLight = new THREE.HemisphereLight(0xf6f8fc, 0x8d97a6, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 0.92);
    keyLight.position.set(6, 9, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xaec8ff, 0.65);
    rimLight.position.set(-7, 4, -5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xdde4c3, 0.25, 25);
    fillLight.position.set(0, -3, 6);
    scene.add(fillLight);

    // Helper: Procedural Bronze-Granite Mossy Stone Texture
    function createStoneTexture() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#38362e';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2800; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const r = 0.8 + Math.random() * 2.8;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(110,104,90,0.22)' : 'rgba(18,17,14,0.34)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle dark olive moss veins
      for (let i = 0; i < 42; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const r = 4 + Math.random() * 11;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, 'rgba(58, 86, 30, 0.55)');
        g.addColorStop(1, 'rgba(58, 86, 30, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      return tex;
    }

    const stoneMat = new THREE.MeshStandardMaterial({
      map: createStoneTexture(),
      roughness: 0.74,
      metalness: 0.16
    });

    // Helper: Sculpted Creation-of-Adam Stone Hand
    function buildStoneHand(isLeft) {
      const group = new THREE.Group();

      // Extended Forearm & wrist reaching off viewport edge
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-5.8, -2.0, -0.55),
        new THREE.Vector3(-2.8, -0.9, -0.2),
        new THREE.Vector3(-0.75, -0.22, 0)
      ]);
      const armGeo = new THREE.TubeGeometry(armCurve, 26, 0.54, 16, false);
      const arm = new THREE.Mesh(armGeo, stoneMat);
      group.add(arm);

      // Palm
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.66, 22, 18), stoneMat);
      palm.scale.set(1.25, 0.72, 0.92);
      palm.position.set(-0.2, -0.05, 0);
      group.add(palm);

      // Extended Index Finger (Perch for the 3D character on left hand!)
      const indexCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.3, 0.14, 0.06),
        new THREE.Vector3(1.15, 0.24, 0.06),
        new THREE.Vector3(1.95, 0.16, 0.04)
      ]);
      const indexGeo = new THREE.TubeGeometry(indexCurve, 18, 0.22, 14, false);
      const indexFinger = new THREE.Mesh(indexGeo, stoneMat);
      group.add(indexFinger);

      const indexTip = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), stoneMat);
      indexTip.position.set(1.98, 0.15, 0.04);
      group.add(indexTip);

      // Middle, Ring, Pinky (gracefully curled)
      const curls = [
        { z: 0.25, y: -0.05, len: 1.35, r: 0.2, drop: -0.58 },
        { z: 0.44, y: -0.22, len: 1.15, r: 0.18, drop: -0.68 },
        { z: 0.6, y: -0.35, len: 0.92, r: 0.15, drop: -0.65 }
      ];
      curls.forEach((f) => {
        const c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.22, f.y, f.z),
          new THREE.Vector3(0.22 + f.len * 0.55, f.y - 0.12, f.z),
          new THREE.Vector3(0.22 + f.len * 0.8, f.y + f.drop, f.z - 0.05)
        ]);
        const mesh = new THREE.Mesh(new THREE.TubeGeometry(c, 14, f.r, 12, false), stoneMat);
        group.add(mesh);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(f.r * 0.94, 12, 10), stoneMat);
        tip.position.set(0.22 + f.len * 0.8, f.y + f.drop, f.z - 0.05);
        group.add(tip);
      });

      // Thumb
      const thumbCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.2, -0.18, 0.48),
        new THREE.Vector3(0.35, -0.45, 0.62),
        new THREE.Vector3(0.75, -0.58, 0.45)
      ]);
      const thumb = new THREE.Mesh(new THREE.TubeGeometry(thumbCurve, 12, 0.21, 12, false), stoneMat);
      group.add(thumb);

      // Natural moss clusters clinging directly along the forearm ridge
      const mossMat = new THREE.MeshStandardMaterial({ color: 0x3b5920, roughness: 0.92 });
      for (let i = 0; i < 12; i++) {
        const pt = armCurve.getPointAt(0.15 + Math.random() * 0.78);
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065 + Math.random() * 0.055, 0), mossMat);
        m.position.set(pt.x, pt.y + 0.46, pt.z + (Math.random() - 0.5) * 0.35);
        group.add(m);
      }

      if (!isLeft) {
        group.scale.x = -1;
      }
      return group;
    }

    const heroEnvGroup = new THREE.Group();
    const leftHand = buildStoneHand(true);
    leftHand.position.set(-2.35, -1.78, 0);
    leftHand.rotation.set(0.1, 0.15, 0.12);
    heroEnvGroup.add(leftHand);

    const rightHand = buildStoneHand(false);
    rightHand.position.set(2.85, 0.92, -0.5);
    rightHand.rotation.set(0.08, -0.2, 0.32);
    heroEnvGroup.add(rightHand);

    // Soft 3D Volumetric Clouds
    function createCloudTex() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
      g.addColorStop(0, 'rgba(255,255,255,0.72)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.28)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    }
    const cloudTex = createCloudTex();
    const clouds = [];
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.SpriteMaterial({
        map: cloudTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.32 + Math.random() * 0.18,
        depthWrite: false
      });
      const sp = new THREE.Sprite(mat);
      const s = 4.2 + Math.random() * 4.5;
      sp.scale.set(s * 1.5, s * 0.85, 1);
      sp.position.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 7, -3 - Math.random() * 6);
      sp.userData = { bx: sp.position.x, by: sp.position.y, speed: 0.12 + Math.random() * 0.12, ph: Math.random() * 6.28 };
      heroEnvGroup.add(sp);
      clouds.push(sp);
    }
    scene.add(heroEnvGroup);

    // =========================================================
    // BUILD ARTICULATED 3D DEVELOPER CHARACTER + SILVER LAPTOP
    // =========================================================
    function makeLimb(rTop, rBot, len, mat) {
      const grp = new THREE.Group();
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 18), mat);
      cyl.position.y = -len / 2;
      cyl.castShadow = true;
      grp.add(cyl);
      const topCap = new THREE.Mesh(new THREE.SphereGeometry(rTop, 16, 14), mat);
      grp.add(topCap);
      const botCap = new THREE.Mesh(new THREE.SphereGeometry(rBot, 16, 14), mat);
      botCap.position.y = -len;
      grp.add(botCap);
      return grp;
    }

    const character = { root: new THREE.Group() };
    const hoodieMat = new THREE.MeshStandardMaterial({ color: 0xa2a9b6, roughness: 0.76, metalness: 0.04 });
    const hoodieShadeMat = new THREE.MeshStandardMaterial({ color: 0x868e9c, roughness: 0.82 });
    const jeansMat = new THREE.MeshStandardMaterial({ color: 0x15161c, roughness: 0.84 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xedeff3, roughness: 0.42 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0x2a2c34, roughness: 0.7 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe0ab8c, roughness: 0.56 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x16161a, roughness: 0.68 });
    const glassFrameMat = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.25, metalness: 0.6 });

    // Pelvis & Torso
    const pelvis = new THREE.Group();
    const pelvisMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), jeansMat);
    pelvisMesh.scale.set(1.12, 0.78, 0.85);
    pelvis.add(pelvisMesh);
    character.root.add(pelvis);
    character.pelvis = pelvis;

    const torso = new THREE.Group();
    torso.position.set(0, 0.12, 0);
    pelvis.add(torso);
    character.torso = torso;

    const torsoPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.3, 0.04),
      new THREE.Vector2(0.31, 0.35),
      new THREE.Vector2(0.35, 0.68),
      new THREE.Vector2(0.28, 0.84),
      new THREE.Vector2(0.14, 0.9),
      new THREE.Vector2(0.01, 0.9)
    ];
    const torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 24), hoodieMat);
    torsoMesh.scale.set(1, 1, 0.76);
    torsoMesh.castShadow = true;
    torso.add(torsoMesh);

    const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.085, 14, 24), hoodieShadeMat);
    hoodCollar.position.set(0, 0.86, -0.05);
    hoodCollar.rotation.set(Math.PI * 0.42, 0, 0);
    torso.add(hoodCollar);

    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.08), hoodieShadeMat);
    pocket.position.set(0, 0.24, 0.22);
    torso.add(pocket);

    [-0.06, 0.06].forEach((dx) => {
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), new THREE.MeshStandardMaterial({ color: 0xe6e8ee }));
      str.position.set(dx, 0.68, 0.24);
      str.rotation.z = dx * 0.6;
      torso.add(str);
    });

    // Neck & Head Group
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.94, 0.02);
    torso.add(headGroup);
    character.head = headGroup;

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.16, 16), skinMat);
    neck.position.y = 0.04;
    headGroup.add(neck);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 24), skinMat);
    headMesh.position.y = 0.24;
    headMesh.scale.set(0.92, 1.08, 0.96);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // Styled Dark Hair (cleanly above brow!)
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.44), hairMat);
    hairTop.position.set(0, 0.275, -0.018);
    hairTop.scale.set(0.95, 1.05, 1.0);
    hairTop.rotation.x = -0.22;
    headGroup.add(hairTop);

    const hairQuiff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), hairMat);
    hairQuiff.position.set(0, 0.44, 0.08);
    hairQuiff.scale.set(1.22, 0.6, 0.92);
    headGroup.add(hairQuiff);

    // Clean Chin & Jawline Beard (strictly below nose/cheeks!)
    const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), hairMat);
    chinBeard.position.set(0, 0.105, 0.065);
    chinBeard.scale.set(1.06, 0.68, 0.95);
    headGroup.add(chinBeard);

    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.024, 0.04), hairMat);
    mustache.position.set(0, 0.175, 0.215);
    headGroup.add(mustache);

    // Ears
    [-0.21, 0.21].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), skinMat);
      ear.position.set(ex, 0.23, 0);
      ear.scale.set(0.5, 1.1, 0.7);
      headGroup.add(ear);
    });

    // Nose, Eyes, Brows & Glasses
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), skinMat);
    nose.position.set(0, 0.225, 0.235);
    nose.scale.set(0.8, 1.15, 1);
    headGroup.add(nose);

    [-0.072, 0.072].forEach((gx) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 10), hairMat);
      eye.position.set(gx, 0.27, 0.215);
      headGroup.add(eye);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.016, 0.02), hairMat);
      brow.position.set(gx, 0.325, 0.218);
      headGroup.add(brow);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.01, 10, 20), glassFrameMat);
      rim.position.set(gx, 0.27, 0.242);
      headGroup.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.011, 0.012), glassFrameMat);
    bridge.position.set(0, 0.275, 0.245);
    headGroup.add(bridge);

    // Arms
    function buildArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.36, 0.78, 0);
      const upper = makeLimb(0.115, 0.092, 0.42, hoodieMat);
      const elbow = new THREE.Group();
      elbow.position.set(0, -0.42, 0);
      const fore = makeLimb(0.088, 0.07, 0.38, hoodieShadeMat);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), skinMat);
      hand.scale.set(0.85, 1.1, 0.65);
      hand.position.set(0, -0.41, 0.02);
      elbow.add(fore);
      elbow.add(hand);
      upper.add(elbow);
      shoulder.add(upper);
      torso.add(shoulder);
      return { shoulder, elbow };
    }
    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);
    character.armL = leftArm.shoulder;
    character.foreL = leftArm.elbow;
    character.armR = rightArm.shoulder;
    character.foreR = rightArm.elbow;

    // Legs + Detailed White Sneakers with Outsole
    function buildLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.16, -0.05, 0);
      const thigh = makeLimb(0.14, 0.11, 0.52, jeansMat);
      const knee = new THREE.Group();
      knee.position.set(0, -0.52, 0);
      const shin = makeLimb(0.105, 0.08, 0.5, jeansMat);
      const foot = new THREE.Group();
      foot.position.set(0, -0.52, 0.06);

      const shoeBody = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.33), shoeMat);
      shoeBody.position.set(0, -0.015, 0.05);
      shoeBody.castShadow = true;
      const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.178, 0.032, 0.35), soleMat);
      shoeSole.position.set(0, -0.072, 0.055);
      const shoeToe = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), shoeMat);
      shoeToe.position.set(0, -0.025, 0.2);
      shoeToe.scale.set(1, 0.72, 1.1);
      foot.add(shoeBody, shoeSole, shoeToe);

      knee.add(shin);
      knee.add(foot);
      thigh.add(knee);
      hip.add(thigh);
      pelvis.add(hip);
      return { hip, knee, foot };
    }
    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);
    character.thighL = leftLeg.hip;
    character.shinL = leftLeg.knee;
    character.footL = leftLeg.foot;
    character.thighR = rightLeg.hip;
    character.shinR = rightLeg.knee;
    character.footR = rightLeg.foot;

    // Silver MacBook-Style Laptop (resting in his lap in Hero!)
    const laptopGroup = new THREE.Group();
    const alumMat = new THREE.MeshStandardMaterial({ color: 0xe6e7eb, metalness: 0.65, roughness: 0.25 });
    const darkKeyMat = new THREE.MeshStandardMaterial({ color: 0x1d1e24, roughness: 0.6 });
    const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.024, 0.38), alumMat);
    const lapKeys = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.008, 0.22), darkKeyMat);
    lapKeys.position.set(0, 0.014, -0.03);
    const lapLid = new THREE.Group();
    lapLid.position.set(0, 0.015, -0.18);
    lapLid.rotation.x = -0.25;
    const lidPanel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.018), alumMat);
    lidPanel.position.set(0, 0.19, 0);
    const screenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.34),
      new THREE.MeshBasicMaterial({ color: 0xddf2ff })
    );
    screenGlow.position.set(0, 0.19, 0.011);
    lapLid.add(lidPanel, screenGlow);
    laptopGroup.add(lapBase, lapKeys, lapLid);
    laptopGroup.position.set(0, 0.18, 0.56);
    laptopGroup.rotation.x = 0.08;
    pelvis.add(laptopGroup);
    character.laptop = laptopGroup;

    scene.add(character.root);

    // =========================================================
    // BUILD 3D DESK WORKSPACE (sagar_02_16pct!)
    // =========================================================
    const deskGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xe5cca8, roughness: 0.62 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x191a1f, roughness: 0.45, metalness: 0.4 });
    const screenMat = new THREE.MeshBasicMaterial({ color: 0x101820 });

    // Wooden Desk Top + 4 Legs
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.09, 1.35), woodMat);
    deskTop.position.set(0, 0.05, 0);
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    [[-1.25, -0.58], [1.25, -0.58], [-1.25, 0.58], [1.25, 0.58]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 0.08), darkMetalMat);
      leg.position.set(lx, -0.64, lz);
      deskGroup.add(leg);
    });

    // Wide Monitor + Stand + Glowing Terminal Bars
    const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.1), darkMetalMat);
    monStand.position.set(-0.22, 0.28, -0.32);
    const monPanel = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.74, 0.05), darkMetalMat);
    monPanel.position.set(-0.22, 0.65, -0.28);
    const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.66), screenMat);
    monScreen.position.set(-0.22, 0.65, -0.252);
    deskGroup.add(monStand, monPanel, monScreen);

    // Subtle green HUD lines on monitor front
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(
        new THREE.PlaneGeometry(0.45 + Math.random() * 0.5, 0.03),
        new THREE.MeshBasicMaterial({ color: 0xdde4c3 })
      );
      bar.position.set(-0.32, 0.8 - i * 0.1, -0.25);
      deskGroup.add(bar);
    }

    // Keyboard & Dual Speakers
    const deskKb = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, 0.24), darkMetalMat);
    deskKb.position.set(-0.22, 0.11, 0.18);
    deskGroup.add(deskKb);

    [-0.95, 0.45].forEach((sx) => {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.18), darkMetalMat);
      spk.position.set(sx, 0.23, -0.18);
      deskGroup.add(spk);
    });

    // RGB PC Tower on Desk
    const pcCase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.64, 0.68), darkMetalMat);
    pcCase.position.set(0.95, 0.41, -0.15);
    const rgbStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.52),
      new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.45 })
    );
    rgbStrip.rotation.y = -Math.PI / 2;
    rgbStrip.position.set(0.768, 0.41, -0.15);
    const rgbPink = new THREE.Mesh(
      new THREE.CircleGeometry(0.09, 18),
      new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.75 })
    );
    rgbPink.rotation.y = -Math.PI / 2;
    rgbPink.position.set(0.766, 0.48, -0.05);
    deskGroup.add(pcCase, rgbStrip, rgbPink);

    // Ergonomic Rolling Chair
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.65), darkMetalMat);
    chairSeat.position.set(-0.22, -0.35, 0.85);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.86, 0.1), darkMetalMat);
    chairBack.position.set(-0.22, 0.12, 1.15);
    chairBack.rotation.x = -0.12;
    const chairPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 12), darkMetalMat);
    chairPost.position.set(-0.22, -0.68, 0.85);
    deskGroup.add(chairSeat, chairBack, chairPost);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const legBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.42), darkMetalMat);
      legBar.position.set(-0.22 + Math.sin(a) * 0.2, -0.95, 0.85 + Math.cos(a) * 0.2);
      legBar.rotation.y = a;
      deskGroup.add(legBar);
    }

    // Soft floor shadow under desk & chair
    function createFloorShadowTex() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
      g.addColorStop(0, 'rgba(15,15,15,0.22)');
      g.addColorStop(0.6, 'rgba(15,15,15,0.08)');
      g.addColorStop(1, 'rgba(15,15,15,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    }
    const floorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 3.2),
      new THREE.MeshBasicMaterial({ map: createFloorShadowTex(), transparent: true, depthWrite: false })
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.set(0, -1.25, 0.35);
    deskGroup.add(floorShadow);

    deskGroup.position.set(-0.82, -0.52, 0);
    deskGroup.rotation.y = -2.36;
    deskGroup.visible = false;
    scene.add(deskGroup);

    // =========================================================
    // 3D DIAGONAL PAGE-CURL TRANSITION OVERLAY
    // =========================================================
    const curlGeo = new THREE.PlaneGeometry(24, 15, 48, 32);
    const curlUniforms = {
      uProgress: { value: 0 }
    };
    const curlMat = new THREE.ShaderMaterial({
      uniforms: curlUniforms,
      transparent: true,
      side: THREE.DoubleSide,
      vertexShader: `
        uniform float uProgress;
        varying vec2 vUv;
        varying float vCurl;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float diag = (uv.x * 0.72 + uv.y * 0.28);
          float edge = mix(-0.35, 1.35, uProgress);
          float dist = diag - edge;
          vCurl = 0.0;
          if (dist < 0.0) {
            float amt = clamp(-dist * 3.8, 0.0, 3.14159);
            pos.z += sin(amt) * 1.45;
            pos.x += (1.0 - cos(amt)) * 0.45;
            vCurl = sin(amt);
          }
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uProgress;
        varying vec2 vUv;
        varying float vCurl;
        void main() {
          float diag = (vUv.x * 0.72 + vUv.y * 0.28);
          float edge = mix(-0.35, 1.35, uProgress);
          if (diag > edge + 0.01) discard;
          float alpha = smoothstep(0.0, 0.15, uProgress) * (1.0 - smoothstep(0.85, 1.0, uProgress));
          vec3 paper = mix(vec3(0.84, 0.86, 0.89), vec3(0.98, 0.98, 0.99), 1.0 - vCurl * 0.5);
          paper -= vCurl * 0.18;
          gl_FragColor = vec4(paper, alpha * 0.96);
        }
      `
    });
    const pageCurlMesh = new THREE.Mesh(curlGeo, curlMat);
    pageCurlMesh.position.z = 2.6;
    pageCurlMesh.visible = false;
    scene.add(pageCurlMesh);

    // =========================================================
    // GLSL AURORA BOREALIS + STARFIELD (sagar_06_56pct!)
    // =========================================================
    const auroraGeo = new THREE.PlaneGeometry(34, 20);
    const auroraUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 }
    };
    const auroraMat = new THREE.ShaderMaterial({
      uniforms: auroraUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          vec2 uv = vUv;
          vec3 bg = mix(vec3(0.025, 0.05, 0.12), vec3(0.02, 0.08, 0.14), uv.y);

          float wave1 = noise(vec2(uv.x * 4.5 + uTime * 0.08, uv.y * 1.6 - uTime * 0.05));
          float wave2 = noise(vec2(uv.x * 7.2 - uTime * 0.06, uv.y * 2.4 + uTime * 0.04));
          float curtain = smoothstep(0.32, 0.88, wave1 * 0.65 + wave2 * 0.45);
          float band = smoothstep(0.12, 0.58, uv.y) * smoothstep(0.98, 0.48, uv.y);

          vec3 auroraGreen = vec3(0.08, 0.92, 0.56);
          vec3 auroraViolet = vec3(0.24, 0.34, 0.85);
          vec3 col = bg + mix(auroraViolet, auroraGreen, curtain) * curtain * band * 0.95;

          float star = step(0.9965, hash(floor(uv * 220.0)));
          col += vec3(0.92, 0.96, 1.0) * star * (0.45 + 0.55 * sin(uTime * 2.0 + uv.x * 40.0));

          gl_FragColor = vec4(col, uOpacity);
        }
      `
    });
    const auroraPlane = new THREE.Mesh(auroraGeo, auroraMat);
    auroraPlane.position.set(0, 0, -6.5);
    auroraPlane.visible = false;
    scene.add(auroraPlane);

    const skyPalettes = {
      day: { cloud: 0xffffff, key: 0xfff6ea },
      sunset: { cloud: 0xffcfb4, key: 0xffa77a },
      night: { cloud: 0x6b7fb3, key: 0xbdd0ff }
    };
    let targetSky = skyPalettes.day;
    onSkyChange = (mode) => { targetSky = skyPalettes[mode] || skyPalettes.day; };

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
    const secWork = document.getElementById('work');
    const secAurora = document.getElementById('auroraSection');

    const heroHeadlineWrap = document.getElementById('heroHeadlineWrap');
    const heroCoffeeNote = document.getElementById('heroCoffeeNote');
    const heroIntroWrap = document.getElementById('heroIntroWrap');
    const heroNameLayer = document.getElementById('heroNameLayer');
    const heroMottoLayer = document.getElementById('heroMottoLayer');

    function getElProgress(el) {
      if (!el) return { inView: false, p: 0, rect: null };
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = Math.max(1, r.height - vh);
      const p = Math.min(1, Math.max(0, -r.top / total));
      const inView = r.bottom > 0 && r.top < vh;
      return { inView, p, rect: r };
    }

    function lerpPose(pose, dt) {
      const k = 1 - Math.exp(-8 * dt);
      character.root.position.lerp(pose.pos, k);
      character.root.rotation.x += (pose.rot[0] - character.root.rotation.x) * k;
      character.root.rotation.y += (pose.rot[1] - character.root.rotation.y) * k;
      character.root.rotation.z += (pose.rot[2] - character.root.rotation.z) * k;
      character.root.scale.setScalar(character.root.scale.x + (pose.scale - character.root.scale.x) * k);

      const joints = ['torso', 'head', 'armL', 'foreL', 'armR', 'foreR', 'thighL', 'shinL', 'thighR', 'shinR'];
      joints.forEach((j) => {
        const target = pose[j] || [0, 0, 0];
        character[j].rotation.x += (target[0] - character[j].rotation.x) * k;
        character[j].rotation.y += (target[1] - character[j].rotation.y) * k;
        character[j].rotation.z += (target[2] - character[j].rotation.z) * k;
      });
    }

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;

      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;

      const targetCloudCol = new THREE.Color(targetSky.cloud);
      clouds.forEach((c) => {
        c.material.color.lerp(targetCloudCol, 0.05);
        if (!prefersReducedMotion) {
          c.position.x = c.userData.bx + Math.sin(t * c.userData.speed + c.userData.ph) * 0.9;
          c.position.y = c.userData.by + Math.cos(t * c.userData.speed * 0.8 + c.userData.ph) * 0.25;
        }
      });

      const h = getElProgress(secHero);
      const a = getElProgress(secAbout);
      const ib = getElProgress(secIntro);
      const wi = getElProgress(secWorkIntro);
      const w = getElProgress(secWork);
      const au = getElProgress(secAurora);

      const heroCopyAlpha = Math.max(0, 1 - h.p * 3.4);
      if (heroHeadlineWrap) heroHeadlineWrap.style.opacity = heroCopyAlpha.toFixed(3);
      if (heroCoffeeNote) heroCoffeeNote.style.opacity = heroCopyAlpha.toFixed(3);
      if (heroIntroWrap) heroIntroWrap.style.opacity = heroCopyAlpha.toFixed(3);

      const nameAlpha = Math.min(Math.max(0, (h.p - 0.22) / 0.18), Math.max(0, (0.68 - h.p) / 0.16));
      if (heroNameLayer) heroNameLayer.style.opacity = nameAlpha.toFixed(3);

      const mottoAlpha = Math.min(Math.max(0, (h.p - 0.62) / 0.16), Math.max(0, (1.0 - h.p) / 0.12));
      if (heroMottoLayer) heroMottoLayer.style.opacity = mottoAlpha.toFixed(3);

      const showHeroHands = secHero && secHero.getBoundingClientRect().bottom > 0;
      heroEnvGroup.visible = Boolean(showHeroHands);
      if (showHeroHands) {
        const spread = h.p * 4.8;
        leftHand.position.set(-2.35 - spread, -1.78 - h.p * 1.4, 0);
        rightHand.position.set(2.85 + spread, 0.92 + h.p * 1.1, -0.5);
        clouds.forEach((c) => { c.material.opacity = Math.max(0, 0.36 - h.p * 0.3); });
      }

      const aboutRect = secAbout?.getBoundingClientRect();
      const curlRange = aboutRect ? Math.min(1, Math.max(0, (window.innerHeight - aboutRect.top) / (window.innerHeight * 0.85))) : 0;
      if (curlRange > 0.02 && curlRange < 0.96 && secHero.getBoundingClientRect().bottom > -200) {
        pageCurlMesh.visible = true;
        curlUniforms.uProgress.value = curlRange;
      } else {
        pageCurlMesh.visible = false;
      }

      auroraUniforms.uTime.value = t;
      if (au.inView) {
        auroraPlane.visible = true;
        auroraUniforms.uOpacity.value = Math.min(1, Math.max(0, (window.innerHeight - au.rect.top) / (window.innerHeight * 0.6)));
      } else {
        auroraPlane.visible = false;
        auroraUniforms.uOpacity.value = 0;
      }

      const typingBob = prefersReducedMotion ? 0 : Math.sin(t * 9) * 0.06;
      const breath = prefersReducedMotion ? 0 : Math.sin(t * 2.2) * 0.03;

      let activePose = {
        pos: new THREE.Vector3(-0.78, -0.58 + breath * 0.5, 0.3),
        rot: [0.05, 0.38 + mouse.x * 0.08, 0],
        scale: 1.38,
        torso: [0.12, 0, 0],
        head: [0.1 + mouse.y * -0.06, -0.05 + mouse.x * 0.12, 0],
        armL: [-0.85, 0.15, 0.12],
        foreL: [-0.85 + typingBob, 0, 0],
        armR: [-0.85, -0.15, -0.12],
        foreR: [-0.85 - typingBob, 0, 0],
        thighL: [-1.38, 0.12, 0],
        shinL: [1.45, 0, 0],
        thighR: [-1.35, -0.12, 0],
        shinR: [1.42, 0, 0]
      };

      let showCharacter = true;
      let showLaptop = true;
      let showDesk = false;

      if (h.inView && h.p < 0.35) {
        activePose.pos.set(-0.78, -0.58 + breath * 0.4, 0.25);
        activePose.scale = 1.38;
      } else if (h.inView && h.p >= 0.35 && (!a.inView || curlRange < 0.45)) {
        showCharacter = false;
        showLaptop = false;
      } else if (a.inView && (!ib.inView || ib.rect.top > window.innerHeight * 0.55)) {
        // 2) ABOUT: Sitting squarely in the 3D rolling chair behind the desk facing the monitor!
        showDesk = true;
        showLaptop = false;
        deskGroup.updateMatrixWorld(true);
        const seatPos = new THREE.Vector3(-0.22, -0.14, 0.78).applyMatrix4(deskGroup.matrixWorld);
        activePose = {
          pos: seatPos,
          rot: [0.04, deskGroup.rotation.y + Math.PI + mouse.x * 0.04, 0],
          scale: 1.24,
          torso: [0.16, 0, 0],
          head: [0.08, 0.04, 0],
          armL: [-0.95, 0.14, 0.1],
          foreL: [-0.75 + typingBob, 0, 0],
          armR: [-0.95, -0.14, -0.1],
          foreR: [-0.75 - typingBob, 0, 0],
          thighL: [-1.42, 0.14, 0],
          shinL: [1.48, 0, 0],
          thighR: [-1.42, -0.14, 0],
          shinR: [1.48, 0, 0]
        };
      } else if (ib.inView && (!wi.inView || wi.rect.top > window.innerHeight * 0.6)) {
        // 3) INTRO BAND ("DevOps Engineer."): Leaping across title!
        showLaptop = false;
        const jumpArc = Math.sin(ib.p * Math.PI);
        activePose = {
          pos: new THREE.Vector3(-0.72 + ib.p * 0.55, -0.05 + jumpArc * 0.78, 0.9),
          rot: [0.14, 0.55, -0.1],
          scale: 1.46,
          torso: [0.22, 0, 0],
          head: [-0.06, 0.12, 0],
          armL: [-1.25, -0.2, -0.75],
          foreL: [-0.45, 0, 0],
          armR: [-1.15, 0.2, 0.78],
          foreR: [-0.55, 0, 0],
          thighL: [-1.1, 0.2, -0.14],
          shinL: [1.25, 0, 0],
          thighR: [-0.45, -0.15, 0.15],
          shinR: [1.05, 0, 0]
        };
      } else if (wi.inView && (!w.inView || w.rect.top > window.innerHeight * 0.4)) {
        // 4) SELECTED WORK INTRO ("Selected Work."): Dynamic 3/4 jump with visible sneakers!
        showLaptop = false;
        activePose = {
          pos: new THREE.Vector3(-0.2 + wi.p * 0.35, 0.14 - wi.p * 0.28, 1.05),
          rot: [0.18, 0.55 - wi.p * 0.25, -0.14],
          scale: 1.5,
          torso: [0.25, 0, 0],
          head: [0.2, 0.1, 0],
          armL: [-0.95, 0, -0.95],
          foreL: [-0.35, 0, 0],
          armR: [-1.05, 0, 0.95],
          foreR: [-0.4, 0, 0],
          thighL: [-1.05, 0.15, -0.14],
          shinL: [1.15, 0, 0],
          thighR: [-0.65, -0.15, 0.16],
          shinR: [1.0, 0, 0]
        };
      } else if (au.inView && au.p > 0.35) {
        // 5) AURORA HOLD: Zero-gravity floating through the northern lights!
        showLaptop = false;
        const drift = (au.p - 0.35) / 0.65;
        activePose = {
          pos: new THREE.Vector3(-0.35 + Math.sin(t * 0.7) * 0.18, 0.45 - drift * 0.85, 1.0),
          rot: [0.3 + drift * 0.5, 0.4 + Math.sin(t * 0.5) * 0.25, -0.22 + Math.cos(t * 0.6) * 0.12],
          scale: 1.65,
          torso: [0.2, 0, 0],
          head: [0.28, 0.1, 0],
          armL: [-1.45, 0.2, -0.65],
          foreL: [-0.45, 0, 0],
          armR: [-0.55, -0.2, 0.55],
          foreR: [-0.65, 0, 0],
          thighL: [-1.15, 0.18, -0.15],
          shinL: [1.35, 0, 0],
          thighR: [-0.85, -0.15, 0.18],
          shinR: [1.25, 0, 0]
        };
      } else {
        showCharacter = false;
      }

      character.root.visible = showCharacter;
      character.laptop.visible = showLaptop;
      deskGroup.visible = showDesk;

      if (showCharacter) {
        lerpPose(activePose, dt);
      }

      camera.position.x = mouse.x * 0.18;
      camera.position.y = 0.25 + mouse.y * 0.12;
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

    if (expCard) {
      expCard.style.animation = 'none';
      void expCard.offsetWidth;
      expCard.style.animation = '';
    }
    if (expProgressBar) {
      expProgressBar.classList.remove('is-running');
      void expProgressBar.offsetWidth;
      expProgressBar.classList.add('is-running');
    }
    clearTimeout(expTimer);
    if (!prefersReducedMotion) {
      expTimer = setTimeout(() => renderExperience(expIdx + 1), 6000);
    }
  }
  document.getElementById('expPrev')?.addEventListener('click', () => renderExperience(expIdx - 1));
  document.getElementById('expNext')?.addEventListener('click', () => renderExperience(expIdx + 1));
  renderExperience(0);

  // 10. Interactive 3D Tool Orbit Sphere (#orbitCanvas)
  const craftDetails = {
    cloud: {
      group: '01 / CLOUD & AWS ARCHITECTURE',
      name: 'Fault-Tolerant Multi-AZ AWS',
      note: 'Private VPC topologies, least-privilege IAM, ALB routing, RDS, Route 53, and deterministic EC2 Auto Scaling.'
    },
    iac: {
      group: '02 / DEVOPS & INFRASTRUCTURE AS CODE',
      name: 'Version-Controlled Delivery',
      note: 'Replacing manual console clicks with Terraform, CloudFormation, Ansible playbooks, and zero-trust CI/CD pipelines.'
    },
    k8s: {
      group: '03 / KUBERNETES & CONTAINER PLATFORMS',
      name: 'Production EKS & GitOps',
      note: 'Cluster operations covering RBAC policies, StatefulSets, PV/PVC persistent storage, Docker hardening, and ArgoCD.'
    },
    sre: {
      group: '04 / OBSERVABILITY & PRODUCTION SRE',
      name: 'High-Signal Monitoring & RCA',
      note: 'Deep Linux troubleshooting, Prometheus & Grafana dashboards, CloudWatch/Datadog alerts, and centralized ELK/Splunk logs.'
    }
  };

  let activeCraft = 'cloud';
  const orbitGroup = document.getElementById('orbitGroup');
  const orbitName = document.getElementById('orbitName');
  const orbitNote = document.getElementById('orbitNote');
  const craftBtns = document.querySelectorAll('[data-craft]');

  craftBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCraft = btn.getAttribute('data-craft');
      craftBtns.forEach((b) => {
        const isOn = b === btn;
        b.classList.toggle('is-active', isOn);
        b.setAttribute('aria-pressed', String(isOn));
      });
      const info = craftDetails[activeCraft];
      if (info && orbitGroup && orbitName && orbitNote) {
        orbitGroup.textContent = info.group;
        orbitName.textContent = info.name;
        orbitNote.textContent = info.note;
      }
    });
  });

  (function initOrbitSphere() {
    const canvas = document.getElementById('orbitCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0;

    function resize() {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const tools = [
      { label: 'AWS', cat: 'cloud' }, { label: 'EC2 / ASG', cat: 'cloud' }, { label: 'VPC', cat: 'cloud' },
      { label: 'IAM', cat: 'cloud' }, { label: 'Route 53', cat: 'cloud' }, { label: 'Terraform', cat: 'iac' },
      { label: 'Ansible', cat: 'iac' }, { label: 'Jenkins', cat: 'iac' }, { label: 'GitHub Actions', cat: 'iac' },
      { label: 'OWASP ZAP', cat: 'iac' }, { label: 'Kubernetes', cat: 'k8s' }, { label: 'EKS', cat: 'k8s' },
      { label: 'Docker', cat: 'k8s' }, { label: 'ArgoCD', cat: 'k8s' }, { label: 'Prometheus', cat: 'sre' },
      { label: 'Grafana', cat: 'sre' }, { label: 'Linux', cat: 'sre' }, { label: 'CloudWatch', cat: 'sre' }
    ];

    const points = tools.map((tool, i) => {
      const y = 1 - (i / (tools.length - 1)) * 2;
      const rAtY = Math.sqrt(1 - y * y);
      const theta = Math.PI * (3 - Math.sqrt(5)) * i;
      return { ...tool, x: Math.cos(theta) * rAtY, y, z: Math.sin(theta) * rAtY };
    });

    let rotX = 0.2, rotY = 0, velX = 0, velY = 0.0038, dragging = false, lx = 0, ly = 0;
    canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      rotY += dx * 0.006; rotX += dy * 0.006;
      velY = dx * 0.0015; velX = dy * 0.0015;
      lx = e.clientX; ly = e.clientY;
    });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    function render() {
      requestAnimationFrame(render);
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);

      if (!dragging && !prefersReducedMotion) {
        rotY += velY; rotX += velX;
        velX *= 0.94; velY = velY * 0.95 + 0.0032 * 0.05;
      }

      const cx = w > 767 ? w * 0.62 : w * 0.5;
      const cy = w > 767 ? h * 0.54 : h * 0.5;
      const r = Math.min(w, h) * (w > 767 ? 0.31 : 0.36);

      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.15, r * 0.42, -0.25, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(15, 15, 15, 0.1)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);

      const projected = points.map((p) => {
        const y1 = p.y * cosX - p.z * sinX;
        const z1 = p.y * sinX + p.z * cosX;
        const x2 = p.x * cosY + z1 * sinY;
        const z2 = -p.x * sinY + z1 * cosY;
        const scale = 2.6 / (2.6 - z2 * 0.7);
        return { ...p, px: cx + x2 * r * scale, py: cy + y1 * r * scale, z: z2, scale };
      }).sort((a, b) => a.z - b.z);

      projected.forEach((p) => {
        const isCat = p.cat === activeCraft;
        const alpha = Math.max(0.22, (p.z + 1.2) / 2.2);
        ctx.save();
        ctx.globalAlpha = isCat ? Math.min(1, alpha + 0.25) : alpha * 0.72;
        ctx.font = `${isCat ? 700 : 500} ${Math.round(11 + p.scale * 2.5)}px "Space Grotesk", sans-serif`;
        const boxW = ctx.measureText(p.label).width + 24;
        const boxH = 28;
        ctx.fillStyle = isCat ? '#0f0f0f' : '#dde4c3';
        ctx.beginPath();
        ctx.roundRect(p.px - boxW / 2, p.py - boxH / 2, boxW, boxH, 999);
        ctx.fill();
        if (!isCat) {
          ctx.strokeStyle = 'rgba(15, 15, 15, 0.25)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.fillStyle = isCat ? '#dde4c3' : '#0f0f0f';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.label, p.px, p.py + 0.5);
        ctx.restore();
      });
    }
    render();
  })();

  // 11. Interactive Process Steps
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

  // 12. Project Case Study Modal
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
