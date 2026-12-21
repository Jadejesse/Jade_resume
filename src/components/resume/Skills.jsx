import {lazy, Suspense, useEffect,useRef,useState} from 'react';
import {skills} from '../../data/skills.js';
const SkillsRadar=lazy(()=>import('./SkillsRadar.jsx'));
export default function Skills({dark,motion}){
  const [progress,setProgress]=useState(1);
  const ref=useRef(null);
  const [nearby,setNearby]=useState(false);
  useEffect(()=>{
    if(nearby) return;
    if(!window.IntersectionObserver) {setNearby(true);return;}
    const observer=new window.IntersectionObserver(([entry])=>{
      if(entry.isIntersecting) setNearby(true);
    }, {rootMargin:'480px 0px'});
    observer.observe(ref.current);
    return ()=>observer.disconnect();
  },[nearby]);
  useEffect(()=>{
    if(!motion || !window.IntersectionObserver) { setProgress(1); return; }
    let raf;
    const io=new window.IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      io.disconnect();
      const started=performance.now();
      const tick=now=>{
        const t=Math.min(1,Math.max(0,(now-started)/1050));
        setProgress(1-(1-t)**3);
        if(t<1)raf=window.requestAnimationFrame(tick)
      };
      raf=window.requestAnimationFrame(tick)
    });
    io.observe(ref.current);
    return ()=>{io.disconnect();window.cancelAnimationFrame(raf)}
  },[motion]);
  return <div className="skill-grid" ref={ref}>
    <div>{skills.map(({label,value})=><div className="skill-row" key={label}>
      <div>{label} <b aria-hidden="true">{Math.round(value*progress)}%</b></div>
      <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin="0" aria-valuemax="100">
        <i style={{transform:'scaleX('+value*progress/100+')'}}/>
      </div>
    </div>)}</div>
    <div className="radar-container">
      <div className="radar-frame">
        {nearby && <Suspense fallback={null}><SkillsRadar dark={dark} motion={motion}/></Suspense>}
      </div>
    </div>
  </div>
}
