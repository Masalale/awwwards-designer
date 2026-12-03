# Shaders & WebGL Craft (Tier 2.5 & Tier 3 - SOTM / SOTY Engine)

What separates a genuine Awwwards SOTM/SOTY WebGL site from an amateur Three.js demo:
1. **Materiality & Lighting:** Never drop an unlit `MeshStandardMaterial` into a black void. Every 3D surface needs HDRI/procedural `<Environment>` reflections, rim lighting, subtle roughness variation, atmospheric fog matching `--color-canvas`, and ACES Filmic tone mapping.
2. **One `<canvas>`, One Loop:** Never spawn multiple WebGL contexts. Render all DOM-synced image planes and hero sculptures inside **one persistent canvas** with `dpr={Math.min(window.devicePixelRatio, 2)}`, paused automatically when `document.hidden === true`.
3. **Physical Reactivity:** Shaders read `studioState.smoothVelocity`, `studioState.smoothX/Y`, and `studioState.progress` every frame so scroll speed, pointer inertia, and scene transitions feel liquid and alive.
4. **Zero-Leak Disposal & Mobile/Reduced-Motion Fallback:** Dispose every geometry, material, texture, and render target on teardown. On `reducedMotion`, skip WebGL entirely and show the art-directed static DOM/poster. On low-power/coarse mobile, either halve shader resolution (`dpr=1`) or cleanly show the static fallback.

---

## Pattern 1: DOM-Synced WebGL Image Planes (The Signature SOTD Technique)

Real HTML `<img>` elements handle layout, SEO, accessibility, and mobile/reduced-motion fallbacks. On desktop with WebGL active, each `[data-gl-media]` image sets `opacity: 0` while a matching Three.js `ShaderMaterial` plane tracks its exact `getBoundingClientRect()` in pixel-perfect orthographic/perspective projection - bending with scroll velocity and rippling organically on cursor hover.

### Vertex Shader (Scroll-Velocity Bend + Hover Z-Bulge)
```glsl
// src/shaders/domMedia.vert.glsl
uniform float uTime;
uniform float uVelocity;
uniform float uHover;
uniform vec2 uMouse; // 0..1 local UV

varying vec2 vUv;
varying float vWave;

void main() {
  vUv = uv;
  vec3 pos = position;

  // Parabolic curtain bend proportional to Lenis scroll velocity
  float bend = sin(uv.x * 3.14159265) * clamp(uVelocity * 0.0022, -0.35, 0.35);
  pos.y += bend * 48.0;

  // Tactile hover displacement radiating from cursor UV
  float dist = distance(uv, uMouse);
  float ripple = sin(dist * 14.0 - uTime * 3.5) * exp(-dist * 3.8) * uHover;
  pos.z += ripple * 28.0;

  vWave = bend + ripple;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
```

### Fragment Shader (Aspect-Correct `cover`, RGB Velocity Shift & Subtle Grain)
```glsl
// src/shaders/domMedia.frag.glsl
uniform sampler2D uTexture;
uniform vec2 uPlaneSize;
uniform vec2 uImageSize;
uniform float uVelocity;
uniform float uHover;
uniform float uOpacity;
uniform float uTime;

varying vec2 vUv;
varying float vWave;

// CSS object-fit: cover UV mapping
vec2 coverUv(vec2 uv, vec2 plane, vec2 img) {
  float planeAspect = plane.x / max(plane.y, 1.0);
  float imgAspect = img.x / max(img.y, 1.0);
  vec2 scale = planeAspect > imgAspect
    ? vec2(1.0, imgAspect / planeAspect)
    : vec2(planeAspect / imgAspect, 1.0);
  return (uv - 0.5) * scale + 0.5;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 uv = coverUv(vUv, uPlaneSize, uImageSize);

  // Subtle velocity + hover chromatic dispersion
  float shift = clamp(abs(uVelocity) * 0.00035 + uHover * 0.0045, 0.0, 0.014);
  vec2 dir = normalize(vUv - 0.5 + 0.0001);

  float r = texture2D(uTexture, uv + dir * shift).r;
  float g = texture2D(uTexture, uv).g;
  float b = texture2D(uTexture, uv - dir * shift).b;

  vec3 color = vec3(r, g, b);
  // Subtle micro-grain & highlight from wave crest
  color += vWave * 0.035;
  color += (hash(vUv * 512.0 + fract(uTime)) - 0.5) * 0.022;

  gl_FragColor = vec4(color, uOpacity);
}
```

