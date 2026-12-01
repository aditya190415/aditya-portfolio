
import * as THREE from "three";
import gsap from "gsap";
import Lenis from "lenis";

// Smooth scrolling
const lenis = new Lenis({
  duration: 1.2,
  smoothWheel: true,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// Three.js background
const canvas = document.querySelector("#webgl");

const scene = new THREE.Scene();

// Separate background from interactive portals
const backgroundGroup = new THREE.Group();
scene.add(backgroundGroup);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.z = 8;

// Adaptive rendering: preserve the visual quality while avoiding excessive
// GPU load on phones, tablets and integrated-graphics laptops.
const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
const isSmallScreen = window.matchMedia("(max-width: 768px)").matches;
const isLowPowerDevice =
  (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
  (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
  (navigator.connection && navigator.connection.saveData);
const qualityScale = isLowPowerDevice ? 0.55 : (isSmallScreen || isCoarsePointer ? 0.72 : 1);

function getRenderPixelRatio() {
  const deviceLimit = isLowPowerDevice ? 1 : (isSmallScreen || isCoarsePointer ? 1.25 : 1.5);
  return Math.min(window.devicePixelRatio || 1, deviceLimit);
}

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !isLowPowerDevice,
    powerPreference: "high-performance",
    stencil: false,
    depth: true
  });
  renderer.setPixelRatio(getRenderPixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
} catch (error) {
  // Keep the portfolio usable if WebGL is unavailable on an older device.
  document.body.classList.add("webgl-unavailable");
  if (canvas) canvas.setAttribute("aria-hidden", "true");
  console.warn("WebGL could not be initialized; showing the CSS fallback.", error);
}

// 3D particle field
const particleCount = Math.round(1400 * qualityScale);
const positions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 22;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
}

const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions, 3)
);

const particleMaterial = new THREE.PointsMaterial({
  color: 0xa78bfa,
  size: 0.025,
  transparent: true,
  opacity: 0.75,
  sizeAttenuation: true,
});

const particles = new THREE.Points(
  particleGeometry,
  particleMaterial
);

backgroundGroup.add(particles);

// Floating 3D orb
const orbGeometry = new THREE.IcosahedronGeometry(1.25, 2);

const orbMaterial = new THREE.MeshStandardMaterial({
  color: 0x6042c9,
  wireframe: true,
  transparent: true,
  opacity: 0.35,
});

const orb = new THREE.Mesh(orbGeometry, orbMaterial);
orb.position.set(3.5, 0, -2);
backgroundGroup.add(orb);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);

const purpleLight = new THREE.PointLight(0x8055ff, 35);
purpleLight.position.set(3, 2, 3);
scene.add(purpleLight);

// Mouse interaction
let mouseX = 0;
let mouseY = 0;

window.addEventListener("pointermove", (event) => {
  mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
});

// Animation loop
const clock = new THREE.Timer();

function animate() {
  requestAnimationFrame(animate);

  clock.update();

const delta = Math.min(clock.getDelta(), 0.05);
const elapsed = clock.getElapsed();

  // ======================================
  // ======================================
  // LIVE GALAXY VORTEX ANIMATION
  // ======================================
  if (portalTunnel.visible) {
    tunnelTimeUniform.value = elapsed;

    // Dust rushes toward the camera and respawns near the distant core.
    const particlePositions = tunnelParticleAttribute.array;
    for (let i = 2; i < particlePositions.length; i += 3) {
      particlePositions[i] += delta * 24;
      if (particlePositions[i] > 2) {
        particlePositions[i] = -tunnelLength + Math.random() * 3;
      }
    }
    tunnelParticleAttribute.needsUpdate = true;

    // Radial streaks move forward with the same field.
    const streakArray = streakGeometry.attributes.position.array;
    for (let i = 0; i < streakCount; i++) {
      const offset = i * 6;
      const z = streakArray[offset + 2] + delta * 23;
      if (z > 1.5) {
        const angle = Math.random() * Math.PI * 2;
        const depth = -tunnelLength + Math.random() * 4;
        const radius = 0.3 + Math.random() * 2.8;
        const length = 0.12 + Math.random() * 0.75;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        streakArray[offset] = x;
        streakArray[offset + 1] = y;
        streakArray[offset + 2] = depth;
        streakArray[offset + 3] = x + Math.cos(angle) * length;
        streakArray[offset + 4] = y + Math.sin(angle) * length;
        streakArray[offset + 5] = depth;
      } else {
        streakArray[offset + 2] = z;
        streakArray[offset + 5] = z;
      }
    }
    streakGeometry.attributes.position.needsUpdate = true;

    tunnelRails.forEach((rail, index) => {
      rail.rotation.z = Math.sin(elapsed * 0.22 + index) * 0.035;
    });

    vortexCore.scale.setScalar(0.92 + Math.sin(elapsed * 2.4) * 0.07);
  }

  if (!document.hidden) {
    particles.rotation.y = elapsed * 0.015;
    particles.rotation.x = Math.sin(elapsed * 0.1) * 0.03;

    orb.rotation.x += 0.0015;
    orb.rotation.y += 0.002;
    orb.position.y = Math.sin(elapsed * 0.7) * 0.3;

    backgroundGroup.rotation.y +=
      (mouseX * 0.035 - backgroundGroup.rotation.y) * 0.02;
    backgroundGroup.rotation.x +=
      (-mouseY * 0.025 - backgroundGroup.rotation.x) * 0.02;
  }

  if (renderer && !document.hidden) renderer.render(scene, camera);
}

