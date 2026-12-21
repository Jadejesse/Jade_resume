// Limit only the decorative WebGL scene. Scroll and pointer events keep their
// native cadence. Scale changes require sustained misses, never a single slow frame.
export function createFrameBudget(budget, screenDpr, compact) {
  const ceiling = Math.min(screenDpr || 1, budget.dpr);
  const floor = Math.min(ceiling, 0.8);
  let dpr = ceiling;
  let previous = -Infinity;
  let sampleStart = null, frames = 0, slow = 0, stable = 0;
  function reset() {
    previous = -Infinity;
    sampleStart = null;
    frames = slow = stable = 0;
  }
  function due(time, scrolling) {
    const moving = compact && scrolling;
    if (time - previous < (moving ? 64 : budget.minFrame)) return false;
    if (time - previous > 400 || moving) reset();
    previous = time;
    if (!compact || moving) return true;

    if (sampleStart === null) sampleStart = time;
    else frames++;
    const elapsed = time - sampleStart;
    if (elapsed >= 1500) {
      const rate = frames * 1000 / elapsed;
      slow = rate < 23 ? slow + 1 : 0;
      stable = rate > 28 ? stable + 1 : 0;
      if (slow >= 2 || stable >= 8) {
        dpr = slow >= 2 ? Math.max(floor, dpr - 0.25) : Math.min(ceiling, dpr + 0.125);
        slow = stable = 0;
      }
      frames = 0;
      sampleStart = time;
    }
    return true;
  }
  return { due, reset, get dpr() { return dpr; } };
}
