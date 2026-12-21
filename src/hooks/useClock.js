import { useEffect, useState } from 'react';
const zone = { timeZone: 'Australia/Melbourne' };
const date = new Intl.DateTimeFormat('en-AU', { ...zone, weekday: 'short', month: 'short', day: 'numeric' });
const time = new Intl.DateTimeFormat('en-AU', { ...zone, hour: 'numeric', minute: '2-digit', hour12: true });
function now() {
  const t = new Date();
  return { date: date.format(t), time: time.format(t).toUpperCase() };
}
export function useClock() {
  const [value, setValue] = useState(now);
  useEffect(() => {
    const timer = window.setInterval(() => setValue(now()), 10000);
    return () => window.clearInterval(timer);
  }, []);
  return value;
}
