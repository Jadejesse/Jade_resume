import { strict as assert } from 'node:assert';
import { createPointerParticles } from '../src/components/effects/pointerParticles.js';
import { effects, pointerStyle } from '../src/config/effects.config.js';

const event = {clientX:120, clientY:180, pageX:120, pageY:580};
const dots = [];
const context = {
  beginPath(){},
  arc(x,y,radius){ dots.push({x,y,radius,color:this.fillStyle}); },
  fill(){},
};
function render(field, time, scrollY=400) {
  dots.length=0;
  const active = field.paint(context,time,0,scrollY);
  assert.equal(active, dots.length>0);
  return dots.slice();
}

for (const resume of [true,false]) {
  const field = createPointerParticles(resume,effects.full.trail);
  for (const compact of [true,false]) {
    field.move(event, 0, compact);
    const first = render(field,0);
    const radius = (resume ? 4 : 5) - (compact ? 1 : 0);
    assert.equal(first.length,resume ? 2 : 1);
    assert.equal(first[0].radius,radius);
    assert.equal(first[0].x,event.clientX + radius);
    assert.equal(first[0].y,event.clientY + radius);
    assert.ok((resume ? pointerStyle.resume : pointerStyle.home).colors.includes(first[0].color));
    assert.equal(render(field,0,450)[0].y,event.clientY + radius - (resume?50:0));
    const mid = render(field,500)[0];
    assert.ok(mid.radius > 0 && mid.radius < radius);
    assert.equal(render(field,1000).length,0);
    field.clear();
  }
  field.burst(80,60,0,false);
  const burst = render(field,0);
  assert.equal(burst.length,resume?10:0);
  assert.ok(burst.every(dot=>pointerStyle.sparks.colors.includes(dot.color)));
  assert.equal(render(field,1200).length,0);
  for (let i=0;i<1000;i++) field.move(event,1500,false);
  assert.equal(render(field,1500).length,effects.full.trail+(resume?1:0));
  field.clear();
  assert.equal(render(field,1501).length,0);
}
console.log('Original desktop and compact dots, scroll tracking, fade, spark throttle, burst and particle limits passed.');
