import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useAvatarEasterEgg } from '../../hooks/useAvatarEasterEgg.js';
import { profile } from '../../data/profile.js';
import { asset } from '../../utils/asset.js';

export default function Avatar() {
  const { dialog, active, ready, setReady, activate, close } = useAvatarEasterEgg();
  const [prefetch, setPrefetch] = useState(false);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    let idle;
    const timer = window.setTimeout(() => {
      if (window.requestIdleCallback) {
        idle = window.requestIdleCallback(() => setPrefetch(true), {timeout: 2400});
      } else setPrefetch(true);
    }, 3300);
    return () => {
      window.clearTimeout(timer);
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, []);
  return <>
    <button type="button" className="avatar" onClick={() => { setPrefetch(true); activate(); }}
      aria-label="Activate avatar surprise" aria-haspopup="dialog">
      <img src={asset(profile.avatar)} alt="" width="94" height="94" draggable="false"/>
    </button>
    {/* First interaction takes priority over idle prefetch, even on Save-Data. */}
    <dialog ref={dialog} className="party-image-overlay" aria-label="Avatar surprise"
      onCancel={event => { event.preventDefault(); close(); }}>
      <button type="button" className="party-close" aria-label="Close avatar surprise" onClick={close}>
        <X aria-hidden="true" size={23}/>
      </button>
      {(prefetch || active) &&
        <img className="party-image" src={asset(fallback ? 'legacy/back_image.jpg' : 'assets/images/back_image.jpg')}
          alt="Jade’s hidden wallpaper" decoding="async" draggable="false"
          onLoad={() => setReady(true)}
          onError={() => fallback ? setReady(true) : setFallback(true)} />}
      {active && !ready && <span role="status">Loading artwork…</span>}
    </dialog>
  </>;
}