### Pixel-Perfect DOM-to-WebGL Plane Sync (`src/lib/webgl-dom-sync.ts`)
Camera math where `1 Three.js unit === 1 CSS pixel` at `z = 0`, so `getBoundingClientRect()` maps directly to mesh `position` and `scale`:

```ts
import * as THREE from 'three';
import { studioState, damp } from './studio-bus';
import vert from '../shaders/domMedia.vert.glsl?raw';
import frag from '../shaders/domMedia.frag.glsl?raw';

interface SyncedPlane {
  el: HTMLImageElement;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  texture: THREE.Texture;
  hoverTarget: number;
  hoverCurrent: number;
  mouse: THREE.Vector2;
  unbind: () => void;
}

export function mountDomMediaStage(canvas: HTMLCanvasElement): () => void {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const fov = 45;
  const camera = new THREE.PerspectiveCamera(fov, window.innerWidth / window.innerHeight, 10, 4000);
  const sharedGeo = new THREE.PlaneGeometry(1, 1, 28, 28);
  const loader = new THREE.TextureLoader();
  const planes: SyncedPlane[] = [];

  const updateCamera = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Exact camera Z so plane scale (rect.width, rect.height) matches CSS pixels 1:1
    camera.position.z = h / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)));
    camera.updateProjectionMatrix();
  };
  updateCamera();

  const syncTargets = () => {
    document.querySelectorAll<HTMLImageElement>('[data-gl-media]').forEach((el) => {
      if (planes.some((p) => p.el === el)) return;
      const src = el.currentSrc || el.src;
      const texture = loader.load(src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        mat.uniforms.uImageSize.value.set(tex.image.naturalWidth || 1, tex.image.naturalHeight || 1);
        el.style.opacity = '0'; // Reveal WebGL twin only once texture is ready
      });

      const mat = new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        uniforms: {
          uTexture: { value: texture },
          uPlaneSize: { value: new THREE.Vector2(1, 1) },
          uImageSize: { value: new THREE.Vector2(1, 1) },
          uTime: { value: 0 },
          uVelocity: { value: 0 },
          uHover: { value: 0 },
          uOpacity: { value: 1 },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        },
      });

      const mesh = new THREE.Mesh(sharedGeo, mat);
      scene.add(mesh);

      const entry: SyncedPlane = {
        el, mesh, texture, hoverTarget: 0, hoverCurrent: 0, mouse: new THREE.Vector2(0.5, 0.5),
        unbind: () => {},
      };

      const onEnter = () => { entry.hoverTarget = 1; };
      const onLeave = () => { entry.hoverTarget = 0; };
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        entry.mouse.set((e.clientX - r.left) / Math.max(r.width, 1), 1 - (e.clientY - r.top) / Math.max(r.height, 1));
      };
      el.addEventListener('pointerenter', onEnter);
      el.addEventListener('pointerleave', onLeave);
      el.addEventListener('pointermove', onMove, { passive: true });
      entry.unbind = () => {
        el.removeEventListener('pointerenter', onEnter);
        el.removeEventListener('pointerleave', onLeave);
        el.removeEventListener('pointermove', onMove);
        el.style.opacity = '';
      };

      planes.push(entry);
    });
  };
  syncTargets();

  let raf = 0;
  let last = performance.now();
  const render = (now: number) => {
    raf = requestAnimationFrame(render);
    if (document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const w = window.innerWidth;
    const h = window.innerHeight;

    for (const p of planes) {
      const r = p.el.getBoundingClientRect();
      // Frustum cull off-screen DOM planes
      const visible = r.bottom > -200 && r.top < h + 200 && r.width > 0;
      p.mesh.visible = visible;
      if (!visible) continue;

      p.mesh.scale.set(r.width, r.height, 1);
      p.mesh.position.set(r.left - w / 2 + r.width / 2, -(r.top - h / 2 + r.height / 2), 0);

      p.hoverCurrent = damp(p.hoverCurrent, p.hoverTarget, 6, dt);
      const u = p.mesh.material.uniforms;
      u.uPlaneSize.value.set(r.width, r.height);
      u.uTime.value = now * 0.001;
      u.uVelocity.value = studioState.smoothVelocity;
      u.uHover.value = p.hoverCurrent;
      u.uMouse.value.lerp(p.mouse, 0.14);
    }

    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(render);
  window.addEventListener('resize', updateCamera);
  studioState.webglReady = true;

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', updateCamera);
    for (const p of planes) {
      p.unbind();
      p.texture.dispose();
      p.mesh.material.dispose();
      scene.remove(p.mesh);
    }
    sharedGeo.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    studioState.webglReady = false;
  };
}
```

