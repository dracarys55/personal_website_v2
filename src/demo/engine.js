// Rules only: no React, no timers. Cards are 0-51, four suits per value, ace low.
export const STAKES = [288, 1688, 8888, 16888];
export const START = 50000;

export const valueOf = (card) => Math.floor(card / 4) + 1;
export const suitOf = (card) => ['spades', 'clubs', 'diamonds', 'hearts'][card % 4];
export const faceOf = (card) => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }[valueOf(card)] || String(valueOf(card)));

export function deal(random = Math.random) {
  const dragon = Math.floor(random() * 52);
  const rest = Math.floor(random() * 51);
  return { dragon, tiger: rest >= dragon ? rest + 1 : rest };
}

export function settle({ dragon, tiger, side, stake }) {
  const gap = valueOf(dragon) - valueOf(tiger);
  const winner = gap === 0 ? 'tie' : gap > 0 ? 'dragon' : 'tiger';
  const outcome = winner === 'tie' ? 'tie' : winner === side ? 'win' : 'lose';
  return { winner, outcome, points: { win: stake * 1.5, tie: stake, lose: 0 }[outcome] };
}

export const initial = { phase: 'idle', stake: null, side: null, balance: START, points: 0, reply: null, faces: {}, marks: {}, closedBy: null };

// What each phase accepts. Anything else is ignored, so a double tap cannot bet twice.
const ALLOWED = {
  stake: ['idle', 'settled'], ask: ['idle', 'settled'], cancel: ['asking'], send: ['asking'], reply: ['requesting'],
  dragonDone: ['dragon'], tigerDone: ['tiger'], refill: ['idle', 'settled'],
};

export function reducer(state, action) {
  if (!(ALLOWED[action.type] || []).includes(state.phase)) return state;
  switch (action.type) {
    case 'stake': return { ...state, stake: action.stake };
    case 'ask': return { ...state, phase: 'asking', side: action.side };
    case 'cancel': return { ...state, phase: 'idle', side: null };
    case 'send': return { ...state, phase: 'requesting', reply: null, marks: { sent: 0 }, closedBy: null };
    case 'reply': return { ...state, phase: 'dragon', reply: action.reply, faces: action.reply, balance: state.balance - state.stake, marks: { ...state.marks, reply: action.at } };
    case 'dragonDone': return { ...state, phase: 'tiger', closedBy: action.by, marks: { ...state.marks, dragon: action.at } };
    case 'tigerDone': return { ...state, phase: 'settled', closedBy: action.by, points: state.points + state.reply.points, marks: { ...state.marks, tiger: action.at } };
    case 'refill': return { ...state, balance: START };
    default: return state;
  }
}
