/* The working models for this guide, in chapter order. Every shop, person and number is invented. */
(() => {
const { T, B, L, O, tap } = PlayKit;
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const sum = a => a.reduce((x, y) => x + y, 0);

/* ---------- 1 ---------- */
const PART = ['Menu', 'Prices', 'Offers', 'Cart', 'Payment', 'Receipt'], TIE = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [3, 5], [4, 5]];
Play('p-cut', {
  ask: 'Each line means "a change here can force a change there". Press a name to move it to the other side. How few lines can cross, with three names on each side?', h: 172,
  init: () => ({ at: [0, 1, 1, 0, 1, 0] }),
  draw: s => { const X = i => 10 + s.at[i] * 160 + (i % 2) * 72, Y = i => 36 + (i >> 1) * 44;
    return B(4, 26, 150, 140, '', 'pale') + B(164, 26, 152, 140, '', 'pale') + T(79, 17, 'Service A', 'soft') + T(240, 17, 'Service B', 'soft')
      + TIE.map(([a, b]) => L(X(a) + 33, Y(a) + 15, X(b) + 33, Y(b) + 15, s.at[a] === s.at[b] ? '' : 'bad', 0)).join('')
      + PART.map((p, i) => tap('mv', i, `Move ${p} to service ${s.at[i] ? 'A' : 'B'}`, B(X(i), Y(i), 66, 30, p, '', { s: 12, k: p }))).join(''); },
  say: s => { const c = TIE.filter(([a, b]) => s.at[a] !== s.at[b]).length, n = sum(s.at);
    if (!c) return 'No line crosses, because everything is in one place. That is a fair choice too, but then there is no border to protect you, and you release it all together.';
    if (c === 1) return 'One line is left: the cart asks for a price. What changes together now lives together (high cohesion), and little crosses the border (low coupling).';
    return `${c} lines cross the border. Each one is a change that two services may have to make together.` + (n === 3 ? ' Look for names that are tied to each other and bring them to one side.' : ` The sides hold ${6 - n} and ${n}.`); },
  taps: { mv: (s, i) => { s.at[i] = 1 - s.at[i]; } },
});

/* ---------- 2 ---------- */
const AREA = ['Menu', 'Orders', 'Staff'], LAYER = ['Screens', 'Rules', 'Data'];
Play('p-slices', {
  ask: 'Choose a change, then regroup the code. When does one group have to open, and when all three?', h: 178,
  init: () => ({ by: 'layer', c: 'field' }),
  picks: [{ k: 'by', q: 'The code is grouped by', o: [['layer', 'Layer'], ['area', 'Business area']] }, { k: 'c', q: 'The change', o: [['field', 'A note on orders'], ['lib', 'New database library'], ['tax', 'New limit per order']] }],
  draw: s => { const hit = (a, l) => s.c === 'field' ? a === 1 : s.c === 'lib' ? l === 2 : a === 1 && l === 1, lay = s.by === 'layer';
    return upTo(3, g => { const open = upTo(3, k => lay ? hit(k, g) : hit(g, k)).some(Boolean); return lay ? B(64, 26 + g * 50, 252, 44, '', open ? '' : 'pale') : B(66 + g * 84, 24, 80, 150, '', open ? '' : 'pale'); }).join('')
      + AREA.map((a, i) => T(106 + i * 84, 16, a, 'soft')).join('') + LAYER.map((l, i) => T(4, 53 + i * 50, l, 'soft', { a: 'start' })).join('')
      + upTo(9, i => { const a = i % 3, l = i / 3 | 0, h = hit(a, l); return B(72 + a * 84, 33 + l * 50, 68, 30, h ? 'edit' : '', h ? 'on' : 'pale'); }).join(''); },
  say: s => ({ field: { layer: 'All three groups open. The note must be shown, checked and saved, and each of those lives somewhere else.', area: 'One group opens: Orders. Its screen, rules and data lie together, so one team can finish this alone.' },
    lib: { layer: 'One group opens: Data. This is what layers are good at. The question is how often you do this.', area: 'All three groups open, each for its own queries. This is the price of cutting by area.' },
    tax: { layer: 'One group opens, and one place in it. A change this small does not care how you group.', area: 'One group opens, and one place in it. A change this small does not care how you group.' } })[s.c][s.by],
});

/* ---------- 3 ---------- */
Play('p-socket', {
  ask: 'Run the test of the booking rule. Then switch the database off and run it again, first one way and then the other.', h: 186,
  init: () => ({ m: 'direct', up: 1, res: '', ed: 0, v: 0 }), fresh: ['m'],
  picks: [{ k: 'm', q: 'The booking rule uses', o: [['direct', 'The database directly'], ['port', 'A port']] }],
  draw: s => { const p = s.m === 'port', run = s.res ? 'on' : '', db = 'Data-\nbase ' + 'AB'[s.v];
    return B(4, 48, 58, 44, 'Test') + L(64, 70, 92, 70, run) + B(94, 40, 74, 60, 'Booking\nrule', !p && s.ed ? 'bad' : '')
      + (p ? L(170, 70, 190, 70, 'pale') + B(192, 48, 54, 44, 'SQL\nadapter', s.ed ? 'bad' : '', { s: 12 }) + L(248, 70, 260, 70, 'pale', 0) + L(131, 102, 131, 128, run) + B(88, 130, 86, 44, 'List in\nmemory') : L(170, 70, 256, 70, s.res === 'fail' ? 'bad' : run))
      + B(258, 48, 58, 44, db, s.up ? '' : 'off', { s: 12 }) + (s.up ? '' : T(287, 110, 'off', 'warn'))
      + T(131, 24, s.res === 'pass' ? 'Test passed' : s.res === 'fail' ? 'Test failed' : 'Test not run yet', s.res === 'fail' ? 'warn' : s.res ? '' : 'soft'); },
  say: s => { const p = s.m === 'port';
    if (s.ed) return p ? 'Only the adapter is rewritten. The rule and its test do not notice that the database is a different one.' : 'The rule itself has to be edited, because the database\'s own language is written inside it. The marked box is code that you hoped was only about bookings.';
    if (s.res === 'fail') return 'The test fails, and the rule is perfectly correct. It cannot be checked while the database is away.';
    if (s.res) return p ? `Passed. The test plugged in a list in memory, so the database${s.up ? ' was not needed' : ' can stay off'}. The SQL adapter still needs a test of its own.` : 'Passed. But first someone had to start a database and fill it with eight bookings, and the next test has to clean them up.';
    return p ? 'The rule only knows a socket: "something that keeps bookings". Two things fit in it.' : 'The rule contains SQL, so it cannot run without the database.'; },
  acts: [['Run the test', s => { s.res = s.m === 'port' || s.up ? 'pass' : 'fail'; s.ed = 0; }], [s => s.up ? 'Switch the database off' : 'Switch it on', s => { s.up = 1 - s.up; s.res = ''; s.ed = 0; }], ['Change to another database', s => { s.v = 1 - s.v; s.ed = 1; s.res = ''; }]],
});

/* ---------- 4 ---------- */
const SVC = ['Orders', 'Stock', 'Billing', 'Reports'], USE = [[2, 3], [0, 3], [3], []];
const and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0];
Play('p-stalls', {
  ask: 'Press a service to change it. Find a setting in which it can go live alone, then one in which it cannot.', h: 172,
  init: () => ({ d: 'shared', w: 'col', at: -1 }),
  picks: [{ k: 'd', q: 'The data', o: [['shared', 'One shared database'], ['own', 'Each its own']] }, { k: 'w', q: 'The change', o: [['col', 'Rename a column'], ['api', 'Change its answers']] }],
  draw: s => { const must = i => s.at >= 0 && USE[s.at].includes(i) && (s.w === 'api' || s.d === 'shared');
    return SVC.map((n, i) => { const x = 4 + i * 79, c = i === s.at ? 'on' : must(i) ? 'bad' : '';
      return L(x + 37, 64, x + 37, 104, s.w === 'col' && c ? c : 'pale', 0) + (s.d === 'own' ? B(x + 6, 106, 62, 34, 'data', s.w === 'col' && i === s.at ? 'on' : '') : '') + tap('go', i, `Change ${n}`, B(x, 20, 74, 44, n)) .replace('class="b "', `class="b ${c}"`) + (c ? T(x + 37, 14, i === s.at ? 'changed' : 'must follow', i === s.at ? 'soft' : 'warn', { s: 12 }) : ''); }).join('')
      + (s.d === 'shared' ? B(4, 106, 311, 34, s.at >= 0 && s.w === 'col' ? `the ${SVC[s.at]} table` : 'all tables', s.at >= 0 && s.w === 'col' ? 'on' : '') : '')
      + (s.at < 0 ? '' : T(160, 163, `Release together: ${1 + (s.w === 'api' || s.d === 'shared' ? USE[s.at].length : 0)}`)); },
  say: s => { if (s.at < 0) return 'Four services, each with its own code. Press one of them.';
    const n = SVC[s.at], u = USE[s.at].map(i => SVC[i]);
    if (!u.length) return `Nobody depends on ${n}, so it can go live alone in every setting. That is a property of the border, and has nothing to do with size.`;
    if (s.w === 'api') return `${and(u)} rely${u.length > 1 ? '' : 's'} on the answers of ${n}. Who keeps the data makes no difference here. Offer the old answer and the new one side by side for a while, and then nobody has to move on the same day.`;
    return s.d === 'shared' ? `${and(u)} read${u.length > 1 ? '' : 's'} that table too, so all must be released together, or you must keep both columns for a while. Separate programs, one release: a distributed monolith.` : `Only ${n} knows this column. It goes live this afternoon, alone. ${and(u)} ask${u.length > 1 ? '' : 's'} ${n}, and the answers have not changed.`; },
  taps: { go: (s, i) => { s.at = i; } },
});

