export function scrollToHash(hash) {
  if (!hash || hash==='#') return;
  document.getElementById(hash.slice(1))?.scrollIntoView({block:'start',behavior:'instant'});
}
