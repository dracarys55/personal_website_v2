import React from 'react';
import { Link } from 'react-router-dom';
import { events } from '../data/events.js';
import { Arrow, Back } from './icons.jsx';

export default function Steps({ copy, language, event, go }) {
  const at = events.indexOf(event);
  const next = events[(at + 1) % events.length];
  return <nav className="steps" aria-label={copy.all}>
    <Link to="/" onClick={go('/')}><Back />{copy.all}</Link>
    <span>{at + 1} / {events.length}</span>
    <Link to={next.path} onClick={go(next.path)} aria-label={`${copy.next}: ${next.name[language]}`}>{copy.next}<Arrow /></Link>
  </nav>;
}
