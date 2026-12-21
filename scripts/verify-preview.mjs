import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { experience } from '../src/data/experience.js';
import { profile } from '../src/data/profile.js';
import { projects } from '../src/data/projects.js';

const checksum = path => createHash('sha256').update(readFileSync(path)).digest('hex');
assert.equal(checksum('src/components/effects/LoadingScreen.jsx'),'7097d9315112c671ea110b3924e2547b5019a4a5196dad5a930ec843184258f1');
assert.equal(experience[0].role,profile.role);
assert.equal(experience[0].location,profile.location);
assert.deepEqual(experience.map(r=>r.highlights.length),[5,8,4,2]);
assert.deepEqual(experience.slice(0,2).map(r=>r.period),['Dec 2026 - Present','Jan 2026 - Dec 2026']);
assert.ok(projects.every(p=>p.repo&&p.name&&p.summary));
assert.equal(readFileSync('public/Jade-Chen-CV.pdf').subarray(0,5).toString(),'%PDF-');
console.log('Résumé content, loading screen and PDF checks passed.');

const { chooseQuality, effects, sectionColors } = await import('../src/config/effects.config.js');
const desktop = { compact:false, cores:8, reduced:false, saveData:false };
assert.equal(chooseQuality(desktop), 'full');
assert.equal(chooseQuality({ ...desktop, compact:true }), 'light');
assert.equal(chooseQuality({ ...desktop, cores:4 }), 'light');
assert.equal(chooseQuality({...desktop, saveData:true}), 'light');
assert.equal(chooseQuality({...desktop, reduced:true}), 'off');
assert.equal(chooseQuality({...desktop, compact:true, reduced:true}), 'off');
for (const key of ['particles','noiseLayers','trail','depth','stars']) {
  assert.equal(effects.off[key], 0);
  assert.ok(effects.light[key] < effects.full[key]);
}
assert.equal(effects.light.depth,0);
assert.equal(effects.light.particles,1000);
assert.equal(effects.full.particles,5000);
assert.equal(effects.light.noiseLayers,2);
assert.equal(effects.full.noiseLayers,4);
for (const name of ['about','experience','skills','projects','education','contact']) {
  assert.equal(sectionColors[name].length,2);
  assert.ok(sectionColors[name].every(color => /^#[0-9a-f]{6}$/i.test(color)));
}
assert.equal(profile.certificates[0].code, 'SC-900');
for (const logo of ['aws','coles']) {
  assert.equal(readFileSync('public/assets/companies/'+logo+'.png').subarray(1,4).toString(),'PNG');
}
console.log('Motion preferences, effect limits, section themes, certification and company assets passed.');
