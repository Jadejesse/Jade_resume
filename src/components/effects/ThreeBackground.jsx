import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createFrameBudget } from './frameBudget.js';
import { effects } from '../../config/effects.config.js';

// The full and compact scenes share a camera and shaders. The compact shader
// samples two layers of noise and keeps its own pixel-density limit.

const nebulaVertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}`;

const nebulaFragment = `
precision highp float;
uniform bool uDay;
uniform float uTime;
uniform vec2  uMouse;
varying vec2  vUv;

vec3 mod289_3(vec3 x){ return x - floor(x*(1./289.))*289.; }
vec2 mod289_2(vec2 x){ return x - floor(x*(1./289.))*289.; }
vec3 permute3(vec3 x){ return mod289_3(((x*34.)+1.)*x); }

float snoise(vec2 v) {
  const vec4 C = vec4(.211324865,.366025404,-.577350269,.024390244);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.,0.) : vec2(0.,1.);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289_2(i);
  vec3 p = permute3(permute3(i.y + vec3(0.,i1.y,1.)) + i.x + vec3(0.,i1.x,1.));
  vec3 m = max(.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.);
  m = m*m; m = m*m;
  vec3 a0 = 2.*fract(p*C.www) - 1.;
  vec3 h  = abs(a0) - .5;
  vec3 ox = floor(a0 + .5);
  a0 -= ox;
  m *= 1.79284291 - .85373472*(a0*a0 + h*h);
  vec3 g;
  g.x  = a0.x *x0.x  + h.x *x0.y;
  g.yz = a0.yz*x12.xz + h.yz*x12.yw;
  return 130.*dot(m,g);
}

void main() {
  vec2 uv = vUv;
  float t = uTime * 0.10;
  float breath = sin(uTime * 0.38) * 0.5 + 0.5;

  float n1 = snoise(uv*2.2 + vec2(t*.25, t*.18) + uMouse*.12);
  float n2 = snoise(uv*4.8 + vec2(-t*.18, t*.12));
  #ifdef LIGHT_MODE
  float n3 = n2;
  float n4 = n1;
  #else
  float n3 = snoise(uv*9.5 + vec2(t*.08, -t*.20));
  float n4 = snoise(uv*1.1 + vec2(t*.04,  t*.06));

  #endif
  float neb = (n1*.50 + n2*.25 + n3*.15 + n4*.10) * 0.5 + 0.5;

  vec3 c1 = vec3(.005, .010, .060);
  vec3 c2 = vec3(.080, .010, .280);
  vec3 c3 = vec3(.000, .160, .340);
  vec3 c4 = vec3(.050, .020, .200);

  vec3 col = mix(c1, c2, neb);
  col = mix(col, c3, (n2*.5+.5)*.65);
  col = mix(col, c4, (n4*.5+.5)*.45);

  float glow = pow(max(0., neb - .38), 2.0) * 2.8;
  col += vec3(0.0, .45, .80) * glow * (breath*.5 + .5);

  float glow2 = pow(max(0., n2*.5+.5 - .48), 1.8) * 2.0;
  col += vec3(.50, .04, .80) * glow2;

  float glow3 = pow(max(0., n3*.5+.5 - .55), 2.2) * 1.4;
  col += vec3(0.0, .70, .60) * glow3 * .4;

  float sparkle = pow(max(0., n3*.5+.5 - .78), 4.) * 8.;
  col += vec3(1., 1., 1.) * sparkle;

  vec2 ctr = uv - .5;
  float vig = 1. - dot(ctr,ctr) * 0.70;
  col *= max(0., vig);

  // Remap the original cloud structure into mint, jade and chartreuse.
  if (uDay) col = vec3(.02 + .76*col.r, .31 + .82*col.b, .18 + col.g*.68);
  gl_FragColor = vec4(col, uDay ? .29 : .46);
}`;

const particleVertex = `
uniform bool uDay;
attribute vec3  aRandom;
attribute float aSize;
uniform float uPixelRatio;
uniform float   uTime;
uniform vec2    uMouse;
varying float   vAlpha;
varying vec3    vColor;