---

## Pattern 2: Interactive Domain-Warped Atmospheric Shader (Never a Static Gradient)

When a brand metaphor calls for liquid ink, silk, thermal glass, obsidian mist, or organic terrain - build a **full-bleed GLSL domain-warped FBM shader** driven live by `studioState.smoothX/Y` (pointer wake) and `studioState.smoothVelocity` (scroll turbulence). Never loop a static CSS mesh gradient.

```glsl
// src/shaders/atmosphere.frag.glsl
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uPointer;      // -1..1 damped pointer
uniform float uVelocity;    // damped Lenis velocity
uniform vec3 uColorBase;    // Ground color from DIRECTION.md
uniform vec3 uColorMid;     // Secondary depth tone
uniform vec3 uColorAccent;  // Signature highlight accent

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * aspect * 2.2;
  vec2 mouse = uPointer * aspect * 0.65;

  // Pointer gravitational wake + scroll turbulence
  float dMouse = length(p - mouse);
  vec2 pull = (p - mouse) * exp(-dMouse * 2.4) * 0.35;
  float t = uTime * 0.14 + clamp(abs(uVelocity) * 0.008, 0.0, 0.4);

  // Two-stage domain warping (Inigo Quilez technique)
  vec2 q = vec2(fbm(p + pull + vec2(0.0, t)), fbm(p - pull + vec2(5.2, 1.3 - t)));
  vec2 r = vec2(fbm(p + 3.2 * q + vec2(1.7, 9.2) + 0.12 * t), fbm(p + 3.2 * q + vec2(8.3, 2.8) - 0.1 * t));
  float f = fbm(p + 2.8 * r);

  vec3 col = mix(uColorBase, uColorMid, smoothstep(0.18, 0.72, f));
  col = mix(col, uColorAccent, smoothstep(0.62, 0.96, dot(q, r)) * 0.65);

  // Soft radial vignette + anti-banding dither grain
  col *= 1.0 - smoothstep(0.55, 1.65, length((vUv - 0.5) * aspect)) * 0.32;
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.018;

  gl_FragColor = vec4(col, 1.0);
}
```

---

## Pattern 3: Studio-Lit Procedural 3D Sculpture & Scroll-Scrubbed Camera Rails (Tier 3 / R3F)

Never render an unlit box or raw wireframe sphere. Build a **cinematic studio lighting rig** (`<Environment>` lightformers, ACESFilmic tone mapping, physical refraction/anisotropic materials, and a spline camera rail scrubbed directly by `studioState.progress`).

