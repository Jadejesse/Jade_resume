import { useCallback, useEffect, useRef, useState } from 'react';
import { scrollToHash } from '../utils/scrollToHash.js';
import { currentSection, nextHeader } from '../utils/sectionTracking.js';

// Keep geometry out of the scroll path. In particular, opening a role changes
// all subsequent offsets, even when the viewport size stays the same.
export function useResumeNavigation(hash, adaptive) {
  const columns = useRef(null);
  const activity = useRef(0);
  const destination = useRef(null);
  const [active, setActive] = useState(hash || '#about');
  const [small, setSmall] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const jump = useCallback(target => {
    setSmall(false);
    scrollToHash(target);
    destination.current = { target, y: window.scrollY };
    setActive(target);
  }, []);

  useEffect(() => {
    const root = columns.current;
    const sections = Array.from(root.querySelectorAll('section[id]'));
    const entrance = document.querySelector('.resume > .loading-screen');
    const mobile = window.matchMedia('(max-width: 599px)');
    let offsets, limit, threshold, anchorGap;
    let lastY = window.scrollY, travelled = 0, frame = 0, timer, inMotion = false;
    function update() {
      frame = 0;
      const y = Math.min(limit, Math.max(0, window.scrollY));
      const delta = y - lastY;
      lastY = y;
      const anchored = destination.current;
      // The loader releases the scrollbar after fonts have settled. Its
      // final anchor correction must not be interpreted as a downward swipe.
      if (anchored && entrance?.isConnected) {
        travelled = 0;
        setSmall(false);
        return;
      }
      if (anchored && (Math.abs(anchored.y - y) <= 2 ||
          (mobile.matches && Math.abs(offsets.find(s => s.hash === anchored.target)?.top - y - anchorGap) <= 2))) {
        anchored.y = y;
        travelled = 0;
        setActive(anchored.target);
        return;
      }
      destination.current = null;
      setActive(currentSection(offsets, y, limit, threshold));
      if (!mobile.matches || y < 65) {
        setSmall(false);
        travelled = 0;
      } else if (delta) {
        travelled = Math.sign(delta) === Math.sign(travelled) ? travelled + delta : delta;
        const mode = nextHeader(y, travelled);
        if (mode !== null) {
          setSmall(mode);
          travelled = 0;
        }
      }
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    function measure() {
      const origin = root.getBoundingClientRect().top + window.scrollY;
      offsets = sections.map(section => ({hash: '#' + section.id, top: origin + section.offsetTop}));
      anchorGap = parseFloat(window.getComputedStyle(sections[0]).scrollMarginTop);
      limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      threshold = Math.max(mobile.matches ? 172 : 143, window.innerHeight * .24);
      schedule();
    }
    function onScroll() {
      schedule();
      if (!adaptive) return;
      activity.current = performance.now() + 160;
      if (!inMotion) {
        inMotion = true;
        setScrolling(true);
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { inMotion = false; setScrolling(false); }, 175);
    }
    setScrolling(false);
    measure();
    const observer = window.ResizeObserver && new window.ResizeObserver(measure);
    observer?.observe(root);
    observer?.observe(root.parentElement);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      observer?.disconnect();
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [adaptive]);

  useEffect(() => {
    if (!hash) return;
    const frame = window.requestAnimationFrame(() => jump(hash));
    return () => window.cancelAnimationFrame(frame);
  }, [hash, jump]);

  return { columns, active, small, expand: () => setSmall(false), jump, activity, scrolling };
}