void main() {
  vec3 p = position;
  p.y += sin(uTime*.55 + aRandom.x*6.2832 + p.x*.45) * .28
       + sin(uTime*.38 + aRandom.y*6.2832 + p.y*.35) * .20;
  p.x += cos(uTime*.32 + aRandom.z*6.2832 + p.z*.28) * .18;

  vec2  mW  = uMouse * vec2(10., 7.);
  float d   = length(p.xy - mW);
  float def = 1. - smoothstep(0., 2.8, d);
  p.xy += normalize(p.xy - mW + .001) * def * .8;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position  = projectionMatrix * mv;
  // Most stars stay fine. A much smaller number of out-of-focus lights
  // illuminate the glass, with an independent period and phase for each one.
  float pulse = .5 + .5 * sin(uTime * (.46 + .69 * aRandom.y) + 6.2832 * aRandom.z);
  float depth = clamp(5. / max(1., -mv.z), .52, 1.75);
  float diameter = clamp(aSize * 1.8 * depth, 1.5, 8.);
  float intensity = .25 + .42 * pulse;
  if (aRandom.x >= .95) {
    float edge = smoothstep(.38, .94, length(gl_Position.xy / gl_Position.w));
    #ifdef LIGHT_MODE
      diameter = (29. + 13. * aSize) * (.88 + .23 * pulse);
    #else
      diameter = (42. + 21. * aSize) * (.88 + .23 * pulse);
    #endif
    diameter *= clamp(depth, .76, 1.25);
    intensity = (.25 + .49 * pulse) * (.66 + .34 * edge);
  } else if (aRandom.x >= .70) {
    diameter = clamp(aSize * 7.5 * depth, 7., 30.) * (.93 + .14 * pulse);
    intensity = .19 + .41 * pulse;
  }
  gl_PointSize = diameter * uPixelRatio;

  vColor = mix(
    vec3(0., .85, 1.0),
    mix(vec3(.75, .10, 1.0), vec3(1., 1., 1.), aRandom.z),
    fract(aRandom.x * 19.71));

  if (uDay) vColor = mix(vec3(.03, 1., .64), vec3(.95, 1., .35), aRandom.z);
  vAlpha = intensity;
}`;

const particleFragment = `
precision highp float;
varying float vAlpha;
varying vec3  vColor;
void main() {
  vec2  uv   = gl_PointCoord - .5;
  float d    = length(uv);
  if (d > .5) discard;
  float a    = pow(1. - d*2., 1.4) * vAlpha;
  float glow = pow(1. - d*2., 3.) * 1.0;
  gl_FragColor = vec4(vColor + glow, a * 1.0);
}`;

export default function ThreeBackground({quality, point, activity, day}) {
  const mountRef = useRef(null);
  // Both materials share this uniform. A theme change leaves the renderer intact.
  const daylight = useRef({value: day});
  useEffect(() => { daylight.current.value = day; }, [day]);

  useEffect(() => {
    const canvas = mountRef.current;
    const budget = effects[quality];
    if (!canvas || !budget.particles) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let W = window.innerWidth;
    let H = window.innerHeight;

    // This layer is decorative. Unsupported or blocked WebGL must not unmount the CV.
    let renderer;
    try {
      const context = canvas.getContext('webgl2', {alpha:true,antialias:false});
      if (!context) return undefined;
      renderer = new THREE.WebGLRenderer({canvas, context, antialias:false, alpha:true});
    } catch {
      return undefined;
    }
    const compact = quality === 'light';
    const pace = createFrameBudget(budget, window.devicePixelRatio, compact);
    renderer.setPixelRatio(pace.dpr);
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 100);
    camera.position.set(0, 0, 5);

    const mouse = new THREE.Vector2(0, 0);
    // Nebula
    const nebMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: nebulaVertex,
        fragmentShader: nebulaFragment,
        defines: budget.noiseLayers === 2 ? {LIGHT_MODE: 1} : {},
        uniforms: { uDay: daylight.current, uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0, 0) } },
        transparent: true,
        depthWrite: false,
        depthTest: false,
      }),
    );
    nebMesh.frustumCulled = false;
    nebMesh.renderOrder = -10;
    scene.add(nebMesh);

    // Particle field
    const N = budget.particles;
    const pos = new Float32Array(N * 3);
    const rnd = new Float32Array(N * 3);
    const szs = new Float32Array(N);
    for (let i = 0; i < N; i += 1) {
      if (Math.random() < 0.35) {
        const side = Math.random() < 0.5 ? -1 : 1;
        pos[i * 3] = side * (5.0 + Math.random() * 5.0);
      } else {
        pos[i * 3] = (Math.random() - 0.5) * 20;
      }
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      rnd[i * 3] = Math.random();
      rnd[i * 3 + 1] = Math.random();
      rnd[i * 3 + 2] = Math.random();
      szs[i] = Math.random() * 2.5 + 0.8;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('aRandom', new THREE.BufferAttribute(rnd, 3));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(szs, 1));
    const pMat = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      defines: compact ? {LIGHT_MODE: 1} : {},
      uniforms: {
        uDay: daylight.current,
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uPixelRatio: { value: renderer.getPixelRatio() },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    let t = 0, lastRender;
    canvas.style.visibility = 'visible';
    let frameId;
    const tick = (time = 0) => {
      if (document.hidden) return;
      frameId = window.requestAnimationFrame(tick);
      if (!pace.due(time, time < activity.current)) return;
      if (pace.dpr !== renderer.getPixelRatio()) {
        renderer.setPixelRatio(pace.dpr);
        pMat.uniforms.uPixelRatio.value = pace.dpr;
      }
      if (lastRender !== undefined) t += Math.min(100, time - lastRender) / 1000;
      lastRender = time;
      const target = point.current;
      mouse.x += (target.x - mouse.x) * 0.055;
      mouse.y += (target.y - mouse.y) * 0.055;
      nebMesh.material.uniforms.uTime.value = t;
      nebMesh.material.uniforms.uMouse.value = mouse;
      pMat.uniforms.uTime.value = t;
      pMat.uniforms.uMouse.value = mouse;
      camera.position.x = Math.sin(t * 0.07) * 0.25;
      camera.position.y = Math.cos(t * 0.05) * 0.18;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    function restart(){
      lastRender = undefined;
      pace.reset();
      window.cancelAnimationFrame(frameId);
      if (!document.hidden && !renderer.getContext().isContextLost()) frameId = window.requestAnimationFrame(tick);
    }
    function lost(){
      window.cancelAnimationFrame(frameId);
      canvas.style.visibility='hidden';
    }
    function restored(){
      canvas.style.visibility='visible';
      restart();
    }
    document.addEventListener('visibilitychange',restart);
    canvas.addEventListener('webglcontextlost',lost);
    canvas.addEventListener('webglcontextrestored',restored);
    restart();

    // Mobile toolbars can emit a resize on every frame of a swipe.
    let resizeTimer;
    function resizeScene() {
      W = window.innerWidth;
      H = Math.max(1, window.innerHeight);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H, false);
      pace.reset();
    }
    function handleResize() {
      window.clearTimeout(resizeTimer);
      if (compact) resizeTimer = window.setTimeout(resizeScene, 180);
      else resizeScene();
    }
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(frameId);
      document.removeEventListener('visibilitychange',restart);
      canvas.removeEventListener('webglcontextlost',lost);
      canvas.removeEventListener('webglcontextrestored',restored);
      window.removeEventListener('resize', handleResize);
      window.clearTimeout(resizeTimer);
      nebMesh.geometry.dispose();
      nebMesh.material.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }, [quality, point, activity]);

  return <canvas ref={mountRef} className="nebula-layer" aria-hidden="true" />;
}
