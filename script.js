// 1. Dynamic Year & Live Hyderabad IST Clocks
document.getElementById('year').textContent = new Date().getFullYear();

function updateISTClocks() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const heroTime = document.getElementById('heroTime');
  const footerClock = document.getElementById('footerClock');
  if (heroTime) heroTime.textContent = `${timeStr} IST`;
  if (footerClock) footerClock.textContent = `${timeStr} IST`;
}
updateISTClocks();
setInterval(updateISTClocks, 1000);

// 2. Lenis Smooth Inertia Scroll
let lenis;
if (typeof Lenis !== 'undefined') {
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

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    if (id.length > 1) {
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        lenis ? lenis.scrollTo(target) : target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

document.getElementById('backTop').addEventListener('click', () => {
  lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' });
});

// 3. Interactive Accordion ("Specific, not vague.")
document.querySelectorAll('.acc-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    const parent = btn.parentElement;
    const isOpen = parent.classList.contains('active');
    document.querySelectorAll('.acc-item').forEach((item) => item.classList.remove('active'));
    if (!isOpen) parent.classList.add('active');
  });
});

// 4. Scroll Reveal Observer
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// 5. Three.js Iridescent Floating Ribbon / TorusKnot Hero Sculpture
(function initSculpture() {
  const canvas = document.getElementById('webglHero');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 6.2);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Iridescent metallic ribbon sculpture
  const geometry = new THREE.TorusKnotGeometry(1.55, 0.42, 220, 36, 2, 3);
  const material = new THREE.MeshPhysicalMaterial({
    color: 0x16161d,
    metalness: 0.85,
    roughness: 0.18,
    iridescence: 1.0,
    iridescenceIOR: 1.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12
  });

  const knot = new THREE.Mesh(geometry, material);
  knot.position.set(1.65, 0.25, 0);
  scene.add(knot);

  // Studio Rim Lights (Lime + Electric Violet + Cool White)
  const light1 = new THREE.PointLight(0xe6ff2a, 3.2, 20);
  light1.position.set(4, 3, 4);
  scene.add(light1);

  const light2 = new THREE.PointLight(0x8b5cf6, 3.0, 20);
  light2.position.set(-4, -2, 3);
  scene.add(light2);

  const light3 = new THREE.DirectionalLight(0xffffff, 1.4);
  light3.position.set(0, 5, 5);
  scene.add(light3);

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

    knot.rotation.x = t * 0.22 + mouse.y * 0.45;
    knot.rotation.y = t * 0.32 + mouse.x * 0.45;
    knot.position.y = 0.25 + Math.sin(t * 1.1) * 0.15;

    renderer.render(scene, camera);
  }
  animate();
})();
