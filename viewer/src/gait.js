// Leg inverse kinematics, tripod gait and emotes of Tarsus.
// A direct port of software/tarsus_sim/gait.py and emotes.py from github.com/EnejiOhieku/Tarsus, so the robot on the page
// moves the way the simulated one does. test/gait.test.js compares both.
// Lengths in m, angles in rad. Body frame as in the CAD: +Y forward, +X right, +Z up.

const { atan2, asin, cos, sin, hypot, PI, abs, min, max } = Math;
const rad = d => d * PI / 180;

export const LEGS = ['rf', 'rm', 'rr', 'lf', 'lm', 'lr'];
export const HIPS = {
  rf: [0.032, 0.053, rad(60)], rm: [0.0555, 0, 0], rr: [0.032, -0.053, rad(-60)],
  lf: [-0.032, 0.053, rad(120)], lm: [-0.0555, 0, PI], lr: [-0.032, -0.053, rad(-120)],
};
const L1 = 0.030, DROP = 0.0181, L2 = 0.055, FOOT_R = 0.00815, L3 = 0.080 - FOOT_R;
const LIMITS = [[rad(-30), rad(30)], [rad(-90), rad(90)], [rad(-60), rad(90)]];
const TRIPOD_A = ['rf', 'rr', 'lm'], TRIPOD_B = ['rm', 'lf', 'lr'];

const wrap = a => { const m = (a + PI) % (2 * PI); return (m < 0 ? m + 2 * PI : m) - PI; };

/** Foot centre in the body frame to [coxa, femur, tibia], or null outside the safe range. */
export function legIK(leg, x, y, z) {
  const [hx, hy, heading] = HIPS[leg];
  const coxa = wrap(atan2(y - hy, x - hx) - heading);
  const r = hypot(x - hx, y - hy) - L1, h = z + DROP;
  const s = (r * r + h * h - L2 * L2 - L3 * L3) / (2 * L2 * L3);
  if (abs(s) > 1) return null;
  const tibia = asin(s);
  const femur = wrap(atan2(h, r) - atan2(-L3 * cos(tibia), L2 + L3 * s));
  const q = [coxa, femur, tibia];
  if (q.some((a, i) => a < LIMITS[i][0] || a > LIMITS[i][1]) || femur + tibia < rad(-60)) return null;
  return q;
}

export class TripodGait {
  constructor() {
    Object.assign(this, { height: 0.066, reach: 0.075, period: 0.8, duty: 0.55, lift: 0.018, accel: 0.25, turnAccel: 3 });
    this.phase = 0; this.v = [0, 0, 0]; this.stepping = 0;
  }
  neutral(leg) { const [x, y, a] = HIPS[leg]; return [x + this.reach * cos(a), y + this.reach * sin(a), FOOT_R - this.height]; }
  foot(leg) {
    const [x, y, z] = this.neutral(leg), [vx, vy, wz] = this.v;
    const p = (this.phase + (TRIPOD_A.includes(leg) ? 0 : 0.5)) % 1, stance = this.duty * this.period;
    let t, up = 0;
    if (p < this.duty) t = (p / this.duty - 0.5) * stance;
    else {
      const u = (p - this.duty) / (1 - this.duty), swing = this.period - stance;
      up = this.lift * sin(PI * u) ** 2 * this.stepping;
      t = stance / 2 + u * swing - u * u * (3 - 2 * u) * (stance + swing);
    }
    const c = cos(wz * t), s = sin(wz * t);
    return [c * x + s * y - vx * t, -s * x + c * y - vy * t, z + up];
  }
  update(dt, vx = 0, vy = 0, wz = 0) {
    [vx, vy, wz].forEach((goal, i) => {
      const step = (i < 2 ? this.accel : this.turnAccel) * dt;
      this.v[i] += max(-step, min(step, goal - this.v[i]));
    });
    const moving = [...this.v, vx, vy, wz].some(a => abs(a) > 1e-6), k = 2 * dt / this.period;
    this.stepping = moving ? min(1, this.stepping + k) : max(0, this.stepping - k);
    if (this.stepping > 0) this.phase = (this.phase + dt / this.period) % 1;
    return LEGS.flatMap(leg => legIK(leg, ...this.foot(leg)) ?? [NaN, NaN, NaN]);
  }
}

// --- emotes: time to [body, legs]. body: up, right, forward in mm, then yaw, pitch, roll in deg.
// legs: {leg: [share, coxa, femur, tibia]}, how far the leg goes from standing towards these angles in deg.

const smooth = x => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };
const hold = (t, a, b, ramp = 0.5) => smooth((t - a) / ramp) * smooth((b - t) / ramp);
const wave = (t, period, shift = 0) => sin(2 * PI * (t / period - shift));
const bump = (t, period, shift = 0) => (1 - cos(2 * PI * (t / period - shift))) / 2;
const BEAT = 0.5, CLOCKWISE = ['rf', 'rm', 'rr', 'lr', 'lm', 'lf'];

