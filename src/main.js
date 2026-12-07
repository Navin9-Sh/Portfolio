import Lenis from '@studio-freight/lenis';
import './style.css';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 760px)').matches;
const smoothStep = (value) => value * value * (3 - 2 * value);

function startPreloader() {
  const loader = document.querySelector('.preloader');
  if (reduceMotion) {
    loader.remove();
    return;
  }
  const counter = loader.querySelector('.preloader-count');
  const rule = loader.querySelector('.preloader-rule i');
  const start = performance.now();
  const duration = 760;
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    counter.textContent = String(Math.floor(smoothStep(progress) * 100)).padStart(3, '0');
    rule.style.transform = `scaleX(${progress})`;
    if (progress < 1) requestAnimationFrame(tick);
    else {
      loader.classList.add('is-done');
      window.setTimeout(() => loader.remove(), 650);
    }
  };
  requestAnimationFrame(tick);
}

startPreloader();

if (!reduceMotion) {
  const lenis = new Lenis({ duration: 1.15, easing: (time) => 1 - Math.pow(1 - time, 3) });
  const scrollFrame = (time) => {
    lenis.raf(time);
    requestAnimationFrame(scrollFrame);
  };
  requestAnimationFrame(scrollFrame);
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        event.preventDefault();
        lenis.scrollTo(target, { offset: -24 });
      }
    });
  });
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.18 });
document.querySelectorAll('.reveal-line, .reveal-lines, .stat-row, .timeline-row, .timeline-head').forEach((element) => revealObserver.observe(element));

function tickValue(element) {
  const finalValue = element.dataset.count;
  const matches = [...finalValue.matchAll(/\d+(?:\.\d+)?/g)];
  const start = performance.now();
  const duration = 920;
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    let output = '';
    let previousIndex = 0;
    matches.forEach((match) => {
      output += finalValue.slice(previousIndex, match.index);
      const decimals = (match[0].split('.')[1] || '').length;
      const current = Number(match[0]) * smoothStep(progress);
      output += decimals ? current.toFixed(decimals) : String(Math.floor(current));
      previousIndex = match.index + match[0].length;
    });
    element.textContent = output + finalValue.slice(previousIndex);
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-counted');
      if (!reduceMotion) tickValue(entry.target);
      statObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.6 });
document.querySelectorAll('.stat-value').forEach((value) => statObserver.observe(value));

if (window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  window.addEventListener('pointermove', (event) => {
    cursorDot.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
    cursorRing.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
  });
  document.querySelectorAll('a, button, .hero-art, .skill-stage').forEach((target) => {
    target.addEventListener('pointerenter', () => document.body.classList.add('cursor-active'));
    target.addEventListener('pointerleave', () => document.body.classList.remove('cursor-active'));
  });
}

document.querySelectorAll('.magnetic').forEach((element) => {
  if (reduceMotion || isMobile) return;
  element.addEventListener('pointermove', (event) => {
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * 0.12;
    const y = (event.clientY - rect.top - rect.height / 2) * 0.12;
    element.style.transform = `translate(${x}px, ${y}px)`;
  });
  element.addEventListener('pointerleave', () => { element.style.transform = ''; });
});

const heroArt = document.querySelector('.hero-art');
if (heroArt && !isMobile && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  heroArt.addEventListener('pointermove', (event) => {
    const bounds = heroArt.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    heroArt.style.setProperty('--tilt-x', `${(0.5 - y) * 2.8}deg`);
    heroArt.style.setProperty('--tilt-y', `${(x - 0.5) * 3.2}deg`);
    heroArt.style.setProperty('--scan-y', `${y * 100}%`);
    heroArt.classList.add('is-hovered');
  });
  heroArt.addEventListener('pointerleave', () => {
    heroArt.classList.remove('is-hovered');
    heroArt.style.setProperty('--tilt-x', '0deg');
    heroArt.style.setProperty('--tilt-y', '0deg');
  });
}

