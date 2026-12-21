import { useEffect, useRef, useState } from 'react';

// The observer only starts optional flourishes, never gates the content.
export function useScrollReveal(enabled) {
  const element = useRef(null);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    if (!enabled || entered || !element.current || !window.IntersectionObserver) return;
    const observer = new window.IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { rootMargin: '0px 0px -6% 0px' });
    observer.observe(element.current);
    return () => observer.disconnect();
  }, [enabled, entered]);
  return [element, enabled && entered];
}
