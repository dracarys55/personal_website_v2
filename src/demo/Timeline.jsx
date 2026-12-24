import React, { useEffect, useRef, useState } from 'react';

const SPAN = 4000;
const pct = (ms) => `${Math.min(100, (ms / SPAN) * 100)}%`;

// Every bar is drawn from timestamps the round actually produced.
export default function Timeline({ copy, state, startedAt }) {
  const [now, setNow] = useState(0);
  const frame = useRef(0);
  const running = ['requesting', 'dragon', 'tiger'].includes(state.phase);
  const { marks } = state;

  useEffect(() => {
    if (!running) return undefined;
    const tick = () => { setNow(performance.now() - startedAt.current); frame.current = requestAnimationFrame(tick); };
    tick();
    return () => cancelAnimationFrame(frame.current);
  }, [running, startedAt]);

  const live = (from, to) => {
    if (from == null) return null;
    const end = to ?? (running ? now : from);
    return { from, end: Math.max(from, end), done: to != null };
  };
  const rows = [
    ['wait', live(marks.sent, marks.reply)],
    ['hold', live(marks.reply, marks.tiger)],
    ['dragon', live(marks.reply, marks.dragon)],
    ['tiger', live(marks.dragon, marks.tiger)],
  ];

  return <div className="timeline">
    <ul>
      {rows.map(([key, bar]) => <li key={key} className={`${key} ${bar ? 'seen' : ''}`}>
        <p>{copy.rows[key]}<span>{bar?.done ? `${Math.round(bar.end - bar.from)} ms` : ''}</span></p>
        <div className="track">{bar && <i style={{ left: pct(bar.from), width: `calc(${pct(bar.end)} - ${pct(bar.from)})` }} />}</div>
      </li>)}
    </ul>
    <div className="scale" aria-hidden="true">{[0, 1, 2, 3, 4].map((s) => <span key={s}>{s}s</span>)}</div>
  </div>;
}
