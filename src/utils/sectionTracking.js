export function currentSection(offsets, y, limit, threshold) {
  if (limit > 0 && y >= limit - 2) return offsets.at(-1).hash;
  let current = offsets[0].hash;
  for (const {hash, top} of offsets) {
    if (top > y + threshold) break;
    current = hash;
  }
  return current;
}

// Hysteresis prevents the bar from flickering on small direction changes.
export function nextHeader(y, travelled) {
  if (y < 65 || travelled <= -14) return false;
  if (y > 126 && travelled >= 32) return true;
  return null;
}
