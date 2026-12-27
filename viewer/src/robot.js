// Tarsus in the browser: walks with its own gait, comes apart, and names its parts.
import * as THREE from 'three';
import { Stage, Glide, mount, loadGLB, loadJSON, ease, reducedMotion } from './stage.js';
import { TripodGait, LEGS, HIPS, EMOTES, emoteJoints, rotation } from './gait.js';

const KIND = {        // what a visitor sees as one kind of part
  lid: 'lid', upper_body: 'upper_body', lower_body: 'lower_body', battery_door: 'lower_body', head: 'head', camera_plate: 'head', camera_cover: 'head',
  a010_ref: 'sensors', camera_ref: 'sensors', main_board_ref: 'board', battery_ref: 'battery', antenna_ref: 'antennas',
  coxa: 'coxa', femur: 'femur', tibia: 'tibia', foot_cap: 'foot', mg90s_ref: 'mg90s', mg92b_ref: 'mg92b', horn_ref: 'joints', idler_bush: 'joints',
};
const NAME = {
  lid: 'Lid', upper_body: 'Upper body', lower_body: 'Lower body', battery_door: 'Battery door', head: 'Head', camera_plate: 'Camera plate', camera_cover: 'Camera cable cover',
  a010_ref: 'MaixSense A010 depth sensor', camera_ref: 'OV2640 camera', main_board_ref: 'Main board', battery_ref: '2S LiPo battery', antenna_ref: 'Wi-Fi antenna',
  coxa: 'Coxa, the hip bracket', femur: 'Femur, the upper leg', tibia: 'Tibia, the shin', foot_cap: 'Foot cap over a force sensor', mg90s_ref: 'MG90S servo', mg92b_ref: 'MG92B servo', horn_ref: 'Servo horn', idler_bush: 'Pivot bush',
};
// Where each body part goes when the robot comes apart: right, forward, up in mm, then when it starts (0 to 1)
const APART = {
  lid: [0, 0, 150, 0], antenna_r: [0, 0, 215, 0], antenna_l: [0, 0, 215, 0], main_board: [0, 0, 96, .08], upper_body: [0, 0, 44, .16],
  head: [0, 62, 62, .1], camera_cover: [0, 40, 88, .05], camera_plate: [0, 96, 66, .05], camera: [0, 78, 66, .05], a010_ref: [0, 108, 44, .05],
  battery: [0, -150, -6, .1], battery_door: [0, -215, -6, .02],
};
const LINK_APART = { coxa: 38, femur: 46, tibia: 44 };

