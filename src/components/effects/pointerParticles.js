import { pointerStyle } from '../../config/effects.config.js';

// Sample the original CSS ease-out cubic Bézier once, not for each dot per frame.
const fade = Float32Array.from({length: 257}, (_, i) => {
  const x = i / 256;
  let low = 0, high = 1;
  for (let j=0; j<14; j++) {
    const t = (low + high) / 2;
    if (t*t*(1.74 - .74*t) < x) low = t;
    else high = t;
  }
  return i === 256 ? 0 : 1 - low*low*(3 - 2*low);
});

function colorFrom(colors) {
  return colors[Math.floor(Math.random()*colors.length)];
}

// Keep the original per-move dots and the slower moving sparks independent.
// A burst cannot evict the trail, and neither can grow the DOM.
export function createPointerParticles(neon, capacity) {
  const style = neon ? pointerStyle.resume : pointerStyle.home;
  const sparks = pointerStyle.sparks;
  const pool = size => Array.from({length:size}, () => ({life:0}));
  const trail = pool(capacity);
  const flares = pool(Math.min(capacity, 64));
  let nextDot = 0, nextSpark = 0;
  let lastTime = -Infinity, lastX = 0, lastY = 0;

  function spark(x, y, now, burst) {
    const p = flares[nextSpark];
    nextSpark = (nextSpark + 1) % flares.length;
    const angle = Math.random() * Math.PI * 2;
    const speed = burst ? 30 + Math.random()*70 : 15 + Math.random()*40;
    p.x = x;
    p.y = y;
    p.dx = Math.cos(angle) * speed;
    p.dy = Math.sin(angle) * speed;
    p.color = colorFrom(sparks.colors);
    p.size = burst ? 3 + Math.random()*7 : 2 + Math.random()*4;
    p.life = burst ? 400 + Math.random()*800 : 250 + Math.random()*600;
    p.start = now;
  }
  function move(event, now, narrow) {
    const {clientX:x, clientY:y} = event;
    const dot = trail[nextDot];
    nextDot = (nextDot + 1) % trail.length;
    // The original resume trail uses document space; the home trail is fixed.
    dot.size = narrow ? style.compact : style.diameter;
    dot.x = (neon ? event.pageX : x) + dot.size/2;
    dot.y = (neon ? event.pageY : y) + dot.size/2;
    dot.dx = (Math.random()-.5) * style.drift;
    dot.dy = (Math.random()-.5) * style.drift;
    dot.start = now;
    dot.life = pointerStyle.duration;
    dot.color = colorFrom(style.colors);
    if (neon && now-lastTime > sparks.interval && Math.hypot(x-lastX,y-lastY) > sparks.distance) {
      spark(x,y,now,false);
      lastTime = now;
      lastX = x;
      lastY = y;
    }
  }
  function burst(x, y, now, touch) {
    if (!neon && !touch) return;
    const count = touch ? 6 : sparks.burst;
    for (let i=0; i<count; i++) spark(x,y,now,true);
  }
  function paint(ctx, now, scrollX, scrollY) {
    let active = false;
    for (const particles of [trail, flares]) {
      const isDot = particles === trail;
      for (const p of particles) {
        if (!p.life) continue;
        const t = Math.max(0, (now-p.start)/p.life);
        if (t >= 1) { p.life=0; continue; }
        active = true;
        const opacity = isDot ? fade[Math.floor(t*256)] : 1-t*t;
        const progress = isDot ? 1-opacity : t;
        const diameter = isDot ? p.size*opacity : p.size*(.8*opacity+.1);
        const x = p.x + p.dx*progress - (isDot && neon ? scrollX : 0);
        const y = p.y + p.dy*progress - (isDot && neon ? scrollY : 0);
        ctx.globalAlpha = opacity;
        ctx.fillStyle = p.color;
        ctx.shadowColor = isDot ? '#e9fbff' : p.color;
        ctx.shadowBlur = isDot ? style.glow*opacity : diameter*2;
        ctx.beginPath();
        ctx.arc(x,y,diameter/2,0,Math.PI*2);
        ctx.fill();
        if (!isDot || neon) {
          ctx.shadowBlur *= 2;
          ctx.globalAlpha *= .58;
          ctx.fill();
        }
      }
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    return active;
  }
  function clear() {
    for (const p of trail) p.life = 0;
    for (const p of flares) p.life = 0;
    lastTime = -Infinity;
    lastX = lastY = 0;
  }
  return {move, burst, paint, clear};
}
