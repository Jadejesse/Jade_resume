import { useEffect, useRef, useState } from 'react';
import { sounds } from '../utils/sounds.js';

export function useAvatarEasterEgg() {
  const dialog = useRef(null);
  const taps = useRef(0);
  const stopCue = useRef(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  function activate() {
    if (active) return;
    taps.current++;
    if (taps.current === 1) sounds.prepareAvatar();
    if (taps.current < 10) return;
    taps.current = 0;
    setActive(true);
    stopCue.current = sounds.playAvatar();
  }

  function close() {
    setActive(false);
  }

  useEffect(() => {
    if (!active) return;
    const popup = dialog.current;
    popup.showModal();
    const limit = window.setTimeout(() => stopCue.current?.(), 5000);
    return () => {
      window.clearTimeout(limit);
      stopCue.current?.();
      stopCue.current = null;
      popup.close();
    };
  }, [active]);

  useEffect(() => {
    // Give slow devices the full five seconds after the image is ready.
    if (!active || !ready) return;
    const timer = window.setTimeout(close, 5000);
    return () => window.clearTimeout(timer);
  }, [active, ready]);

  return { dialog, active, ready, setReady, activate, close };
}