mount('[data-robot]', async root => {
  const holder = root.querySelector('[data-canvas]'), base = root.dataset.models;
  const stage = new Stage(holder, { from: [430, 270, -620], target: [0, 62, 0], minDistance: 380, maxDistance: 1500 });
  stage.fitAspect = 1.05; stage.resize();
  const { scene } = stage;

  const sun = new THREE.DirectionalLight('#fff', 2.4);
  sun.position.set(180, 520, -260); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6;
  Object.assign(sun.shadow.camera, { left: -330, right: 330, top: 330, bottom: -330, near: 100, far: 1100 });
  scene.add(sun);

  const [glb, items, board] = await Promise.all([loadGLB(`${base}/robot.glb`), loadJSON(`${base}/robot.json`), loadGLB(`${base}/board.glb`)]);

  // --- materials, one per kind and colour, so a whole kind can fade together ---
  const shapes = {}, mats = {};
  glb.scene.updateMatrixWorld(true);
  for (const o of [...glb.scene.children[0].children, ...glb.scene.children]) if (o.isMesh) (shapes[o.name.split('__')[0]] ??= []).push(o);
  glb.scene.traverse(o => { if (o.isMesh && !Object.values(shapes).flat().includes(o)) (shapes[o.name.split('__')[0]] ??= []).push(o); });
  const material = (kind, src) => {
    const color = new THREE.Color().setRGB(src.color.r, src.color.g, src.color.b, THREE.SRGBColorSpace);     // the CAD's colours are sRGB
    return (mats[kind] ??= {})[color.getHexString()] ??= new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0 });
  };

  // --- frames: world (Y up) > body (Z up, Y forward) > coxa > femur > tibia > foot ---
  const world = new THREE.Group(), body = new THREE.Group(), link = { base: body }, joint = {}, slide = {};
  world.rotation.x = -Math.PI / 2; world.add(body); scene.add(world);
  for (const leg of LEGS) {
    const [x, y, a] = HIPS[leg]; let parent = body;
    for (const [seg, pos] of [['coxa', [x * 1e3, y * 1e3, 0]], ['femur', [30, 0, -18.1]], ['tibia', [55, 0, 0]], ['foot', [0, 0, -75.4]]]) {
      const at = new THREE.Group(), turn = new THREE.Group(); at.position.set(...pos);
      if (seg === 'coxa') at.rotation.z = a;
      const s = new THREE.Group(); at.add(s); s.add(turn); parent.add(at);       // s slides outwards when the leg comes apart
      slide[`${seg}_${leg}`] = s; joint[`${seg}_${leg}`] = turn; link[`${seg}_${leg}`] = turn; parent = turn;
    }
  }

  const placed = [], pickable = [];
  for (const it of items) {
    const g = new THREE.Group(), inner = new THREE.Group(), kind = KIND[it.part];
    inner.matrixAutoUpdate = false; inner.matrix.fromArray(it.matrix); g.add(inner);
    if (it.part === 'main_board_ref') {
      const pcb = new THREE.Group(); pcb.position.set(43, -34, 0); pcb.rotation.x = Math.PI / 2;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(86, 1.6, 68).translate(0, 0.8, 0), new THREE.MeshStandardMaterial({ color: '#14523b', roughness: .5 }));
      const parts = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .1 }); mats.board = { slab: slab.material, parts };
      pcb.add(slab);
      board.scene.traverse(o => { if (o.isMesh) o.material = parts; }); pcb.add(board.scene); inner.add(pcb);
    } else for (const src of shapes[it.part]) {
      const m = new THREE.Mesh(src.geometry, material(kind, src.material));
      src.updateWorldMatrix(true, false); m.matrixAutoUpdate = false; m.matrix.copy(src.matrixWorld); inner.add(m);
    }
    g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData = { kind, part: it.part }; pickable.push(o); } });
    link[it.link].add(g);

    let to = [0, 0, 0], start = .2; const t = it.matrix.slice(12, 15), rest = it.name.slice(3);
    if (it.name in APART) { [to[0], to[1], to[2], start] = APART[it.name]; }
    else if (rest === 'servo_yaw') { to = [t[0] * .12, t[1] * .12, 30]; }
    else if (rest === 'bush_yaw') to = [t[0] * .12, t[1] * .12, -26];
    else if (rest === 'horn_yaw') to = [0, 0, 20];
    else if (/^(horn|bush)_/.test(rest)) to = [0, Math.sign(t[1]) * (rest.startsWith('horn') ? 26 : 16), 0];
    else if (/^servo_/.test(rest)) to = [0, 0, 26];
    else if (rest === 'foot') to = [0, 0, -24];
    placed.push({ g, to, start });
  }

  // --- floor: the simulator's tiles, moving under a robot that stays in the middle ---
  const tiles = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#dfe6ec'; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.matrixAutoUpdate = false; return t;
  })();
  const fade = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#aaa'); g.addColorStop(1, '#000');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
  })();
  const SIZE = 1500, TILE = 200;
  const floorMat = new THREE.MeshStandardMaterial({ map: tiles, alphaMap: fade, transparent: true, roughness: .95, depthWrite: false });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), floorMat); floor.receiveShadow = true; floor.renderOrder = -1; world.add(floor);
  const pose = { x: 0, y: 0, a: 0 };
  const moveFloor = () => {
    const k = SIZE / TILE, c = Math.cos(pose.a), s = Math.sin(pose.a), h = k / 2;
    tiles.matrix.set(k * c, -k * s, pose.x * 1e3 / TILE - h * c + h * s, k * s, k * c, pose.y * 1e3 / TILE - h * s - h * c, 0, 0, 1);
  };
  moveFloor();

  // --- movement ---
  const gait = new TripodGait(), apart = new Glide(0, 5), command = [0, 0, 0], held = new Set();
  let emote = null, mode = 'stand', shown = '';
  const buttons = [...root.querySelectorAll('[data-move]')], slider = root.querySelector('[data-explode]');
  const setMode = m => {
    mode = m; emote = EMOTES[m] ? { move: EMOTES[m][0], length: EMOTES[m][1], t: -0.4 } : null;
    command.splice(0, 3, 0, m === 'walk' ? 0.08 : 0, m === 'turn' ? 0.6 : 0);
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.move === m);
    if (m !== 'stand' && apart.goal > 0) { apart.goal = 0; if (slider) slider.value = 0; }
    stage.redraw();
  };
  for (const b of buttons) b.addEventListener('click', () => setMode(b.dataset.move === mode ? 'stand' : b.dataset.move));
  slider?.addEventListener('input', () => { apart.goal = slider.value / 100; if (apart.goal > 0 && mode !== 'stand') setMode('stand'); stage.redraw(); });
  const KEYS = { ArrowUp: [0, .1, 0], ArrowDown: [0, -.08, 0], ArrowLeft: [0, 0, .8], ArrowRight: [0, 0, -.8] };
  const drive = () => {
    const v = [0, 0, 0]; for (const k of held) KEYS[k].forEach((a, i) => { v[i] += a; });
    setMode('stand'); command.splice(0, 3, ...v);
  };
  stage.canvas.addEventListener('keydown', e => { if (KEYS[e.key]) { e.preventDefault(); if (!held.has(e.key)) { held.add(e.key); drive(); } } });
  stage.canvas.addEventListener('keyup', e => { if (held.delete(e.key)) drive(); });
  stage.canvas.addEventListener('blur', () => { if (held.size) { held.clear(); drive(); } });

  const q = new Float32Array(18), M = new THREE.Matrix4();
  const settle = () => {       // joint angles, body pose and part positions for this moment
    const e = apart.value, still = ease(e * 3);
    LEGS.forEach((leg, i) => {
      joint[`coxa_${leg}`].rotation.z = q[3 * i] * (1 - still);
      joint[`femur_${leg}`].rotation.y = -q[3 * i + 1] * (1 - still);
      joint[`tibia_${leg}`].rotation.y = -q[3 * i + 2] * (1 - still);
      for (const seg in LINK_APART) slide[`${seg}_${leg}`].position.x = LINK_APART[seg] * ease(e * 1.15);
    });
    for (const { g, to, start } of placed) { const k = ease((e - start) / (1 - start)); g.position.set(to[0] * k, to[1] * k, to[2] * k); }
    floorMat.opacity = 1 - .75 * ease(e * 1.5); sun.shadow.intensity = 1 - .7 * ease(e * 1.5);
  };
  stage.onFrame = dt => {
    const gliding = apart.step(dt); let pos = [0, 0, 0], R = rotation(0, 0, 0), busy = false, angles;
    if (emote && Math.max(...gait.v.map(Math.abs), gait.stepping) === 0) {
      emote.t += dt; busy = true; const at = Math.max(0, emote.t), s = emote.move(at);
      angles = emoteJoints(gait, s); pos = [s[0][1], s[0][2], s[0][0]]; R = rotation(...s[0].slice(3).map(THREE.MathUtils.degToRad));
      if (emote.t > emote.length) { const next = root.dataset.after; delete root.dataset.after; setMode(next && !reducedMotion ? next : 'stand'); }
    } else {
      angles = gait.update(dt, ...(emote ? [0, 0, 0] : command));
      const [vx, vy, wz] = gait.v; busy = gait.stepping > 0 || command.some(Boolean) || !!emote;
      pose.a += wz * dt; pose.x += (vx * Math.cos(pose.a) - vy * Math.sin(pose.a)) * dt; pose.y += (vx * Math.sin(pose.a) + vy * Math.cos(pose.a)) * dt; moveFloor();
    }
    angles.forEach((a, i) => { if (!Number.isNaN(a)) q[i] = a; });
    M.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1); body.quaternion.setFromRotationMatrix(M);
    body.position.set(pos[0], pos[1], gait.height * 1e3 + pos[2] + 60 * ease(apart.value));
    settle(); if (gliding) stage.setPull(1 - .42 * ease(apart.value), .155 * ease(apart.value));
    return gliding || busy;
  };

  // --- naming parts ---
  const label = root.querySelector('[data-part-name]'), list = [...root.querySelectorAll('[data-kind]')], hint = label?.textContent; let chosen = null;
  const highlight = kind => {
    if (kind === shown) return; shown = kind;
    for (const k in mats) for (const m of Object.values(mats[k])) {
      const off = kind && k !== kind; m.transparent = !!off; m.opacity = off ? .1 : 1; m.depthWrite = !off; m.needsUpdate = true;
    }
    for (const b of list) b.setAttribute('aria-pressed', b.dataset.kind === kind);
    stage.redraw();
  };
  for (const b of list) b.addEventListener('click', () => { chosen = chosen === b.dataset.kind ? null : b.dataset.kind; highlight(chosen); });
  if (label) stage.onPoint(ray => {
    const hit = ray?.intersectObjects(pickable, false).find(h => h.object.material.opacity === 1);
    label.textContent = hit ? NAME[hit.object.userData.part] : hint;
    stage.canvas.style.cursor = hit ? 'pointer' : '';
  });
  for (const b of root.querySelectorAll('[data-zoom]')) b.addEventListener('click', () => stage.zoom(b.dataset.zoom === 'in' ? .8 : 1.25));

  root.tarsus = { stage, setMode, apart, highlight };       // used by the picture script and the tests
  if (root.dataset.start && !reducedMotion) setMode(root.dataset.start);
  stage.redraw();
});
