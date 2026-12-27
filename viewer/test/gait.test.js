// Compares the port with the robot's own Python. Set TARSUS to a checkout of github.com/EnejiOhieku/Tarsus to run it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { TripodGait, EMOTES, emoteJoints } from '../src/gait.js';

const sim = process.env.TARSUS && `${process.env.TARSUS}/software/tarsus_sim`;
const python = code => JSON.parse(execFileSync('python3', ['-c', code], { cwd: sim, maxBuffer: 1e8 }));
const close = (a, b) => a.forEach((row, i) => row.forEach((x, j) => assert.ok(Math.abs(x - b[i][j]) < 1e-9, `step ${i}, joint ${j}: ${x} and ${b[i][j]}`)));

test('walking and turning match gait.py', { skip: !sim }, () => {
  const want = python(`import json
from gait import TripodGait
g = TripodGait(); print(json.dumps([g.update(.02, 0, .08 if i < 150 else 0, .6 if 100 < i < 250 else 0) for i in range(350)]))`);
  const g = new TripodGait();
  close(want.map((_, i) => g.update(.02, 0, i < 150 ? .08 : 0, i > 100 && i < 250 ? .6 : 0)), want);
});

test('emotes match emotes.py', { skip: !sim }, () => {
  const want = python(`import json, sys, types, math
class A(list):
    @property
    def T(s): return A(zip(*s))
    def __matmul__(s, v): return [sum(a * b for a, b in zip(r, v)) for r in s]
def rot(y, p, r):
    cy, sy, cp, sp, cr, sr = math.cos(y), math.sin(y), math.cos(p), math.sin(p), math.cos(r), math.sin(r)
    m = lambda a, b: [[sum(a[i][k] * b[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    return A(m(m([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]], [[1, 0, 0], [0, cp, -sp], [0, sp, cp]]), [[cr, 0, sr], [0, 1, 0], [-sr, 0, cr]]))
from gait import TripodGait, leg_ik
import emotes as e
g = TripodGait(); print(json.dumps({n: [e.joints(g, *f(i * .02), rot, leg_ik) for i in range(int(s / .02))] for n, f, s in (('hello', e.hello, 4), ('dance', e.dance, 34.4), ('threat', e.threat, 4.4))}))`);
  const g = new TripodGait();
  for (const n in want) close(want[n].map((_, i) => emoteJoints(g, EMOTES[n][0](i * .02))), want[n]);
});