/* ---------- 5 ---------- */
Play('p-topic', {
  ask: 'Place a few orders each way. Who gets each order, and how many copies are there?', h: 178,
  init: () => ({ m: 'queue', n: 0 }), fresh: ['m'],
  picks: [{ k: 'm', q: 'In the middle', o: [['queue', 'A queue'], ['topic', 'A topic'], ['both', 'A topic, then a queue']] }],
  draw: s => { const all = upTo(s.n, i => i + 1), q = s.m === 'queue', b = s.m === 'both', who = q ? ['Cook 1', 'Cook 2', 'Cook 3'] : b ? ['Cook 1', 'Cook 2', 'Billing'] : ['Kitchen', 'Billing', 'Statistics'];
    const got = i => q ? all.filter(o => (o - 1) % 3 === i) : b && i < 2 ? all.filter(o => (o - 1) % 2 === i) : all, hot = i => s.n && got(i).includes(s.n);
    return B(4, 66, 50, 44, 'Till') + L(56, 88, 78, 88, s.n ? 'on' : '') + B(80, 66, 56, 44, q ? 'Queue' : 'Topic', '', { s: 13 })
      + (b ? L(138, 80, 150, 64, s.n ? 'on' : 'pale') + B(146, 32, 48, 30, 'Queue', '', { s: 12 }) : '')
      + who.map((w, i) => { const y = 6 + i * 58, h = hot(i); return L(b && i < 2 ? 196 : 138, b && i < 2 ? 47 : 88, 208, y + 24, h ? 'on' : 'pale') + B(210, y, 106, 48, `${w}\n${got(i).join(' ') || '-'}`, h ? 'on' : '', { s: 13 }); }).join(''); },
  say: s => !s.n ? 'Nothing sent yet.' : s.m === 'queue' ? `Order ${s.n} goes to one cook. They share the work, so three cooks empty the queue faster than one. If Billing listened here as well, it would take orders away from the kitchen.`
    : s.m === 'topic' ? `Order ${s.n} is copied for each subscriber: ${s.n * 3} deliveries for ${s.n} order${s.n > 1 ? 's' : ''}. The till does not know who listens, so a fourth could join tomorrow.`
    : `Order ${s.n} is copied once for the kitchen and once for Billing. In the kitchen a queue gives it to one of two cooks. This is the usual set-up.`,
  acts: [['Place an order', s => { s.n++; }, s => s.n < 6]],
});
const WORK = ['Payment', 'Kitchen', 'Delivery', 'Points'], FACT = ['placed', 'paid', 'cooked', 'delivered'];
Play('p-dance', {
  ask: 'Add the points service and see which parts change. Then stop the kitchen, send an order through, and look for who notices.', h: 168,
  init: () => ({ m: 'lead', st: 0, down: 0, stuck: 0, add: 0, ed: 0 }), fresh: ['m'],
  picks: [{ k: 'm', q: 'Who knows the steps', o: [['lead', 'A leader'], ['dance', 'Nobody']] }],
  draw: s => { const lead = s.m === 'lead', ok = i => i === 3 ? s.st > 0 : i < s.st;
    return (lead ? B(70, 6, 180, 44, s.stuck ? 'Leader\nKitchen: no answer' : `Leader\norder 71: ${FACT[s.st]}`, s.ed || s.stuck ? 'bad' : '') : B(4, 12, 312, 32, `Announced: order ${FACT[s.st]}`, 'pale'))
      + WORK.slice(0, 3 + s.add).map((w, i) => { const x = 4 + i * 79, hot = i === s.st - 1 && !s.stuck || i === 3 && s.st === 1, off = i === 1 && s.down;
        return (lead ? L(100 + i * 40, 52, x + 37, 100, hot ? 'on' : i === 1 && s.stuck ? 'bad' : 'pale') : hot && i < 3 ? L(x + 37, 100, x + 37, 47, 'on') : L(x + 37, 46, x + 37, 100, hot ? 'on' : 'pale'))
          + B(x, 102, 74, 44, off ? `${w}\nstopped` : ok(i) ? `${w}\ndone` : w, off ? 'off' : i === 3 && s.ed ? 'bad' : ok(i) ? 'on' : '', { s: 13 }); }).join(''); },
  say: s => { const lead = s.m === 'lead';
    if (s.stuck) return lead ? 'The leader sent "cook this" and got no answer. It knows the order, the step and how long it has waited, so it can try again or call someone.' : '"Order paid" was announced, and nothing follows. Payment did its part and is happy. No one is responsible for noticing the silence, unless you build a watcher.';
    if (s.ed) return lead ? 'Two parts change: the new service, and the leader, who must learn the extra step.' : 'Only the new service is added. It listens for "order paid", and nobody else needs to know.';
    if (s.st === 3) return lead ? 'Delivered. The whole story of order 71 is in one place.' : 'Delivered. It worked without anyone in charge. To tell the story of order 71, you must collect the announcements.';
    if (s.st) return lead ? `${WORK[s.st - 1]} reports back, and the leader decides what comes next.` : `${WORK[s.st - 1]} announces "order ${FACT[s.st]}". Whoever cares will react.`;
    return lead ? 'The leader keeps the list of steps and tells each service when to work.' : 'Each service knows only which announcement to wait for.'; },
  acts: [['Next step', s => { s.ed = 0; if (s.st === 1 && s.down) s.stuck = 1; else { s.st++; s.stuck = 0; } }, s => s.st < 3 && !(s.stuck && s.down)],
    [s => s.down ? 'Start the kitchen' : 'Stop the kitchen', s => { s.down = 1 - s.down; s.stuck = 0; s.ed = 0; }, s => s.st < 2], ['Add points', s => { s.add = 1; s.ed = 1; }, s => !s.add && !s.st]],
});