// Responsive canvas: use the visual viewport where supported (mobile browser
// chrome and orientation changes can alter the available drawing area).
function resizeRenderer() {
  const width = Math.max(1, window.visualViewport?.width || window.innerWidth);
  const height = Math.max(1, window.visualViewport?.height || window.innerHeight);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  if (renderer) {
    renderer.setPixelRatio(getRenderPixelRatio());
    renderer.setSize(width, height, false);
  }
  updatePortalPositions();
}

let resizeFrame = 0;
window.addEventListener("resize", () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(resizeRenderer);
}, { passive: true });
window.visualViewport?.addEventListener("resize", () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(resizeRenderer);
}, { passive: true });

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && renderer) renderer.render(scene, camera);
});

if (renderer && canvas) {
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    document.body.classList.add("webgl-context-lost");
  }, false);
  canvas.addEventListener("webglcontextrestored", () => {
    document.body.classList.remove("webgl-context-lost");
    resizeRenderer();
  }, false);
}

// GSAP entrance animations
gsap.from(".navbar", {
  y: -30,
  opacity: 0,
  duration: 1,
  ease: "power3.out",
});

gsap.from(".hero-content > *", {
  y: 35,
  opacity: 0,
  duration: 0.9,
  stagger: 0.12,
  ease: "power3.out",
  delay: 0.3,
});

gsap.from(".hero-visual", {
  scale: 0.85,
  opacity: 0,
  duration: 1.4,
  ease: "power3.out",
  delay: 0.4,
});

gsap.to(".orbit-one", {
  rotation: 332,
  duration: 30,
  repeat: -1,
  ease: "none",
});

gsap.to(".orbit-two", {
  rotation: 395,
  duration: 40,
  repeat: -1,
  ease: "none",
});

// Floating tags
gsap.to(".tag-top", {
  y: -12,
  duration: 2,
  repeat: -1,
  yoyo: true,
  ease: "sine.inOut",
});

gsap.to(".tag-bottom", {
  y: 12,
  duration: 2.5,
  repeat: -1,
  yoyo: true,
  ease: "sine.inOut",
});

// ======================================
// RELIABLE LOADER INITIALIZATION
// ======================================

function hidePageLoader() {
  const loader = document.querySelector("#loader");

  if (!loader) return;

  gsap.delayedCall(0.6, () => {
    loader.classList.add("hidden");
  });
}

if (document.readyState === "complete") {
  hidePageLoader();
} else {
  window.addEventListener("load", hidePageLoader, {
    once: true
  });
}

// Respect the user's motion preference without disabling navigation.
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;
if (prefersReducedMotion) {
  gsap.globalTimeline.timeScale(1.8);
}

// =================================
// MAGICAL DOORS INTERACTIONS
// =================================

// ======================================
// STAGE 3.3 - CINEMATIC PORTAL TRANSITION
// ======================================


// ======================================
// STAGE 3.3 + 3.4 - CINEMATIC PORTAL TUNNEL
// ======================================

