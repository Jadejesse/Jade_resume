// A single performance budget for both scenes. The DOM, document content and
// the original entrance sequence never depend on the background renderer.
export const effects = {
  full: { particles: 5000, dpr: 2, minFrame: 15, noiseLayers: 4, trail: 144, depth: 9, stars: 34 },
  light: { particles: 1000, dpr: 1.25, minFrame: 32, noiseLayers: 2, trail: 64, depth: 0, stars: 12 },
  off: { particles: 0, dpr: 1, minFrame: 0, noiseLayers: 0, trail: 0, depth: 0, stars: 0 },
};
// GitHub MouseTrail, ResumeParticles and CyberpunkFx palettes and timings.
const blueDots = ['#aee9ff', '#65d6ff', '#0ea5d8', '#7dd3fc'];
export const pointerStyle = {
  duration: 1000,
  home: { diameter: 10, compact: 8, colors: [...blueDots, '#ffc0cb', '#ffb6c1'], drift: 0, glow: 15 },
  resume: { diameter: 8, compact: 6, colors: blueDots, drift: 50, glow: 12 },
  sparks: {
    colors: ['#00e5ff', '#e040fb', '#00e676', '#ffd740', '#00b8d4'],
    interval: 40, distance: 5, burst: 10,
  },
};
export const sectionColors = {
  about:      ['#59ecff','#006439'],
  experience: ['#c3aaff','#005f4b'],
  skills:     ['#62f2c0','#106229'],
  projects:   ['#ff96db','#00594a'],
  education:  ['#ffd589','#315d0b'],
  contact:    ['#83c9ff','#006040'],
};

export function chooseQuality({ reduced, saveData, compact, cores }) {
  if (reduced) return 'off';
  return compact || saveData || cores <= 4 ? 'light' : 'full';
}
