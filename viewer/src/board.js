// The Tarsus main board in the browser: real copper from the Gerber files, parts from the STEP file, and all layers apart.
import * as THREE from 'three';
import { Stage, Glide, mount, loadGLB, loadJSON, ease } from './stage.js';

const LAYERS = [        // from the top: name, picture, look, height in the finished board (mm), height apart
  ['f_silk', { color: '#f4f4ee', roughness: .8 }, 1.69, 33],
  ['f_mask', { color: '#0d4a34', roughness: .38, opacity: .88 }, 1.66, 26],
  ['f_cu', { color: '#d79b4a', roughness: .34, metalness: .75 }, 1.63, 18],
  ['in1', { color: '#d79b4a', roughness: .34, metalness: .75 }, 1.33, 5],
  ['in2', { color: '#d79b4a', roughness: .34, metalness: .75 }, .27, -8],
  ['b_cu', { color: '#d79b4a', roughness: .34, metalness: .75 }, -.03, -21],
  ['b_mask', { color: '#0d4a34', roughness: .38, opacity: .88 }, -.06, -29],
  ['b_silk', { color: '#f4f4ee', roughness: .8 }, -.09, -36],
];
const SLABS = [[1.3, .3, 11.5], [.3, 1, -1.5], [0, .3, -14.5]];         // glass fibre: bottom, thickness, height apart
const PARTS_APART = 44;

mount('[data-board]', async root => {
  const holder = root.querySelector('[data-canvas]'), base = root.dataset.models;
  const stage = new Stage(holder, { fov: 26, from: [-48, 128, 138], target: [0, 0, 0], minDistance: 70, maxDistance: 420 });
  stage.fitAspect = 1.36; stage.resize();
  const sun = new THREE.DirectionalLight('#fff', 2.2); sun.position.set(-70, 170, 60); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .12; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 20, far: 400 }); stage.scene.add(sun);

  const tex = new THREE.TextureLoader();
  const [glb, info, ...maps] = await Promise.all([loadGLB(`${base}/board.glb`), loadJSON(`${base}/board.json`), ...LAYERS.map(([n]) => tex.loadAsync(`${base}/${n}.webp`))]);
  const [W, H] = info.size, moving = [];

  const plane = new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), layer = {};
  LAYERS.forEach(([name, look, y, apart], i) => {
    maps[i].anisotropy = 8;
    const m = new THREE.Mesh(plane, new THREE.MeshStandardMaterial({ ...look, alphaMap: maps[i], transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.receiveShadow = true; m.userData.order = LAYERS.length - i; layer[name] = m; stage.scene.add(m); moving.push([m, y, apart]);
  });

  const outline = new THREE.Shape([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]].map(p => new THREE.Vector2(...p)));
  for (const [x, z, r] of info.holes) outline.holes.push(new THREE.Path().absarc(x, -z, r, 0, 2 * Math.PI, true));
  const fibre = new THREE.MeshStandardMaterial({ color: '#c9bd8b', roughness: .75 });
  for (const [y, t, apart] of SLABS) {
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(outline, { depth: t, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2), fibre);
    m.receiveShadow = true; stage.scene.add(m); moving.push([m, y, apart]);
  }

  const parts = new THREE.Group(), group = {}; stage.scene.add(parts); moving.push([parts, 0, PARTS_APART]);
  parts.add(glb.scene);
  glb.scene.traverse(o => {
    if (!o.isMesh) return;
    o.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .15 });
    o.castShadow = true; o.receiveShadow = true; group[o.name] = o;
  });

  const outlineBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#ff7a1a', depthTest: false }));
  outlineBox.visible = false; outlineBox.renderOrder = 99; parts.add(outlineBox);

  // --- taking it apart ---
  const apart = new Glide(0, 5), slider = root.querySelector('[data-explode]');
  slider?.addEventListener('input', () => { apart.goal = slider.value / 100; stage.redraw(); });
  stage.onFrame = dt => {
    const gliding = apart.step(dt), e = ease(apart.value), above = stage.camera.position.y > stage.controls.target.y;
    for (const [o, y, to] of moving) o.position.y = y + (to - y) * e;
    for (const m of Object.values(layer)) m.renderOrder = above ? m.userData.order : -m.userData.order;
    if (gliding) stage.setPull(1 - .33 * e, .065 * e);
    return gliding;
  };

  // --- one block of the circuit, or one layer, at a time ---
  const blocks = [...root.querySelectorAll('[data-block]')], layers = [...root.querySelectorAll('[data-layer]')];
  const about = root.querySelector('[data-about]'), aboutText = about?.textContent; let block = null, only = null;
  const show = () => {
    for (const k in group) {
      const off = (block && k !== block) || only, m = group[k].material;
      m.transparent = !!off; m.opacity = only ? 0 : off ? .13 : 1; m.depthWrite = !off; group[k].castShadow = !off; group[k].visible = !only;
    }
    for (const k in layer) layer[k].visible = !only || k === only;
    fibre.transparent = !!only; fibre.opacity = only ? .16 : 1; fibre.depthWrite = !only;
    for (const b of blocks) b.setAttribute('aria-pressed', b.dataset.block === block);
    for (const b of layers) b.setAttribute('aria-pressed', b.dataset.layer === only);
    const on = [...blocks, ...layers].find(b => b.getAttribute('aria-pressed') === 'true');
    if (about) about.textContent = on ? on.dataset.text : aboutText;
    outlineBox.visible = false; stage.redraw();
  };
  for (const b of blocks) b.addEventListener('click', () => { block = block === b.dataset.block ? null : b.dataset.block; only = null; show(); });
  for (const b of layers) b.addEventListener('click', () => { only = only === b.dataset.layer ? null : b.dataset.layer; block = null; show(); });

  // --- naming parts, from the parts list ---
  const label = root.querySelector('[data-part-name]'), hint = label?.textContent, box = new THREE.Box3(), at = new THREE.Vector3();
  const boxes = info.parts.map(([ref, value, g, ...b]) => ({ ref, value, g, b, size: (b[3] - b[0]) * (b[5] - b[2]) }));
  stage.onPoint(ray => {
    let best = null, near = Infinity; const lift = parts.position.y;
    if (ray && !only) for (const p of boxes) {
      if (block && p.g !== block) continue;
      box.min.set(p.b[0], Math.max(1.6, p.b[1]) + lift, p.b[2]); box.max.set(p.b[3], p.b[4] + lift, p.b[5]);
      if (ray.ray.intersectBox(box, at)) { const d = at.distanceTo(ray.ray.origin); if (d < near) { near = d; best = p; } }
    }
    outlineBox.visible = !!best;
    if (best) {
      const [x0, , z0, x1, y1, z1] = best.b; outlineBox.position.set((x0 + x1) / 2, (1.6 + y1) / 2, (z0 + z1) / 2); outlineBox.scale.set(x1 - x0 + .3, y1 - 1.6 + .2, z1 - z0 + .3);
    }
    if (label) label.textContent = best ? `${best.ref}  ${best.value.replaceAll('_', ' ')}` : hint;
    stage.canvas.style.cursor = best ? 'pointer' : ''; stage.redraw();
  });
  for (const b of root.querySelectorAll('[data-zoom]')) b.addEventListener('click', () => stage.zoom(b.dataset.zoom === 'in' ? .8 : 1.25));
  root.board = { stage, apart, group, layer };
  stage.redraw();
});
