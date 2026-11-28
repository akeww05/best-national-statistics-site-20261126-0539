// Main — boot the NusaStat site: render the current hash route,
// re-render whenever the hash changes.
(function bootNusaStat() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  window.addEventListener('hashchange', renderPage);
  // Re-rendering on pageshow covers back/forward restores from cache.
  window.addEventListener('pageshow', renderPage);
  document.addEventListener('DOMContentLoaded', renderPage);
  if (document.readyState !== 'loading') renderPage();
})();