```tsx
// src/components/webgl/StudioStage.tsx (Lazy-loaded via React.lazy or Astro client:visible)
import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshTransmissionMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';
import { studioState, damp } from '../../lib/studio-bus';

function SculpturalMonolith() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  // Multi-act camera rail driven smoothly by normalized page scroll (0..1)
  const cameraRail = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.2, 5.4),     // Act I: Hero wide framing
    new THREE.Vector3(2.2, 0.8, 3.6),   // Act II: Orbital close-up
    new THREE.Vector3(-1.8, -0.4, 4.2), // Act III: Low dramatic angle
    new THREE.Vector3(0, 1.4, 6.2),     // Act IV: Pullback monument
  ]), []);

  const lookTarget = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = THREE.MathUtils.clamp(studioState.progress, 0, 1);

    // Camera glides along spline + subtle pointer parallax
    cameraRail.getPointAt(p, targetPos);
    camera.position.x = damp(camera.position.x, targetPos.x + studioState.smoothX * 0.45, 5, dt);
    camera.position.y = damp(camera.position.y, targetPos.y + studioState.smoothY * 0.3, 5, dt);
    camera.position.z = damp(camera.position.z, targetPos.z, 5, dt);
    camera.lookAt(lookTarget);

    if (meshRef.current) {
      meshRef.current.rotation.y += dt * 0.16 + studioState.smoothVelocity * 0.0008;
      meshRef.current.rotation.x = damp(meshRef.current.rotation.x, studioState.smoothY * 0.28, 6, dt);
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.4}>
      <mesh ref={meshRef} castShadow receiveShadow>
        {/* Sculptural twisted torus knot - replace with brand-derived procedural geometry or CC0 GLB */}
        <torusKnotGeometry args={[1.15, 0.34, 220, 48, 2, 3]} />
        <MeshTransmissionMaterial
          backside
          samples={6}
          resolution={512}
          transmission={0.96}
          roughness={0.14}
          thickness={1.4}
          ior={1.45}
          chromaticAberration={0.04}
          anisotropy={0.25}
          distortion={0.18}
          distortionScale={0.3}
          temporalDistortion={0.08}
          color="#f4efe6"
        />
      </mesh>
    </Float>
  );
}

export default function StudioStage({ groundHex = '#141418' }: { groundHex?: string }) {
  useEffect(() => {
    studioState.webglReady = true;
    return () => { studioState.webglReady = false; };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        camera={{ position: [0, 0.2, 5.4], fov: 36, near: 0.1, far: 50 }}
      >
        <color attach="background" args={[groundHex]} />
        <fog attach="fog" args={[groundHex, 6.5, 16]} />

        {/* Studio Softbox Lightformers - gives glass/metal crisp gallery reflections */}
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2.4} position={[0, 5, 2]} scale={[10, 2, 1]} color="#fff7ec" />
          <Lightformer form="ring" intensity={1.8} position={[-5, 1, -2]} scale={6} color="#ff8547" />
          <Lightformer form="rect" intensity={1.2} position={[5, -2, 3]} scale={[6, 6, 1]} color="#7aa2ff" />
        </Environment>

        <SculpturalMonolith />
      </Canvas>
    </div>
  );
}
```

### Mandatory WebGL Guardrails
- **Mobile & Reduced-Motion Gate:** Before dynamically importing `StudioStage` or `mountDomMediaStage`, check `!window.matchMedia('(prefers-reduced-motion: reduce)').matches` and verify WebGL2 context creation. On `pointer: coarse`, either lock `dpr={1}` with lower geometry segments or mount the static art-directed fallback.
- **GLB/GLTF Assets:** If loading external CC0/user 3D models, compress with Draco (`DRACOLoader`) + KTX2 textures, keep total lazy payload within `creative-architecture.md` §5, and call `scene.traverse()` to dispose every geometry, material, and texture on unmount.
- **No Unchecked Shader Compiles:** Verify every GLSL uniform name matches between JS and shader source; zero WebGL warnings in console during Director QA.
