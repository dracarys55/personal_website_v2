import React, { useLayoutEffect, useRef, useState } from 'react';

const NARROW = 62;
const WIDE = 125;

// Sets a line to the exact width of its box: Latin letters stretch on the font's width axis,
// CJK (fixed-width glyphs) scales instead.
export default function FitTitle({ as: Tag = 'p', text, lang: asked, max, className = '', ...rest }) {
  const lang = /[^\x00-\x7f]/.test(text) ? asked : 'en'; // Latin names keep the Latin face in every language

  const box = useRef(null);
  const probe = useRef(null);
  const [fit, setFit] = useState({ size: 96, width: 100 });
  const [shown, setShown] = useState(text);
  const moved = shown !== text;

  // Letters only stretch between names. The first name appears already fitted.
  useLayoutEffect(() => { setShown((first) => (first === text ? first : null)); }, [text]);

  useLayoutEffect(() => {
    const measure = () => {
      if (!box.current || !probe.current) return;
      const room = box.current.clientWidth;
      const limit = parseFloat(getComputedStyle(box.current).getPropertyValue('font-size'));
      const at = (width) => {
        probe.current.style.fontVariationSettings = `"wdth" ${width}, "wght" 860`;
        return probe.current.getBoundingClientRect().width / 100;
      };
      const narrow = at(NARROW);
      const wide = at(WIDE);
      const size = Math.min(limit, room / narrow);
      const need = room / size;
      const width = wide - narrow < 0.01 ? 100 : Math.min(WIDE, NARROW + ((need - narrow) / (wide - narrow)) * (WIDE - NARROW));
      setFit({ size: Math.floor(size * 10) / 10, width: Math.round(width * 10) / 10 });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box.current);
    let live = true;
    document.fonts?.ready.then(() => live && measure());
    document.fonts?.addEventListener?.('loadingdone', measure);
    return () => { live = false; observer.disconnect(); document.fonts?.removeEventListener?.('loadingdone', measure); };
  }, [text, lang, max]);

  return <Tag className={`fit ${className}`} lang={lang} ref={box} {...rest}>
    <span className={moved ? 'fit-line stretch' : 'fit-line'} style={{ fontSize: fit.size, fontVariationSettings: `"wdth" ${fit.width}, "wght" 860` }}>{text}</span>
    <span className="fit-probe" ref={probe} aria-hidden="true">{text}</span>
  </Tag>;
}
