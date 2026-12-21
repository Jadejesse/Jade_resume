// The optional single-file build supplies a lookup for its embedded resources.
// The normal Vite build uses the usual cacheable URLs under its deployment base.
export function asset(path) {
  if (import.meta.env.VITE_PORTABLE === 'yes') return window.jadeAssets[path];
  return import.meta.env.BASE_URL + path;
}
