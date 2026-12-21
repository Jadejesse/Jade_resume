// One attempt per document. The music button controls its own gesture, so a
// first tap on Play cannot also trigger an automatic start and a second toggle.
export function playOnOpen(media, page = document) {
  const gestures = ['click', 'touchend', 'keydown'];
  let listening = true;

  function cancel() {
    if (!listening) return;
    listening = false;
    for (const type of gestures) page.removeEventListener(type, retry, true);
    media.removeEventListener('playing', cancel);
    media.removeEventListener('pause', cancel);
  }

  async function start() {
    try {
      await media.play();
      cancel();
    } catch (error) {
      // Policy rejections leave the track ready for a user gesture. Real
      // media errors are reported by the existing player and retry button.
      if (error.name !== 'NotAllowedError') cancel();
    }
  }

  function retry(event) {
    if (!listening || !media.paused || event.repeat || event.target?.closest?.('.soundtrack')) return;
    start();
  }

  for (const type of gestures) page.addEventListener(type, retry, {capture:true, passive:true});
  media.addEventListener('playing', cancel);
  media.addEventListener('pause', cancel);
  start();
  return cancel;
}
