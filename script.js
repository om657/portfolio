/* ===== HYPER-ADVANCED Three.js 3D Scene ===== */
(function initParticleBackground() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const isMobile = innerWidth < 768;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0a0f, 0.06);
  const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000);
  camera.position.z = isMobile ? 8 : 6;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  /* --- Galaxy Particle Spiral --- */
  const pCount = isMobile ? 1200 : 3500;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(pCount * 3);
  const cols = new Float32Array(pCount * 3);
  const sizes = new Float32Array(pCount);
  const palette = [[0,.94,1],[.48,.18,1],[1,.18,.48],[.3,.7,1],[0,1,.53],[.8,.2,1]];
  for (let i = 0; i < pCount; i++) {
    const i3 = i * 3;
    const arm = Math.floor(Math.random() * 4);
    const angle = (arm * Math.PI * 2 / 4) + (Math.random() * 5);
    const radius = Math.pow(Math.random(), 0.6) * 10 + 0.5;
    const spread = (Math.random() - 0.5) * 1.5;
    pos[i3] = Math.cos(angle) * radius + spread;
    pos[i3+1] = (Math.random() - 0.5) * 2.5;
    pos[i3+2] = Math.sin(angle) * radius + spread;
    const c = palette[Math.floor(Math.random() * palette.length)];
    cols[i3] = c[0]; cols[i3+1] = c[1]; cols[i3+2] = c[2];
    sizes[i] = Math.random() * 0.04 + 0.01;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const mat = new THREE.PointsMaterial({ size: 0.025, vertexColors: true, transparent: true, opacity: 0.7, sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  /* --- Inner particle cloud --- */
  const innerCount = isMobile ? 300 : 800;
  const innerGeo = new THREE.BufferGeometry();
  const innerPos = new Float32Array(innerCount * 3);
  const innerCols = new Float32Array(innerCount * 3);
  for (let i = 0; i < innerCount; i++) {
    const i3 = i * 3, r = Math.random() * 3;
    const t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
    innerPos[i3] = r * Math.sin(p) * Math.cos(t);
    innerPos[i3+1] = r * Math.sin(p) * Math.sin(t);
    innerPos[i3+2] = r * Math.cos(p);
    const mix = Math.random();
    innerCols[i3] = mix * 0.5; innerCols[i3+1] = 0.8 + mix * 0.2; innerCols[i3+2] = 1;
  }
  innerGeo.setAttribute('position', new THREE.BufferAttribute(innerPos, 3));
  innerGeo.setAttribute('color', new THREE.BufferAttribute(innerCols, 3));
  const innerMat = new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.45, sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const innerParticles = new THREE.Points(innerGeo, innerMat);
  scene.add(innerParticles);

  /* --- Torus Knot (primary) --- */
  const tk = new THREE.Mesh(
    new THREE.TorusKnotGeometry(2.5, 0.5, 150, 20, 2, 3),
    new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  scene.add(tk);

  /* --- Icosahedron shell --- */
  const ico = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.5, 1),
    new THREE.MeshBasicMaterial({ color: 0x7b2fff, wireframe: true, transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  scene.add(ico);

  /* --- Dodecahedron inner --- */
  const dodeca = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.8, 0),
    new THREE.MeshBasicMaterial({ color: 0xff2d7b, wireframe: true, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  scene.add(dodeca);

  /* --- Nebula Sphere (deep glow core) --- */
  const nebulaGeo = new THREE.SphereGeometry(1.5, 32, 32);
  const nebulaMat = new THREE.MeshBasicMaterial({ color: 0x7b2fff, transparent: true, opacity: 0.03, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const nebula = new THREE.Mesh(nebulaGeo, nebulaMat);
  scene.add(nebula);
  const nebula2Mat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.02, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const nebula2 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 32, 32), nebula2Mat);
  scene.add(nebula2);

  /* --- Orbital Rings --- */
  const ringMats = [
    { color: 0xff2d7b, radius: 4, tube: 0.02, rotX: Math.PI / 2, rotY: 0 },
    { color: 0x00f0ff, radius: 5.5, tube: 0.015, rotX: Math.PI / 3, rotY: Math.PI / 6 },
    { color: 0x7b2fff, radius: 3.2, tube: 0.022, rotX: Math.PI / 4, rotY: Math.PI / 3 },
    { color: 0x00ff88, radius: 6.5, tube: 0.01, rotX: Math.PI / 5, rotY: Math.PI / 4 },
  ];
  const rings = ringMats.map(r => {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(r.radius, r.tube, 16, 150),
      new THREE.MeshBasicMaterial({ color: r.color, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    mesh.rotation.x = r.rotX;
    mesh.rotation.y = r.rotY;
    scene.add(mesh);
    return mesh;
  });

  /* --- Floating Octahedron --- */
  const octa = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.2, 0),
    new THREE.MeshBasicMaterial({ color: 0x00ff88, wireframe: true, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  octa.position.set(3.5, -2, -2);
  scene.add(octa);

  /* --- Tetrahedron --- */
  const tetra = new THREE.Mesh(
    new THREE.TetrahedronGeometry(0.8, 0),
    new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  tetra.position.set(-4, 2, -1);
  scene.add(tetra);

  /* --- Connection Lines (neural network effect) --- */
  const lineGeo = new THREE.BufferGeometry();
  const lineCount = 80;
  const linePos = new Float32Array(lineCount * 6);
  for (let i = 0; i < lineCount; i++) {
    const i6 = i * 6;
    const r1 = 2 + Math.random() * 3, t1 = Math.random() * Math.PI * 2, p1 = Math.acos(2 * Math.random() - 1);
    const r2 = 2 + Math.random() * 3, t2 = Math.random() * Math.PI * 2, p2 = Math.acos(2 * Math.random() - 1);
    linePos[i6] = r1 * Math.sin(p1) * Math.cos(t1);
    linePos[i6+1] = r1 * Math.sin(p1) * Math.sin(t1);
    linePos[i6+2] = r1 * Math.cos(p1);
    linePos[i6+3] = r2 * Math.sin(p2) * Math.cos(t2);
    linePos[i6+4] = r2 * Math.sin(p2) * Math.sin(t2);
    linePos[i6+5] = r2 * Math.cos(p2);
  }
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lines);

  let mouseX = 0, mouseY = 0, targetMouseX = 0, targetMouseY = 0;
  document.addEventListener('mousemove', e => {
    targetMouseX = (e.clientX / innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / innerHeight - 0.5) * 2;
  });
  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; });

  function animate() {
    requestAnimationFrame(animate);
    const t = Date.now() * 0.001;

    // Smooth mouse
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;

    // Galaxy rotation
    particles.rotation.y += 0.0003;
    particles.rotation.y += mouseX * 0.0002;
    particles.rotation.x += mouseY * 0.0001;

    // Inner cloud pulsing
    innerParticles.rotation.y = -t * 0.2;
    innerParticles.rotation.x = t * 0.1;
    const iPosArr = innerGeo.attributes.position.array;
    for (let i = 0; i < innerCount; i++) {
      iPosArr[i * 3 + 1] += Math.sin(t * 2 + i * 0.1) * 0.001;
    }
    innerGeo.attributes.position.needsUpdate = true;

    // Particle wave
    const posArr = geo.attributes.position.array;
    for (let i = 0; i < pCount; i++) {
      posArr[i * 3 + 1] += Math.sin(t * 0.8 + i * 0.005) * 0.0004;
    }
    geo.attributes.position.needsUpdate = true;

    // Geometries
    tk.rotation.x = t * 0.1;
    tk.rotation.y = t * 0.07;
    tk.rotation.z = t * 0.03;
    ico.rotation.x = -t * 0.05;
    ico.rotation.y = t * 0.08;
    dodeca.rotation.x = t * 0.15;
    dodeca.rotation.y = -t * 0.12;
    dodeca.rotation.z = t * 0.08;
    const dScale = 1 + Math.sin(t * 0.5) * 0.1;
    dodeca.scale.set(dScale, dScale, dScale);

    // Rings
    rings[0].rotation.z = t * 0.12;
    rings[1].rotation.z = -t * 0.08;
    rings[1].rotation.x = Math.PI / 3 + Math.sin(t * 0.2) * 0.15;
    rings[2].rotation.z = t * 0.15;
    rings[2].rotation.y = Math.PI / 3 + Math.cos(t * 0.3) * 0.1;
    if (rings[3]) { rings[3].rotation.z = -t * 0.06; rings[3].rotation.x = Math.PI / 5 + Math.sin(t * 0.15) * 0.12; }

    // Nebula pulsing
    const nScale = 1 + Math.sin(t * 0.3) * 0.2;
    nebula.scale.set(nScale, nScale, nScale);
    nebulaMat.opacity = 0.025 + Math.sin(t * 0.5) * 0.015;
    const n2Scale = 1 + Math.cos(t * 0.25) * 0.15;
    nebula2.scale.set(n2Scale, n2Scale, n2Scale);
    nebula.rotation.y = t * 0.05;
    nebula2.rotation.y = -t * 0.03;

    // Floating shapes
    octa.rotation.x = t * 0.18;
    octa.rotation.y = t * 0.12;
    octa.position.y = -2 + Math.sin(t * 0.4) * 0.8;
    tetra.rotation.x = -t * 0.2;
    tetra.rotation.z = t * 0.15;
    tetra.position.y = 2 + Math.cos(t * 0.35) * 0.6;

    // Neural lines pulse
    lines.rotation.y = t * 0.02;
    lines.rotation.x = Math.sin(t * 0.1) * 0.1;
    lineMat.opacity = 0.03 + Math.sin(t * 0.5) * 0.02;

    // Camera
    const scrollFactor = isMobile ? 0.0003 : 0.0006;
    camera.position.y = -scrollY * scrollFactor;
    camera.position.z = (isMobile ? 8 : 6) + scrollY * 0.0003;
    camera.position.x = mouseX * (isMobile ? 0.2 : 0.4);
    camera.lookAt(0, -scrollY * 0.0003, 0);

    renderer.render(scene, camera);
  }
  animate();
})();

/* ===== Custom Cursor ===== */
(function initCursor() {
  const cursor = document.querySelector('.cursor');
  const ring = document.querySelector('.cursor-ring');
  if (!cursor || !ring || 'ontouchstart' in window) return;
  let cx = 0, cy = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => {
    cx = e.clientX; cy = e.clientY;
    cursor.style.left = cx + 'px'; cursor.style.top = cy + 'px';
  });
  function animateRing() {
    rx += (cx - rx) * 0.08;
    ry += (cy - ry) * 0.08;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();
  document.querySelectorAll('a,button,.project-card,.cert-card,.social-icon,.skill-card,.edu-card').forEach(el => {
    el.addEventListener('mouseenter', () => { cursor.classList.add('hover'); ring.classList.add('hover'); });
    el.addEventListener('mouseleave', () => { cursor.classList.remove('hover'); ring.classList.remove('hover'); });
  });
})();

/* ===== 3D Card Tilt ===== */
(function initTiltCards() {
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      const cx = rect.width / 2, cy = rect.height / 2;
      const rX = ((y - cy) / cy) * -14, rY = ((x - cx) / cx) * 14;
      card.style.transform = `perspective(600px) rotateX(${rX}deg) rotateY(${rY}deg) scale3d(1.05,1.05,1.05)`;
      card.style.backgroundImage = `radial-gradient(circle at ${x}px ${y}px, rgba(0,240,255,0.12), transparent 45%)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(600px) rotateX(0) rotateY(0) scale3d(1,1,1)';
      card.style.backgroundImage = 'none';
      card.style.transition = 'transform 0.7s cubic-bezier(.16,1,.3,1), background-image 0.5s ease';
    });
    card.addEventListener('mouseenter', () => { card.style.transition = 'none'; });
  });
})();

/* ===== Scroll Reveal ===== */
(function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => { bar.style.width = bar.dataset.width; });
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

/* ===== Navbar ===== */
(function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const sections = document.querySelectorAll('.section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', scrollY > 50);
    let current = '';
    sections.forEach(s => { if (scrollY >= s.offsetTop - 100) current = s.id; });
    navLinks.forEach(l => { l.classList.toggle('active', l.getAttribute('href') === '#' + current); });
  });
  const hamburger = document.querySelector('.nav-hamburger');
  const navLinksEl = document.querySelector('.nav-links');
  if (hamburger) {
    hamburger.addEventListener('click', () => navLinksEl.classList.toggle('open'));
    navLinks.forEach(l => l.addEventListener('click', () => navLinksEl.classList.remove('open')));
  }
})();

/* ===== Typed Text ===== */
(function initTyped() {
  if (typeof Typed !== 'undefined') {
    new Typed('#typed-text', {
      strings: ["AI & ML Enthusiast", "Innovator. Builder. Dreamer.", "Cloud Computing Explorer", "Full-Stack Developer", "Neural Network Architect"],
      typeSpeed: 40, backSpeed: 25, backDelay: 2000, loop: true, showCursor: true, cursorChar: '|'
    });
  }
})();

/* ===== Dark Mode ===== */
(function initTheme() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;
  if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-mode');
    toggle.innerHTML = '<i class="fas fa-sun"></i>';
  }
  toggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    toggle.innerHTML = isLight ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
  });
})();

/* ===== Smooth Scroll ===== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', function(e) {
    e.preventDefault();
    const t = document.querySelector(this.getAttribute('href'));
    if (t) t.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ===== Stat Counter ===== */
(function initCounters() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target, target = parseInt(el.dataset.count), suffix = el.dataset.suffix || '';
        let current = 0;
        const inc = Math.ceil(target / 50);
        const timer = setInterval(() => {
          current += inc;
          if (current >= target) { current = target; clearInterval(timer); }
          el.textContent = current + suffix;
        }, 25);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.stat-number').forEach(c => observer.observe(c));
})();

/* ===== Magnetic Hover on Social Icons ===== */
(function initMagnetic() {
  document.querySelectorAll('.social-icon').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px) scale(1.15)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = 'translate(0,0) scale(1)'; });
  });
})();

/* ===== Section Parallax ===== */
(function initParallax() {
  const secs = document.querySelectorAll('.section');
  window.addEventListener('scroll', () => {
    secs.forEach(s => {
      const rect = s.getBoundingClientRect();
      const offset = rect.top / innerHeight;
      if (offset > -1 && offset < 1.5) {
        s.style.transform = `translateY(${offset * -10}px)`;
      }
    });
  });
})();