/* ---------- 6 ---------- */
const EV = { b: ['Bake', 6], s: ['Sell', -2], w: ['Bin', -1] };
const stock = l => sum(l.map(k => EV[k][1])), waste = l => l.filter(k => k === 'w').length;
const put = k => s => { s.log.push(k); s.did = k; };
Play('p-replay', {
  ask: 'Bake, sell and throw away a few buns, and let the view read along. Then ask for a view that nobody thought of before.', h: 164,
  init: () => ({ v: 'left', log: ['b', 's', 'w'], pos: 0, did: '' }), change: (s, k) => { if (k === 'v') { s.pos = 0; s.did = 'new'; } },
  picks: [{ k: 'v', q: 'The view shows', o: [['left', 'Buns left'], ['waste', 'Buns thrown away']] }],
  draw: s => { const seen = s.log.slice(0, s.pos), f = s.v === 'left' ? stock : waste;
    return T(4, 16, 'The list of events', 'soft', { a: 'start' }) + upTo(8, i => { const e = EV[s.log[i]]; return B(4 + i * 39, 24, 36, 40, e ? `${e[0]}\n${e[1] > 0 ? '+' : '−'}${Math.abs(e[1])}` : '', !e ? 'off' : i < s.pos ? 'on' : '', { s: 12 }); }).join('')
      + B(4, 96, 150, 50, `From the list\n${f(s.log)}`) + B(166, 96, 150, 50, `The view\n${f(seen)}`, s.pos === s.log.length ? 'on' : 'bad') + T(241, 160, s.pos === s.log.length ? 'up to date' : `${s.log.length - s.pos} behind`, s.pos === s.log.length ? 'soft' : 'warn', { s: 12 }); },
  say: s => { const n = s.log.length - s.pos;
    if (s.did === 'new') return `A new view starts empty and reads the list from the first event. The facts were already there${waste(s.log) ? ', although nobody had asked for them' : ''}.`;
    if (s.did === 'again') return 'The view is gone, and nothing is lost. It can read the list again from the start.';
    if (s.did === 'read') return n ? `The view has read ${s.pos} of ${s.log.length} events. Anyone who looks at it now sees the past.` : 'The view has read everything and agrees with the list. It is a copy, and the list is the truth.';
    if (s.did) return `One line is added at the end, and no old line changes. The view has not read it yet, so for a moment it is ${n} behind.`;
    return 'Three things have happened. The view has read none of them yet.'; },
  acts: [['Bake 6', put('b'), s => s.log.length < 8], ['Sell 2', put('s'), s => s.log.length < 8 && stock(s.log) > 1], ['Throw away 1', put('w'), s => s.log.length < 8 && stock(s.log) > 0],
    ['View reads one', s => { s.pos++; s.did = 'read'; }, s => s.pos < s.log.length], ['Delete the view', s => { s.pos = 0; s.did = 'again'; }, s => s.pos > 0]],
});

