import { setImmediate } from 'node:timers';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createSoundEffects } from '../src/utils/soundEffects.js';

function local(name, checksum) {
  const data = readFileSync('public/assets/audio/' + name + '.mp3');
  assert.equal(createHash('sha256').update(data).digest('hex'), checksum);
  return 'data:audio/mpeg;base64,' + data.toString('base64');
}
const tile = local('tile','1b41ec99c2791eb1d292e0f1b09355a3cf0c184db42458d34cd041e249951e4b');
const konami = local('konami','698d9f57279045824ef4fbe4c7ec7eb0438b92c75a272fe2c839fdddf226cdc6');
const tick = () => new Promise(resolve => setImmediate(resolve));
const voices = [];
let decoded = 0;
class TestContext {
  state = 'suspended';
  resume() { this.state = 'running'; }
  decodeAudioData(bytes) { decoded++; return bytes; }
  createGain() { return {gain:{},connect() {}}; }
  createBufferSource() {
    return {
      connect(gain) { this.gain = gain.gain; return gain; },
      start() { voices.push(this); },
      stop() { this.stopped = true; },
    };
  }
}
let original;
globalThis.window = {AudioContext: TestContext};
globalThis.Audio = class TestTrack extends globalThis.EventTarget {
  constructor(url) {
    super();
    assert.equal(url, 'original');
    original = this;
  }
  readyState = 0;
  play() { this.playing = true; return Promise.resolve(); }
  pause() { this.playing = false; }
};
const sound = createSoundEffects({tile,konami,avatar:'original'});
sound.prepareAvatar();
for (let i=0; i<10; i++) sound.playTile();
let close = sound.playAvatar();
await tick();
assert.equal(voices.length,11);
assert.ok(voices.slice(0,10).every(v=>v.buffer.byteLength === 8455));
assert.equal(voices.at(-1).buffer.byteLength,67200);
assert.equal(voices.at(-1).gain.value,.4);
close();
assert.ok(voices.at(-1).stopped);

// A ready original takes priority. Its failure triggers exactly one local cue.
original.readyState = 4;
original.currentTime = 2;
close = sound.playAvatar();
await tick();
assert.ok(original.playing);
assert.equal(original.currentTime,0);
assert.equal(original.volume,.4);
assert.equal(voices.length,11);
original.dispatchEvent(new globalThis.Event('error'));
original.dispatchEvent(new globalThis.Event('error'));
await tick();
assert.equal(voices.length,12);
close();
assert.ok(!original.playing && voices.at(-1).stopped);

// Dismissing the image while a decode or play request is pending stays silent.
original.play = () => Promise.reject(new Error('unavailable'));
close = sound.playAvatar();
close();
await tick();
assert.equal(voices.length,12);
original.error = true;
sound.playAvatar()();
await tick();
assert.equal(voices.length,12);
const stop = sound.playKonami();
await tick();
assert.equal(voices.length,13);
assert.equal(voices.at(-1).gain.value,.3);
assert.equal(decoded,2);
stop();
console.log('Click, original reveal, offline cue, playback recovery, cancellation and Konami passed.');
