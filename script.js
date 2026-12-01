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

  // 2. Build RollText Character Splits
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

  // 3. Preloader Odometer Curtain (000 -> 100)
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
    setTimeout(finishPreloader, 850);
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
    if (lenis) {
      lenis.scrollTo(target);
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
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

  const backTop = document.getElementById('backTop');
  if (backTop) {
    backTop.addEventListener('click', () => {
      if (lenis) lenis.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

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

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = siteMenu.classList.contains('is-open');
      setMenuOpen(!isOpen);
    });
  }
  if (menuScrim) {
    menuScrim.addEventListener('click', () => setMenuOpen(false));
  }
  document.querySelectorAll('[data-menu-link]').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setMenuOpen(false);
      closeProjectModal();
    }
  });

  // Active Section Tracking in Menu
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
            navLinks.forEach((l) => {
              l.classList.toggle('is-current', l.getAttribute('data-nav-target') === id);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );
    trackedSections.forEach((s) => secObserver.observe(s));
  }

  // Magnetic Micro-Follow
  if (!prefersReducedMotion) {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const strength = parseFloat(el.getAttribute('data-magnetic')) || 0.2;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * strength;
        const dy = (e.clientY - (r.top + r.height / 2)) * strength;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // 6. Generative Web Audio Ambient Sound Toggle
  const soundToggle = document.getElementById('soundToggle');
  let audioCtx = null;
  let masterGain = null;
  let isSoundOn = false;

  function toggleAmbientSound() {
    if (!soundToggle) return;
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

      // Soft warm open fifth + octave drone (C3, G3, D4)
      [130.81, 196.0, 293.66].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const oscGain = audioCtx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        oscGain.gain.value = idx === 0 ? 0.05 : 0.022;
        osc.connect(oscGain);
        oscGain.connect(filter);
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
    soundToggle.setAttribute('aria-label', isSoundOn ? 'Ambient sound off' : 'Ambient sound on');
  }

  if (soundToggle) {
    soundToggle.addEventListener('click', toggleAmbientSound);
  }

  // 7. Hero Sky Dial (Day / Sunset / Night) & Scroll Choreography
  let activeSky = 'day';
  const skyPositions = { day: '16.66%', sunset: '50%', night: '83.33%' };
  const skyDot = document.getElementById('skyDot');
  const skyButtons = document.querySelectorAll('[data-sky-mode]');
  let onSkyChangeCallback = null;

  function setSkyMode(mode) {
    if (!skyPositions[mode]) return;
    activeSky = mode;
    document.documentElement.setAttribute('data-sky', mode);
    if (skyDot) skyDot.style.left = skyPositions[mode];
    skyButtons.forEach((btn) => {
      const active = btn.getAttribute('data-sky-mode') === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (typeof onSkyChangeCallback === 'function') onSkyChangeCallback(mode);
  }

  skyButtons.forEach((btn) => {
    btn.addEventListener('click', () => setSkyMode(btn.getAttribute('data-sky-mode')));
  });

  // Scroll choreography inside #hero
  const heroSection = document.getElementById('hero');
  const heroHeadlineWrap = document.getElementById('heroHeadlineWrap');
  const heroIntroWrap = document.getElementById('heroIntroWrap');
  const heroNameLayer = document.getElementById('heroNameLayer');
  const heroMottoLayer = document.getElementById('heroMottoLayer');
  const scrollCue = document.getElementById('scrollCue');
  let heroProgress = 0;

  function updateHeroScroll() {
    if (!heroSection) return;
    const rect = heroSection.getBoundingClientRect();
    const maxScroll = Math.max(1, heroSection.offsetHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, -rect.top / maxScroll));
    heroProgress = p;

    const introFade = Math.max(0, 1 - p * 3.2);
    if (heroHeadlineWrap) heroHeadlineWrap.style.opacity = introFade.toFixed(3);
    if (heroIntroWrap) heroIntroWrap.style.opacity = introFade.toFixed(3);
    if (scrollCue) scrollCue.style.opacity = Math.max(0, 0.7 - p * 4).toFixed(3);

    // Name peaks around 0.25 -> 0.58
    const nameIn = Math.max(0, Math.min(1, (p - 0.18) / 0.16));
    const nameOut = Math.max(0, Math.min(1, (0.68 - p) / 0.16));
    const nameOpacity = Math.min(nameIn, nameOut);
    if (heroNameLayer) {
      heroNameLayer.style.opacity = nameOpacity.toFixed(3);
      heroNameLayer.style.transform = `scale(${(0.95 + nameIn * 0.07).toFixed(3)})`;
    }

    // Motto peaks around 0.62 -> 0.94
    const mottoIn = Math.max(0, Math.min(1, (p - 0.58) / 0.16));
    const mottoOut = Math.max(0, Math.min(1, (1 - p) / 0.12));
    const mottoOpacity = Math.min(mottoIn, mottoOut);
    if (heroMottoLayer) {
      heroMottoLayer.style.opacity = mottoOpacity.toFixed(3);
    }
  }

  window.addEventListener('scroll', updateHeroScroll, { passive: true });
  updateHeroScroll();

  // 8. Three.js Atmospheric Sky + Volumetric Clouds + Cloud Topology Knot
  (function initHero3D() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 12);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    // Procedural Soft Cloud Texture
    function createCloudTexture() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(255,255,255,0.72)');
      grad.addColorStop(0.42, 'rgba(255,255,255,0.34)');
      grad.addColorStop(0.78, 'rgba(255,255,255,0.08)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      const tex = new THREE.CanvasTexture(c);
      return tex;
    }

    const cloudTex = createCloudTexture();
    const cloudGroup = new THREE.Group();
    const cloudSprites = [];
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.SpriteMaterial({
        map: cloudTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.34 + Math.random() * 0.25,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const scale = 5.5 + Math.random() * 6.5;
      sprite.scale.set(scale * 1.45, scale * 0.85, 1);
      sprite.position.set(
        (Math.random() - 0.5) * 24,
        (Math.random() - 0.5) * 11,
        -2 - Math.random() * 14
      );
      sprite.userData = {
        baseX: sprite.position.x,
        baseY: sprite.position.y,
        speed: 0.08 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2
      };
      cloudGroup.add(sprite);
      cloudSprites.push(sprite);
    }
    scene.add(cloudGroup);

    // Night Starfield
    const starGeo = new THREE.BufferGeometry();
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 42;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 24;
      starPos[i * 3 + 2] = -12 - Math.random() * 14;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xfffaf3, size: 0.08, transparent: true, opacity: 0 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Sculptural 3D Glassy Infrastructure Knot + Wireframe Shell
    const knotGroup = new THREE.Group();
    const knotGeo = new THREE.TorusKnotGeometry(1.75, 0.42, 180, 28, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0xdde4c3,
      metalness: 0.15,
      roughness: 0.18,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    knotGroup.add(knotMesh);

    const wireGeo = new THREE.IcosahedronGeometry(2.85, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x111111,
      wireframe: true,
      transparent: true,
      opacity: 0.12
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    knotGroup.add(wireMesh);

    knotGroup.position.set(0, -0.15, 0);
    scene.add(knotGroup);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x99b3cc, 1.3);
    scene.add(hemiLight);
    const dirLight = new THREE.DirectionalLight(0xfff5e4, 1.5);
    dirLight.position.set(5, 7, 6);
    scene.add(dirLight);
    const rimLight = new THREE.PointLight(0xdde4c3, 1.8, 25);
    rimLight.position.set(-5, -3, 5);
    scene.add(rimLight);

    const skyPalettes = {
      day: {
        cloudColor: new THREE.Color(0xffffff),
        knotColor: new THREE.Color(0xdde4c3),
        wireColor: new THREE.Color(0x0f0f0f),
        wireOpacity: 0.11,
        dirColor: new THREE.Color(0xffffff),
        starOpacity: 0
      },
      sunset: {
        cloudColor: new THREE.Color(0xffd2b8),
        knotColor: new THREE.Color(0xf6b092),
        wireColor: new THREE.Color(0xfffaf3),
        wireOpacity: 0.16,
        dirColor: new THREE.Color(0xffa97a),
        starOpacity: 0.25
      },
      night: {
        cloudColor: new THREE.Color(0x6073a6),
        knotColor: new THREE.Color(0xa6b9e8),
        wireColor: new THREE.Color(0xe9eff7),
        wireOpacity: 0.2,
        dirColor: new THREE.Color(0xc5d8ff),
        starOpacity: 0.85
      }
    };

    let targetPalette = skyPalettes.day;
    onSkyChangeCallback = (mode) => {
      targetPalette = skyPalettes[mode] || skyPalettes.day;
    };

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

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      // Smoothly interpolate palette
      knotMat.color.lerp(targetPalette.knotColor, 0.04);
      wireMat.color.lerp(targetPalette.wireColor, 0.04);
      wireMat.opacity += (targetPalette.wireOpacity - wireMat.opacity) * 0.04;
      dirLight.color.lerp(targetPalette.dirColor, 0.04);
      starMat.opacity += (targetPalette.starOpacity - starMat.opacity) * 0.04;

      cloudSprites.forEach((s) => {
        s.material.color.lerp(targetPalette.cloudColor, 0.04);
        if (!prefersReducedMotion) {
          s.position.x = s.userData.baseX + Math.sin(t * s.userData.speed + s.userData.phase) * 1.4;
          s.position.y = s.userData.baseY + Math.cos(t * s.userData.speed * 0.8 + s.userData.phase) * 0.45;
        }
      });

      // Scroll-driven cloud & camera fly-through
      camera.position.x = mouse.x * 0.65;
      camera.position.y = mouse.y * 0.4;
      camera.position.z = 12 - heroProgress * 5.2;

      if (!prefersReducedMotion) {
        knotMesh.rotation.x = t * 0.16 + mouse.y * 0.3;
        knotMesh.rotation.y = t * 0.24 + mouse.x * 0.35;
        wireMesh.rotation.y = -t * 0.09;
        wireMesh.rotation.z = t * 0.06;
        stars.rotation.y = t * 0.015;
      }

      knotGroup.scale.setScalar(1 + heroProgress * 0.55);
      knotMat.opacity = Math.max(0.08, 0.72 - heroProgress * 0.55);

      renderer.render(scene, camera);
    }
    animate();
  })();

  // 9. Interactive 3D Cluster Topology Canvas in #about
  (function initWhyMesh() {
    const canvas = document.getElementById('whyMeshCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    // Build an architectural octahedron + inner cube cluster mesh
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ];
    const verts = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });
    const edges = [];
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        const d = Math.hypot(
          verts[i][0] - verts[j][0],
          verts[i][1] - verts[j][1],
          verts[i][2] - verts[j][2]
        );
        if (d < 1.15) edges.push([i, j]);
      }
    }

    let rotX = 0.4;
    let rotY = 0.6;
    let velX = 0.003;
    let velY = 0.005;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      rotY += dx * 0.008;
      rotX += dy * 0.008;
      velY = dx * 0.002;
      velX = dy * 0.002;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    function draw() {
      requestAnimationFrame(draw);
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);

      if (!dragging && !prefersReducedMotion) {
        rotX += velX * 0.4 + 0.0022;
        rotY += velY * 0.4 + 0.0042;
        velX *= 0.94;
        velY *= 0.94;
      }

      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.34;
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);

      const projected = verts.map(([x, y, z]) => {
        const y1 = y * cosX - z * sinX;
        const z1 = y * sinX + z * cosX;
        const x2 = x * cosY + z1 * sinY;
        const z2 = -x * sinY + z1 * cosY;
        const scale = 2.8 / (2.8 - z2 * 0.7);
        return { x: cx + x2 * radius * scale, y: cy + y1 * radius * scale, z: z2 };
      });

      // Edges
      edges.forEach(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        const depth = (pa.z + pb.z) / 2;
        ctx.strokeStyle = `rgba(15, 15, 15, ${(0.2 + (depth + 1) * 0.25).toFixed(2)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      // Nodes
      projected.forEach((p, idx) => {
        const r = 4.2 + p.z * 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(2.5, r), 0, Math.PI * 2);
        ctx.fillStyle = idx % 3 === 0 ? '#dde4c3' : '#0f0f0f';
        ctx.fill();
        ctx.strokeStyle = '#0f0f0f';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });
    }
    draw();
  })();

  // 10. Auto-Advancing Experience Carousel in #about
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

  // 11. Interactive 3D Tool Orbit Sphere (#orbitCanvas)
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
    let w = 0;
    let h = 0;

    function resize() {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const tools = [
      { label: 'AWS', cat: 'cloud' },
      { label: 'EC2 / ASG', cat: 'cloud' },
      { label: 'VPC', cat: 'cloud' },
      { label: 'IAM', cat: 'cloud' },
      { label: 'Route 53', cat: 'cloud' },
      { label: 'Terraform', cat: 'iac' },
      { label: 'Ansible', cat: 'iac' },
      { label: 'Jenkins', cat: 'iac' },
      { label: 'GitHub Actions', cat: 'iac' },
      { label: 'OWASP ZAP', cat: 'iac' },
      { label: 'Kubernetes', cat: 'k8s' },
      { label: 'EKS', cat: 'k8s' },
      { label: 'Docker', cat: 'k8s' },
      { label: 'ArgoCD', cat: 'k8s' },
      { label: 'Prometheus', cat: 'sre' },
      { label: 'Grafana', cat: 'sre' },
      { label: 'Linux', cat: 'sre' },
      { label: 'CloudWatch', cat: 'sre' }
    ];

    // Fibonacci sphere distribution
    const points = tools.map((tool, i) => {
      const y = 1 - (i / (tools.length - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = Math.PI * (3 - Math.sqrt(5)) * i;
      return {
        ...tool,
        x: Math.cos(theta) * radiusAtY,
        y,
        z: Math.sin(theta) * radiusAtY
      };
    });

    let rotX = 0.2;
    let rotY = 0;
    let velX = 0;
    let velY = 0.0038;
    let dragging = false;
    let lx = 0;
    let ly = 0;

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      rotY += dx * 0.006;
      rotX += dy * 0.006;
      velY = dx * 0.0015;
      velX = dy * 0.0015;
      lx = e.clientX;
      ly = e.clientY;
    });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    function render() {
      requestAnimationFrame(render);
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);

      if (!dragging && !prefersReducedMotion) {
        rotY += velY;
        rotX += velX;
        velX *= 0.94;
        velY = velY * 0.95 + 0.0032 * 0.05;
      }

      const cx = w > 767 ? w * 0.62 : w * 0.5;
      const cy = w > 767 ? h * 0.54 : h * 0.5;
      const r = Math.min(w, h) * (w > 767 ? 0.31 : 0.36);

      // Subtle orbital ring guide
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
        return {
          ...p,
          px: cx + x2 * r * scale,
          py: cy + y1 * r * scale,
          z: z2,
          scale
        };
      }).sort((a, b) => a.z - b.z);

      projected.forEach((p) => {
        const isCat = p.cat === activeCraft;
        const alpha = Math.max(0.22, (p.z + 1.2) / 2.2);
        ctx.save();
        ctx.globalAlpha = isCat ? Math.min(1, alpha + 0.25) : alpha * 0.72;
        ctx.font = `${isCat ? 700 : 500} ${Math.round(11 + p.scale * 2.5)}px "Space Grotesk", sans-serif`;

        const textW = ctx.measureText(p.label).width;
        const padX = 12;
        const boxH = 28;
        const boxW = textW + padX * 2;
        const bx = p.px - boxW / 2;
        const by = p.py - boxH / 2;

        ctx.fillStyle = isCat ? '#0f0f0f' : '#dde4c3';
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 999);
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

  // 12. Interactive Process Steps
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
    const btn = li.querySelector('.process-word');
    btn?.addEventListener('click', () => {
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

  // 13. Project Case Study Modal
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
    modalMetrics.innerHTML = p.metrics
      .map((m) => `<div class="modal-metric"><strong>${m.val}</strong><span>${m.label}</span></div>`)
      .join('');
    modalDetails.innerHTML = p.details.map((d) => `<p>${d}</p>`).join('');
    modalLinks.innerHTML = p.links
      .map((l) => `<a href="${l.href}" target="_blank" rel="noreferrer" class="btn">${l.label}</a>`)
      .join('');

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.getAttribute('data-open-project')));
  });
  document.getElementById('closeModalBtn')?.addEventListener('click', closeProjectModal);
  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeProjectModal);
  });
})();
