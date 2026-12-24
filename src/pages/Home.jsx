import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { events } from '../data/events.js';
import FitTitle from '../lib/FitTitle.jsx';
import { Arrow, Back, Playable } from '../lib/icons.jsx';
import { land, opening } from '../lib/opening.js';
import { preload } from '../lib/Viewer.jsx';

const day = (date, language) => new Intl.DateTimeFormat(language, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(date));
const month = (date, language, year) => new Intl.DateTimeFormat(language, { month: 'short', year: year ? 'numeric' : undefined, timeZone: 'UTC' }).format(new Date(date));

const MOST = 13; // Posters on screen at once, however many events there are.
const LEAST = 3;
const ROOM = 76; // Width a waiting poster needs, gap included, before another one may join.
const isNarrow = () => window.matchMedia('(max-width: 899px)').matches;
// Set on the element, not in state: a poster arriving should not re-render the strip.
const show = (from) => { const img = from?.currentTarget || from; if (img?.complete && img.naturalWidth) img.classList.remove('waiting'); };
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export default function Home({ copy, language, active, setActive, go }) {
  const strip = useRef(null);
  const swiping = useRef(0);
  const wanted = useRef(new Set());
  const [opened, setOpened] = useState(!opening());
  const at = events.indexOf(active);
  const [size, setSize] = useState(MOST);
  const last = events.length - size;
  const [from, setFrom] = useState(() => at - Math.floor(MOST / 2));
  const start = clamp(from, 0, last);

  // Selecting an event outside the window moves the window just far enough to show it.
  const select = (i) => { setFrom(clamp(start, i - size + 1, i)); setActive(events[i]); };

  useLayoutEffect(() => {
    const el = strip.current;
    const measure = () => {
      const big = ((el.clientHeight - 30) * 2) / 3;
      setSize(clamp(1 + Math.floor((el.clientWidth - big) / ROOM), LEAST, MOST));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { setFrom(at - Math.floor(size / 2)); }, [size]);

  // Small screens swipe through the strip, so the centred poster sets the skin.
  const centre = (i, behavior = 'instant') => {
    const el = strip.current;
    const item = el.children[i];
    el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.clientWidth) / 2, behavior });
  };
  useEffect(() => {
    const el = strip.current;
    const narrow = window.matchMedia('(max-width: 899px)');
    const settle = () => { if (narrow.matches) centre(at); else el.scrollLeft = 0; };
    const onScroll = () => {
      if (!narrow.matches) return;
      cancelAnimationFrame(swiping.current);
      swiping.current = requestAnimationFrame(() => {
        const middle = el.scrollLeft + el.clientWidth / 2;
        const gap = (item) => Math.abs(item.offsetLeft + item.clientWidth / 2 - middle);
        const nearest = [...el.children].reduce((best, item, i, all) => (gap(item) < gap(all[best]) ? i : best), 0);
        setActive(events[nearest]);
      });
    };
    settle();
    el.addEventListener('scroll', onScroll, { passive: true });
    narrow.addEventListener('change', settle);
    return () => { el.removeEventListener('scroll', onScroll); narrow.removeEventListener('change', settle); cancelAnimationFrame(swiping.current); };
  }, []);

  // The first screen's posters download alone; the rest follow once those are on screen.
  useEffect(() => {
    if (opened) return;
    const items = [...strip.current.children];
    land(items.slice(at - 6, at + 7), items.filter((item) => item.querySelector('img[src]')), [copy.ready, copy.readyCount.replace('{n}', events.length)]).then(() => setOpened(true));
  }, []);
  const reach = opened ? (isNarrow() ? 6 : 20) : 0;
  events.forEach((event, i) => { if ((i >= start && i < start + size) || Math.abs(i - at) <= reach) wanted.current.add(i); });

  // Resting on an event fetches its full-size poster, so its page opens with the picture ready.
  useEffect(() => {
    if (!opened) return undefined;
    const wait = setTimeout(() => preload(active.art), 180);
    return () => clearTimeout(wait);
  }, [active, opened]);

  const step = (event) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    strip.current.children[clamp(at + move, 0, events.length - 1)].firstElementChild.focus();
  };

  // The next batch slides in under the same slot, so the big poster stays where the eye already is.
  const turn = (way) => {
    if (isNarrow()) { centre(clamp(at + way, 0, events.length - 1), 'smooth'); return; }
    const next = clamp(start + way * size, 0, last);
    setFrom(next);
    setActive(events[at + next - start]);
  };
  const button = (way, label, icon) => {
    const done = way < 0 ? start === 0 : start === last;
    const end = way < 0 ? at === 0 : at === events.length - 1;
    return <button type="button" className={`turn ${way < 0 ? 'to-earlier' : 'to-later'}${done ? ' done' : ''}${end ? ' end' : ''}`} onClick={() => turn(way)} aria-label={label}>{icon}</button>;
  };

  return <div className="home">
    <h1 className="intro">{copy.intro.replace('{n}', events.length)}</h1>
    <FitTitle className="home-title" text={active.name[language]} lang={language} />
    {button(-1, copy.earlier, <Back />)}
    <ol className="strip" ref={strip} onKeyDown={step} aria-label={copy.stripLabel} style={{ '--show': size, '--start': start }}>
      {events.map((event, i) => {
        const on = event === active;
        const seen = i >= start && i < start + size;
        const newYear = !i || events[i - 1].date.slice(0, 4) !== event.date.slice(0, 4);
        const first = i === start || !i || events[i - 1].date.slice(0, 7) !== event.date.slice(0, 7);
        return <li key={event.id} className={`${on ? 'on' : ''}${seen ? '' : ' away'}`} style={{ '--tint': on && !opened ? event.ink : event.ground, '--turn-in': `${Math.abs(i - at) * 35}ms`, '--art': on || (opened && wanted.current.has(i)) ? `url(${event.art.thumb})` : undefined }}>
          <Link className="spine" to={event.path} onClick={go(event.path)} aria-label={event.playable ? `${event.name[language]}, ${copy.playable}` : event.name[language]} tabIndex={on ? 0 : -1}
            onFocus={() => select(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && seen && setActive(event)}>
            <img src={wanted.current.has(i) ? event.poster : undefined} className="waiting" ref={show} onLoad={show} alt="" width="640" height="960" draggable="false" style={on ? { viewTransitionName: 'poster' } : undefined} />
          </Link>
          <span className="tick" aria-hidden="true">{event.playable ? <Playable /> : first && month(event.date, language, newYear || i === start)}</span>
        </li>;
      })}
    </ol>
    {button(1, copy.later, <Arrow />)}
    <div className="caption">
      <p className="caption-note"><span>{day(active.date, language)}</span>{active.note[language]}</p>
      <div className="caption-end">
        <p className="caption-credit">{copy.credit}</p>
        <Link className="go" to={active.path} onClick={go(active.path)}>{active.playable ? copy.play : copy.open}<Arrow /></Link>
      </div>
    </div>
  </div>;
}
