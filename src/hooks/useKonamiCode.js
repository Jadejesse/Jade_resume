import { useEffect, useState } from 'react';
import { sounds } from '../utils/sounds.js';

const sequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

export function useKonamiCode() {
  const [progress, setProgress] = useState(0);
  const [activations, setActivations] = useState(0);
  useEffect(() => {
    let matched = 0, stopCue;
    function handleKeyDown(event) {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      matched = key === sequence[matched] ? matched + 1 : key === sequence[0] ? 1 : 0;
      setProgress(matched);
      // Each correct key gets the same mahjong tile click as an avatar tap.
      if (matched && !event.repeat) sounds.playTile();
      if (matched === sequence.length) {
        matched = 0;
        stopCue?.();
        stopCue = sounds.playKonami();
        setActivations(count => count + 1);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      stopCue?.();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  return { progress, total: sequence.length, activations };
}
