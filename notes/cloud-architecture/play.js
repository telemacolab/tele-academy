/* The working models for this guide, in chapter order. Every shop, person, price and number is invented. */
(() => {
const { T, B, L, O, tap } = PlayKit;
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const sum = a => a.reduce((x, y) => x + y, 0);
const S = { a: 'start' };

/* ---------- 1 ---------- */
Play('p-rent-or-buy', {
  ask: 'A toy shop needs 2 servers all year, and more in November and December. How big must the rush be before renting is cheaper?', h: 226,
  init: () => ({ m: 'buy', p: 3 }), picks: [{ k: 'm', q: 'Where the servers come from', o: [['buy', 'Buy for the peak'], ['rent', 'Rent by the month']] }],
  ranges: [{ k: 'p', q: 'Servers needed in the rush:', min: 2, max: 8 }],
  draw: s => { const buy = 12 * s.p, rent = (20 + 2 * s.p) * 2, w = v => v * 1.7;
    return upTo(12, m => { const need = m > 9 ? s.p : 2, top = s.m === 'buy' ? s.p : need;
      return upTo(top, i => B(14 + m * 25, 112 - i * 13, 19, 11, '', i < need ? 'on' : 'off', { r: 2 })).join('') + T(23.5 + m * 25, 138, 'JFMAMJJASOND'[m], 'soft', { s: 12 }); }).join('')
      + T(12, 166, 'Buy', s.m === 'buy' ? '' : 'soft', S) + B(56, 154, w(buy), 16, '', s.m === 'buy' ? 'on' : 'pale', { r: 3 }) + T(64 + w(buy), 167, buy, '', S)
      + T(12, 196, 'Rent', s.m === 'rent' ? '' : 'soft', S) + B(56, 184, w(rent), 16, '', s.m === 'rent' ? 'on' : 'pale', { r: 3 }) + T(64 + w(rent), 197, rent, '', S) + T(12, 218, 'Cost for the year', 'soft', S); },
  say: s => { const buy = 12 * s.p, rent = (20 + 2 * s.p) * 2, idle = 10 * (s.p - 2);
    return (s.m === 'buy' ? (idle ? `You own ${s.p} servers all year, so ${idle} server-months stand idle.` : 'You own 2 and use 2. Nothing stands idle.') : `You pay for exactly what each month needs, at twice the price per server.`)
      + (buy < rent ? ' Buying is cheaper here: the need is too even for renting to pay off.' : buy === rent ? ' The two cost the same. This is the turning point.' : ' Renting is cheaper: the idle servers would cost more than the higher price.') + ' (A rented month costs 2 here, an owned one 1.)'; },
});
const LAY = ['Your data', 'Who may log in', 'The app itself', 'Operating system', 'Machines, building'], MINE = { own: 5, iaas: 4, paas: 3, saas: 2 };
Play('p-who-fixes', {
  ask: 'Pick a way to buy. Press each layer that YOU must look after, then check.', h: 206,
  init: () => ({ m: 'iaas', you: [0, 0, 0, 0, 0], c: 0 }), fresh: ['m'],
  picks: [{ k: 'm', q: 'What you use', o: [['own', 'Your own room'], ['iaas', 'Rented server'], ['paas', 'Managed platform'], ['saas', 'Finished app']] }],
  taps: { l: (s, i) => { s.you[i] = 1 - s.you[i]; s.c = 0; } },
  draw: s => LAY.map((t, i) => { const right = i < MINE[s.m] ? 1 : 0, ok = s.you[i] === right;
    return tap('l', i, `${t}: ${s.you[i] ? 'you' : 'provider'}`, B(8, 6 + i * 40, 164, 34, t, s.you[i] ? 'on' : '')) + T(182, 28 + i * 40, s.you[i] ? 'you' : 'provider', s.you[i] ? 'good' : 'soft', S) + (s.c ? T(312, 28 + i * 40, ok ? 'right' : 'wrong', ok ? 'good' : 'warn', { a: 'end' }) : ''); }).join(''),
  say: s => { if (!s.c) return `${sum(s.you)} of 5 layers are marked as yours. Press the ones you would have to fix or set up, then check.`;
    const bad = LAY.filter((_, i) => (i < MINE[s.m] ? 1 : 0) !== s.you[i]).length;
    if (bad) return `${bad} not right yet. Start from the bottom: the more finished the thing you buy, the more layers the provider takes over.`;
    return { own: 'All five are yours, from the lock on the door to the data.', iaas: 'The provider runs the machines. The operating system, with its updates, is still yours. This is the part that people forget.', paas: 'The provider now updates the operating system too. Your code, your accounts and your data stay with you.', saas: 'Even the app is theirs. Who may log in and what you put in it are still up to you.' }[s.m]; },
  acts: [['Check', s => { s.c = 1; }, s => !s.c]],
});

/* ---------- 2 ---------- */
Play('p-autoscale', {
  ask: 'Set a busy evening, then let time pass one minute at a time. When does everybody get an answer?', h: 190,
  init: () => ({ r: 80, n: 2, up: 0, t: 0, note: '' }), ranges: [{ k: 'r', q: 'Requests per second:', min: 0, max: 500, step: 20 }],
  draw: s => { const cap = s.n * 100, lost = Math.max(0, s.r - cap), cpu = Math.min(100, Math.round(s.r / s.n));
    return T(10, 22, `Minute ${s.t}`, 'soft', S) + T(310, 22, `Each copy ${cpu}% busy`, cpu > 60 ? 'warn' : 'good', { a: 'end' })
      + upTo(10, i => { const x = 10 + i % 5 * 61, y = 34 + (i / 5 | 0) * 46; return i < s.n ? B(x, y, 55, 38, 'ready', cpu > 60 ? 'bad' : 'on', { s: 13 }) : i < s.n + s.up ? B(x, y, 55, 38, 'starting', 'off', { s: 12 }) : B(x, y, 55, 38, '', 'pale'); }).join('')
      + T(10, 146, `Answered: ${s.r - lost} a second`, '', S) + T(10, 172, lost ? `Too slow or refused: ${lost} a second` : 'Nobody is turned away', lost ? 'warn' : 'good', S); },
  say: s => { const lost = Math.max(0, s.r - s.n * 100), cpu = s.r / s.n;
    if (s.note === 'down') return 'Quiet for a while, so copies are removed. The autoscaler waited first, because traffic often comes back.';
    if (s.note === 'wait') return 'Fewer copies would do, but it waits a little before it removes any. Going down slowly avoids going up and down all day.';
    if (s.up) return `${s.up} more ordered, but they are still starting. ${lost ? 'Until then people wait or get errors, which is why you keep some room to spare.' : 'The spare room in the ready copies covers the gap.'}`;
    if (lost) return 'More arrives than the ready copies can do. The autoscaler has not looked yet. Let a minute pass.';
    return cpu > 55 ? 'Everyone is served, but the copies are busier than the 50% target. More will be ordered at the next look.' : 'Everyone is served, with room to spare for a sudden rise. That spare room is what the 50% target buys.'; },
  change: s => { s.note = ''; },
  acts: [['Next minute', s => { s.t++; s.n += s.up; s.up = 0; const cpu = Math.min(100, s.r / s.n), want = Math.max(1, Math.min(10, Math.ceil(s.n * cpu / 50))); s.note = '';
    if (Math.abs(cpu / 50 - 1) <= .1) { s.calm = 0; return; }
    if (want > s.n) { s.up = want - s.n; s.calm = 0; } else if (want < s.n) { s.calm = (s.calm || 0) + 1; if (s.calm > 2) { s.n = want; s.calm = 0; s.note = 'down'; } else s.note = 'wait'; } else s.calm = 0; }, s => s.t < 60]],
});
Play('p-basket', {
  ask: 'Add a few things to the basket, then replace a copy. Try both places to keep the basket.', h: 176,
  init: () => ({ m: 'mem', c: [0, 0, 0], all: 0, last: -1, sent: 0, gone: -1 }), fresh: ['m'],
  picks: [{ k: 'm', q: 'Where the basket is kept', o: [['mem', 'Inside each copy'], ['store', 'In a shared store']] }],
  draw: s => T(10, 22, `Ana added ${s.sent} thing${s.sent === 1 ? '' : 's'}`, '', S)
    + upTo(3, i => L(160, 30, 58 + i * 102, 56, i === s.last ? 'on' : 'pale') + B(12 + i * 102, 60, 92, 44, `Copy ${'ABC'[i]}\n${s.m === 'mem' ? 'basket: ' + s.c[i] : 'keeps nothing'}`, i === s.gone ? 'bad' : i === s.last ? 'on' : '', { s: 13, s2: 12 }) + (s.m === 'store' ? L(58 + i * 102, 106, 58 + i * 102, 132, i === s.last ? 'on' : 'pale') : '')).join('')
    + (s.m === 'store' ? B(12, 136, 296, 32, `Shared store, basket: ${s.all}`, 'on') : ''),
  say: s => { const see = s.m === 'store' ? s.all : s.last < 0 ? 0 : s.c[s.last];
    if (s.gone >= 0) return s.m === 'store' ? `Copy ${'ABC'[s.gone]} was replaced and nobody noticed. The basket was never in it.` : `Copy ${'ABC'[s.gone]} was replaced by a fresh one, and what it remembered is gone. Clouds replace copies often: for updates, for scaling, after a fault.`;
    if (s.last < 0) return 'Three copies of the same shop. The load balancer gives each request to the next one.';
    return s.m === 'store' ? `Copy ${'ABC'[s.last]} answered, and it sees ${see}. Any copy can answer, because none of them remembers anything itself.` : see === s.sent ? `Copy ${'ABC'[s.last]} answered and sees ${see}. So far it looks fine.` : `Copy ${'ABC'[s.last]} answered and sees only ${see} of the ${s.sent} things. The rest are in the other copies.`; },
  acts: [['Add a thing', s => { s.last = (s.last + 1) % 3; s.c[s.last]++; s.all++; s.sent++; s.gone = -1; }, s => s.sent < 12],
    ['Replace a copy', s => { s.gone = Math.max(0, s.last); s.c[s.gone] = 0; }, s => s.gone < 0 && s.sent > 0]],
});

/* ---------- 3 ---------- */
const TIER = [['Standard', 20, 0], ['Infrequent', 10, 10], ['Archive', 2, 42]];
const bill = (t, r) => Math.round(TIER[t][1] + r / 12 * TIER[t][2]);
Play('p-cold-shelf', {
  ask: 'Guess the cheapest class for a set of files. Then read them more or less often.', h: 168,
  init: () => ({ t: '0', r: 24 }), picks: [{ k: 't', q: 'Storage class', o: TIER.map((t, i) => [String(i), t[0]]) }],
  ranges: [{ k: 'r', q: 'Times you read it all in a year:', min: 0, max: 24 }],
  draw: s => { const m = Math.min(...TIER.map((_, i) => bill(i, s.r)));
    return TIER.map((t, i) => { const y = 14 + i * 50, a = t[1] * 1.9, b = s.r / 12 * t[2] * 1.9, c = bill(i, s.r), me = +s.t === i;
      return T(10, y + 12, t[0], me ? '' : 'soft', S) + B(10, y + 18, a, 16, '', me ? 'on' : '', { r: 2 }) + (b > .5 ? B(10 + a, y + 18, b, 16, '', me ? 'bad' : 'pale', { r: 2 }) : '') + T(18 + a + b, y + 31, c, c === m ? 'good' : 'soft', S); }).join(''); },
  say: s => { const c = TIER.map((_, i) => bill(i, s.r)), m = Math.min(...c), t = +s.t;
    return `Each month: ${c[t]}, of which ${TIER[t][1]} is for keeping it${t ? ' and the rest for reading it' : ', and reading is free'}. ` + (c[t] === m ? 'Nothing is cheaper at this use. ' : `${TIER[c.indexOf(m)][0]} would cost ${m}. `) + ['The first part of the bar is the shelf, and here there is no second part.', 'The second part of the bar grows with every read.', 'The shelf is almost free, and every visit is dear. A real archive may also need hours before you can read.'][t]; },
});
Play('p-redeliver', {
  ask: 'Order 7 must be charged once. Take the message, then let the worker crash after charging. What does the customer pay?', h: 172,
  init: () => ({ m: 'no', st: 'q', paid: 0, memo: 0, dup: 0, runs: 0 }), fresh: ['m'],
  picks: [{ k: 'm', q: 'Before charging, the worker', o: [['no', 'Checks nothing'], ['yes', 'Checks the order number']] }],
  draw: s => T(62, 24, 'Queue') + B(12, 34, 100, 48, s.st === 'done' ? 'empty' : s.st === 'q' ? 'Order 7' : 'Order 7\nhidden', s.st === 'q' ? 'on' : 'off', { s2: 12 })
    + L(116, 58, 196, 58, s.st === 'w' ? 'on' : 'pale') + T(256, 24, 'Worker') + B(200, 34, 108, 48, s.st === 'x' ? 'crashed' : s.st === 'w' ? 'charging' : 'waiting', s.st === 'x' ? 'bad' : s.st === 'w' ? 'on' : '')
    + T(12, 118, 'Charged to the card:', '', S) + upTo(Math.min(s.paid, 5), i => O(182 + i * 28, 113, 11, '', i ? 'bad' : 'on')).join('') + (s.paid ? '' : T(172, 118, 'nothing yet', 'soft', S))
    + (s.m === 'yes' ? T(12, 150, s.memo ? 'Notebook: order 7 is paid' : 'Notebook: empty', 'soft', S) : ''),
  say: s => s.st === 'q' ? (s.runs ? 'Nobody confirmed the message, so after a time limit the queue shows it again. Good: no order is lost. But it is now handled a second time.' : 'One message waits. The queue keeps it until a worker says that the work is done.')
    : s.st === 'w' ? (s.dup ? 'The worker finds order 7 in the notebook, so it does not charge again. Handling the message twice does no harm: that is called idempotent.' : s.paid > 1 ? `The card has now been charged ${s.paid} times for one order. The queue did its job. The worker did not.` : 'The message is hidden from other workers, not deleted. The card has been charged once. Now finish, or crash.')
    : s.st === 'x' ? 'It charged the card and crashed before it could confirm. The queue cannot know that. It only sees that no confirmation came.'
    : s.paid > 1 ? `Confirmed and deleted, but the customer paid ${s.paid} times.` : 'Confirmed and deleted. The customer paid once.' + (s.runs > 1 ? ' That is so even though the message was handled more than once.' : ' Try again with a crash.'),
  acts: [['Take the message', s => { s.st = 'w'; s.runs++; s.dup = s.m === 'yes' && s.memo; if (!s.dup) { s.paid++; s.memo = 1; } }, s => s.st === 'q' && s.paid < 5 && s.runs < 9], ['Confirm', s => { s.st = 'done'; }, s => s.st === 'w'],
    ['Crash', s => { s.st = 'x'; }, s => s.st === 'w'], ['Time limit passes', s => { s.st = 'q'; }, s => s.st === 'x']],
});

/* ---------- 4 ---------- */
Play('p-paths', {
  ask: 'Let the database fetch updates from the internet, but keep every stranger out.', h: 206,
  init: () => ({ j: 'out', r: 'none', open: 0 }),
  picks: [{ k: 'j', q: 'Who starts the conversation', o: [['web', 'Web server to database'], ['out', 'Database to internet'], ['in', 'Stranger to database']] }, { k: 'r', q: 'Database subnet: route to the internet', o: [['none', 'None'], ['nat', 'Through NAT'], ['igw', 'Direct, public address']] }],
  taps: { d: s => { s.open = 1 - s.open; } },
  draw: s => { const ok = s.j === 'web' || (s.j === 'out' ? s.r !== 'none' : s.r === 'igw' && s.open), c = ok ? 'on' : 'bad', reach = s.j === 'in' && s.r === 'igw';
    return B(8, 62, 304, 138, '', 'pale') + T(18, 80, 'Your virtual network', 'soft', { a: 'start', s: 12 }) + B(104, 2, 112, 28, 'Internet') + B(18, 92, 108, 60, 'Web server', '') 
      + (s.r === 'none' ? '' : B(128, 50, 64, 26, s.r === 'nat' ? 'NAT' : 'gate', s.j === 'web' ? '' : 'on', { s: 13 }))
      + B(204, 92, 98, 60, 'Database', s.j !== 'web' && !ok ? '' : 'on') + tap('d', 0, 'Firewall rule', B(186, 160, 122, 32, s.open ? 'Lets in: anyone' : 'Lets in: web', s.open ? 'bad' : '', { s: 13 }))
      + (s.j === 'web' ? L(128, 122, 201, 122, c) : s.j === 'out' ? (s.r === 'none' ? L(238, 90, 222, 60, c) : L(224, 90, 194, 66, c) + L(160, 49, 160, 32, c)) : reach ? L(160, 31, 160, 48, c) + (ok ? L(194, 66, 224, 90, c) : L(194, 66, 214, 82, c)) : L(160, 31, 160, s.r === 'nat' ? 48 : 58, c))
      + T(18, 182, ok ? 'It arrives' : 'It is stopped', ok ? 'good' : 'warn', S); },
  say: s => s.j === 'web' ? (s.open ? 'It works, but so would a call from any other machine that can reach the database. The rule is wider than it needs to be.' : 'Both sit in the same network, so there is a route, and the firewall rule names the web server. The answer may come back by itself: such rules remember who asked.')
    : s.j === 'out' ? { none: 'No route leads out of this subnet, so the packet has nowhere to go. Very safe, but no updates either.', nat: 'NAT sends it out under its own address, and lets the answer back in. The database stays without a public address.', igw: 'It gets out. But the database now has a public address, and only the firewall rule stands between it and the world.' }[s.r]
    : { none: 'There is no way in. Even a careless firewall rule does no harm here, because no route exists.', nat: 'NAT only lets in answers to questions from inside. A stranger who starts a conversation gets nowhere, whatever the rule says.', igw: s.open ? 'A route, a public address and an open rule: anyone can try passwords on your database. This is how many leaks begin.' : 'The road is open and the door is closed. The rule stops it, but one mistake in that rule would be enough.' }[s.r],
});
Play('p-edge-copy', {
  ask: 'Visit the page a few times from far away. Then change the menu and visit again.', h: 164,
  init: () => ({ v: 1, c: 0, age: 0, ms: 0, saw: 0, hit: 0 }),
  draw: s => B(12, 38, 78, 50, 'Visitor', s.ms ? 'on' : '') + B(122, 38, 78, 50, s.c ? `Nearby\nmenu ${s.c}` : 'Nearby\nempty', s.c ? (s.c === s.v ? 'on' : 'bad') : 'off', { s2: 13 }) + B(232, 38, 78, 50, `Origin\nmenu ${s.v}`, '', { s2: 13 })
    + L(92, 63, 119, 63, s.ms ? 'on' : 'pale') + L(202, 63, 229, 63, s.ms && !s.hit ? 'on' : 'pale') + T(12, 24, 'The other side of the world', 'soft', { a: 'start', s: 12 })
    + T(12, 122, s.ms ? `Waited ${s.ms} ms, saw menu ${s.saw}` : 'No visit yet', s.ms > 100 ? 'warn' : '', S) + T(12, 146, s.c ? `The copy is good for ${5 - s.age} more minute${5 - s.age === 1 ? '' : 's'}` : 'No copy nearby', 'soft', S),
  say: s => !s.ms ? (s.c && s.c !== s.v ? `The origin now has menu ${s.v}. The copy nearby is still menu ${s.c}.` : 'The origin is far away. A CDN keeps copies in places near your visitors.') : !s.hit ? 'No copy nearby, so this visitor paid for the whole trip. The copy that stays behind makes the next visit quick.'
    : s.saw !== s.v ? 'Quick, but old. The copy is served until its time is up. Shorten that time, clear the copy, or give the changed file a new name.' : 'Served from nearby. The origin did not even notice, so it also has less work.',
  acts: [['Visit', s => { s.hit = s.c ? 1 : 0; if (!s.c) { s.c = s.v; s.age = 0; } s.ms = s.hit ? 15 : 240; s.saw = s.c; }], ['Change the menu', s => { s.v++; s.ms = 0; }, s => s.v < 9 && (s.ms || s.c)],
    ['A minute passes', s => { s.age++; s.ms = 0; if (s.age > 4) { s.c = 0; s.age = 0; } }, s => s.c], ['Clear the copy', s => { s.c = 0; s.age = 0; s.ms = 0; }, s => s.c]],
});

/* ---------- 5 ---------- */
const RULE = [['Allow: read photos', 1, ['read']], ['Allow: everything', 1, ['read', 'write', 'delete']], ['Deny: delete photos', 0, ['delete']]];
Play('p-allow-deny', {
  ask: 'The report job should read photos and nothing else. Switch rules on and off, and test all three requests.', h: 200,
  init: () => ({ q: 'delete', on: [0, 1, 0] }), picks: [{ k: 'q', q: 'The report job asks to', o: [['read', 'Read a photo'], ['write', 'Replace a photo'], ['delete', 'Delete a photo']] }],
  taps: { r: (s, i) => { s.on[i] = 1 - s.on[i]; } },
  draw: s => { const m = RULE.map((r, i) => s.on[i] && r[2].includes(s.q)), no = m.some((x, i) => x && !RULE[i][1]), yes = m.some((x, i) => x && RULE[i][1]), ok = yes && !no;
    return RULE.map((r, i) => tap('r', i, `${r[0]}: ${s.on[i] ? 'on' : 'off'}`, B(8, 8 + i * 44, 190, 36, r[0], !s.on[i] ? 'off' : r[1] ? 'on' : 'bad')) + T(208, 31 + i * 44, !s.on[i] ? 'off' : m[i] ? 'matches' : 'does not match', m[i] ? '' : 'soft', { a: 'start', s: 13 })).join('')
      + B(8, 148, 304, 42, ok ? 'Allowed' : no ? 'Refused by a deny' : 'Refused, no rule allows it', ok ? 'on' : 'bad'); },
  say: s => { const m = RULE.map((r, i) => s.on[i] && r[2].includes(s.q)), no = m[2], yes = m[0] || m[1];
    return no ? (yes ? 'One rule allows it and one denies it. The deny wins, whatever the order. That is why companies use a few denies as guard rails.' : 'The deny refuses it. Nothing allowed it anyway.')
      : !yes ? 'No rule mentions this, so the answer is no. In the cloud, silence means no.' + (s.on[0] && !s.on[1] && s.q !== 'read' ? ' This is least privilege at work: the job can do its task and no more.' : '')
      : s.on[1] && s.q !== 'read' ? 'Allowed by "everything". The job never needs this, but a thief who gets hold of the job could use it.' : s.on[1] ? 'It works, but "everything" is on. Does the job need all that?' : 'Allowed, and this one rule covers exactly what the job needs.'; },
});
Play('p-leaked-key', {
  ask: 'A thief copies the credentials at midnight. You notice some hours later. How long can the thief use them?', h: 142,
  init: () => ({ m: 'key', d: 20 }), picks: [{ k: 'm', q: 'What was copied', o: [['key', 'A key that never expires'], ['role', 'A role\'s one-hour pass']] }],
  ranges: [{ k: 'd', q: 'You notice and act after:', min: 1, max: 48, show: v => `${v} hour${v > 1 ? 's' : ''}` }],
  draw: s => { const X = h => 14 + h * 6, u = s.m === 'key' ? s.d : 1;
    return T(14, 24, 'The thief is in', 'soft', S) + B(X(0), 34, 288, 26, '', 'pale', { r: 3 }) + B(X(0), 34, u * 6, 26, '', 'bad', { r: 3 }) + L(X(s.d), 92, X(s.d), 64, '') + T(Math.min(262, Math.max(58, X(s.d))), 108, 'You act') + T(14, 134, 'midnight', 'soft', { a: 'start', s: 12 }) + T(302, 134, '48 hours', 'soft', { a: 'end', s: 12 }); },
  say: s => s.m === 'key' ? `${s.d} hour${s.d > 1 ? 's' : ''}, because the key works until somebody switches it off. If nobody notices, it works for years.` : 'At most one hour. The copied pass dies by itself, whether you notice or not. An hour can still hurt, and a thief who is still inside the machine can fetch a new pass, so you must find the hole as well.',
});

/* ---------- 6 ---------- */
Play('p-spare-zone', {
  ask: 'The site needs 12 servers at the busiest hour. Find the smallest number per zone that survives the loss of any one zone. Press a zone to lose it.', h: 196,
  init: () => ({ z: '3', n: 4, lost: -1 }), fresh: ['z'], picks: [{ k: 'z', q: 'Zones', o: [['2', 'Two'], ['3', 'Three'], ['4', 'Four']] }],
  ranges: [{ k: 'n', q: 'Servers in each zone:', min: 3, max: 12 }], taps: { z: (s, i) => { s.lost = s.lost === i ? -1 : i; } },
  draw: s => { const z = +s.z, w = (304 - (z - 1) * 8) / z, left = (z - (s.lost >= 0)) * s.n;
    return upTo(z, i => { const x = 8 + i * (w + 8), off = i === s.lost; return tap('z', i, `Zone ${'ABCD'[i]}: ${off ? 'lost' : 'running'}`, B(x, 8, w, 112, '', off ? 'off' : 'pale') + T(x + w / 2, 26, off ? 'lost' : `Zone ${'ABCD'[i]}`, off ? 'warn' : '')
      + upTo(s.n, j => B(x + w / 2 - 31 + j % 3 * 22, 34 + (j / 3 | 0) * 20, 18, 15, '', off ? 'off' : 'on', { r: 2 })).join('')); }).join('')
      + T(10, 146, `Running: ${left} of the 12 you need`, left >= 12 ? 'good' : 'warn', S) + T(10, 172, `You pay for ${z * s.n}`, '', S); },
  say: s => { const z = +s.z, left = (z - (s.lost >= 0)) * s.n, all = z * s.n, best = Math.ceil(12 / (z - 1));
    if (s.lost < 0) return all < 12 ? 'Not enough even on a good day.' : `Enough on a good day${all > 12 ? `, with ${all - 12} spare` : ', with nothing spare'}. Now lose a zone.`;
    return left < 12 ? `${12 - left} server${12 - left > 1 ? 's are' : ' is'} missing. You could ask for new ones, but so does everyone else at this moment, and the system that starts servers may be in trouble too.` : s.n > best ? `It holds. But ${best} in each zone would also be enough.` : `It holds, and nobody has to do anything. ${z} zones need ${all} servers for this. ${z < 4 ? 'More zones need fewer spares.' : 'With more zones, each loss is a smaller part.'}`; },
});
Play('p-retry-storm', {
  ask: 'The database at the bottom is failing. One person clicks once. How many calls reach the database?', h: 200,
  init: () => ({ m: 'all', r: 2, n: 3 }), picks: [{ k: 'm', q: 'Who tries again', o: [['all', 'Every layer'], ['top', 'Only the top layer']] }],
  ranges: [{ k: 'r', q: 'Extra tries after a failure:', min: 0, max: 3 }, { k: 'n', q: 'Layers above the database:', min: 1, max: 3 }],
  draw: s => { let c = 1; const rows = upTo(s.n, i => { c *= s.m === 'all' || i === 0 ? 1 + s.r : 1; return c; });
    return T(10, 20, 'One click', '', S) + upTo(3, i => { const y = 32 + i * 34; return i < s.n ? B(10, y, 86, 26, ['Web page', 'Orders', 'Payment'][i], 'on', { s: 13 }) + T(106, y + 18, `sends ${rows[i]} call${rows[i] > 1 ? 's' : ''}`, rows[i] > 9 ? 'warn' : 'soft', S) : ''; }).join('')
      + upTo(c, i => O(16 + i % 32 * 9.3, 150 + (i / 32 | 0) * 10, 3.6, '', c > 9 ? 'bad' : 'on')).join('') + T(10, 190, `The database gets ${c} call${c > 1 ? 's' : ''}`, c > 9 ? 'warn' : '', S); },
  say: s => { const c = s.m === 'all' ? (1 + s.r) ** s.n : 1 + s.r;
    return s.r === 0 ? 'No second tries, so no extra load. But a short hiccup now becomes an error for the person.' : s.m === 'top' || s.n === 1 ? `${c} calls. Only one layer tries again, so the extra load stays small. Wait longer between tries, and by a random amount.` : `${c} calls for one click, because the tries multiply: ${Array(s.n).fill(1 + s.r).join(' x ')}. A database that is already overloaded will not recover under that.`; },
});

/* ---------- 7 ---------- */
const STEPS = { all: [0, 100], roll: [0, 25, 50, 75, 100], can: [0, 5, 25, 50, 100] };
Play('p-bad-release', {
  ask: 'The new version has a fault, and you do not know it yet. Release it in each way. How many people meet the fault before you go back?', h: 176,
  init: () => ({ m: 'all', i: 0, hurt: 0, back: 0 }), fresh: ['m'], picks: [{ k: 'm', q: 'How to release', o: [['all', 'Switch all at once'], ['roll', 'A quarter at a time'], ['can', 'Canary first']] }],
  draw: s => { const p = STEPS[s.m][s.i], n = Math.round(p / 5);
    return upTo(20, i => B(12 + i % 10 * 30, 12 + (i / 10 | 0) * 34, 24, 26, i < n ? 'new' : 'old', i < n ? 'bad' : 'on', { s: 11, r: 3 })).join('')
      + T(12, 104, `On the new version: ${p}%`, '', S) + T(12, 130, `Failed visits so far: ${s.hurt}`, s.hurt ? 'warn' : '', S) + T(12, 158, s.back ? 'Everyone is back on the old one' : s.i ? 'The error rate has gone up' : 'All quiet', s.back || !s.i ? 'good' : 'warn', S); },
  say: s => s.back ? s.m !== 'all' && s.hurt > 150 ? `You went back, after ${s.hurt} failed visits. Small steps help only if you look at the graphs before you take the next one.` : `You went back, after ${s.hurt} failed visits. ${{ all: 'Going back was one switch, but everybody had met the fault.', roll: 'Better than everyone at once. In a real one each step back also takes time.', can: 'A small group met the fault, and the rest never saw it. The price: a slower release, and you must watch it and compare.' }[s.m]}`
    : !s.i ? 'Twenty servers run the old version. Every five minutes 200 people visit.' : STEPS[s.m][s.i] === 100 ? 'Everyone has the new version now, and every visit fails. Go back.' : `${STEPS[s.m][s.i]}% of the visits fail, and your graphs show it. Go on or go back?`,
  acts: [['Next step', s => { s.i++; s.hurt += STEPS[s.m][s.i] * 2; }, s => !s.back && s.i < STEPS[s.m].length - 1], ['Go back', s => { s.i = 0; s.back = 1; }, s => s.i > 0]],
});
Play('p-drift', {
  ask: 'Change the file, then change the real thing by hand. What happens at the next run? Then let an agent compare all the time.', h: 160,
  init: () => ({ m: 'run', f: 3, r: 3, note: '' }), fresh: ['m'], picks: [{ k: 'm', q: 'Who applies the file', o: [['run', 'You, when you run it'], ['git', 'An agent, all the time']] }],
  draw: s => { const row = (y, n, c) => upTo(6, i => i < n ? B(110 + i * 33, y, 28, 26, '', c(i), { r: 3 }) : '').join('');
    return T(10, 37, 'The file says', '', S) + row(20, s.f, () => 'on') + T(10, 85, 'Really there', '', S) + row(68, s.r, i => i < s.f ? 'on' : 'bad') + upTo(6, i => i >= s.r && i < s.f ? B(110 + i * 33, 68, 28, 26, '', 'off', { r: 3 }) : '').join('')
      + T(10, 132, s.f === s.r ? 'They agree' : `Plan: ${s.f > s.r ? 'add' : 'remove'} ${Math.abs(s.f - s.r)}`, s.f === s.r ? 'good' : 'warn', S); },
  say: s => s.note === 'undo' ? 'Somebody added a server by hand. The agent saw that the file does not mention it and took it away. To keep it, change the file.' : s.note === 'auto' ? 'The file changed, and the agent made reality match. Nobody logged in to anything.'
    : s.note === 'apply' ? 'Reality matches the file again. Running it once more would change nothing.' : s.f === s.r ? 'The file describes what should exist, and it does.' : s.r > s.f ? 'This is drift: something exists that the file does not know. The next run plans to remove it, perhaps to the surprise of whoever added it.' : 'The file asks for more than there is. The plan shows it before anything happens.',
  acts: [['Add one in the file', s => { s.f++; s.note = ''; if (s.m === 'git') { s.r = s.f; s.note = 'auto'; } }, s => s.f < 6], ['Add one by hand', s => { if (s.m === 'git') s.note = 'undo'; else { s.r++; s.note = ''; } }, s => s.r < 6], ['Run it', s => { s.r = s.f; s.note = 'apply'; }, s => s.m === 'run' && s.f !== s.r]],
});

/* ---------- 8 ---------- */
const DAY = [3, 3, 3, 3, 3, 4, 5, 7, 9, 9, 8, 8, 9, 9, 8, 7, 7, 8, 9, 9, 5, 5, 4, 3];
const cost = c => Math.round(24 * c * .6 + sum(DAY.map(d => Math.max(0, d - c)))), BEST = Math.min(...upTo(11, cost));
Play('p-commit', {
  ask: 'You may promise to pay for a number of servers day and night, for 40% less. Find the promise that gives the lowest bill.', h: 196,
  init: () => ({ c: 0 }), ranges: [{ k: 'c', q: 'Servers you promise to pay for:', min: 0, max: 10 }],
  draw: s => DAY.map((d, h) => { const x = 10 + h * 12.6, a = Math.min(d, s.c); return (s.c > d ? B(x, 130 - s.c * 11, 11, (s.c - d) * 11, '', 'off', { r: 1 }) : '') + (a ? B(x, 130 - a * 11, 11, a * 11, '', 'on', { r: 1 }) : '') + (d > s.c ? B(x, 130 - d * 11, 11, (d - s.c) * 11, '', 'bad', { r: 1 }) : ''); }).join('')
    + T(10, 148, 'midnight', 'soft', { a: 'start', s: 12 }) + T(160, 148, 'noon', 'soft', { s: 12 }) + T(10, 180, `The day costs ${cost(s.c)}`, cost(s.c) === BEST ? 'good' : '', S) + T(312, 180, `without a promise ${cost(0)}`, 'soft', { a: 'end', s: 13 }),
  say: s => { const idle = sum(DAY.map(d => Math.max(0, s.c - d))), c = cost(s.c);
    return s.c === 0 ? 'Everything is bought by the hour at full price. Flexible, and the dearest way to run what never stops.' : `${idle ? `${idle} promised hour${idle > 1 ? 's' : ''} go unused, and you pay for them.` : 'Every promised hour is used.'} ` + (c === BEST ? 'This is the lowest bill. Some waste is fine, as long as each server you promise is busy more than 60% of the time.' : c > cost(0) ? 'You now pay more than without any promise.' : s.c < 5 ? 'There is still work at full price that runs most of the day.' : 'The last servers you added are idle too often to earn back their promise.'); },
});
Play('p-idle-price', {
  ask: 'A small service answers requests. Find the traffic where an always-on server becomes the cheaper choice.', h: 150,
  init: () => ({ k: 1, m: 'fn' }), picks: [{ k: 'm', q: 'How it runs', o: [['fn', 'Pay per request'], ['vm', 'Always-on servers']] }],
  ranges: [{ k: 'k', q: 'Requests in a month:', min: 0, max: 7, show: v => ['none', '1 million', '3 million', '6 million', '10 million', '20 million', '40 million', '80 million'][v] }],
  draw: s => { const r = [0, 1, 3, 6, 10, 20, 40, 80][s.k], f = r * 5, v = Math.max(2, Math.ceil(r / 20)) * 25, w = x => x * .62, row = (y, t, x, on) => T(10, y, t, on ? '' : 'soft', S) + (x ? B(10, y + 7, w(x), 20, '', on ? 'on' : 'pale', { r: 3 }) : '') + T(18 + w(x), y + 22, x, x === Math.min(f, v) ? 'good' : '', S);
    return row(24, 'Pay per request', f, s.m === 'fn') + row(84, `Always on, ${Math.max(2, Math.ceil(r / 20))} servers`, v, s.m === 'vm') + T(10, 140, 'Cost for the month', 'soft', { a: 'start', s: 12 }); },
  say: s => { const r = [0, 1, 3, 6, 10, 20, 40, 80][s.k], f = r * 5, v = Math.max(2, Math.ceil(r / 20)) * 25;
    return (s.m === 'fn' ? (r ? `The bill follows the use: ${f}.` : 'Nobody came, so you pay nothing. That is scaling to zero.') : `${v}, whether people come or not. Two servers are the least, so that one may fail.`) + (f < v ? ' Paying per request wins while the traffic is small.' : f === v ? ' Both cost the same here.' : ' The always-on servers win: they are now busy enough to earn their price. Count the hours to look after them as well.') + ' (Invented prices: 5 for a million requests, 25 for a server.)'; },
});
})();
