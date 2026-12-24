export function wearSkin({ ground, ink }) {
  const root = document.documentElement;
  root.style.setProperty('--ground', ground);
  root.style.setProperty('--ink', ink);
  root.style.background = ''; // index.html paints this until the stylesheet is here.
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', ground);
}
