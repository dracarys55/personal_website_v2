import React from 'react';
import back from '../assets/dragonTiger/cards/back.webp';
import { faceOf, suitOf } from './engine.js';

const SUITS = {
  hearts: 'M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z',
  diamonds: 'M12 2l8 10-8 10L4 12z',
  spades: 'M12 2c7 5.500 10 8.500 10 12a4.700 4.700 0 0 1-8.500 2.700L15 22H9l1.500-5.300A4.700 4.700 0 0 1 2 14c0-3.500 3-6.500 10-12z',
  clubs: 'M12 2a4.600 4.600 0 0 1 4 6.900 4.700 4.700 0 1 1-2.700 7.800L15 22H9l1.700-5.300A4.700 4.700 0 1 1 8 8.900 4.600 4.600 0 0 1 12 2z',
};

export default function Card({ card, open, onDone, frozen, label }) {
  const suit = card == null ? null : suitOf(card);
  return <div className={`card ${open ? 'open' : ''} ${frozen ? 'frozen' : ''}`} role="img" aria-label={label}>
    <div className="card-turn" onTransitionEnd={(event) => event.propertyName === 'transform' && open && onDone?.()}>
      <img className="card-back" src={back} alt="" />
      <div className={`card-face ${suit === 'hearts' || suit === 'diamonds' ? 'red' : ''}`}>
        {suit && <><span>{faceOf(card)}</span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={SUITS[suit]} /></svg></>}
      </div>
    </div>
  </div>;
}