const doorCards = document.querySelectorAll(".door-card");

let isPortalTransitioning = false;

const transitionOverlay = document.createElement("div");

transitionOverlay.className = "portal-transition-overlay";

document.body.appendChild(transitionOverlay);

// Door click interactions
doorCards.forEach((door, index) => {
  door.addEventListener("click", () => {
    if (isPortalTransitioning) return;

    const targetSection = document.getElementById(door.dataset.target);
    const portal = portalGroups[index];
    if (!targetSection || !portal) return;

    const portalPosition = new THREE.Vector3();
    portal.getWorldPosition(portalPosition);

    isPortalTransitioning = true;
    document.body.classList.add("portal-active");
    backgroundGroup.visible = false;
    portalUniverse.visible = false;
    portalGroups.forEach((group) => { group.visible = false; });
    doorCards.forEach((card) => card.classList.remove("is-opening"));
    door.classList.add("is-opening");

    // Start the wormhole at the selected doorway.
    portalTunnel.position.copy(portalPosition);
    portalTunnel.rotation.set(0, 0, 0);
    portalTunnel.scale.setScalar(1);
    portalTunnel.visible = true;
    tunnelTimeUniform.value = 0;

    const particlePositions = tunnelParticleAttribute.array;
    for (let i = 0; i < tunnelParticleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.35 + Math.random() * 2.8;
      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = Math.sin(angle) * radius;
      particlePositions[i * 3 + 2] = -Math.random() * tunnelLength;
    }
    tunnelParticleAttribute.needsUpdate = true;

    // Camera moves down the tunnel's Z axis, not around its centre.
    camera.position.set(portalPosition.x, portalPosition.y, portalPosition.z + 1.2);
    camera.lookAt(portalPosition.x, portalPosition.y, portalPosition.z - 30);
    gsap.set(transitionOverlay, { opacity: 0 });

    const timeline = gsap.timeline({
      onComplete: () => {
        // Keep the tunnel covering the screen while the page scrolls.
        lenis.scrollTo(targetSection, {
          offset: -40,
          duration: 1.0,
          onComplete: () => {
            // Fade the tunnel to black before restoring the normal camera.
            gsap.to(transitionOverlay, {
              opacity: 0.92,
              duration: 0.28,
              ease: "power2.in",
              onComplete: () => {
                portalTunnel.visible = false;
                portalTunnel.position.set(0, 0, 0);
                portalTunnel.rotation.set(0, 0, 0);
                portalTunnel.scale.setScalar(1);
                tunnelParticles.position.set(0, 0, 0);

                camera.position.set(0, 0, 8);
                camera.lookAt(0, 0, 0);
                backgroundGroup.visible = true;
                portalUniverse.visible = true;

                document.body.classList.remove("portal-active");
                isPortalTransitioning = false;
                door.classList.remove("is-opening");

                updatePortalPositions();
                portalUniverse.visible = true;

                gsap.to(transitionOverlay, {
                  opacity: 0,
                  duration: 0.55,
                  ease: "power2.out"
                });
              }
            });
          }
        });
      }
    });

    // Small doorway approach, then a full five-second forward flight.
    timeline.to(camera.position, {
      z: portalPosition.z + 0.55,
      duration: 0.65,
      ease: "power2.inOut",
      onUpdate: () => camera.lookAt(
        portalPosition.x, portalPosition.y, portalPosition.z - 30
      )
    });

    timeline.to(camera.position, {
      z: portalPosition.z - 33,
      duration: prefersReducedMotion ? 1.4 : 5.0,
      ease: "power2.in",
      onUpdate: () => camera.lookAt(
        portalPosition.x, portalPosition.y, portalPosition.z - 40
      )
    });

    timeline.to(tunnelParticles.position, {
      z: 13,
      duration: prefersReducedMotion ? 1.4 : 5.0,
      ease: "power2.in"
    }, "<");

    timeline.to(transitionOverlay, {
      opacity: 0.2,
      duration: 0.8,
      ease: "power2.in"
    }, "-=0.7");
  });
});

// Reveal doors when scrolling into view
const doorsObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {

        gsap.fromTo(
          ".door-card",
          {
            opacity: 0,
            y: 80,
          },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            stagger: 0.2,
            ease: "power3.out",
          }
        );

        doorsObserver.disconnect();
      }
    });
  },
  {
    threshold: 0.15,
  }
);

