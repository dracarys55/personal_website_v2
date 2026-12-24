import React, { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import dragonArt from '../assets/dragonTiger/dragon.webp';
import tigerArt from '../assets/dragonTiger/tiger.webp';
import dragonBtn from '../assets/dragonTiger/dragon_bet_btn.webp';
import tigerBtn from '../assets/dragonTiger/tiger_bet_btn.webp';
import dragonOff from '../assets/dragonTiger/dragon_bet_btn_disabled.webp';
import tigerOff from '../assets/dragonTiger/tiger_bet_btn_disabled.webp';
import Card from './Card.jsx';
import Timeline from './Timeline.jsx';
import { STAKES, deal, faceOf, initial, reducer, settle } from './engine.js';

const SPEED = { normal: 500, slow: 2000 };
const FLIP = 600;
const GRACE = 250;

export default function Demo({ copy, language }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [speed, setSpeed] = useState('normal');
  const [frozen, setFrozen] = useState(false);
  const startedAt = useRef(0);
  const confirm = useRef(null);
  const { phase, stake, side, reply, faces, balance } = state;
  const at = () => performance.now() - startedAt.current;
  const busy = ['requesting', 'dragon', 'tiger'].includes(phase);
  const number = (n) => n.toLocaleString(language);

  // Focus follows the dialog in and returns to the table when it closes.
  const felt = useRef(null);
  const wasAsking = useRef(false);
  useLayoutEffect(() => {
    if (phase === 'asking') confirm.current.focus({ preventScroll: true });
    else if (wasAsking.current) felt.current.focus({ preventScroll: true });
    wasAsking.current = phase === 'asking';
  }, [phase]);

  // The pretend server: it settles the whole round in one reply, as the real one did.
  useEffect(() => {
    if (phase !== 'requesting') return undefined;
    const timer = setTimeout(() => {
      const cards = deal();
      dispatch({ type: 'reply', at: at(), reply: { ...cards, ...settle({ ...cards, side, stake }) } });
    }, SPEED[speed]);
    return () => clearTimeout(timer);
  }, [phase]);

  // The flip reports its own end. If it never does, this timer moves the round on.
  useEffect(() => {
    if (phase !== 'dragon' && phase !== 'tiger') return undefined;
    const timer = setTimeout(() => dispatch({ type: `${phase}Done`, by: 'timer', at: at() }), FLIP + GRACE);
    return () => clearTimeout(timer);
  }, [phase]);

  const send = () => { startedAt.current = performance.now(); dispatch({ type: 'send' }); };
  const flipped = (card) => () => dispatch({ type: `${card}Done`, by: 'animation', at: at() });
  const dragonOpen = ['dragon', 'tiger', 'settled'].includes(phase);
  const tigerOpen = ['tiger', 'settled'].includes(phase);
  const canBet = stake && stake <= balance && !busy;
  const cardLabel = (open, card) => (open && card != null ? faceOf(card) : copy.faceDown);

  const status = phase === 'settled'
    ? `${copy.winner[reply.winner]} ${copy.outcome[reply.outcome]}${reply.points ? ` +${number(reply.points)}` : ''}`
    : copy.status[phase === 'idle' && stake ? 'ready' : phase];

  return <div className="demo">
    <div className="table">
      <div className="felt" ref={felt} tabIndex={-1} role="group" aria-label={copy.table}>
        <div className="chips" role="group" aria-label={copy.stake}>
          {STAKES.map((amount) => <button key={amount} type="button" aria-pressed={stake === amount} disabled={busy || phase === 'asking' || amount > balance} onClick={() => dispatch({ type: 'stake', stake: amount })}>{number(amount)}</button>)}
        </div>
        <div className="sides">
          {[['dragon', dragonBtn, dragonOff], ['tiger', tigerBtn, tigerOff]].map(([who, on, off]) => <button key={who} type="button" disabled={!canBet || phase === 'asking'} onClick={() => dispatch({ type: 'ask', side: who })} aria-label={copy.bet[who]}><img src={canBet ? on : off} alt="" /></button>)}
        </div>
        <div className="cards">
          <img src={dragonArt} alt="" />
          <Card card={faces.dragon} open={dragonOpen} frozen={frozen} onDone={flipped('dragon')} label={cardLabel(dragonOpen, faces.dragon)} />
          <Card card={faces.tiger} open={tigerOpen} frozen={frozen} onDone={flipped('tiger')} label={cardLabel(tigerOpen, faces.tiger)} />
          <img src={tigerArt} alt="" />
        </div>
        <p className="status" aria-live="polite" aria-atomic="true">{status}</p>
        {phase === 'asking' && <div className="ask" role="dialog" aria-label={copy.confirm(number(stake), copy.side[side])} onKeyDown={(event) => event.key === 'Escape' && dispatch({ type: 'cancel' })}>
          <p>{copy.confirm(number(stake), copy.side[side])}</p>
          <div><button type="button" onClick={() => dispatch({ type: 'cancel' })}>{copy.cancel}</button><button type="button" ref={confirm} onClick={send}>{copy.ok}</button></div>
        </div>}
      </div>
      <p className="purse"><span>{copy.balance} <b>{number(balance)}</b></span><span>{copy.points} <b>{number(state.points)}</b></span>{balance < STAKES[0] && <button type="button" onClick={() => dispatch({ type: 'refill' })}>{copy.refill}</button>}</p>
    </div>

    <div className="behind">
      <h3>{copy.behind}</h3>
      <Timeline copy={copy} state={state} startedAt={startedAt} />
      <div className="reply">
        <p>{copy.replyLabel}</p>
        <code>{reply ? `{ dragon: ${reply.dragon}, tiger: ${reply.tiger}, outcome: "${reply.outcome}" }` : copy.replyEmpty}</code>
      </div>
      <div className="knobs">
        <div role="group" aria-label={copy.network}>
          <span>{copy.network}</span>
          {Object.keys(SPEED).map((key) => <button key={key} type="button" aria-pressed={speed === key} disabled={busy} onClick={() => setSpeed(key)}>{copy.speed[key]}</button>)}
        </div>
        <label><input type="checkbox" checked={frozen} disabled={busy} onChange={(event) => setFrozen(event.target.checked)} />{copy.freeze}</label>
        {phase === 'settled' && <p className="closed">{copy.closedBy[state.closedBy]}</p>}
      </div>
    </div>
  </div>;
}
