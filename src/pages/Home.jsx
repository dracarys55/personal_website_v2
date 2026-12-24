import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { events } from '../data/events.js';
import FitTitle from '../lib/FitTitle.jsx';
import { Arrow, Playable } from '../lib/icons.jsx';

const day = (date, language) => new Intl.DateTimeFormat(language, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(date));
const month = (date, language) => new Intl.DateTimeFormat(language, { month: 'short', timeZone: 'UTC' }).format(new Date(date));

export default function Home({ copy, language, active, setActive, go }) {
  const strip = useRef(null);
  const swiping = useRef(0);

  // Small screens swipe through the strip, so the centred poster sets the skin.
  useEffect(() => {
    const el = strip.current;
    const narrow = window.matchMedia('(max-width: 899px)');
    const centre = () => {
      const item = el.children[events.indexOf(active)];
      if (narrow.matches && item) el.scrollLeft = item.offsetLeft - (el.clientWidth - item.clientWidth) / 2;
    };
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
    centre();
    el.addEventListener('scroll', onScroll, { passive: true });
    narrow.addEventListener('change', centre);
    return () => { el.removeEventListener('scroll', onScroll); narrow.removeEventListener('change', centre); cancelAnimationFrame(swiping.current); };
  }, []);

  const step = (event) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const next = Math.min(events.length - 1, Math.max(0, events.indexOf(active) + move));
    strip.current.children[next].firstElementChild.focus();
  };

  return <div className="home">
    <h1 className="intro">{copy.intro}</h1>
    <FitTitle className="home-title" text={active.name[language]} lang={language} />
    <ol className="strip" ref={strip} onKeyDown={step} aria-label={copy.stripLabel}>
      {events.map((event, i) => {
        const on = event === active;
        const first = !i || events[i - 1].date.slice(0, 7) !== event.date.slice(0, 7);
        const next = events[i + 1];
        const crowded = first && !event.playable && next && next.date.slice(0, 7) !== event.date.slice(0, 7);
        const newYear = !i || events[i - 1].date.slice(0, 4) !== event.date.slice(0, 4);
        const art = <img src={event.poster} alt="" width="640" height="960" draggable="false" style={on ? { viewTransitionName: 'poster' } : undefined} />;
        const props = {
          className: 'spine', 'aria-label': event.playable ? `${event.name[language]}, ${copy.playable}` : event.name[language], tabIndex: on ? 0 : -1,
          onFocus: () => setActive(event), onPointerEnter: (e) => e.pointerType === 'mouse' && setActive(event),
        };
        return <li key={event.id} className={on ? 'on' : ''} style={{ '--art': `url(${event.poster})` }}>
          <Link to={event.path} onClick={go(event.path)} {...props}>{art}</Link>
          <span className={crowded ? 'tick crowded' : 'tick'} aria-hidden="true">{event.playable ? <Playable /> : first && (newYear ? event.date.slice(0, 4) : month(event.date, language))}</span>
        </li>;
      })}
    </ol>
    <div className="caption">
      <p className="caption-note"><span>{day(active.date, language)}</span>{active.note[language]}</p>
      <div className="caption-end">
        <p className="caption-credit">{copy.credit}</p>
        <Link className="go" to={active.path} onClick={go(active.path)}>{active.playable ? copy.play : copy.open}<Arrow /></Link>
      </div>
    </div>
  </div>;
}
