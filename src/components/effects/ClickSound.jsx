import { useEffect } from 'react';
import { sounds } from '../../utils/sounds.js';

export default function ClickSound() {
  useEffect(() => {
    // All clicks, including the tenth avatar tap, keep the regular tile sound.
    document.addEventListener('click', sounds.playTile, true);
    return () => document.removeEventListener('click', sounds.playTile, true);
  }, []);
  return null;
}