if (!isMobile) {
  import('three').then((THREE) => {
    const skillsCanvas = document.querySelector('#skills-scene');

function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

if (!isMobile && skillsCanvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.z = 5.2;
  const renderer = createRenderer(skillsCanvas);
  scene.add(new THREE.AmbientLight(0xffffff, 1.8));
  const geometry = new THREE.IcosahedronGeometry(1.48, 0);
  const group = new THREE.Group();
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({ color: '#8A877F', transparent: true, opacity: 0.75 })));
  const vertexMap = new Map();
  const vertexValues = geometry.attributes.position.array;
  for (let index = 0; index < vertexValues.length; index += 3) {
    const point = new THREE.Vector3(vertexValues[index], vertexValues[index + 1], vertexValues[index + 2]);
    const key = `${point.x.toFixed(3)},${point.y.toFixed(3)},${point.z.toFixed(3)}`;
    vertexMap.set(key, point);
  }
  const vertices = [...vertexMap.values()];
  const pointCloud = new THREE.Points(new THREE.BufferGeometry().setFromPoints(vertices), new THREE.PointsMaterial({ color: '#8A877F', size: 0.035, sizeAttenuation: true }));
  group.add(pointCloud);
  const skills = ['JAVA 21', 'SPRING BOOT', 'POSTGRESQL', 'JWT / RBAC', 'DOCKER', 'PYTORCH', 'DJL', 'PROMETHEUS'];
  const skillDirections = [
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(-1, 0, 0),
    new THREE.Vector3(0, 0, -1),
    new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(1, 1, 0).normalize(),
    new THREE.Vector3(-1, 1, 0).normalize(),
  ];
  const usedVertices = new Set();
  const skillPoints = skillDirections.map((direction) => {
    let nearestPoint;
    let nearestScore = -Infinity;
    vertices.forEach((point) => {
      const key = `${point.x.toFixed(3)},${point.y.toFixed(3)},${point.z.toFixed(3)}`;
      if (usedVertices.has(key)) return;
      const score = point.clone().normalize().dot(direction);
      if (score > nearestScore) {
        nearestPoint = point;
        nearestScore = score;
      }
    });
    const key = `${nearestPoint.x.toFixed(3)},${nearestPoint.y.toFixed(3)},${nearestPoint.z.toFixed(3)}`;
    usedVertices.add(key);
    return nearestPoint.clone();
  });
  const skillTargets = new THREE.Points(new THREE.BufferGeometry().setFromPoints(skillPoints), new THREE.PointsMaterial({ color: '#ECE9E2', size: 0.075, sizeAttenuation: true }));
  group.add(skillTargets);
  const selectionMarker = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), new THREE.MeshBasicMaterial({ color: '#D7FF3A' }));
  selectionMarker.visible = false;
  group.add(selectionMarker);
  scene.add(group);
  const resizeSkills = () => {
    const width = skillsCanvas.clientWidth;
    const height = skillsCanvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  new ResizeObserver(resizeSkills).observe(skillsCanvas.parentElement);
  const skillLabel = document.querySelector('.skill-stage-label');
  const raycaster = new THREE.Raycaster();
  raycaster.params.Points.threshold = 0.2;
  let hoveredSkill = '';
  let selectedSkill = '';
  const skillAtPointer = (event) => {
    const rect = skillsCanvas.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1), camera);
    const hit = raycaster.intersectObject(skillTargets)[0];
    return hit ? skills[hit.index] : '';
  };
  const showSkill = (skill) => {
    const index = skills.indexOf(skill);
    skillLabel.textContent = skill || 'JAVA / SPRING / SQL / PYTORCH';
    selectionMarker.visible = index >= 0;
    if (selectionMarker.visible) selectionMarker.position.copy(skillPoints[index]);
  };
  skillsCanvas.addEventListener('pointermove', (event) => {
    hoveredSkill = skillAtPointer(event);
    showSkill(hoveredSkill || selectedSkill);
    skillsCanvas.style.cursor = hoveredSkill ? 'pointer' : '';
  });
  skillsCanvas.addEventListener('click', (event) => {
    selectedSkill = skillAtPointer(event);
    showSkill(selectedSkill);
  });
  skillsCanvas.addEventListener('pointerleave', () => {
    hoveredSkill = '';
    showSkill(selectedSkill);
    skillsCanvas.style.cursor = '';
  });
  const renderSkills = () => {
    if (!reduceMotion) {
      group.rotation.y += 0.0025;
      group.rotation.x = Math.sin(performance.now() * 0.00025) * 0.12;
    }
    renderer.render(scene, camera);
    if (!reduceMotion) requestAnimationFrame(renderSkills);
  };
  resizeSkills();
  renderSkills();
}
  });
}

