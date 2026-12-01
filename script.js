// 1. Dynamic Year & Live IST Clock (GMT +5:30)
document.getElementById('year').textContent = new Date().getFullYear();

function updateClock() {
  const clockEl = document.getElementById('liveClock');
  if (!clockEl) return;
  const now = new Date();
  const istTime = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  clockEl.textContent = `IST ${istTime}`;
}
updateClock();
setInterval(updateClock, 1000);

// 2. Theme Toggle (Dark / Editorial Off-White)
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light');
  updateCanvasColors();
});

// 3. Lenis Smooth Scroll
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

// Smooth anchor navigation & Back-to-top
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const targetId = anchor.getAttribute('href');
    if (targetId.length > 1) {
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        lenis ? lenis.scrollTo(target) : target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

document.getElementById('backToTop').addEventListener('click', () => {
  lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: 'smooth' });
});

// 4. IntersectionObserver Scroll Reveals
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// 5. Interactive Three.js Cloud Topology / Shader Mesh Hero
let meshMaterial;
function updateCanvasColors() {
  if (!meshMaterial) return;
  const isLight = document.body.classList.contains('light');
  meshMaterial.color.setHex(isLight ? 0x111115 : 0xd4ff4d);
  meshMaterial.opacity = isLight ? 0.22 : 0.28;
}

(function initHeroWebGL() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 1.8, 6.5);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Deformable Cloud Infrastructure Mesh
  const geometry = new THREE.PlaneGeometry(16, 10, 48, 32);
  meshMaterial = new THREE.MeshBasicMaterial({
    color: 0xd4ff4d,
    wireframe: true,
    transparent: true,
    opacity: 0.28
  });

  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.rotation.x = -Math.PI * 0.36;
  mesh.position.set(1.5, -0.4, 0);
  scene.add(mesh);

  const basePositions = Float32Array.from(geometry.attributes.position.array);
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

  window.addEventListener('mousemove', (e) => {
    mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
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

    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const ix = i * 3;
      const x = basePositions[ix];
      const y = basePositions[ix + 1];

      const wave =
        Math.sin(x * 0.55 + t * 0.9 + mouse.x * 1.5) * 0.35 +
        Math.cos(y * 0.65 + t * 0.75 + mouse.y * 1.5) * 0.35;

      pos.array[ix + 2] = wave;
    }
    pos.needsUpdate = true;

    mesh.rotation.z = mouse.x * 0.12;
    renderer.render(scene, camera);
  }
  animate();
})();