/* ---------- 7 ---------- */
const STEP = ['Check', 'Shrink', 'Blur', 'Save'], SEC = [1, 2, 6, 1];
Play('p-belt', {
  ask: 'Photos pass through four steps. Press a step to give it one more worker. Get to 30 photos a minute with as few workers as you can.', h: 170,
  init: () => ({ w: [1, 1, 1, 1], last: -1, was: 10 }),
  draw: s => { const r = s.w.map((w, i) => 60 * w / SEC[i]), out = Math.min(...r);
    return STEP.map((n, i) => { const x = 4 + i * 80, slow = r[i] === out;
      return (i ? L(x - 9, 46, x - 1, 46, '', 0) : '') + tap('add', i, `Add a worker to ${n}`, B(x, 22, 70, 48, `${n}\n${SEC[i]} s each`, slow ? 'bad' : '', { s: 14, s2: 12 })) + upTo(s.w[i], k => O(x + 12 + k * 15, 84, 5, '', 'dot')).join('')
        + B(x, 100, 70, 10, '', 'pale', { r: 3 }) + B(x, 100, Math.max(4, 70 * out / r[i]), 10, '', slow ? 'bad' : 'on', { r: 3 }) + T(x + 35, 127, `${Math.round(100 * out / r[i])}% busy`, 'soft', { s: 12 }); }).join('')
      + T(160, 158, `${out} photos a minute, ${sum(s.w)} workers`); },
  say: s => { const r = s.w.map((w, i) => 60 * w / SEC[i]), out = Math.min(...r), slow = STEP.filter((_, i) => r[i] === out);
    const is = slow.length > 1 ? 'are' : 'is';
    if (s.last < 0) return 'One worker each. Blurring takes 6 seconds, so 10 photos a minute come out, however fast the others are.';
    if (s.last > 3) return 'Four workers is the most that fit at one step.';
    return out > s.was ? `More photos come out: ${out} a minute${out === 30 && sum(s.w) === 6 ? ', with the fewest workers possible' : ''}. ${and(slow)} ${is} the limit now.` : `Nothing gained. ${STEP[s.last]} ${60 * (s.w[s.last] - 1) / SEC[s.last] === out ? 'was only one of the slowest steps' : 'was already waiting for work, and now it waits more'}. ${and(slow)} ${is} still the limit.`; },
  taps: { add: (s, i) => { s.was = Math.min(...s.w.map((w, k) => 60 * w / SEC[k])); if (s.w[i] < 4) { s.w[i]++; s.last = i; } else s.last = 9; } },
});

