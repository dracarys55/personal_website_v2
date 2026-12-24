import { flushSync } from 'react-dom';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Runs a state or route change as one shared-element transition where the browser supports it.
export function withTransition(update) {
  if (!document.startViewTransition || calm()) { update(); return; }
  document.startViewTransition(() => flushSync(update)).ready.catch(() => {});
}
