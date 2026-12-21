import { useEffect, useState } from 'react';
import { chooseQuality } from '../config/effects.config.js';

const reduced = '(prefers-reduced-motion: reduce)';
const compact = '(max-width: 820px), (pointer: coarse)';

function readMode() {
  return chooseQuality({
    reduced: window.matchMedia(reduced).matches,
    compact: window.matchMedia(compact).matches,
    cores: navigator.hardwareConcurrency,
    saveData: navigator.connection?.saveData,
  });
}
export function useVisualQuality() {
  const [mode, setMode] = useState(readMode);
  useEffect(() => {
    const sources = [window.matchMedia(reduced), window.matchMedia(compact), navigator.connection].filter(Boolean);
    function refresh() { setMode(readMode()); }
    sources.forEach(source => source.addEventListener?.('change', refresh));
    return () => sources.forEach(source => source.removeEventListener?.('change', refresh));
  }, []);
  return mode;
}