/* ---------- 8 ---------- */
Play('p-ring', {
  ask: 'Let Dee order. Then press Email to stop it, order again, and compare the two ways. Start it again at the end.', h: 172,
  init: () => ({ m: 'call', up: [1, 1], ok: [0, 0], wait: [0, 0], did: '' }), fresh: ['m'],
  picks: [{ k: 'm', q: 'The shop', o: [['call', 'Calls and waits'], ['msg', 'Leaves a message']] }],
  draw: s => { const c = s.m === 'call', bad = s.did === 'bad';
    return O(26, 84, 21, 'Dee', bad ? 'bad' : s.did === 'ok' ? 'on' : '') + L(50, 84, 84, 84, s.did === 'ok' ? 'on' : bad ? 'bad' : '') + B(86, 60, 66, 48, 'Shop')
      + ['Stock', 'Email'].map((n, i) => { const y = 14 + i * 96, my = y + 24, f = bad && !s.up[i];
        return (c ? L(154, i ? 96 : 72, 222, my, f ? 'bad' : s.did === 'ok' ? 'on' : 'pale') : L(154, i ? 96 : 72, 164, my, 'pale', 0) + B(164, y + 7, 44, 34, s.wait[i] || '', s.wait[i] ? 'bad' : 'pale') + L(210, my, 222, my, 'pale'))
          + tap('sw', i, `${s.up[i] ? 'Stop' : 'Start'} ${n}`, B(224, y, 92, 48, `${n}\n${s.up[i] ? `${s.ok[i]} done` : 'stopped'}`, s.up[i] ? '' : 'off')); }).join('')
      + (c ? '' : T(186, 90, 'waiting', 'soft', { s: 12 })); },
  say: s => { const c = s.m === 'call';
    if (s.did === 'bad') return s.up[0] ? 'Dee sees an error after a long wait, because an email could not be sent. And the stock was already taken for an order that failed.' : 'Stock does not answer. The shop waits, gives up, and Dee sees an error.';
    if (s.did === 'ok') return c ? 'Dee waits for the shop, the stock and the email, one after the other: 100 + 200 + 900 ms. Then she knows that all three are done.' : `Dee has an answer after 100 ms.${s.wait[0] || s.wait[1] ? ' The rest waits in line until the service is back. The shop may say "received", and not yet "done".' : ' Stock and Email do their work a moment later.'}`;
    if (s.did === 'back') return 'It is back, and works through what was waiting. Nobody had to order again.';
    if (s.did === 'sw') return s.up[0] && s.up[1] ? 'Both are running.' : 'Something is stopped. What will Dee notice?';
    return c ? 'The shop calls Stock, waits, calls Email, waits, and then answers Dee.' : 'The shop puts a message in each box and answers Dee at once.'; },
  acts: [['Dee orders', s => { if (s.m === 'call') { s.did = s.up[0] && s.up[1] ? 'ok' : 'bad'; if (s.up[0]) { s.ok[0]++; if (s.up[1]) s.ok[1]++; } } else { s.did = 'ok'; [0, 1].forEach(i => { if (s.up[i]) s.ok[i]++; else s.wait[i]++; }); } }, s => Math.max(...s.ok) < 20 && Math.max(...s.wait) < 9]],
  taps: { sw: (s, i) => { s.up[i] = 1 - s.up[i]; s.did = 'sw'; if (s.up[i] && s.wait[i]) { s.ok[i] += s.wait[i]; s.wait[i] = 0; s.did = 'back'; } } },
});
const HOP = ['Website', 'Gateway', 'Orders', 'Stock'];
Play('p-retry', {
  ask: 'The database is down, and Ana clicks once. Change the numbers. How many calls reach the database?', h: 184,
  init: () => ({ who: 'all', k: 2, t: 2 }),
  picks: [{ k: 'who', q: 'Who tries again', o: [['all', 'Every level'], ['one', 'Only the first level']] }],
  ranges: [{ k: 'k', q: 'Levels above the database:', min: 1, max: 4 }, { k: 't', q: 'Tries at a level:', min: 1, max: 4 }],
  draw: s => { const c = i => !i ? 1 : s.who === 'all' ? s.t ** i : s.t, end = c(s.k), names = [...HOP.slice(4 - s.k), 'Database'];
    return names.map((n, i) => { const y = 8 + i * 35, last = i === s.k; return B(4, y, 82, 28, n, last ? 'off' : '', { s: 13 }) + B(94, y + 5, Math.max(4, 170 * c(i) / end), 18, '', last && end > 9 ? 'bad' : 'on', { r: 3 }) + T(272, y + 19, c(i), '', { a: 'start' }); }).join(''); },
  say: s => { const all = s.who === 'all', n = all ? s.t ** s.k : s.t;
    return s.t === 1 ? 'Nobody tries again. One click, one call. A short hiccup of the network now becomes an error for Ana.'
      : s.k === 1 ? `Only one level can retry, so both settings give ${n} calls.`
      : all ? `${n} calls for one click: ${upTo(s.k, () => s.t).join(' × ')}. Each level tries ${s.t} times, and each of those tries sets off the level below. A database in trouble gets more work, not less.`
      : `${n} calls. The levels below pass the error up at once, and one place decides whether to try again. Each retry does repeat the work in between.`; },
});