const projects = {
  pixelvault: {
    number: '01',
    title: 'PixelVault',
    description: 'A full-stack photo platform built with Spring Boot and Next.js. It has 27 REST endpoints across five domains, a six-entity PostgreSQL schema, short-lived access JWTs, and database-backed rotating refresh tokens. k6 results: 58 requests/s at 50 users, 45 ms p95 latency, and 0% failures across 3,500+ requests. Includes nine ImageKit AI transformations and non-destructive editing.',
    stack: 'SPRING BOOT / JPA / POSTGRESQL / JWT / NEXT.JS / IMAGEKIT / K6',
    repo: 'https://github.com/Navin9-Sh/photoVault_gallery',
    nodes: ['NEXT.JS CLIENT', 'JWT FILTER', 'SPRING API', 'POSTGRESQL'],
    links: ['AUTH', 'AUTHORIZE', 'QUERY'],
  },
  terravision: {
    number: '02',
    title: 'TerraVision',
    description: 'A satellite land-cover classification platform. Java 21 and Spring Boot 3 serve a fine-tuned PyTorch ResNet-50 in-process through DJL, reaching 97.85% test accuracy on EuroSAT across 10 classes. Includes rotating refresh-token reuse detection, email verification, password reset, RBAC, rate limiting, account lockout, PostgreSQL and Flyway, 64 JUnit and Testcontainers tests, GitHub Actions CI/CD, Docker, Prometheus, and Grafana. Load-tested at approximately 180 ms median latency.',
    stack: 'JAVA 21 / SPRING BOOT 3 / DJL / PYTORCH / POSTGRESQL / FLYWAY / DOCKER',
    repo: 'https://github.com/Navin9-Sh/TerraVision',
    nodes: ['SPRING API', 'JWT / RBAC', 'DJL / RESNET-50', 'POSTGRESQL'],
    links: ['AUTHORIZE', 'INFER', 'STORE'],
  },
};
const dialog = document.querySelector('.project-dialog');
const dialogSvg = dialog.querySelector('.architecture svg');
let flowTimer;
document.querySelectorAll('.project-row').forEach((row) => {
  row.addEventListener('pointermove', (event) => {
    const preview = row.querySelector('.project-preview');
    const rect = row.getBoundingClientRect();
    preview.style.left = `${event.clientX - rect.left + 18}px`;
    preview.style.top = `${event.clientY - rect.top - preview.offsetHeight / 2}px`;
  });
  row.addEventListener('click', () => {
    const project = projects[row.dataset.project];
    dialog.querySelector('.dialog-kicker b').textContent = project.number;
    dialog.querySelector('.dialog-title-wrap h2').textContent = project.title;
    dialog.querySelector('.dialog-title-wrap p').textContent = project.description;
    dialog.querySelector('.dialog-stack').textContent = project.stack;
    dialog.querySelector('.dialog-repo').href = project.repo;
    dialogSvg.innerHTML = project.nodes.map((node, index) => {
      const x = 30 + index * 220;
      return `<g class="${index === 0 ? 'flow-node active' : 'flow-node'}" data-step="${index}"><rect x="${x}" y="165" width="180" height="104"/><text x="${x + 90}" y="221">${node}</text></g>`;
    }).join('') + project.links.map((link, index) => {
      const x = 210 + index * 220;
      return `<g class="flow-link" data-step="${index}"><path d="M${x} 217h40"/><path class="flow-arrow" d="m${x + 32} 211 8 6-8 6"/><text x="${x + 20}" y="198">${link}</text></g>`;
    }).join('');
    dialog.querySelector('.flow-step').textContent = 'STEP 01 / 04';
    dialog.showModal();
    document.body.classList.add('dialog-open');
    let activeStep = 1;
    window.clearInterval(flowTimer);
    flowTimer = window.setInterval(() => {
      dialogSvg.querySelectorAll('.flow-node').forEach((node, index) => node.classList.toggle('active', index === activeStep));
      dialogSvg.querySelectorAll('.flow-link').forEach((link, index) => link.classList.toggle('active', index === activeStep - 1));
      dialog.querySelector('.flow-step').textContent = `STEP ${String(activeStep + 1).padStart(2, '0')} / ${String(project.nodes.length).padStart(2, '0')}`;
      activeStep = (activeStep + 1) % project.nodes.length;
    }, reduceMotion ? 4000 : 1250);
  });
});

const closeDialog = () => {
  window.clearInterval(flowTimer);
  dialog.close();
  document.body.classList.remove('dialog-open');
};
dialog.querySelector('.dialog-close').addEventListener('click', closeDialog);
dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(); });
dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));

const toast = document.querySelector('.toast');
document.querySelector('.email-link').addEventListener('click', async (event) => {
  const email = event.currentTarget.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    toast.textContent = 'EMAIL COPIED';
  } catch {
    toast.textContent = email;
  }
  toast.classList.add('is-visible');
  window.setTimeout(() => toast.classList.remove('is-visible'), 1900);
});