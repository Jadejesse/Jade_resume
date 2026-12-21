import { useEffect, useState } from 'react';
import { useKonamiCode } from '../../hooks/useKonamiCode.js';

const SYMBOLS = ['↑', '↑', '↓', '↓', '←', '→', '←', '→', 'B', 'A'];

export default function KonamiEasterEgg({ motion }) {
  const { progress, total, activations } = useKonamiCode();
  const [showHint, setShowHint] = useState(false);
  useEffect(() => {
    setShowHint(progress > 0);
    if (!progress) return;
    const timer = window.setTimeout(() => setShowHint(false), progress === total ? 3200 : 2000);
    return () => window.clearTimeout(timer);
  }, [progress, total]);
  return <>
    {motion && activations > 0 && <div className="konami-fx" aria-hidden="true" />}
    {showHint && <div className="konami-progress" role="status">
      {progress === total
        ? (motion ? '🌈 Rainbow mode activated!' : '🎮 Konami code unlocked!')
        : `🎮 ${progress}/${total} - ${SYMBOLS.slice(0, progress).join(' ')}`}
    </div>}
  </>;
}
