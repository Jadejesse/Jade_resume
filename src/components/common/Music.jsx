import { Pause, Play, RotateCw } from 'lucide-react';
import { useLofiPlayer } from '../../hooks/useLofiPlayer.js';
import './Music.css';

const signal = [4,8,5,10,15,8,5,9,6,13,9,5,8,4,11,6,4];
function time(value) {
  return Math.floor(value / 60) + ':' + String(value % 60).padStart(2,'0');
}

export default function Music() {
  const { isPlaying, toggle, unavailable, elapsed, duration } = useLofiPlayer();
  const Icon = unavailable ? RotateCw : isPlaying ? Pause : Play;
  const action = unavailable ? 'Retry' : isPlaying ? 'Pause' : 'Play';
  return (
    <button type="button" className={'player soundtrack'+(isPlaying?' on':'')}
      onClick={toggle} aria-pressed={isPlaying} aria-label={action+' lo-fi music'}
      title={action+' lo-fi music'+(duration ? ' · '+time(elapsed)+' / '+time(duration) : '')}>
      <span className="vinyl" aria-hidden="true"><Icon size={12} fill={unavailable?'none':'currentColor'}/></span>
      <span className="track-info" aria-hidden="true">
        <span className="track-name">{unavailable?'Retry music':'Lo-fi Music'}</span>
        <span className="track-meter">
          <span className="audio-bars">
            {signal.map((height,i)=><i key={i} style={{height,animationDelay: (-i*.27)+'s'}}/>)}
          </span>
          <span className="playhead">{time(elapsed)}</span>
        </span>
      </span>
    </button>
  );
}
