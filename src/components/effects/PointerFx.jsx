import { useEffect, useRef } from 'react';
import { effects } from '../../config/effects.config.js';
import { createPointerParticles } from './pointerParticles.js';

export default function PointerFx({ neon, quality, point, layer }) {
  const canvas = useRef(null);
  useEffect(() => {
    const budget = effects[quality];
    const wall = layer.current;
    const node = canvas.current;
    const ctx = node.getContext('2d');
    if (!ctx || !budget.trail) return;
    const particles = createPointerParticles(neon,budget.trail);
    let frame = 0, width, height, pending = false;

    function size() {
      width = window.innerWidth;
      height = window.innerHeight;
      const scale = Math.min(window.devicePixelRatio || 1, budget.dpr, 1.5);
      node.width = Math.round(width * scale);
      node.height = Math.round(height * scale);
      ctx.setTransform(scale,0,0,scale,0,0);
    }
    function schedule() {
      if (!frame && !document.hidden) frame = window.requestAnimationFrame(draw);
    }
    function draw(now) {
      frame = 0;
      ctx.clearRect(0,0,width,height);
      if (pending && budget.depth && wall) {
        wall.style.translate = (-point.current.x * budget.depth).toFixed(2) + 'px ' +
          (point.current.y * budget.depth).toFixed(2) + 'px';
      }
      pending = false;
      if (particles.paint(ctx,now,window.scrollX,window.scrollY)) schedule();
    }
    function move(e) {
      if (e.pointerType === 'touch') return;
      if (!width) size();
      point.current.x = 2*e.clientX / width - 1;
      point.current.y = 1 - 2*e.clientY / height;
      pending = true;
      particles.move(e,performance.now(),width <= 768);
      schedule();
    }
    function down(e) {
      const touch = e.pointerType === 'touch';
      if (touch ? !e.target.closest?.('button,a,summary') : !neon) return;
      if (!width) size();
      particles.burst(e.clientX,e.clientY,performance.now(),touch);
      schedule();
    }
    function reset() {
      window.cancelAnimationFrame(frame);
      frame = 0;
      pending = false;
      point.current.x = point.current.y = 0;
      wall?.style.removeProperty('translate');
      particles.clear();
      if (width) ctx.clearRect(0,0,width,height);
    }
    // Reallocate the overlay on demand, not on every resize fired by the
    // mobile browser's expanding address bar.
    function resize() {
      if (!width) return;
      reset();
      if (quality === 'light') width = 0;
      else size();
    }
    const handlers = {resize,pointermove:move,pointerdown:down,pointercancel:reset,blur:reset};
    for (const [key,fn] of Object.entries(handlers)) window.addEventListener(key,fn,{passive:true});
    document.addEventListener('mouseleave',reset);
    document.addEventListener('visibilitychange',reset);
    return () => {
      for (const [key,fn] of Object.entries(handlers)) window.removeEventListener(key,fn);
      document.removeEventListener('mouseleave',reset);
      document.removeEventListener('visibilitychange',reset);
      reset();
    };
  },[neon,quality,point,layer]);
  return <canvas ref={canvas} aria-hidden="true" className="pointer-canvas" />;
}
