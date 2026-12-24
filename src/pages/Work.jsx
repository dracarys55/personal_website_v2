import React, { useEffect, useState } from 'react';
import { events } from '../data/events.js';
import FitTitle from '../lib/FitTitle.jsx';
import Steps from '../lib/Steps.jsx';
import Viewer, { Picture, preload, useArrowKeys, wrap } from '../lib/Viewer.jsx';
import { Expand } from '../lib/icons.jsx';
import { withTransition } from '../lib/viewTransition.js';

const format = (language, options) => new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' });
const range = ({ date, end }, language) => {
  const full = { year: 'numeric', month: 'long', day: 'numeric' };
  if (date === end) return format(language, full).format(new Date(date));
  if (language === 'en') return format(language, full).formatRange(new Date(date), new Date(end));
  return `${format(language, full).format(new Date(date))}至${format(language, { month: 'long', day: 'numeric' }).format(new Date(end))}`;
};

export default function Work({ copy, language, event, go }) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  useArrowKeys(!open, (by) => setAt(wrap(at, by, event.pictures.length)));
  // The neighbours' posters are fetched while this page is being read, so Next shows its picture at once.
  useEffect(() => {
    const wait = setTimeout(() => [1, -1].forEach((by) => {
      const { art } = events[wrap(events.indexOf(event), by, events.length)];
      preload({ src: art.thumb });
      preload(art);
    }), 250);
    return () => clearTimeout(wait);
  }, [event]);
  const [lead, part, shots] = event.text[language];
  const captions = [copy.poster, ...shots];
  const facts = [
    [copy.ran, range(event, language)],
    [copy.part, part],
    [copy.team, event.team === 1 ? copy.solo : copy.many.replace('{n}', event.team)],
    [copy.art, copy.artBy],
  ];

  return <article className="work">
    <div className="work-text">
      <Steps copy={copy} language={language} event={event} go={go} />
      <FitTitle as="h1" text={event.name[language]} lang={language} />
      <p className="lead">{lead}</p>
      <dl>{facts.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}</dl>
    </div>
    <ul className="thumbs" aria-label={copy.pictures}>
      {event.pictures.map(({ thumb }, i) => <li key={thumb}>
        <button type="button" onClick={() => setAt(i)} aria-pressed={i === at} aria-label={captions[i]}><img src={thumb} alt="" width="150" height="225" /></button>
      </li>)}
    </ul>
    <figure className="work-art">
      <button type="button" className="frame" aria-label={`${copy.zoom}: ${captions[at]}`} onClick={() => withTransition(() => setOpen(true))} style={open ? undefined : { viewTransitionName: 'poster' }}>
        {event.pictures.map(({ src, set, thumb, width, height }, i) => <Picture key={src} fetchpriority={i === 0 ? 'high' : 'low'} style={{ '--low': `url(${thumb})` }} className={i === at ? 'shown' : ''} src={src} set={set} alt={i === at ? captions[i] : ''} width={width} height={height} />)}
        <Expand />
      </button>
      <figcaption aria-live="polite">{captions[at]}{at > 0 && <span>{copy.note}</span>}</figcaption>
    </figure>
    {open && <Viewer copy={copy} pictures={event.pictures.map((picture, i) => ({ ...picture, caption: captions[i], note: i > 0 && copy.note }))} at={at} setAt={setAt} onClose={() => withTransition(() => setOpen(false))} name="poster" />}
  </article>;
}
