export function wearSkin({ ground, ink }) {
  const root = document.documentElement;
  root.style.setProperty('--ground', ground);
  root.style.setProperty('--ink', ink);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', ground);
}
