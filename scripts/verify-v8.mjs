import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import { readFileSync } from 'node:fs';
import { currentSection, nextHeader } from '../src/utils/sectionTracking.js';
import { createFrameBudget } from '../src/components/effects/frameBudget.js';
import { effects } from '../src/config/effects.config.js';

const offsets = [500, 1220, 3080, 4100, 4800, 5050].map((top, index) =>
  ({ top, hash: ['#about','#experience','#skills','#projects','#education','#contact'][index] }));
const section = y => currentSection(offsets, y, 4650, 200);
assert.equal(section(0),'#about');
assert.equal(section(1150),'#experience');
assert.equal(section(3000),'#skills');
assert.equal(section(4010),'#projects');
assert.equal(section(4610),'#education');
assert.equal(section(4650),'#contact');
assert.equal(nextHeader(70,60),null);
assert.equal(nextHeader(210,60),true);
assert.equal(nextHeader(204,-6),null);
assert.equal(nextHeader(184,-20),false);
assert.equal(nextHeader(10,3),false);

const gpu = createFrameBudget(effects.light,3,true);
let t = 0;
function simulate(step, duration, moving) {
  const until = t + duration;
  let rendered = 0;
  while (t < until) {
    if (gpu.due(t, moving)) rendered++;
    t += step;
  }
  return rendered;
}
assert.equal(gpu.dpr,1.25);
const still = simulate(16.66,1000,false);
const scroll = simulate(16.66,1000,true);
assert.ok(still >= 29 && still <= 31);
assert.ok(scroll >= 14 && scroll <= 16);
simulate(75,5000,true);
assert.equal(gpu.dpr,1.25);
simulate(65,3600,false);
assert.equal(gpu.dpr,1);
simulate(65,3600,false);
assert.equal(gpu.dpr,.8);
simulate(16.66,14000,false);
assert.ok(gpu.dpr > .8 && gpu.dpr <= 1.25);
const desktop = createFrameBudget(effects.full,3,false);
assert.equal(desktop.dpr,2);
assert.ok(desktop.due(0,true) && desktop.due(16.6,true));
const soundtrack = readFileSync('public/assets/audio/lofi.mp3');
assert.equal(createHash('sha256').update(soundtrack).digest('hex'),
  '7e1c5715443c6fb2e4af66af3316adce4638f2f8c53680d70665aeed41d74cf5');
const mobile = readFileSync('public/assets/images/sky-mobile.webp');
assert.equal(mobile.subarray(8,12).toString(),'WEBP');
assert.ok(mobile.byteLength < readFileSync('public/legacy/1310224.jpeg').byteLength);
console.log('Section tracking, scroll hysteresis, simulated frame pacing, DPR recovery and mobile wallpaper passed.');