const doorsSection = document.querySelector(".doors-section");

if (doorsSection) {
  doorsObserver.observe(doorsSection);
}

// ======================================
// STAGE 3.2 - SYNCHRONIZED 3D PORTALS
// ======================================

const portalColors = [
  0xa78bfa,
  0x45d6ff,
  0x8b5cf6,
  0x7c9cff
];

const portalGroups = [];
const portalElements = document.querySelectorAll(".door-scene");

const portalUniverse = new THREE.Group();
scene.add(portalUniverse);

// ======================================
// ======================================
// STAGE 3.4 - CINEMATIC GALAXY VORTEX
// ======================================

const portalTunnel = new THREE.Group();
scene.add(portalTunnel);

const tunnelTimeUniform = { value: 0 };
const tunnelLength = 42;

// One continuous, gently warped inner surface.
// The radius narrows toward the distant vortex to create a strong vanishing point.
const tunnelWallGeometry = new THREE.CylinderGeometry(
  3.55, 0.62, tunnelLength,
  Math.round(160 * qualityScale),
  Math.round(120 * qualityScale),
  true
);
tunnelWallGeometry.rotateX(Math.PI / 2);

const tunnelWallMaterial = new THREE.ShaderMaterial({
  uniforms: { uTime: tunnelTimeUniform },
  vertexShader: `
    uniform float uTime;
    varying vec2 vUv;
    varying float vWarp;
    void main() {
      vUv = uv;
      vec3 p = position;
      float angle = atan(p.y, p.x);
      float depth = clamp((-p.z) / 42.0, 0.0, 1.0);
      float waveA = sin(angle * 3.0 + depth * 12.0 - uTime * 0.65);
      float waveB = sin(angle * 5.0 - depth * 8.0 + uTime * 0.42);
      float warp = 1.0 + 0.075 * waveA + 0.035 * waveB;
      p.xy *= warp;
      vWarp = waveA * 0.5 + waveB * 0.5;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    varying vec2 vUv;
    varying float vWarp;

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
    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < 4; i++) {
        value += noise(p) * amplitude;
        p *= 2.03;
        amplitude *= 0.5;
      }
      return value;
    }

    void main() {
      float angle = vUv.x * 6.2831853;
      float depth = vUv.y;

      // Twist the texture coordinates into a flowing galaxy spiral.
      float twist = angle + depth * 8.5 - uTime * 0.42
        + 0.34 * sin(depth * 15.0 - uTime * 0.8);
      vec2 flowUV = vec2(twist * 1.35, depth * 13.0 - uTime * 0.72);

      float clouds = fbm(flowUV);
      float wisps = fbm(flowUV * 1.8 + vec2(cos(twist * 2.0), sin(twist * 2.0)) * 1.2);
      float filaments = pow(max(0.0, sin(twist * 11.0 + clouds * 8.0 - depth * 19.0)), 7.0);
      float starDust = pow(max(0.0, fbm(flowUV * 4.5) - 0.58), 2.0) * 4.0;

      vec3 deepBlue = vec3(0.025, 0.07, 0.22);
      vec3 violet = vec3(0.32, 0.10, 0.72);
      vec3 cyan = vec3(0.08, 0.68, 0.95);
      vec3 rose = vec3(0.82, 0.24, 0.62);

      float nebulaMask = smoothstep(0.30, 0.78, clouds + wisps * 0.28);
      vec3 nebula = mix(deepBlue, violet, nebulaMask);
      nebula = mix(nebula, cyan, smoothstep(0.52, 0.86, wisps) * 0.72);
      nebula = mix(nebula, rose, smoothstep(0.64, 0.92, clouds) * 0.45);

      float energy = 0.12 + nebulaMask * 0.78 + filaments * 0.85 + starDust;
      float spiralRidge = pow(max(0.0, sin(twist * 2.2 + depth * 9.0)), 10.0);
      energy += spiralRidge * 0.45;

      // Keep the near rim dark enough to frame the image; brighten the far vortex.
      float depthGlow = 0.55 + 0.55 * smoothstep(0.0, 1.0, depth);
      float alpha = clamp((0.18 + nebulaMask * 0.52 + filaments * 0.22 + starDust) * depthGlow, 0.0, 0.94);
      vec3 color = nebula * energy * depthGlow;

      gl_FragColor = vec4(color, alpha);
    }
  `,
  side: THREE.BackSide,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const tunnelWall = new THREE.Mesh(tunnelWallGeometry, tunnelWallMaterial);
tunnelWall.position.z = -tunnelLength / 2;
portalTunnel.add(tunnelWall);

// Curved energy filaments follow the vortex instead of forming circular hoops.
const tunnelRails = [];
const railCount = isLowPowerDevice ? 4 : 7;
for (let railIndex = 0; railIndex < railCount; railIndex++) {
  const points = [];
  const steps = 520;
  const turns = 2.4 + (railIndex % 3) * 0.42;
  const phase = railIndex * (Math.PI * 2 / 7);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = phase + t * Math.PI * 2 * turns + Math.sin(t * 9.0) * 0.18;
    const radius = 3.28 - t * 2.58 + Math.sin(t * 18.0 + phase) * 0.12;
    points.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      -t * tunnelLength
    ));
  }

  const rail = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 720, railIndex % 3 === 0 ? 0.018 : 0.009, 5, false),
    new THREE.MeshBasicMaterial({
      color: [0x65dcff, 0xa77aff, 0xf28bd7, 0x4caaff][railIndex % 4],
      transparent: true,
      opacity: railIndex % 3 === 0 ? 0.48 : 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  portalTunnel.add(rail);
  tunnelRails.push(rail);
}

// A distant luminous vortex core gives the eye a clear destination.
const vortexCore = new THREE.Mesh(
  new THREE.SphereGeometry(0.82, 48, 48),
  new THREE.ShaderMaterial({
    uniforms: { uTime: tunnelTimeUniform },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 2.2);
        float pulse = 0.75 + 0.25 * sin(uTime * 2.6);
        vec3 core = mix(vec3(0.08, 0.42, 0.95), vec3(0.72, 0.48, 1.0), fresnel);
        gl_FragColor = vec4(core * (1.2 + fresnel * 2.8) * pulse, 0.24 + fresnel * 0.68);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  })
);
vortexCore.position.set(0, 0, -tunnelLength + 1.4);
portalTunnel.add(vortexCore);