/* ---------- 9 ---------- */
Play('p-outbox', {
  ask: 'Go step by step, and crash at the worst moment. Then restart. Does the kitchen hear about the order?', h: 176,
  init: () => ({ m: 'two', st: 0, saved: 0, note: 0, got: 0, x: 0, end: '' }), fresh: ['m'],
  picks: [{ k: 'm', q: 'The program', o: [['two', 'Saves, then sends'], ['box', 'Uses an outbox']] }],
  draw: s => { const box = s.m === 'box';
    return B(108, 4, 104, 34, s.x ? 'Crashed' : 'Program', s.x ? 'bad' : '') + T(75, 60, 'Database', 'soft') + B(4, 68, 142, 100, '', 'pale') + (s.saved ? B(12, 76, 126, 36, 'Order 71', 'on') : B(12, 76, 126, 36, 'no order', 'off'))
      + (box ? s.note ? B(12, 122, 126, 38, `Message 71\n${s.note > 1 ? 'sent' : 'to send'}`, s.note > 1 ? '' : 'on', { s: 13 }) : B(12, 122, 126, 38, 'outbox empty', 'off') : '')
      + L(150, 118, 190, 118, s.got ? 'on' : 'pale') + T(255, 60, 'Kitchen', 'soft') + B(194, 68, 122, 100, '', 'pale') + (s.got ? B(202, 76, 106, 36, `${s.got} message${s.got > 1 ? 's' : ''}`, s.got > 1 ? 'bad' : 'on') + B(202, 122, 106, 38, 'bakes 1 cake', '', { s: 13 }) : T(255, 122, 'knows nothing', 'soft')); },
  say: s => { const box = s.m === 'box';
    if (s.x) return box ? (s.got ? 'It crashed after sending, but before writing down "sent".' : 'It crashed. But order and message were saved together, so the note is still there.') : 'It crashed between the two actions. The order is saved, and the message was only in memory.';
    if (s.end === 'lost') return 'The program runs again and knows of nothing left to do. The order is in the database, the kitchen never hears of it, and no error is shown anywhere.';
    if (s.end === 'back') return s.got ? 'After the restart the relay finds a message marked "to send". It cannot know that it was already sent.' : 'After the restart the relay finds the note in the outbox and picks up where it stopped.';
    if (box) return ['Take an order.', 'One transaction wrote the order and the message. Either both exist, or neither.', s.got > 1 ? 'Sent a second time. The kitchen sees the same message number, skips it, and still bakes one cake.' : 'The relay sent the message. It has not noted that down yet.', s.got > 1 ? 'Marked as sent. Twice delivered, once baked.' : 'Marked as sent. Order and kitchen agree.'][s.st];
    return ['Take an order.', 'The order is saved. The message has not been sent.', 'The message is sent. This time nothing went wrong in between.'][s.st]; },
  acts: [['Next step', s => { s.end = ''; s.st++; if (s.st === 1) { s.saved = 1; if (s.m === 'box') s.note = 1; } else if (s.st === 2) s.got++; else s.note = 2; }, s => !s.x && s.end !== 'lost' && s.st < (s.m === 'box' ? 3 : 2)],
    ['Crash', s => { s.x = 1; s.end = ''; }, s => !s.x && s.end !== 'lost' && s.st > 0 && s.st < (s.m === 'box' ? 3 : 2) && s.got < 2],
    ['Restart', s => { s.x = 0; if (s.m === 'box') { s.st = 1; s.end = 'back'; } else s.end = 'lost'; }, s => s.x]],
});
const ACT = ['Table', 'Money', 'Kitchen', 'Email'], WORD = [['', 'held', 'freed', ''], ['', 'taken', 'paid back', 'refused'], ['', 'accepted', '', 'too busy'], ['', 'sent', '', 'no answer']];
Play('p-saga', {
  ask: 'Choose what will go wrong, then press "Next" until it ends. What happens to the steps that had already worked?', h: 150,
  init: () => ({ f: 2, st: [0, 0, 0, 0], back: 0, tried: 0, end: '' }), fresh: ['f'],
  picks: [{ k: 'f', q: 'What goes wrong', o: [[1, 'The card'], [2, 'The kitchen'], [3, 'The email']] }],
  draw: s => ACT.map((n, i) => { const x = 4 + i * 79; return (i ? L(x - 5, 52, x, 52, '', 0) : '') + B(x, 26, 74, 52, `${n}\n${WORD[i][s.st[i]] || ' '}`, ['', 'on', 'off', 'bad'][s.st[i]], { s: 13 }); }).join('')
    + T(160, 14, s.back ? 'going back' : s.end ? '' : 'going forward', 'soft') + B(60, 98, 200, 44, `On Dee's bank statement\n${s.st[1] === 1 ? '−12.50' : s.st[1] === 2 ? '−12.50   +12.50' : 'nothing'}`, 'pale', { s: 13 }),
  say: s => { const [t, m, k, e] = s.st;
    if (s.end === 'no') return m === 2 ? 'All finished steps have been made up for. The past is not erased: Dee sees a payment and a refund. Each of these was a new, separate action.' : 'The table is free again, and no money moved. Checking what may fail early keeps the way back short.';
    if (s.end === 'yes') return 'Done. An email that fails is no reason to cancel a cake that is in the oven. After the point of no return you repeat, and do not undo.';
    if (e === 3) return 'The mail service does not answer. The kitchen has already begun, so there is no way back. What now?';
    if (s.back) return m === 2 ? 'The money goes back. Now the step before it.' : k === 3 ? 'The kitchen is too busy. No database can roll back the other two services: they finished long ago.' : 'The card is refused. The table is still held for Dee.';
    return k ? 'The kitchen accepts and starts. This is the point of no return.' : m ? 'The money is taken. Look at the statement: Dee can already see it.' : t ? 'The table is held. That is saved in its own database, and others can see it.' : 'Four services, four databases, one order.'; },
  acts: [['Next', s => { if (s.back) { const i = s.st.lastIndexOf(1); s.st[i] = 2; if (!s.st.includes(1)) { s.back = 0; s.end = 'no'; } return; }
    if (s.st[3] === 3) { s.st[3] = 1; s.end = 'yes'; return; }
    const i = s.st.indexOf(0); if (i === +s.f) { s.st[i] = 3; s.back = i < 3 ? 1 : 0; } else s.st[i] = 1; }, s => !s.end]],
});

