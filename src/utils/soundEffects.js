// A shared audio context lets fast clicks and the unlock cue play over Lo-fi.
// Each call returns a stop function, including during asynchronous decoding.
export function createSoundEffects({ tile, konami, avatar }) {
  let context;
  function sample(url) {
    const bytes = fetch(url).then(response => response.arrayBuffer()).catch(() => null);
    let decoded;

    return function play(volume) {
      let stopped = false, source, element;
      function fallback() {
        if (stopped) return;
        element = new Audio(url);
        element.volume = volume;
        element.play().catch(() => {});
      }
      try {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) fallback();
        else {
          // Resume synchronously inside the click or key gesture.
          context ??= new Context({latencyHint: 'interactive'});
          const running = context.state === 'running' ? undefined : context.resume();
          decoded ??= bytes.then(data => context.decodeAudioData(data));
          Promise.all([running, decoded]).then(([, buffer]) => {
            if (stopped) return;
            source = context.createBufferSource();
            const gain = context.createGain();
            source.buffer = buffer;
            gain.gain.value = volume;
            source.connect(gain).connect(context.destination);
            source.start();
          }).catch(fallback);
        }
      } catch {
        fallback();
      }
      return () => {
        if (stopped) return;
        stopped = true;
        source?.stop();
        element?.pause();
      };
    };
  }

  const click = sample(tile);
  const unlock = sample(konami);
  let theme;

  function prepareAvatar() {
    if (theme && !theme.error) return;
    // Start on the first avatar tap. A dead CDN must never delay the overlay.
    theme = new Audio(avatar);
    theme.preload = 'auto';
    theme.volume = .4;
  }

  function playAvatar() {
    const audio = theme;
    if (!audio || audio.error || audio.readyState < 2) return unlock(.4);
    let stopped = false, stopBackup;
    function recover() {
      if (stopped || stopBackup) return;
      audio.pause();
      stopBackup = unlock(.4);
    }
    audio.addEventListener('error', recover);
    try {
      audio.currentTime = 0;
      audio.play().catch(recover);
    } catch {
      recover();
    }
    return () => {
      stopped = true;
      audio.removeEventListener('error', recover);
      audio.pause();
      stopBackup?.();
    };
  }

  return {
    playTile: () => click(.52),
    playKonami: () => unlock(.3),
    prepareAvatar,
    playAvatar,
  };
}
