import { useEffect, useState } from 'react';
import { asset } from '../utils/asset.js';
import { playOnOpen } from '../utils/playOnOpen.js';

// One track per tab. Route changes remove the button, not the audio or playhead.
// Both builds provide the original recording locally, without a CDN dependency.
const track = new Audio();
track.loop = true;
track.volume = 0.24;
track.preload = 'auto';
track.src = asset('assets/audio/lofi.mp3');

let cancelAutoplay;
export function startLofi() {
  cancelAutoplay ??= playOnOpen(track);
}

function snapshot() {
  return {
    isPlaying: !track.paused && !track.error,
    elapsed: Math.floor(track.currentTime || 0),
    duration: Math.floor(track.duration || 0),
    unavailable: !!track.error,
  };
}
export function useLofiPlayer() {
  const [state, setState] = useState(snapshot);
  useEffect(() => {
    const sync = () => {
      const next = snapshot();
      setState(prev => Object.keys(next).every(k => prev[k] === next[k]) ? prev : next);
    };
    const events = ['play', 'playing', 'pause', 'timeupdate', 'loadedmetadata', 'error'];
    events.forEach(type => track.addEventListener(type, sync));
    sync();
    return () => events.forEach(type => track.removeEventListener(type, sync));
  }, []);
  function toggle() {
    cancelAutoplay?.();
    if (!track.paused && !track.error) return track.pause();
    if (track.error) track.load();
    // Keep play in the actual click handler for mobile browser audio policies.
    track.play().catch(error => {
      if (error.name !== 'AbortError') setState({...snapshot(), unavailable:true});
    });
  }
  return {...state, toggle};
}