/* ---------- 10 ---------- */
const ROOM = ['Menu', 'Search', 'Orders', 'Invoices', 'Reports'], VIS = [40, 25, 20, 10, 5], KNOT = [[0, 1], [0, 2], [2, 3], [2, 4], [3, 4]];
Play('p-fig', {
  ask: 'Move one part at a time by pressing it. Let one fail, and finish by switching the old system off.', h: 236,
  init: () => ({ on: [], did: '', x: -1, off: 0 }),
  draw: s => { const pc = sum(s.on.map(i => VIS[i])), isNew = i => s.on.includes(i);
    return B(100, 4, 120, 28, 'Router') + L(130, 34, 74, 56, pc < 100 ? 'on' : 'pale') + L(190, 34, 246, 56, pc ? 'on' : 'pale') + T(60, 42, `${100 - pc}%`) + T(262, 42, `${pc}%`)
      + (s.off ? '' : B(4, 60, 142, 172, '', 'pale')) + B(174, 60, 142, 172, '', 'pale') + T(75, 76, s.off ? 'gone' : 'Old system', 'soft') + T(245, 76, 'New system', 'soft')
      + ROOM.map((n, i) => tap('mv', i, `Move ${n} to the ${isNew(i) ? 'old' : 'new'} system`, B(isNew(i) ? 182 : 12, 83 + i * 29, 126, 25, `${n}, ${VIS[i]}%`, isNew(i) ? 'on' : i === s.x ? 'bad' : '', { s: 13, k: n }))).join(''); },
  say: s => { const c = KNOT.filter(([a, b]) => s.on.includes(a) !== s.on.includes(b)).length, n = s.on.length, pc = sum(s.on.map(i => VIS[i]));
    if (s.off) return 'Finished. One system to run and pay for again. The router and the translators can go too.';
    if (s.did === 'fail') return `${ROOM[s.x]} gave wrong answers, so the router sends it to the old system again. Because one part had moved, one part went back. Keep the old code until you are sure.`;
    if (n === 5) return 'All visits go to the new system. The old one is still running and still costs money. One job is left.';
    if (!n) return 'All visits go through the router to the old system. Nobody notices it yet, and that is the first step.';
    return `${pc}% of visits use the new system, and you run two. ${c} tie${c === 1 ? '' : 's'} between parts now cross${c === 1 ? 'es' : ''} the gap and need${c === 1 ? 's' : ''} a translator.` + (n === 4 ? ' It is tempting to stop here. Then you keep paying for both.' : ''); },
  acts: [['The newest part fails', s => { s.x = s.on.pop(); s.did = 'fail'; }, s => s.on.length && !s.off], ['Switch the old one off', s => { s.off = 1; }, s => s.on.length === 5 && !s.off]],
  taps: { mv: (s, i) => { if (s.off) return; s.did = ''; s.x = -1; if (s.on.includes(i)) s.on = s.on.filter(k => k !== i); else s.on.push(i); } },
});
})();
