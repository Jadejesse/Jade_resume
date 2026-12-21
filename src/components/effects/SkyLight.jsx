import { useEffect, useRef } from 'react';
import './SkyLight.css';

// These few defocused lights also work if WebGL is disabled. Each uses a
// prepainted gradient, so the browser only animates its opacity and transform.
const highlights = [
  [5,13,'#42edf9',.94], [94,20,'#b592ff',1.15], [28,94,'#648fff',1],
  [89,76,'#53eeff',1], [1,63,'#9879ff',1.25], [67,6,'#8effff',.85],
  [20,32,'#40cbff',.86], [77,53,'#a690ff',.94], [34,72,'#3fe4ff',.78],
  [57,83,'#cca4ff',1.03], [44,20,'#9682ff',.95], [13,87,'#66dcff',.76],
];

// Paint two independent depth planes on mount and resize. Their slow movement
// is composited by CSS, so even a browser without WebGL gets the illuminated sky.
function paint(canvas, far, compact, day) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
  const w = canvas.width = Math.min(compact ? 550 : 1360, Math.round(900 * aspect));
  const h = canvas.height = Math.min(1150, Math.round(w / aspect));
  const size = Math.min(w,h);
  let seed = far ? 6067 : 7163;
  function random() {
    seed = Math.imul(1664525,seed) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  const offset = () => (random() + random() + random() - 1.5);
  const palette = day
    ? ['#10dfa6','#4aff87','#a3ff5f','#04efb5','#0bc87b','#eaff6d','#53ffe2']
    : ['#1dbfff','#3d60ff','#07faff','#ab28ff','#625aff','#ff60f6','#72fbff'];
  ctx.globalCompositeOperation = 'lighter';
  function flare(x,y,radius,color,alpha,core) {
    const g = ctx.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0, core ? '#ecffff' : color);
    if (core) g.addColorStop(.11, '#d8fbfff7');
    g.addColorStop(.22, core ? color + 'e6' : color + 'ba');
    g.addColorStop(.50,color+'54');
    g.addColorStop(1,color+'00');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  // Offset the colored clusters. Leave darker spaces between them.
  const groups = [[.018,.04,0],[.14,.18,2],[.05,.42,3],[.105,.73,4],[.01,.92,6],
    [.36,.04,4],[.58,-.02,2],[.75,.14,3],[.9,.06,0],[.994,.29,6],[.91,.49,4],
    [.975,.68,2],[.83,.865,3],[.96,.974,0],[.54,.96,4],[.28,.7,0],[.67,.46,2],
    [.03,.53,5],[.97,.4,3],[.18,.87,5],[.43,.14,2],[.75,.68,4]];
  for (const [cx,cy,base] of groups) {
    if (far) flare(cx*w,cy*h,size*.28,palette[base],.46,false);
    // Layer a handful of large, soft near lights into the cached texture.
    // The cost is paid on resize, not on each scroll or animation frame.
    if (!far) {
      const edge = cx < .16 || cx > .85;
      for (let n=0;n<(edge ? 8 : 4);n++) {
        const r = size*(.035+random()*.096);
        flare(w*(cx+.155*offset()),h*(cy+.21*offset()),r,palette[base],
          (edge ? .42 : .28) * (.49+random()*.78),true);
      }
    }
    const count = far ? 24 : (compact ? 40 : 62);
    for (let i=0;i<count;i++) {
      const x = w*(cx+offset()*.145);
      const y = h*(cy+offset()*.179);
      const color = palette[random()<.52 ? base : Math.floor(random()*palette.length)];
      const r = size*(far ? .023 + random()**2*.104 : .005 + random()**2*.078);
      flare(x,y,r,color,far ? .08 + random()*.19 : .31 + random()*.62, !far);
    }
  }
  if (!far) {
    const stars = compact ? 300 : 960;
    for(let i=0;i<stars;i++){
      const x = random()*w, y = random()*h;
      const r = .8 + random()**5 * 3;
      const color = random()<.4 ? '#eefbff' : palette[Math.floor(random()*palette.length)];
      flare(x,y,3.5*r,color,random()*.6,true);
      ctx.fillStyle = color;
      ctx.globalAlpha = .35 + random()*.64;
      ctx.fillRect(x,y,r*.82,r*.82);
    }
  }
}

export default function SkyLight({quality, day}) {
  const haze = useRef(null);
  const lights = useRef(null);
  useEffect(() => {
    const compact = quality==='light';
    function redraw() {
      paint(haze.current,true,compact,day);
      paint(lights.current,false,compact,day);
    }
    redraw();
    let timer;
    function resize() {
      window.clearTimeout(timer);
      timer = window.setTimeout(redraw,180);
    }
    window.addEventListener('resize',resize);
    return () => {
      window.removeEventListener('resize',resize);
      window.clearTimeout(timer);
    };
  },[quality,day]);
  return <div className="sky-light" aria-hidden="true">
    <canvas className="haze" ref={haze}/>
    <canvas className="bokeh" ref={lights}/>
    {highlights.slice(0,quality === 'light' ? 6 : highlights.length).map(([x,y,tint,scale],i)=>
      <span className="sky-bloom" key={x} style={{
        left:x+'%',top:y+'%',color:day ? ['#40ff93','#b1ff4c','#6effdd'][i%3] : tint,'--size':scale,
        animationDelay: -i*1.91+'s',animationDuration: (4.8 + (i*1.71)%5)+'s',
      }}/>
    )}
  </div>;
}
