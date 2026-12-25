import { Component, memo, lazy, Suspense, useRef } from 'react';
import LightField from './LightField.jsx';
import './LightField.css';
import SkyLight from './SkyLight.jsx';
import PointerFx from './PointerFx.jsx';
import { effects } from '../../config/effects.config.js';
import { asset } from '../../utils/asset.js';
import './Atmosphere.css';

const ThreeBackground = lazy(() => import('./ThreeBackground.jsx'));

class EffectBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

// Stable positions keep the scene still across clock updates and navigation.
// Shooting stars run independently of WebGL, so they also work on managed devices.
function Stardust({ quality, home }) {
  const count = effects[quality].stars;
  return (
    <div className="stardust" aria-hidden="true">
      {Array.from({ length: count }, (_, i) =>
        <i key={i} style={{
          left: ((i * 37 + 6.8) % 100) + '%',
          top: ((i * 61 + 20.5) % 98) + '%',
          animationDelay: (-i * 1.43) + 's',
          animationDuration: (7 + i % 7) + 's',
        }} />
      )}
      {!home && quality === 'full' && <><b/><b/></>}
    </div>
  );
}

function Decorations({ quality, home = false, image = 'assets/images/1336080.webp', activity, day = false }) {
  const point = useRef({ x: 0, y: 0 });
  const layer = useRef(null);
  const wallpaper = home ? { backgroundImage: 'url(' + asset(image) + ')' } : {
    '--wall-wide': 'url(' + asset('legacy/1310224.jpeg') + ')',
    '--wall-mobile': 'url(' + asset('assets/images/sky-mobile.webp') + ')',
  };
  return (
    <>
      <div ref={layer} className={home ? 'scene' : 'sky-layer'} aria-hidden="true"
        style={wallpaper} />
      {home ? <div className="dusk" aria-hidden="true" /> : <>
        <div className="ambient-depth" aria-hidden="true" />
        <div className="ambient-dust" aria-hidden="true" />
      </>}
      {quality !== 'off' && <>
        {!home && <>
          <div className="crt" aria-hidden="true" />
          <EffectBoundary key={quality}>
            <Suspense fallback={null}>
              <ThreeBackground day={day} quality={quality} point={point} activity={activity} />
            </Suspense>
          </EffectBoundary>
        </>}
        {!home && <EffectBoundary><SkyLight day={day} quality={quality}/></EffectBoundary>}
        <LightField home={home} quality={quality}/>
        <Stardust quality={quality} home={home} />
        <EffectBoundary>
          <PointerFx neon={!home} quality={quality} point={point} layer={layer} />
        </EffectBoundary>
      </>}
    </>
  );
}

export default memo(Decorations);
