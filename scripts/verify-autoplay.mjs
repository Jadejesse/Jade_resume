import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { playOnOpen } from '../src/utils/playOnOpen.js';

function openPage(failures = []) {
  const page = new globalThis.EventTarget();
  const audio = new globalThis.EventTarget();
  let plays = 0;
  audio.paused = true;
  audio.play = async () => {
    plays++;
    const error = failures.shift();
    if (error) throw Object.assign(new Error(error), {name:error});
    audio.paused = false;
    audio.dispatchEvent(new globalThis.Event('playing'));
  };
  audio.pause = () => {
    audio.paused = true;
    audio.dispatchEvent(new globalThis.Event('pause'));
  };
  const cancel = playOnOpen(audio, page);
  const gesture = (name, button = false) => {
    page.closest = selector => button && selector === '.soundtrack';
    page.dispatchEvent(new globalThis.Event(name));
  };
  return {audio, count:()=>plays, gesture, cancel};
}

const allowed = openPage();
assert.equal(allowed.count(), 1);
assert.equal(allowed.audio.paused, false);
allowed.audio.pause();
allowed.gesture('click');
assert.equal(allowed.count(), 1);

for (const name of ['click','touchend','keydown']) {
  const blocked = openPage(['NotAllowedError']);
  await setImmediate();
  assert.equal(blocked.audio.paused, true);
  blocked.gesture(name);
  blocked.gesture('click');
  assert.equal(blocked.count(), 2);
  assert.equal(blocked.audio.paused, false);
  blocked.audio.pause();
  blocked.gesture('keydown');
  assert.equal(blocked.count(), 2);
}

const repeated = openPage(['NotAllowedError','NotAllowedError']);
await setImmediate();
repeated.gesture('touchend');
await setImmediate();
repeated.gesture('click');
assert.equal(repeated.count(), 3);
assert.equal(repeated.audio.paused, false);

const manual = openPage(['NotAllowedError']);
await setImmediate();
manual.gesture('touchend',true);
manual.gesture('click',true);
assert.equal(manual.count(), 1);
manual.cancel();
await manual.audio.play();
manual.audio.pause();
manual.gesture('click');
assert.equal(manual.count(), 2);
assert.equal(manual.audio.paused, true);

const broken = openPage(['NotSupportedError']);
await setImmediate();
broken.gesture('click');
assert.equal(broken.count(), 1);
console.log('Lo-fi startup, tap, click, keyboard, retry, manual control and media error checks passed.');