const vortexLight = new THREE.PointLight(0x79cfff, 7, 18);
vortexLight.position.copy(vortexCore.position);
portalTunnel.add(vortexLight);

// Cosmic dust particles distributed through the tunnel volume.
const tunnelParticleCount = Math.round(2300 * qualityScale);
const tunnelPositions = new Float32Array(tunnelParticleCount * 3);
for (let i = 0; i < tunnelParticleCount; i++) {
  const angle = Math.random() * Math.PI * 2;
  const depth = Math.random();
  const radius = 0.18 + Math.random() * (3.25 - depth * 2.55);
  tunnelPositions[i * 3] = Math.cos(angle) * radius;
  tunnelPositions[i * 3 + 1] = Math.sin(angle) * radius;
  tunnelPositions[i * 3 + 2] = -Math.random() * tunnelLength;
}
const tunnelGeometry = new THREE.BufferGeometry();
tunnelGeometry.setAttribute("position", new THREE.BufferAttribute(tunnelPositions, 3));
const tunnelMaterial = new THREE.PointsMaterial({
  color: 0xd8edff,
  size: 0.045,
  transparent: true,
  opacity: 0.9,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  sizeAttenuation: true
});
const tunnelParticles = new THREE.Points(tunnelGeometry, tunnelMaterial);
portalTunnel.add(tunnelParticles);
const tunnelParticleAttribute = tunnelGeometry.attributes.position;