function hello(t) {
  const k = hold(t, 0, 4), up = hold(t, .3, 3.7, .6);
  return [[4 * k, -8 * k, -8 * k, 6 * k, 5 * k, -4 * k], { rf: [up, 20 * wave(t, .7), 65, 25 + 15 * wave(t, .7, .25)] }];
}
function bow(t) { const k = hold(t, 0, 3, .9); return [[-2 * k, 0, 0, 0, -13 * k, 0], {}]; }
function threat(t) {
  const k = hold(t, 0, 4.4, .6), up = hold(t, .5, 3.9, .5), s = hold(t, 1.1, 3.4, .3);
  return [[4 * k, 0, -20 * k, 4 * s * wave(t, .8), 9 * k, 0],
    { rf: [up, 12 * s * wave(t, .4), 70, 10 + 15 * s * wave(t, .4)], lf: [up, 12 * s * wave(t, .4), 70, 10 - 15 * s * wave(t, .4)] }];
}
function ripple(t) {
  const legs = {};
  [...CLOCKWISE, ...CLOCKWISE, ...CLOCKWISE].forEach((leg, i) => {
    const w = hold(t, .3 + .28 * i, .8 + .28 * i, .25); if (w) legs[leg] = [w, 0, 65, -20];
  });
  const k = hold(t, 0, 6), a = 2 * PI * (t - .55) / (6 * .28);
  return [[0, 5 * k * -sin(a + PI / 6), 5 * k * -cos(a + PI / 6), 0, 0, 0], legs];
}
function hula(t) {
  const k = hold(t, 0, 5, .7), c = cos(2 * PI * t / 1.2), s = sin(2 * PI * t / 1.2);
  return [[3 * k, 13 * k * c, 13 * k * s, 0, 5 * k * s, 5 * k * c], {}];
}
function twist(t) {
  const k = hold(t, 0, 4);
  return [[-8 * k * bump(t, BEAT), 0, 0, 14 * k * wave(t, 2 * BEAT), 0, 5 * k * wave(t, 2 * BEAT, .25)], {}];
}
function stomp(t) {
  const k = hold(t, 0, 4), [a, b] = [1, -1].map(s => max(0, s * wave(t, 2 * BEAT)) ** 2 * k), legs = {};
  for (const l of TRIPOD_A) legs[l] = [.45 * a, 0, 65, -20];
  for (const l of TRIPOD_B) legs[l] = [.45 * b, 0, 65, -20];
  return [[3 * k, 0, 0, 0, 0, 0], legs];
}
function drum(t) {
  const k = hold(t, 0, 4), legs = {};
  for (const [leg, s] of [['rf', 1], ['lf', -1]]) legs[leg] = [.6 * k * max(0, s * wave(t, 2 * BEAT)) ** 2, 0, 65, 10];
  return [[0, -5 * k * wave(t, 2 * BEAT), -14 * k, 0, -4 * k * bump(t, BEAT), 0], legs];
}
const ROUTINE = [[twist, 4], [stomp, 4], [hula, 5], [drum, 4], [ripple, 6], [twist, 4], [threat, 4.4], [bow, 3]];
function dance(t) {
  for (const [move, length] of ROUTINE) { if (t < length) return move(t); t -= length; }
  return [[0, 0, 0, 0, 0, 0], {}];
}
export const EMOTES = { hello: [hello, 4], dance: [dance, ROUTINE.reduce((n, [, s]) => n + s, 0)], threat: [threat, 4.4] };

/** Body to level frame, row major: roll about +Y, then pitch about +X, then yaw about +Z. */
export function rotation(yaw, pitch, roll) {
  const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll);
  return [cy * cr - sy * sp * sr, -sy * cp, cy * sr + sy * sp * cr,
    sy * cr + cy * sp * sr, cy * cp, sy * sr - cy * sp * cr,
    -cp * sr, sp, cp * cr];
}

/** 18 joint angles for one moment of an emote. */
export function emoteJoints(gait, [body, legs]) {
  const [up, right, forward, ...angles] = body, R = rotation(...angles.map(rad));
  return LEGS.flatMap(leg => {
    const [x, y, z] = gait.neutral(leg), p = [x - right / 1e3, y - forward / 1e3, z - up / 1e3];
    const q = legIK(leg, ...[0, 1, 2].map(i => R[i] * p[0] + R[3 + i] * p[1] + R[6 + i] * p[2])) ?? [NaN, NaN, NaN];
    const [share, ...goal] = legs[leg] ?? [0, 0, 0, 0];
    return q.map((a, i) => a + share * (rad(goal[i]) - a));
  });
}
