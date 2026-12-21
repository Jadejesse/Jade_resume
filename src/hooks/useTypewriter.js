import { useEffect, useState } from 'react';

// Characters are revealed inside a reserved text block so the sidebar never jumps.
export function useTypewriter(text, enabled, speed = 72) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let index = 0;
    let timer;
    function tick() {
      setCount(++index);
      if (index < text.length) timer = window.setTimeout(tick, speed);
    }
    setCount(0);
    timer = window.setTimeout(tick, 750);
    return () => window.clearTimeout(timer);
  }, [enabled, text, speed]);
  return enabled ? text.slice(0, count) : text;
}