// Radial star streaks: short luminous rays that fan out from the vanishing point.
const streakCount = Math.round(950 * qualityScale);
const streakPositions = new Float32Array(streakCount * 2 * 3);
const streakDepths = new Float32Array(streakCount);
for (let i = 0; i < streakCount; i++) {
  const angle = Math.random() * Math.PI * 2;
  const depth = -Math.random() * (tunnelLength - 2);
  const radius = 0.35 + Math.random() * 2.9;
  const streakLength = 0.08 + Math.random() * 0.62;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  const index = i * 6;
  streakPositions[index] = x;
  streakPositions[index + 1] = y;
  streakPositions[index + 2] = depth;
  streakPositions[index + 3] = x + Math.cos(angle) * streakLength;
  streakPositions[index + 4] = y + Math.sin(angle) * streakLength;
  streakPositions[index + 5] = depth;
  streakDepths[i] = depth;
}
const streakGeometry = new THREE.BufferGeometry();
streakGeometry.setAttribute("position", new THREE.BufferAttribute(streakPositions, 3));
const streakMaterial = new THREE.LineBasicMaterial({
  color: 0x9ddfff,
  transparent: true,
  opacity: 0.48,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const tunnelStreaks = new THREE.LineSegments(streakGeometry, streakMaterial);
portalTunnel.add(tunnelStreaks);

portalTunnel.visible = false;

// Create an individual portal for each HTML door
function createPortal(index, color) {

  const group = new THREE.Group();

  // Outer glowing ring
  const outerGeometry = new THREE.TorusGeometry(
    1.25, 0.035, 16, 100
  );

  const outerMaterial = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const outerRing = new THREE.Mesh(
    outerGeometry,
    outerMaterial
  );

  outerRing.scale.y = 1.35;
  group.add(outerRing);

  // Inner ring
  const innerGeometry = new THREE.TorusGeometry(
    1.12, 0.014, 12, 100
  );

  const innerMaterial = new THREE.MeshBasicMaterial({
    color: 0xe2d5ff,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const innerRing = new THREE.Mesh(
    innerGeometry,
    innerMaterial
  );

  innerRing.scale.y = 1.35;
  group.add(innerRing);

  // Glowing portal core
  const coreGeometry = new THREE.CircleGeometry(
    1.08, 64
  );

  const coreMaterial = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.07,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const core = new THREE.Mesh(
    coreGeometry,
    coreMaterial
  );

  core.scale.y = 1.35;
  core.position.z = -0.05;

  group.add(core);

  // Floating energy particles
  const count = Math.round(220 * qualityScale);
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {

    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * 1.05;

    positions[i * 3] =
      Math.cos(angle) * radius;

    positions[i * 3 + 1] =
      Math.sin(angle) * radius * 1.35;

    positions[i * 3 + 2] =
      (Math.random() - 0.5) * 0.12;
  }

  const particleGeometry = new THREE.BufferGeometry();

  particleGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
  );

  const particleMaterial = new THREE.PointsMaterial({
    color,
    size: 0.027,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const particles = new THREE.Points(
    particleGeometry,
    particleMaterial
  );

  group.add(particles);

  // Purple point light
  const light = new THREE.PointLight(color, 1.5, 4);
  group.add(light);

  group.userData = {
    outerRing,
    innerRing,
    core,
    particles,
    index
  };

  // Place behind the HTML door
  group.position.z = -3;

  portalUniverse.add(group);
  portalGroups.push(group);
}

// Generate one portal for each available magical door (four in the portfolio).
portalColors.forEach((color, index) => {
  createPortal(index, color);
});

// ======================================
// DOM TO THREE.JS POSITION SYNCHRONIZATION
// ======================================

function updatePortalPositions() {

    // Freeze portal positions during cinematic camera transition
  if (isPortalTransitioning) return;

  const distance = camera.position.z + 3;

  const viewHeight =
    2 * Math.tan(
      THREE.MathUtils.degToRad(camera.fov / 2)
    ) * distance;

  const viewWidth =
    viewHeight * camera.aspect;

  const worldPerPixel =
    viewHeight / window.innerHeight;

  portalElements.forEach((element, index) => {

    const portal = portalGroups[index];

    if (!portal) return;

    const rect = element.getBoundingClientRect();

    // Convert HTML screen coordinates into 3D world coordinates
    const centerX =
      rect.left + rect.width / 2;

    const centerY =
      rect.top + rect.height / 2;

    const normalizedX =
      centerX / window.innerWidth;

    const normalizedY =
      centerY / window.innerHeight;

    portal.position.x =
      (normalizedX - 0.5) * viewWidth;

    portal.position.y =
      (0.5 - normalizedY) * viewHeight;

    portal.position.z = -3;

    // Individual portal alignment
const fitFactor = index === 0 ? 0.38 : 0.50;

const desiredHeight =
  rect.height * worldPerPixel * fitFactor;

const baseHeight = 2 * 1.25 * 1.35;

const scale = desiredHeight / baseHeight;

portal.scale.setScalar(scale);

    // Hide portals when their doors are outside viewport
    portal.visible =
      rect.bottom > 0 &&
      rect.top < window.innerHeight &&
      rect.width > 0 &&
      rect.height > 0;
  });
}

// ======================================
// ACTIVATE PORTALS ON SCROLL
// ======================================

portalUniverse.visible = false;

const portalObserver = new IntersectionObserver(
  (entries) => {

    entries.forEach((entry) => {

      if (entry.isIntersecting) {

        portalUniverse.visible = true;

        updatePortalPositions();

        gsap.fromTo(
          portalUniverse.scale,
          { x: 0.85, y: 0.85, z: 0.85 },
          {
            x: 1,
            y: 1,
            z: 1,
            duration: 1.2,
            ease: "power3.out"
          }
        );

      } else {

        portalUniverse.visible = false;

      }

    });

  },
  {
    threshold: 0.05
  }
);

const universeSection =
  document.querySelector("#universe");

if (universeSection) {
  portalObserver.observe(universeSection);
}

// Update when page scrolls
window.addEventListener(
  "scroll",
  updatePortalPositions,
  { passive: true }
);

// Update with Lenis smooth scrolling
lenis.on("scroll", updatePortalPositions);

// Update when browser resizes
window.addEventListener("resize", () => {

  updatePortalPositions();

});

// Initial positioning
updatePortalPositions();

// ======================================
// PORTAL ANIMATIONS
// ======================================

portalGroups.forEach((portal, index) => {

  const {
    outerRing,
    innerRing,
    core,
    particles
  } = portal.userData;

  // Outer ring rotation
  gsap.to(outerRing.rotation, {
    z: Math.PI * 2,
    duration: 18 + index * 3,
    repeat: -1,
    ease: "none"
  });

  // Inner ring reverse rotation
  gsap.to(innerRing.rotation, {
    z: -Math.PI * 2,
    duration: 13 + index * 2,
    repeat: -1,
    ease: "none"
  });

  // Energy pulse
  gsap.to(core.material, {
    opacity: 0.14,
    duration: 2 + index * 0.3,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut"
  });

  // Floating particles
  gsap.to(particles.rotation, {
    z: Math.PI * 2,
    duration: 30 + index * 5,
    repeat: -1,
    ease: "none"
  });

});

// ======================================
// START ANIMATION AFTER INITIALIZATION
// ======================================

animate();


/* =================================
   SKILLS SCROLL REVEAL ANIMATION
================================= */

const skillsSection = document.querySelector(".skills-section");

if (skillsSection) {
  const skillsHeading = skillsSection.querySelector(".skills-heading");
  const skillCards = skillsSection.querySelectorAll(".skill-card");

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!reduceMotion && "IntersectionObserver" in window) {

    // Set initial animation state
    gsap.set(skillsHeading, {
      opacity: 0,
      y: 35
    });

    gsap.set(skillCards, {
      opacity: 0,
      y: 55
    });

    // Reveal when section enters the screen
    const skillsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {

          if (!entry.isIntersecting) return;

          const timeline = gsap.timeline();

          timeline.to(skillsHeading, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out"
          });

          timeline.to(
            skillCards,
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              stagger: 0.16,
              ease: "power3.out"
            },
            "-=0.35"
          );

          skillsObserver.unobserve(skillsSection);
        });
      },
      {
        threshold: 0.15
      }
    );

    skillsObserver.observe(skillsSection);
  }
}


/* =================================
   MOBILE NAVIGATION INTERACTION
================================= */

const menuToggle = document.querySelector(".menu-toggle");
const mobileNavigation = document.querySelector("#mobile-navigation");

if (menuToggle && mobileNavigation) {

  function closeMobileMenu() {
    menuToggle.classList.remove("is-active");
    mobileNavigation.classList.remove("is-open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

    menuToggle.classList.toggle("is-active", !isOpen);
    mobileNavigation.classList.toggle("is-open", !isOpen);

    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Open navigation menu" : "Close navigation menu"
    );
  });

  mobileNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
      closeMobileMenu();
    }
  });
}

