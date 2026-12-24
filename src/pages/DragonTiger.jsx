import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import copyByLanguage from '../data/dragonTiger.js';
import Demo from '../demo/Demo.jsx';
import FitTitle from '../lib/FitTitle.jsx';
import Steps from '../lib/Steps.jsx';
import Viewer, { Picture } from '../lib/Viewer.jsx';
import { Back, Expand, Play } from '../lib/icons.jsx';
import { withTransition } from '../lib/viewTransition.js';
import round from '../assets/dragonTiger/round.mp4';
import roundPoster from '../assets/dragonTiger/round-poster.webp';
import bet from '../assets/dragonTiger/shot-bet.webp';
import confirm from '../assets/dragonTiger/shot-confirm.webp';
import result from '../assets/dragonTiger/shot-result.webp';
import tasks from '../assets/dragonTiger/shot-tasks.webp';

export default function DragonTiger({ copy: shared, language, event, go }) {
  const copy = copyByLanguage[language];
  const [at, setAt] = useState(null); // Which picture is full screen, if any.
  const pictures = [{ ...event.art, caption: shared.poster }, ...[bet, confirm, result, tasks].map((src, i) => ({ src, width: 750, height: 1624, caption: copy.shots[i], note: shared.note }))];
  const tag = (i) => (i ? `shot-${i}` : 'poster');
  const zoom = (i) => ({ type: 'button', onClick: () => withTransition(() => setAt(i)), 'aria-label': `${shared.zoom}: ${pictures[i].caption}`, style: at === null ? { viewTransitionName: tag(i) } : undefined });
  return <article className="case">
    <section className="case-hero">
      <div className="case-text">
        <Steps copy={shared} language={language} event={event} go={go} />
        <h1 aria-label={event.name[language]}>{copy.title.map((line) => <FitTitle as="span" key={line} text={line} lang={language} />)}</h1>
        <p className="lead">{copy.lead}</p>
        <dl>{copy.facts.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}</dl>
        <a className="solid" href="#play"><Play />{copy.cta}</a>
      </div>
      <button className="zoom" {...zoom(0)}><Picture className="case-poster" src={event.art.src} set={event.art.set} width="750" height="1125" alt="" /><Expand /></button>
    </section>

    <section className="play" id="play">
      <h2>{copy.playTitle}</h2>
      <p className="lead">{copy.playLead}</p>
      <Demo copy={copy.demo} language={language} />
    </section>

    {[[copy.choicesTitle, copy.choices], [copy.againTitle, copy.again]].map(([title, items]) => <section className="notes" key={title}>
      <div className="notes-lead">
        <h2>{title}</h2>
        {items === copy.choices && <figure>
          <video src={round} poster={roundPoster} controls muted playsInline preload="none" aria-label={copy.film} />
          <figcaption>{copy.film}</figcaption>
        </figure>}
      </div>
      <div>{items.map(([heading, body]) => <div className="note" key={heading}><h3>{heading}</h3><p>{body}</p></div>)}</div>
    </section>)}

    <section className="real">
      <h2>{copy.realTitle}</h2>
      <p>{copy.realNote}</p>
      <div className="shots">
        {pictures.slice(1).map(({ src, width, height }, i) => <button className="zoom" key={src} {...zoom(i + 1)}><img src={src} width={width} height={height} alt="" loading="lazy" /><Expand /></button>)}
      </div>
    </section>

    <Link className="go" to="/" onClick={go('/')}><Back />{copy.back}</Link>
    {at !== null && <Viewer copy={shared} pictures={pictures} at={at} setAt={setAt} onClose={() => withTransition(() => setAt(null))} name={tag(at)} />}
  </article>;
}
