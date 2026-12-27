// What both viewers share: renderer, light, camera control, and drawing only when something changed and is on screen.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const loadGLB = url => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
export const loadJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); });

export class Stage {
  constructor(holder, { fov = 28, from, target, minDistance, maxDistance }) {
    this.holder = holder;
    const renderer = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    this.canvas = renderer.domElement;
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', holder.dataset.label);
    holder.append(this.canvas);

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    this.camera = new THREE.PerspectiveCamera(fov, 1, 20, 6000);
    this.home = { from: new THREE.Vector3(...from), target: new THREE.Vector3(...target) };
    this.camera.position.copy(this.home.from);

    const c = this.controls = new OrbitControls(this.camera, this.canvas);
    c.target.copy(this.home.target);
    c.enableDamping = !reducedMotion; c.enablePan = false; c.enableZoom = false;      // the wheel scrolls the page
    c.minDistance = minDistance; c.maxDistance = maxDistance; c.rotateSpeed = 0.7;
    this.canvas.style.touchAction = 'pan-y';        // swipe up and down scrolls, sideways turns the model
    c.addEventListener('change', () => this.redraw());

    this.dirty = true; this.visible = false; this.running = false; this.onFrame = () => false;
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.start(); }, { rootMargin: '80px' }).observe(holder);
    new ResizeObserver(() => this.resize()).observe(holder);
    this.resize();
  }
  resize() {
    const w = this.holder.clientWidth, h = this.holder.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h); this.camera.aspect = w / h;
    this.fit = Math.min(1, (w / h) / (this.fitAspect ?? 1));     // keep the whole width of the model on narrow screens
    this.setPull(this.pull ?? 1); this.redraw();
  }
  /** Less than 1 shows more around the model and `drop` moves the picture down by that share of its height. The visitor's own view stays. */
  setPull(pull, drop = this.drop ?? 0) {
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    this.pull = pull; this.drop = drop; this.camera.zoom = this.fit * pull;
    this.camera.setViewOffset(w, h, 0, -drop * h, w, h);     // also updates the projection
  }
  redraw() { this.dirty = true; this.start(); }
  start() {
    if (this.running || !this.visible) return;
    this.running = true; this.last = performance.now();
    requestAnimationFrame(t => this.frame(t));
  }
  frame(now) {
    if (!this.visible) { this.running = false; return; }
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1e3)); this.last = now;
    this.dirty = false;
    const moving = this.onFrame(dt), turning = this.controls.update();
    this.renderer.render(this.scene, this.camera);
    if (moving || turning || this.dirty) requestAnimationFrame(t => this.frame(t)); else this.running = false;
  }
  zoom(factor) {
    const v = this.camera.position.clone().sub(this.controls.target);
    v.setLength(THREE.MathUtils.clamp(v.length() * factor, this.controls.minDistance, this.controls.maxDistance));
    this.camera.position.copy(this.controls.target).add(v); this.redraw();
  }
  /** Calls fn(ray, event) when the pointer rests or taps, not while it drags. */
  onPoint(fn) {
    const ray = new THREE.Raycaster(), p = new THREE.Vector2(); let down = false, queued = null;
    const send = e => {
      const r = this.canvas.getBoundingClientRect();
      p.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
      ray.setFromCamera(p, this.camera); fn(ray, e);
    };
    this.canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    addEventListener('pointerup', e => {
      if (down && e.target === this.canvas && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) send(e);
      down = false;
    });
    this.canvas.addEventListener('pointermove', e => {
      if (down || e.pointerType === 'touch') return;
      if (!queued) requestAnimationFrame(() => { send(queued); queued = null; });
      queued = e;
    });
    this.canvas.addEventListener('pointerleave', () => fn(null));
  }
}

/** A value that glides to its goal. */
export class Glide {
  constructor(value = 0, rate = 5) { this.value = this.goal = value; this.rate = rate; }
  step(dt) {
    if (this.value === this.goal) return false;
    this.value = reducedMotion ? this.goal : this.value + (this.goal - this.value) * (1 - Math.exp(-this.rate * dt));
    if (Math.abs(this.goal - this.value) < 5e-4) this.value = this.goal;
    return true;
  }
}

/** Finds the page's controls and shows the picture instead if 3D cannot start. */
export function mount(selector, build) {
  for (const root of document.querySelectorAll(selector)) {
    let begun = false;
    const begin = () => {
      if (begun) return; begun = true;
      build(root).then(() => root.classList.add('is-ready')).catch(err => {
        console.error(err); root.classList.add('is-static');
        const s = root.querySelector('[data-status]');
        if (s) s.textContent = '3D could not start in this browser, so this is a still picture.';
      });
    };
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); begin(); } }, { rootMargin: '500px' }).observe(root);
  }
}
