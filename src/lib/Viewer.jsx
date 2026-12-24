import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Arrow, Back, Close } from './icons.jsx';

const slot = 'min(67vh, 100vw)';

// The page and the viewer ask for the same file, so opening a picture never waits for a download.
export const Picture = ({ src, set, ...rest }) => <img src={src} srcSet={set} sizes={set && slot} {...rest} />;

const fetched = new Set();
export const preload = ({ src, set }) => {
  if (fetched.has(src)) return;
  fetched.add(src);
  const next = new Image();
  if (set) { next.sizes = slot; next.srcset = set; }
  next.src = src;
};

export function useArrowKeys(active, step) {
  const latest = useRef(step);
  latest.current = step;
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (event) => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!by || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return; // Alt/Cmd + arrow is browser history.
      event.preventDefault();
      latest.current(by);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);
}

export const wrap = (at, by, length) => (at + by + length) % length;

// Full-screen pictures in a native modal dialog: arrows or a swipe to move, Escape or a click to leave.
export default function Viewer({ copy, pictures, at, setAt, onClose, name }) {
  const dialog = useRef(null);
  const touch = useRef(null);
  const [way, setWay] = useState('');
  const step = (by) => { setWay(by > 0 ? 'from-right' : 'from-left'); setAt(wrap(at, by, pictures.length)); };
  useArrowKeys(true, step);

  useLayoutEffect(() => {
    const el = dialog.current;
    el.showModal();
    el.focus(); // Not the Close button, or the first arrow key would draw a focus ring on it.
    return () => el.close(); // Closing hands focus back to the picture that opened it.
  }, []);

  useEffect(() => {
    pictures.forEach(preload);
  }, []);

  const onTouchStart = ({ touches }) => { touch.current = touches.length === 1 ? [touches[0].clientX, touches[0].clientY] : null; };
  const onTouchEnd = ({ changedTouches }) => {
    if (!touch.current || window.visualViewport?.scale > 1.01) return; // A pinch or a pan while zoomed in is not a swipe.
    const x = changedTouches[0].clientX - touch.current[0];
    const y = changedTouches[0].clientY - touch.current[1];
    if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 1.5) step(x < 0 ? 1 : -1);
  };

  const { src, set, width, height, caption, note } = pictures[at];
  return <dialog className="viewer" ref={dialog} tabIndex={-1} aria-label={copy.pictures} onClose={onClose} onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (!event.target.closest('button')) onClose(); }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
    <p className="viewer-count">{at + 1} / {pictures.length}</p>
    <button type="button" className="viewer-close" onClick={onClose}>{copy.close}<Close /></button>
    <button type="button" className="viewer-back" onClick={() => step(-1)} aria-label={copy.before}><Back /></button>
    <Picture key={src} className={way} src={src} set={set} width={width} height={height} alt={caption} style={{ '--ratio': width / height, viewTransitionName: name }} />
    <button type="button" className="viewer-next" onClick={() => step(1)} aria-label={copy.after}><Arrow /></button>
    <p className="viewer-caption" aria-live="polite">{caption}{note && <span>{note}</span>}</p>
  </dialog>;
}
