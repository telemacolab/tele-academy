/* The working models for this guide, in chapter order. Every shop, person and number is invented. */
(() => {
const { T, B, L, O, tap } = PlayKit;
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const s1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const eur = v => v.toFixed(2);

/* ---------- 1 ---------- */
const PART = { page: ['Page', 14, 12, 84], orders: ['Orders', 14, 76, 84], stock: ['Stock', 128, 76, 78], reports: ['Reports', 232, 76, 78], store: ['Promise: get, save', 14, 138, 296], db: ['Database', 14, 196, 296] };
const USES = { direct: { page: ['orders'], orders: ['stock', 'db'], stock: ['db'], reports: ['db'] }, promise: { page: ['orders'], orders: ['stock', 'store'], stock: ['store'], reports: ['store'], db: ['store'] } };
Play('p-dp-ripple', {
  ask: 'Press a part to change what it offers. Who must be checked? Then put a promise in front of the database and press again.', h: 240,
  init: () => ({ m: 'direct', hit: '' }), fresh: ['m'],
  picks: [{ k: 'm', q: 'The parts use', o: [['direct', 'The database itself'], ['promise', 'A promise in front of it']] }],
  draw: s => { const u = USES[s.m], near = p => s.hit && (u[p] || []).includes(s.hit), far = p => s.hit && p !== s.hit && !near(p) && (u[p] || []).some(near), on = (a, b) => s.hit === b ? 'bad' : 'pale';
    const down = s.m === 'direct' ? 193 : 135, to = s.m === 'direct' ? 'db' : 'store';
    return L(56, 47, 56, 73, on('page', 'orders')) + L(100, 93, 125, 93, on('orders', 'stock')) + [['orders', 56], ['stock', 167], ['reports', 271]].map(([p, x]) => L(x, 111, x, down, on(p, to))).join('') + (s.m === 'promise' ? L(162, 194, 162, 175, on('db', 'store')) : '')
      + Object.keys(PART).filter(p => p !== 'store' || s.m === 'promise').map(p => { const [t, x, y, w] = PART[p]; return tap('hit', Object.keys(PART).indexOf(p), `Change ${t}`, B(x, y, w, 34, t, p === s.hit ? 'on' : near(p) ? 'bad' : far(p) ? 'off' : '')); }).join('')
      + (s.hit ? B(178, 11, 16, 14, '', 'bad', { r: 3 }) + T(202, 23, 'must be checked', 'soft', { a: 'start', s: 13 }) + B(178, 33, 16, 14, '', 'off', { r: 3 }) + T(202, 45, 'one step further', 'soft', { a: 'start', s: 13 }) : T(312, 24, 'an arrow means "uses"', 'soft', { a: 'end', s: 13 })); },
  say: s => { if (!s.hit) return 'Nothing has changed yet. Press the database first.'; const u = USES[s.m], n = Object.keys(u).filter(p => u[p].includes(s.hit)).length;
    if (s.hit === 'db') return s.m === 'direct' ? 'Orders, Stock and Reports all know how the data is stored, so all three must be checked. The page may feel it too.' : 'Nobody else is touched, as long as the database part still keeps the promise. Only the inside changed.';
    if (s.hit === 'store') return 'The promise itself changed, and now everybody on both sides must follow. The cost has moved here, so choose the promise with care.';
    return n ? `${n === 1 ? 'One part uses' : n + ' parts use'} this one directly. Fewer arrows in means a cheaper change.` : 'No arrow points here, so nobody else is affected. The parts at the edge are the cheap ones to change.'; },
  acts: [], taps: { hit: (s, i) => { s.hit = Object.keys(PART)[i]; } },
});

/* ---------- 2 ---------- */
const LAND = [['Norway', 'kr', 'MVA', '31.12.2026'], ['UK', '£', 'VAT', '31/12/2026']], BIT = ['Currency', 'Tax name', 'Date'];
Play('p-dp-family', {
  ask: 'Move the shop to the UK, first by hand and then with a factory. How many places can you forget?', h: 178,
  init: () => ({ m: 'hand', c: '0', p: [0, 0, 0] }), fresh: ['m'],
  picks: [{ k: 'm', q: 'Who makes the parts', o: [['hand', 'Each part by hand'], ['fac', 'One factory']] }, { k: 'c', q: 'The shop is in', o: [['0', 'Norway'], ['1', 'UK']] }],
  change: s => { if (s.m === 'fac') s.p = [+s.c, +s.c, +s.c]; },
  draw: s => { const fac = s.m === 'fac'; return B(90, 8, 140, 34, fac ? `${LAND[+s.c][0]} factory` : `Shop: ${LAND[+s.c][0]}`, fac ? 'on' : '')
      + s.p.map((v, i) => { const x = 8 + i * 104, box = B(x, 88, 96, 48, LAND[v][i + 1], v === +s.c ? '' : 'bad'); return (fac ? L(160, 44, x + 48, 84, 'on') : '') + (fac ? box : tap('flip', i, `Change ${BIT[i]}`, box)) + T(x + 48, 158, BIT[i], 'soft'); }).join(''); },
  say: s => { const w = s.p.filter(v => v !== +s.c).length, c = LAND[+s.c][0]; return s.m === 'fac' ? `The ${c} factory made all three, so they match. You changed one thing. A fourth kind of part would need a new method in both factories.`
    : w ? `${w === 1 ? 'One part does' : w + ' parts do'} not fit ${c}. The program still runs, and nothing warns you. Press each marked part to correct it.` : `All three fit ${c}. You had to know about each of them.`; },
  acts: [], taps: { flip: (s, i) => { if (s.m === 'hand') s.p[i] = 1 - s.p[i]; } },
});
Play('p-dp-single', {
  ask: 'Run test B, then A, then B again. Both tests are correct. Then give each test its own basket.', h: 190,
  init: () => ({ m: 'one', n: 0, a: '', b: '', last: '' }), fresh: ['m'],
  picks: [{ k: 'm', q: 'The basket is', o: [['one', 'A singleton'], ['own', 'Passed in, new each time']] }],
  draw: s => { const res = (r, x) => B(x, 122, 140, 40, r === '' ? 'not run' : r ? 'passed' : 'failed', r === '' ? 'off' : r ? 'on' : 'bad');
    return (s.m === 'one' ? B(100, 10, 120, 48, '', '') + upTo(Math.min(s.n, 6), i => O(116 + i * 17.6, 34, 7, '', 'on', { k: 'c' + i })).join('') + L(100, 58, 82, 78, 'pale') + L(220, 58, 238, 78, 'pale')
      : [8, 172].map((x, i) => B(x + 30, 10, 80, 48, '', s.last === 'ab'[i] ? '' : 'pale') + (i === 0 && s.last === 'a' ? O(x + 70, 34, 7, '', 'on') : '') + L(x + 70, 60, x + 70, 78, 'pale')).join(''))
      + T(78, 94, 'Test A') + T(78, 112, 'add 1, expect 1', 'soft', { s: 13 }) + T(242, 94, 'Test B') + T(242, 112, 'expect 0', 'soft', { s: 13 }) + res(s.a, 8) + res(s.b, 172) + T(160, 182, s.m === 'one' ? `${s1(s.n, 'cake')} in the shared basket` : 'a new basket for each run', 'soft', { s: 13 }); },
  say: s => !s.last ? 'No test has run yet.' : s.m === 'own' ? 'Each run starts with an empty basket, so the result is the same in any order, as many times as you like.'
    : (s.last === 'a' ? s.a : s.b) ? (s.last === 'a' ? 'A passed, and left a cake behind in the only basket there is.' : 'B passed, because the basket happened to be empty.') : s.last === 'b' ? 'B failed, and its own code is fine. It found what A left behind.' : `A failed. It added one cake and found ${s.n}, because the earlier ones were still there.`,
  acts: [['Run test A', s => { s.n = s.m === 'one' ? s.n + 1 : 1; s.a = s.n === 1; s.last = 'a'; }, s => s.n < 6 || s.m === 'own'], ['Run test B', s => { s.b = s.m === 'own' || s.n === 0; s.last = 'b'; }]],
});

/* ---------- 3 ---------- */
const WR = { off: ['10% off', v => v * .9], fee: ['Delivery + 5', v => v + 5] };
Play('p-dp-wrap', {
  ask: 'Wrap the cake in a discount and a delivery fee. Then take both off, and wrap in the other order.', h: 214,
  init: () => ({ w: [] }),
  draw: s => { const n = s.w.length, P = s.w.reduce((a, k) => [...a, WR[k][1](a.at(-1))], [20]);
    return upTo(n, j => { const i = n - 1 - j, x = 8 + j * 12, y = 8 + j * 30, w = 304 - j * 24, h = 198 - j * 38; return B(x, y, w, h, '', j ? '' : 'on') + T(x + 10, y + 20, WR[s.w[i]][0], j ? '' : 'inv', { a: 'start' }) + T(x + w - 10, y + 20, eur(P[i + 1]), j ? '' : 'inv', { a: 'end' }); }).join('')
      + B(8 + n * 12, 8 + n * 30, 304 - n * 24, 198 - n * 38, 'Cake  20.00', n ? 'pale' : 'on'); },
  say: s => { const p = s.w.reduce((a, k) => WR[k][1](a), 20), j = s.w.join(); return !s.w.length ? 'No wrapper. The cake answers for itself: 20.00.' : j === 'off,fee' ? 'Discount inside, delivery outside: 20 becomes 18, plus 5 makes 23.00. Remember this number and try the other order.' : j === 'fee,off' ? 'Delivery inside, discount outside: 20 plus 5 is 25, less 10% makes 22.50. The same two wrappers, and the discount now covers the delivery too.'
    : `The caller asks the outer layer for a price and gets ${eur(p)}. Each layer asks the one inside, then adds its own part. ${s.w.length === 1 ? 'The caller cannot see that there is a layer.' : ''}`; },
  acts: [['Wrap: 10% off', s => { s.w.push('off'); }, s => s.w.length < 4], ['Wrap: delivery', s => { s.w.push('fee'); }, s => s.w.length < 4], ['Take the outer layer off', s => { s.w.pop(); }, s => s.w.length]],
});
Play('p-dp-proxy', {
  ask: 'Ask for the price a few times. Then change the real price and ask again.', h: 172,
  init: () => ({ v: 4, c: 0, got: 0, slow: 0, fast: 0, last: '' }),
  draw: s => T(48, 24, 'Your code', 'soft') + T(160, 24, 'Proxy', 'soft') + T(272, 24, 'Far away', 'soft')
    + B(8, 34, 80, 54, s.got ? eur(s.got) : '?', s.last === 'fast' || s.last === 'slow' ? s.got === s.v ? 'on' : 'bad' : '') + B(120, 34, 80, 54, s.c ? `copy\n${eur(s.c)}` : 'no copy', s.c ? '' : 'off') + B(232, 34, 80, 54, `price\n${eur(s.v)}`)
    + L(91, 61, 117, 61, s.last === 'fast' || s.last === 'slow' ? 'on' : 'pale') + L(203, 61, 229, 61, s.last === 'slow' ? 'on' : 'pale')
    + T(160, 122, `Slow calls over the network: ${s.slow}`) + T(160, 146, `Answered at once by the proxy: ${s.fast}`),
  say: s => s.last === 'slow' ? 'The proxy had nothing, so it made the slow call and kept a copy. Your code did not see the difference, except in time.' : s.last === 'fast' ? (s.got === s.v ? 'The proxy answered from its copy. The far side did not even notice.' : `You got ${eur(s.got)}, and the real price is ${eur(s.v)}. The proxy cannot know, unless the copy has a time limit or somebody tells it.`)
    : s.last === 'chg' ? 'The price changed far away. The proxy has not been told.' : s.last === 'clr' ? 'The copy is gone. The next question must go all the way.' : 'Your code asks the proxy exactly as it would ask the real service.',
  acts: [['Ask for the price', s => { if (s.c) { s.fast++; s.last = 'fast'; } else { s.c = s.v; s.slow++; s.last = 'slow'; } s.got = s.c; }], ['Change the real price', s => { s.v += .5; s.last = 'chg'; }, s => s.v < 9], ['Clear the copy', s => { s.c = 0; s.last = 'clr'; }, s => s.c]],
});

/* ---------- 4 ---------- */
const NODE = [['Gift box', 2, 108, 10, -1], ['Tea', 5, 14, 80, 0], ['Fruit box', 1, 186, 80, 0], ['Apple', 1, 92, 150, 2], ['Pear', 2, 168, 150, 2], ['Jam', 3, 244, 150, 2]];
Play('p-dp-tree', {
  ask: 'Press a thing or a box and ask for its price. Then put a jam in the fruit box and ask the gift box again.', h: 202,
  init: () => ({ at: -1, jam: 0 }),
  draw: s => { const live = NODE.map((_, i) => i).filter(i => i < 5 || s.jam), inside = i => i >= 0 && (i === s.at || inside(NODE[i][4]));
    return live.filter(i => NODE[i][4] >= 0).map(i => { const a = NODE[i], b = NODE[a[4]], big = b[4] < 0 ? 104 : 104; return L(b[2] + big / 2, b[3] + 44, a[2] + (i === 1 || i > 2 ? 34 : 52), a[3] - 2, s.at >= 0 && inside(a[4]) ? 'on' : 'pale'); }).join('')
      + live.map(i => { const [t, c, x, y] = NODE[i], box = i === 0 || i === 2; return tap('ask', i, `Ask ${t} for its price`, B(x, y, box ? 104 : 68, 42, box ? `${t}\nwrapping ${c}` : `${t} ${c}`, i === s.at ? 'on' : s.at >= 0 && inside(i) ? '' : s.at >= 0 ? 'pale' : '', { s2: 12, k: 'n' + i })); }).join(''); },
  say: s => { const sum = i => NODE[i][1] + NODE.reduce((a, n, j) => a + (n[4] === i && (j < 5 || s.jam) ? sum(j) : 0), 0);
    if (s.at < 0) return 'Every node can answer the same question: what do you cost?'; const [t, c] = NODE[s.at], kids = NODE.map((n, j) => [n, j]).filter(([n, j]) => n[4] === s.at && (j < 5 || s.jam));
    return kids.length ? `${t}: ${sum(s.at)}. It asked ${kids.map(([n, j]) => `${n[0].toLowerCase()} (${sum(j)})`).join(', ')} and added ${c} for its own wrapping.${s.at === 0 ? ' It did not need to know that one of them is a box too.' : ''}` : `${t}: ${c}. There is nothing inside, so it answers for itself. You asked in the same way as you would ask a box.`; },
  acts: [[s => s.jam ? 'Take the jam out' : 'Put a jam in the fruit box', s => { s.jam = 1 - s.jam; if (s.at === 5) s.at = -1; }]], taps: { ask: (s, i) => { s.at = i; } },
});
const KIND = ['Remind', 'Invoice', 'Alert', 'Offer', 'Thanks'], CHAN = ['Mail', 'SMS', 'App', 'Letter'];
Play('p-dp-bridge', {
  ask: 'Add kinds of message and channels. At what size does the bridge begin to pay?', h: 222,
  init: () => ({ m: 'pair', a: 2, b: 2 }),
  picks: [{ k: 'm', q: 'How it is built', o: [['pair', 'A class for each pair'], ['two', 'Two sides, a bridge']] }],
  ranges: [{ k: 'a', q: 'Kinds of message:', min: 1, max: 5 }, { k: 'b', q: 'Channels:', min: 1, max: 4 }],
  draw: s => { const n = s.m === 'pair' ? s.a * s.b : s.a + s.b; return (s.m === 'pair' ? upTo(s.b, j => T(106 + j * 60, 20, CHAN[j], 'soft')).join('') + upTo(s.a, i => T(68, 47 + i * 32, KIND[i], 'soft', { a: 'end' }) + upTo(s.b, j => B(80 + j * 60, 28 + i * 32, 52, 26, '', 'on', { k: i + '-' + j })).join('')).join('')
    : upTo(s.a, i => L(98, 41 + i * 32, 142, 101, 'pale', 0) + B(8, 28 + i * 32, 90, 26, KIND[i], 'on')).join('') + upTo(s.b, j => L(178, 101, 222, 41 + j * 32, 'pale', 0) + B(222, 28 + j * 32, 90, 26, CHAN[j], 'on')).join('') + B(142, 80, 36, 42, 'has', '', { s: 13 })) + T(160, 212, `${n} class${n === 1 ? '' : 'es'} to write and test`); },
  say: s => { const p = s.a * s.b, q = s.a + s.b, end = p > q ? `the bridge saves ${p - q}` : p === q ? 'it is a draw' : `the bridge costs ${q - p} more`; return s.m === 'pair' ? `${s.a} × ${s.b} = ${p}. One more channel means ${s.a} more class${s.a === 1 ? '' : 'es'}. A bridge would need ${q} in all, so ${end}.` : `${s.a} + ${s.b} = ${q}. One more channel means one more class, and every message can use it. One for each pair would need ${p} in all, so ${end}.`; },
});

/* ---------- 5 ---------- */
const GO = { new: { pay: 'paid', cancel: 'gone' }, paid: { send: 'sent', cancel: 'gone' }, sent: {}, gone: {} };
const SAID = { 'new pay': 'New knows what "pay" means: take the money and become paid.', 'new cancel': 'New makes "cancel" easy. No money has moved, so it only closes the order.', 'paid send': 'Paid allows "send". The parcel leaves, and the order is now sent.', 'paid cancel': 'The same button as for a new order, and a different job: paid must first give the money back.',
  'new send': 'Refused. New does not send what nobody has paid for.', 'paid pay': 'Refused. Paid will not take the money twice.', 'sent pay': 'Refused. It was paid long ago.', 'sent send': 'Refused. It has already left.', 'sent cancel': 'Refused. The parcel is on its way, so the customer must return it. That is a new state you may want to add.', 'gone pay': 'Refused. A cancelled order takes no money.', 'gone send': 'Refused. A cancelled order is not sent.', 'gone cancel': 'Refused. It is cancelled already.' };
Play('p-dp-state', {
  ask: 'Cancel an order that is new. Start again, pay first, then cancel. Which orders refuse?', h: 180,
  init: () => ({ st: 'new', said: '', from: '', no: 0 }),
  draw: s => { const box = (k, x, y, t) => B(x, y, 86, 40, t, s.st === k ? s.no ? 'bad' : 'on' : ''), on = (a, b) => s.from === a && s.st === b && !s.no ? 'on' : 'pale';
    return L(94, 44, 114, 44, on('new', 'paid')) + L(203, 44, 223, 44, on('paid', 'sent')) + L(51, 66, 112, 122, on('new', 'gone')) + L(160, 66, 160, 117, on('paid', 'gone'))
      + box('new', 8, 24, 'New') + box('paid', 117, 24, 'Paid') + box('sent', 226, 24, 'Sent') + box('gone', 117, 120, 'Cancelled') + T(104, 16, 'pay', 'soft', { s: 13 }) + T(213, 16, 'send', 'soft', { s: 13 }) + T(170, 96, 'cancel: money back', 'soft', { a: 'start', s: 13 }) + T(72, 112, 'cancel', 'soft', { a: 'end', s: 13 }); },
  say: s => s.said || 'A new order. The buttons are always there, and the state decides what each one means.',
  acts: ['pay', 'send', 'cancel'].map(a => [a[0].toUpperCase() + a.slice(1), s => { const to = GO[s.st][a]; s.said = SAID[s.st + ' ' + a]; s.no = to ? 0 : 1; s.from = s.st; if (to) s.st = to; }]),
});
const DO = { cake: ['Add cake', t => [...t, 'Cake']], tea: ['Add tea', t => [...t, 'Tea']], clear: ['Clear', () => []] };
Play('p-dp-undo', {
  ask: 'Add three things, clear the table, and undo. Then undo once more, add something new, and look at redo.', h: 186,
  init: () => ({ t: [], u: [], r: [], last: '' }),
  draw: s => { const row = (a, y, t, c) => T(8, y - 8, t, 'soft', { a: 'start' }) + (a.length ? a.slice(-4).map((x, i) => B(8 + i * 77, y, 73, 28, DO[x.k][0], c, { s: 13 })).join('') : B(8, y, 73, 28, 'empty', 'off', { s: 13 }));
    return T(8, 16, 'The table', 'soft', { a: 'start' }) + B(8, 24, 304, 36, '', 'pale') + s.t.map((x, i) => B(13 + i * 49, 29, 46, 26, x, 'on', { s: 13 })).join('') + row(s.u, 88, 'Done, newest last', '') + row(s.r, 148, 'Undone, next to redo last', 'off'); },
  say: s => ({ '': 'Each button makes a command: an object that knows how to run, and how to take itself back.', do: 'The command ran and was kept. ' + (s.lost ? 'The undone steps are gone: they belonged to a table that no longer exists.' : 'It holds what it needs to undo itself.'), clear: 'The table is empty. This command kept a copy of what was there, or it could not be undone.', undo: 'The newest command took itself back, and moved to the lower row.', back: 'Clear put back everything it had kept. The other commands did not have to run again.', redo: 'The command ran once more, and is back in the upper row.' })[s.last],
  acts: [...['cake', 'tea', 'clear'].map(k => [DO[k][0], s => { s.lost = s.r.length > 0; s.u.push({ k, old: s.t }); s.t = DO[k][1](s.t); s.r = []; s.last = k === 'clear' ? 'clear' : 'do'; }, s => k === 'clear' ? s.t.length : s.t.length < 6]),
    ['Undo', s => { const c = s.u.pop(); s.t = c.old; s.r.push(c); s.last = c.k === 'clear' ? 'back' : 'undo'; }, s => s.u.length], ['Redo', s => { const c = s.r.pop(); s.u.push({ k: c.k, old: s.t }); s.t = DO[c.k][1](s.t); s.last = 'redo'; }, s => s.r.length]],
});

/* ---------- 6 ---------- */
const EAR = ['Mail', 'Stock', 'Reports'];
Play('p-dp-observer', {
  ask: 'Place an order. Stock is broken today, so see who hears about it. Then press Stock to sign it off.', h: 184,
  init: () => ({ m: 'stop', on: [1, 1, 1], got: [0, 0, 0], r: ['', '', ''], n: 0, last: '' }),
  picks: [{ k: 'm', q: 'When a listener fails', o: [['stop', 'Let the error through'], ['go', 'Note it and go on']] }], change: s => { s.r = ['', '', '']; s.last = ''; },
  draw: s => B(8, 66, 84, 48, `Orders\n${s.n} placed`, s.last === 'boom' ? 'bad' : '', { s2: 12 }) + EAR.map((e, i) => { const y = 10 + i * 58, r = s.r[i];
    return (s.on[i] ? L(95, 90, 176, y + 23, r === 'ok' ? 'on' : r === 'err' ? 'bad' : 'pale') : '') + tap('sign', i, `${s.on[i] ? 'Sign off' : 'Sign up'} ${e}`, B(180, y, 132, 46, `${e}${i === 1 ? ' (broken)' : ''}\n${s.on[i] ? `heard ${s.got[i]}` : 'not listening'}`, !s.on[i] ? 'off' : r === 'ok' ? 'on' : r === 'err' ? 'bad' : '', { s2: 12 })); }).join(''),
  say: s => { const k = s.on.filter(Boolean).length; if (s.last === 'sign') return `${k ? s1(k, 'listener') : 'Nobody'} signed up now. The code in Orders did not change.`; if (!s.last) return 'Orders holds a list of who wants to know. It calls them one by one, from the top.';
    if (s.last === 'boom') return `Stock failed, and the error went back to Orders. ${s.on[2] ? 'Reports never heard about this order. ' : ''}${s.on[0] ? 'Mail had already been sent.' : ''}`; return !k ? 'Nobody listens, and Orders does not notice.' : s.on[1] ? 'Stock failed, and the error was noted. The others heard, and the order stands. Somebody must now read that note.' : 'All who listen have heard. Orders does not know what they do with it.'; },
  acts: [['Place an order', s => { s.n++; s.r = ['', '', '']; s.last = 'ok'; for (let i = 0; i < 3; i++) if (s.on[i]) { if (i === 1) { s.r[1] = 'err'; if (s.m === 'stop') { s.last = 'boom'; break; } } else { s.r[i] = 'ok'; s.got[i]++; } } }, s => s.n < 99]],
  taps: { sign: (s, i) => { s.on[i] = 1 - s.on[i]; s.r = ['', '', '']; s.last = 'sign'; } },
});
const SUM = [60, 700, 6000, 40000], BOSS = [['Ana', 100], ['Ben', 1000], ['Cy', 10000]], big = v => v.toLocaleString('en');
Play('p-dp-chain', {
  ask: 'Send bills of different size down the line. What happens to the largest?', h: 160,
  init: () => ({ a: 1, at: 0 }), fresh: ['a'], ranges: [{ k: 'a', q: 'The bill:', min: 0, max: 3, show: v => big(SUM[v]) }],
  draw: s => { const ok = i => SUM[s.a] <= BOSS[i][1]; return BOSS.map(([n, m], i) => { const x = 8 + i * 106, here = s.at === i + 1; return (i ? L(x - 14, 90, x - 2, 90, s.at > i ? 'on' : 'pale') : '') + B(x, 62, 90, 56, `${n}\nup to ${big(m)}`, here ? ok(i) ? 'on' : 'bad' : s.at > i + 1 ? 'off' : '', { s2: 12 }); }).join('')
    + B(s.at > 3 ? 222 : s.at ? 14 + (s.at - 1) * 106 : 14, s.at > 3 ? 126 : 18, 78, 30, big(SUM[s.a]), s.at > 3 ? 'bad' : '', { k: 'bill' }) + T(118, 146, s.at > 3 ? 'end of the line' : '', 'warn'); },
  say: s => { const i = s.at - 1; if (!s.at) return 'The one who sends the bill only knows the first in the line.'; if (i > 2) return 'It fell off the end, and nobody said a word. A chain needs a last link that gives an answer, even if the answer is no.'; const [n, m] = BOSS[i]; return SUM[s.a] <= m ? `${n} may approve up to ${big(m)}, so it stops here. ${i ? 'The sender never knew who would decide.' : 'The others never saw it.'}` : `${n} may only approve up to ${big(m)}. Pass it on.`; },
  acts: [[s => s.at ? 'Pass it on' : 'Send the bill', s => { s.at++; }, s => !s.at || s.at < 4 && SUM[s.a] > (BOSS[s.at - 1]?.[1] ?? 0)]],
});

/* ---------- 7 ---------- */
const JOB = ['Cake: 5 becomes 4', 'Save the order', 'Give 10 points'];
Play('p-dp-uow', {
  ask: 'Take two steps, then stop the program. Do the same with a unit of work. What is left in the database?', h: 190,
  init: () => ({ m: 'now', n: 0, save: 0, dead: 0 }), fresh: ['m'], picks: [{ k: 'm', q: 'Changes are written', o: [['now', 'One by one'], ['uow', 'Together, at the end']] }],
  draw: s => { const db = s.m === 'now' ? s.n : s.save ? 3 : 0; return T(82, 20, 'In the program', 'soft') + T(238, 20, 'In the database', 'soft') + JOB.map((j, i) => { const y = 32 + i * 50, mem = i < s.n && !s.dead; return B(8, y, 148, 40, mem ? j : '', mem ? s.m === 'uow' && !s.save ? '' : 'on' : 'off', { s: 13 }) + (i < db ? L(158, y + 20, 166, y + 20, 'on', 0) : '') + B(168, y, 144, 40, i < db ? j : '', i < db ? s.dead && s.m === 'now' && s.n < 3 ? 'bad' : 'on' : 'off', { s: 13 }); }).join(''); },
  say: s => s.dead ? (s.m === 'now' ? s.n === 3 ? 'All three were written before the stop. This time you were lucky.' : s.n ? `The program stopped after ${s1(s.n, 'step')}. The database is left half done, and nothing says so. Somebody must find it and repair it.` : 'Nothing had begun, so nothing is broken.' : s.save ? 'The commit was done, so all three are safe.' : 'The list was only in memory, so nothing was written. The customer can try again from a clean start.')
    : s.m === 'now' ? s.n === 3 ? 'All three are written, one transaction for each.' : s.n ? 'Written at once. Others can already see it, although the job is not finished.' : 'Three changes that belong together.' : s.save ? 'One transaction wrote all three. Others saw nothing, then everything.' : s.n === 3 ? 'All three are on the list. The database still knows nothing.' : s.n ? 'On the list, not in the database.' : 'Three changes that belong together.',
  acts: [[s => s.m === 'uow' && s.n === 3 ? 'Commit' : 'Next step', s => { if (s.n < 3) s.n++; else s.save = 1; }, s => !s.dead && (s.n < 3 || s.m === 'uow' && !s.save)], ['Stop the program', s => { s.dead = 1; }, s => !s.dead]],
});

/* ---------- 8 ---------- */
Play('p-dp-breaker', {
  ask: 'Break the service and keep calling. When do the calls stop reaching it? Then repair it and find the way back.', h: 196,
  init: () => ({ st: 'closed', up: 1, f: 0, w: 0, slow: 0, saved: 0, last: '' }),
  draw: s => { const st = (k, x, t) => B(x, 10, 92, 36, t, s.st === k ? k === 'closed' ? 'on' : k === 'open' ? 'bad' : 'on' : 'pale'), pass = s.last && s.last !== 'no' && s.last !== 'wait' && s.last !== 'flip';
    return st('closed', 8, 'Closed') + st('open', 114, 'Open') + st('half', 220, 'Half-open') + B(8, 78, 76, 46, 'You') + B(236, 78, 76, 46, s.up ? 'Service' : 'Down', s.up ? '' : 'bad')
      + L(87, 101, s.last === 'no' ? 148 : 232, 101, s.last === 'no' ? 'bad' : pass ? s.last === 'ok' || s.last === 'heal' ? 'on' : 'bad' : 'pale') + (s.st === 'open' ? L(156, 80, 156, 122, 'bad', 0) : '')
      + T(160, 152, s.st === 'open' ? `opens for a test in ${30 - s.w} s` : s.st === 'half' ? 'the next call is a test' : `failures in a row: ${s.f} of 3`) + T(8, 178, `waited for nothing: ${s.slow}`, 'soft', { a: 'start', s: 13 }) + T(312, 178, `refused at once: ${s.saved}`, 'soft', { a: 'end', s: 13 }); },
  say: s => ({ '': 'Closed is the normal state, as in an electric circuit: calls flow.', ok: 'The call went through and worked, so the count of failures is back at 0.', bad: `The call waited for its timeout and failed. ${3 - s.f} more in a row and the breaker opens.`, trip: 'The third failure in a row. The breaker opens: no more calls for 30 seconds.', no: 'Refused at once. You can show something else right away, and the service gets peace to recover.', heal: 'The test worked. The breaker closes, and calls flow again.', again: 'The test failed. The breaker opens for another 30 seconds.',
    wait: s.st === 'half' ? 'The 30 seconds are over. One call may pass, to see if the service is back.' : s.st === 'open' ? 'Still open. Only time can move it on.' : 'Time passes, and nothing changes in a closed breaker.', flip: s.up ? s.st === 'closed' ? 'The service works again.' : 'The service works again, but the breaker does not know yet.' : 'The service is down. The breaker finds out only when calls fail.' })[s.last],
  acts: [['Call the service', s => { if (s.st === 'open') { s.saved++; s.last = 'no'; } else if (s.up) { s.last = s.st === 'half' ? 'heal' : 'ok'; s.st = 'closed'; s.f = 0; } else { s.slow++; const h = s.st === 'half'; s.f++; if (h || s.f >= 3) { s.st = 'open'; s.w = 0; s.f = 0; s.last = h ? 'again' : 'trip'; } else s.last = 'bad'; } }, s => s.slow < 99 && s.saved < 99],
    [s => s.up ? 'Break the service' : 'Repair the service', s => { s.up = 1 - s.up; s.last = 'flip'; }], ['Wait 10 seconds', s => { if (s.st === 'open' && (s.w += 10) >= 30) { s.st = 'half'; } s.last = 'wait'; }]],
});
Play('p-dp-bucket', {
  ask: 'Send five calls at once, twice. Then find out how long you must wait before five work again.', h: 170,
  init: () => ({ cap: 6, t: 6, ok: 0, no: 0, last: '', a: 0 }), fresh: ['cap'], change: s => { s.t = s.cap; }, ranges: [{ k: 'cap', q: 'Room in the bucket:', min: 2, max: 8 }],
  draw: s => T(8, 22, 'Tokens left', 'soft', { a: 'start' }) + B(8, 32, 304, 48, '', 'pale') + upTo(s.cap, i => O(28 + i * 37.7, 56, 14, '', i < s.t ? 'on' : 'off')).join('') + T(160, 100, 'one new token each second', 'soft', { s: 13 })
    + B(8, 116, 148, 40, `let through: ${s.ok}`, s.last === 'send' && s.a ? 'on' : '') + B(164, 116, 148, 40, `refused: ${s.no}`, s.last === 'send' && s.a < s.want ? 'bad' : ''),
  say: s => s.last === 'send' ? s.a === s.want ? `${s.want === 1 ? 'The call took a token' : 'All ' + s.want + ' took a token'} and passed at once. ${s.t ? s.t + ' left.' : 'The bucket is empty now.'}` : `${s.a ? `${s.a} of ${s.want} passed. The rest` : s.want === 1 ? 'No token was left. The call' : 'None passed. All five'} got "too many requests", and should come back later.` : s.last === 'wait' ? s.t === s.cap ? 'The bucket is full. Extra tokens are lost, so a quiet hour does not give the right to a flood.' : 'One second, one token. In the long run that is one call per second, plus one full bucket at most.' : 'The bucket is full. Its size sets how large a burst may be, and the refill sets the pace over time.',
  acts: [['One call', 1], ['Five at once', 5]].map(([t, k]) => [t, s => { s.want = k; s.a = Math.min(k, s.t); s.t -= s.a; s.ok += s.a; s.no += k - s.a; s.last = 'send'; }, s => s.no < 900 && s.ok < 900]).concat([['Wait 1 second', s => { s.t = Math.min(s.cap, s.t + 1); s.last = 'wait'; }]]),
});

/* ---------- 9 ---------- */
const THING = ['Cake', 'Tea', 'Soup', 'Pie'], TASK = ['Price', 'Label', 'Tax', 'Export'];
Play('p-dp-grid', {
  ask: 'Add a kind of product, then add a job. Do it in both designs. Which change opens old files?', h: 220,
  init: () => ({ m: 'cls', a: 2, b: 2, last: '' }), picks: [{ k: 'm', q: 'One file holds', o: [['cls', 'One product, all jobs'], ['fun', 'One job, all products']] }],
  draw: s => { const c = s.m === 'cls', X = j => 78 + j * 60, Y = i => 36 + i * 44; return upTo(s.b, j => T(X(j) + 25, 20, TASK[j], 'soft')).join('') + upTo(s.a, i => T(62, Y(i) + 20, THING[i], 'soft', { a: 'end' })).join('')
      + (c ? upTo(s.a, i => B(X(0) - 6, Y(i) - 5, s.b * 60 + 2, 40, '', 'pale')) : upTo(s.b, j => B(X(j) - 5, Y(0) - 7, 60 - 4, s.a * 44 + 2, '', 'pale'))).join('')
      + upTo(s.a, i => upTo(s.b, j => { const nk = s.last === 'a' && i === s.a - 1, nj = s.last === 'b' && j === s.b - 1; return B(X(j), Y(i), 46, 30, '', nk || nj ? (nk === c) ? 'on' : 'bad' : ''); }).join('')).join(''); },
  say: s => { const c = s.m === 'cls'; if (!s.last) return `Each frame is a file. ${c ? 'Here every product is a class with one method for each job.' : 'Here every job is a function with one case for each product.'}`;
    const nw = s.last === 'a' ? THING[s.a - 1] : TASK[s.b - 1], good = (s.last === 'a') === c, n = s.last === 'a' ? s.b : s.a; return good ? `${nw} is one new file, and no old file was opened. This design is made for that kind of change.` : `${nw} had to be added inside ${n} old files, one by one. In this design that is the expensive direction.`; },
  acts: [['Add a product', s => { s.a++; s.last = 'a'; }, s => s.a < 4], ['Add a job', s => { s.b++; s.last = 'b'; }, s => s.b < 4]],
});
})();
