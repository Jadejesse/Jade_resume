// Smooth-scrolls a hash target (e.g. "#skills") into view after the Resume loader.
// Works because Resume.jsx sets html overflow:hidden, which makes <body> the real
// scroll container (otherwise the legacy height:100% pinning traps the page and
// scrollIntoView can't move it).
export function scrollToHash(hash) {
  if (!hash || hash === '#') return;

  let target;
  try {
    target = document.querySelector(hash);
  } catch {
    return; // not a valid selector
  }
  if (!target) return;

  // Resume makes <body> the scroll container. scrollIntoView is inconsistent
  // for subsequent HashRouter-only navigations in that setup, so set the body
  // position explicitly using the target's document-relative top.
  const top = Math.max(0, target.getBoundingClientRect().top + document.body.scrollTop - 32);
  document.body.scrollTop = top;
}
