/* The working models for this guide, in chapter order. Every clinic, person and number is invented. */
(() => {
const { T, B, L, O, tap } = PlayKit;
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const num = v => v.toLocaleString('en');
const line = (pts, c) => `<g class="l ${c}"><path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}"/></g>`;

/* ---------- 1 ---------- */
const SPEED = [[.4, 1.1], [1.6, 3.4]];
const flip = (k, on, off) => [s => s[k] ? off : on, s => { s[k] = s[k] ? 0 : 1; }];
Play('p-agree', {
  ask: 'Four people opened the same page. Add details to the sentence until only one of the four measurements decides.', h: 200,
  init: () => ({ n: 0, w: 0, d: 0 }),
  draw: s => T(160, 22, `"The page opens ${s.n ? 'in under 2 seconds' : 'fast'}${s.w || s.d ? '' : '."'}`) + (s.w || s.d ? T(160, 42, `${s.w ? 'in the Monday rush' : ''}${s.w && s.d ? ', ' : ''}${s.d ? 'on a phone' : ''}."`) : '')
    + T(135, 72, 'Office computer', 'soft') + T(248, 72, 'Phone on the bus', 'soft')
    + SPEED.map((r, i) => T(6, 109 + i * 56, i ? 'Rush' : 'Quiet', 'soft', { a: 'start' }) + r.map((v, j) => {
        const counts = (!s.w || i) && (!s.d || j);
        return B(82 + j * 113, 82 + i * 56, 106, 46, `${v} s${!counts ? '' : !s.n ? '\n?' : v < 2 ? '\npass' : '\nfail'}`, !counts ? 'off' : !s.n ? '' : v < 2 ? 'on' : 'bad'); }).join('')).join(''),
  say: s => { const c = (s.w ? 1 : 2) * (s.d ? 1 : 2);
    if (!s.n) return c === 1 ? 'You know which visit counts, and still nobody can say whether 3.4 seconds is "fast".' : 'Is 3.4 seconds fast? Is 1.1? Everyone may answer as they like, on the day you deliver.';
    return c === 4 ? 'Now each measurement passes or fails. But they disagree, and the seller will show you the office computer.'
      : c === 2 ? 'Closer. Two measurements still count, and they give two answers. Which one did the client mean?'
      : 'One case counts, and it fails. That is bad news, but everyone reads it the same way. Next you would add how often: for how many of 100 visits?'; },
  acts: [flip('n', 'Add a limit', 'Remove the limit'), flip('w', 'Add when', 'Remove when'), flip('d', 'Add the device', 'Remove the device')],
});

/* ---------- 2 ---------- */
Play('p-mean', {
  ask: 'Twenty people open the page. Let one of them wait very long. Which of the four numbers notice? Then try two.', h: 190,
  init: () => ({ k: 0, t: 6 }),
  ranges: [{ k: 'k', q: 'Slow visits, of 20:', min: 0, max: 8 }, { k: 't', q: 'A slow one takes:', min: 1, max: 10, show: v => v + ' s' }],
  draw: s => { const v = upTo(20, i => i < 20 - s.k ? .4 : s.t), avg = v.reduce((a, b) => a + b) / 20;
    return L(10, 120, 310, 120, '', 0) + v.map((x, i) => B(12 + i * 15, 120 - x * 10.5, 11, x * 10.5, '', x > .4 ? 'bad' : 'on', { r: 2 })).join('')
      + [['Average', avg], ['Median', v[9]], ['p95', v[18]], ['Slowest', v[19]]].map(([n, x], i) => T(44 + i * 77, 142, n, 'soft') + B(8 + i * 77, 150, 72, 32, `${x.toFixed(1)} s`, x >= 3 ? 'bad' : '')).join(''); },
  say: s => { const avg = (.4 * (20 - s.k) + s.t * s.k) / 20;
    return !s.k ? 'Everyone waits 0.4 seconds, and all four numbers agree. Real traffic is never this even.'
      : s.k === 1 ? `One person waits ${s.t} seconds. With 20 visits, p95 is the 19th in line, so it does not see them, and nor does the median. The slowest value does, and the average moves a little. Every number has a blind spot.`
      : `${s.k} of 20 wait ${s.t} seconds. The average, ${avg.toFixed(1)} s, is a time that nobody had. The median still says all is well. p95 shows what the slow visits are like.`; },
});
const STEP = [['Network', 120], ['Login check', 60], ['Free slots', 900], ['Doctor photos', 240], ['Draw the page', 180]];
Play('p-spend', {
  ask: 'The page takes 1,500 ms and may take 800. You can pay for three repairs, and each halves one step. Press the steps to spend them.', h: 206,
  init: () => ({ c: [0, 0, 0, 0, 0], left: 3 }),
  draw: s => { let at = 0; const ms = STEP.map(([, v], i) => v / 2 ** s.c[i]);
    return L(222, 6, 222, 176, 'bad', 0) + STEP.map(([n], i) => { const x = 118 + at * .13, w = ms[i] * .13, far = x + w > 265 || x + w > 190 && x + w < 226; at += ms[i];
      return tap('cut', i, `Halve ${n}, now ${Math.round(ms[i])} ms`, B(4, 6 + i * 34, 108, 28, n, s.c[i] ? 'on' : '', { s: 13 }) + B(x, 8 + i * 34, Math.max(3, w), 24, '', s.c[i] ? 'on' : 'pale', { r: 2 })) + T(x + w + (far ? -w - 5 : 5), 25 + i * 34, Math.round(ms[i]), 'soft', { a: far ? 'end' : 'start', s: 12 }); }).join('')
      + T(222, 196, 'limit 800', 'warn') + T(6, 196, `Total ${num(Math.round(at))} ms`, '', { a: 'start' }); },
  say: s => { const t = Math.round(STEP.reduce((a, [, v], i) => a + v / 2 ** s.c[i], 0));
    return s.left === 3 ? 'The steps run one after another, so their times add up. Three repairs to spend.'
      : t <= 800 ? `${num(t)} ms, inside the budget. One step held most of the time, so that is where the repairs paid.`
      : s.left ? `${num(t)} ms. ${s.left} repair${s.left > 1 ? 's' : ''} left.` : `${num(t)} ms and the money is gone. The same three repairs can reach the limit. Where was most of the time?`; },
  taps: { cut: (s, i) => { if (s.left) { s.c[i]++; s.left--; } } },
});

/* ---------- 3 ---------- */
Play('p-basket', {
  ask: 'Six visitors have filled a basket. Press a server to stop it, and press it again to start it. Then move the baskets and repeat.', h: 196,
  init: () => ({ m: 'mem', up: [1, 1, 1], at: [0, 1, 2, 0, 1, 2], lost: [0, 0, 0, 0, 0, 0], no: 0, back: 0 }), fresh: ['m'],
  picks: [{ k: 'm', q: 'Where the baskets are', o: [['mem', 'In each server'], ['db', 'In a shared store']] }],
  draw: s => s.up.map((u, i) => { const mine = s.at.map((a, p) => a === i ? p : -1).filter(p => p >= 0), x = 6 + i * 105;
      return tap('sw', i, `${u ? 'Stop' : 'Start'} server ${i + 1}`, B(x, 8, 98, 44, `Server ${i + 1}\n${u ? 'running' : 'stopped'}`, u ? '' : 'off', { s2: 12 })) + mine.map((p, j) => O(x + 19 + j % 3 * 30, 76 + (j / 3 | 0) * 32, 13, 'ABCDEF'[p], s.lost[p] ? 'bad' : 'on', { k: 'p' + p, s: 13 })).join(''); }).join('')
    + B(6, 152, 308, 36, s.m === 'db' ? 'Shared store: 6 baskets' : 'No shared store', s.m === 'db' ? 'on' : 'off'),
  say: s => { const l = s.lost.filter(Boolean).length;
    if (s.no) return 'This is the last one running, so it stays on. In real life nobody asks first.';
    if (s.m === 'mem') return l ? `${l} ${l > 1 ? 'people have' : 'person has'} lost the basket (orange). It was in the memory of the server that stopped.${s.back ? ' And the server that came back stands empty, because everyone is tied to another one.' : ''}`
      : 'Each server remembers its own visitors. It works well, as long as no server ever stops.';
    return s.back ? 'The server is back, and people are spread again. Any server can serve anyone.' : s.up.includes(0) ? 'They moved to another server, and the baskets came along. The store is now the thing that must not stop.' : 'The servers remember nothing. Stop one and watch the people.'; },
  taps: { sw: (s, i) => { s.no = 0;
    const load = j => s.at.filter(a => a === j).length, least = () => [0, 1, 2].filter(j => s.up[j]).sort((a, b) => load(a) - load(b))[0];
    if (s.up[i]) { if (s.up.reduce((a, b) => a + b) === 1) { s.no = 1; return; }
      s.up[i] = 0; s.back = 0; s.at.forEach((a, p) => { if (a === i) { s.at[p] = least(); if (s.m === 'mem') s.lost[p] = 1; } });
    } else { s.up[i] = 1; s.back = 1; if (s.m === 'db') { const live = [0, 1, 2].filter(j => s.up[j]); s.at = s.at.map((_, p) => live[p % live.length]); } } } },
});
const LAW = { own: [0, 0], lock: [.05, 0], talk: [.05, .02] };
const cap = (m, n) => n / (1 + LAW[m][0] * (n - 1) + LAW[m][1] * n * (n - 1));
Play('p-more', {
  ask: 'One server handles 100 requests a second. Add servers in each of the three cases. In which one should you stop, and when?', h: 196,
  init: () => ({ m: 'own', n: 1 }),
  picks: [{ k: 'm', q: 'The servers', o: [['own', 'Share nothing'], ['lock', 'Queue for one database'], ['talk', 'Also keep each other in step']] }],
  ranges: [{ k: 'n', q: 'Servers:', min: 1, max: 16 }],
  draw: s => { const X = n => 34 + (n - 1) * 18, Y = v => 164 - v * 9.2, c = m => line(upTo(16, i => [X(i + 1), Y(cap(m, i + 1))]), m === s.m ? 'on' : 'pale');
    return L(34, 164, 312, 164, '', 0) + L(34, 164, 34, 8, '', 0) + ['own', 'lock', 'talk'].filter(m => m !== s.m).map(c).join('') + c(s.m)
      + O(X(s.n), Y(cap(s.m, s.n)), 7, '', 'bad', { k: 'pt' }) + T(172, 186, 'Servers', 'soft') + T(42, 20, 'Requests a second', 'soft', { a: 'start' }) + T(42, 40, num(Math.round(cap(s.m, s.n) * 100)), '', { a: 'start' }); },
  say: s => { const v = Math.round(cap(s.m, s.n) * 100), per = Math.round(v / s.n);
    return s.n === 1 ? 'One server, 100 requests a second. All three cases start here.'
      : s.m === 'own' ? `${s.n} servers do ${num(v)}. Each one adds a full 100. Few real systems share nothing at all.`
      : s.m === 'lock' ? `${s.n} servers do ${num(v)}, or ${per} each. Every new one brings less, because they wait for the same database. This curve can flatten, but it does not turn down.`
      : s.n < 7 ? `${s.n} servers do ${num(v)}, or ${per} each. The waiting is joined by talking: ${s.n * (s.n - 1) / 2} pair${s.n > 2 ? 's' : ''} to keep in step.`
      : s.n === 7 ? `${num(v)} is the peak of this curve. The next server costs money and makes the whole slower.`
      : `${s.n} servers do ${num(v)}, less than seven did. With ${s.n * (s.n - 1) / 2} pairs to keep in step, they spend their time on each other.`; },
});

/* ---------- 4 ---------- */
const span = min => min >= 60 ? `${(min / 60).toFixed(1)} hours` : min >= 1 ? `${min.toFixed(min < 10 ? 1 : 0)} minutes` : min * 60 >= 1 ? `${Math.round(min * 60)} second${Math.round(min * 60) === 1 ? '' : 's'}` : 'under a second';
Play('p-chain', {
  ask: 'Compare a chain with a set of spares. Press a part to break it. Then add parts, and watch the time lost in a month.', h: 210,
  init: () => ({ m: 'all', a: '99', n: 3, off: [0, 0, 0, 0, 0] }), fresh: ['m', 'n'],
  picks: [{ k: 'm', q: 'To work, you need', o: [['all', 'All of them'], ['any', 'Any one of them']] }, { k: 'a', q: 'Each part is up', o: [['99', '99%'], ['99.9', '99.9%']] }],
  ranges: [{ k: 'n', q: 'Parts:', min: 1, max: 5 }],
  draw: s => { const off = s.off.slice(0, s.n), up = s.m === 'all' ? !off.includes(1) : off.includes(0), p = s.a / 100, w = 38;
    const pct = s.m === 'all' ? (p ** s.n * 100).toFixed(s.a === '99' ? 1 : 2).replace(/\.0$/, '') : s.n === 1 ? s.a : '99.' + '9'.repeat(s.n * (s.a === '99' ? 2 : 3) - 2);
    const box = (i, x, y) => tap('hit', i, `${s.off[i] ? 'Repair' : 'Break'} part ${i + 1}`, B(x, y, w, 24, s.off[i] ? 'down' : 'up', s.off[i] ? 'bad' : '', { s: 12 }));
    return O(20, 76, 15, 'You', '', { s: 11 }) + B(250, 58, 64, 36, up ? 'Works' : 'Down', up ? 'on' : 'bad')
      + (s.m === 'all' ? L(36, 76, 250, 76, up ? 'on' : 'bad', 0) + upTo(s.n, i => box(i, 40 + (i + .5) * 206 / s.n - w / 2, 64)).join('')
        : upTo(s.n, i => { const y = 76 + (i - (s.n - 1) / 2) * 29, c = s.off[i] ? 'pale' : 'on'; return L(36, 76, 124, y, c, 0) + L(162, y, 250, 76, c, 0) + box(i, 124, y - 12); }).join(''))
      + T(160, 172, `Expected: ${pct}% up`) + T(160, 194, `Down ${span((s.m === 'all' ? 1 - p ** s.n : (1 - p) ** s.n) * 43200)} in 30 days`, s.m === 'all' && s.n > 1 ? 'warn' : 'soft'); },
  say: s => { const off = s.off.slice(0, s.n).filter(Boolean).length;
    if (s.n === 1) return off ? 'One part, and it is down. So is everything.' : 'One part alone. Its number is your number. Now add more.';
    if (s.m === 'all') return off ? 'One break is enough to stop everything. It does not help that the others work.' : `${s.n} parts, all needed. Each adds its own bad days, so the whole is down longer than any single part.`;
    return !off ? 'Each spare multiplies the chance of failure by a small number. This holds only if they fail independently, which a bad release or a power cut does not respect.'
      : off === s.n ? 'All of them at once. The sum says this is very rare. A shared cause makes it far less rare.' : `${off} down, and you notice nothing. Do you have an alarm for that? Otherwise nobody repairs it, and the spare is gone.`; },
  taps: { hit: (s, i) => { s.off[i] = s.off[i] ? 0 : 1; } },
});
Play('p-rpo', {
  ask: 'You promised to lose at most 4 hours of work, and to be back within 3 hours. Find a crash that breaks the promise. Then keep it for every crash.', h: 172,
  init: () => ({ e: '12', c: 3, r: 2 }),
  picks: [{ k: 'e', q: 'Backup every', o: [['24', '24 h'], ['12', '12 h'], ['4', '4 h'], ['1', '1 h']] }],
  ranges: [{ k: 'c', q: 'The crash is at:', min: 1, max: 24, show: v => `${v}:00` }, { k: 'r', q: 'Repair takes:', min: 1, max: 6, show: v => v + ' h' }],
  draw: s => { const e = +s.e, X = h => 10 + h * 10, last = Math.floor((s.c - .01) / e) * e, lost = s.c - last;
    return upTo(Math.floor(last / e) + 1, i => L(X(i * e), 34, X(i * e), 62, 'on', 0)).join('') + T(10, 24, 'Backups', 'soft', { a: 'start' })
      + B(X(last), 66, lost * 10, 30, '', 'bad', { r: 2 }) + B(X(s.c), 66, s.r * 10, 30, '', '', { r: 2 }) + (last ? B(X(0), 66, last * 10, 30, '', 'on', { r: 2 }) : '')
      + L(X(s.c), 38, X(s.c), 64, 'bad') + T(Math.min(294, Math.max(28, X(s.c))), 30, 'crash')
      + B(8, 116, 148, 46, `Lost: ${lost} h of work\npromised: 4`, lost > 4 ? 'bad' : 'on', { s: 13 }) + B(164, 116, 148, 46, `Down: ${s.r} h\npromised: 3`, s.r > 3 ? 'bad' : 'on', { s: 13 }); },
  say: s => { const e = +s.e, lost = s.c - Math.floor((s.c - .01) / e) * e, w = `In the worst case you lose ${e} hour${e > 1 ? 's' : ''}, the time between two backups.`;
    return (lost > 4 ? `Everything typed since the last backup is gone: ${lost} hours. ` : e > 4 ? `Only ${lost} hour${lost > 1 ? 's' : ''} lost, and that is luck. Move the crash. ` : 'The data promise holds, wherever you put the crash. ')
      + w + (s.r > 3 ? ' And the repair is too slow. More backups do not help with that: practise the restore.' : ''); },
});

/* ---------- 5 ---------- */
const RIGHT = ['See the calendar', 'Move visits', 'See phone numbers', 'Read medical notes', 'Export all patients', 'Change staff rights'];
Play('p-keys', {
  ask: 'Dee plans visits and phones people. Take away what they do not need, and then steal their password.', h: 216,
  init: () => ({ on: [1, 1, 1, 1, 1, 1], thief: 0 }),
  draw: s => { const n = s.on.filter(Boolean).length, work = s.on[0] && s.on[1] && s.on[2], bad = s.on[3] || s.on[4] || s.on[5];
    return RIGHT.map((r, i) => tap('sw', i, `${s.on[i] ? 'Take away' : 'Give'}: ${r}`, B(6, 6 + i * 34, 164, 28, r, s.on[i] ? (s.thief ? 'bad' : 'on') : 'off', { s: 13 }))).join('')
      + O(246, 30, 20, s.thief ? 'Thief' : 'Dee', s.thief ? 'bad' : 'on', { s: 12 }) + L(224, 40, 176, 70, s.thief ? 'bad' : 'on')
      + B(184, 86, 130, 44, work ? 'Dee can do\nthe job' : 'Dee cannot do\nthe job', work ? '' : 'bad', { s: 13 })
      + B(184, 140, 130, 62, !s.thief ? 'Password\nsafe, today' : !n ? 'The thief gets\nnothing' : `The thief gets\n${n} of 6${bad ? '' : ',\nnone of the worst'}`, s.thief && bad ? 'bad' : '', { s: 13 }); },
  say: s => { const work = s.on[0] && s.on[1] && s.on[2], more = [3, 4, 5].filter(i => s.on[i]);
    if (!work) return 'Too tight. Dee will borrow a colleague\'s login to get the work done, and then the log is wrong too.';
    if (!s.thief) return more.length ? 'Dee can work. They also hold keys that they never use. "Everyone gets everything" is quick to set up.' : 'Dee can do the whole job, with three rights. Now test it.';
    return more.length ? `The thief has everything that Dee had, also what Dee never needed: ${more.map(i => RIGHT[i].toLowerCase()).join(', ')}.` : 'Still a bad day: names, times and phone numbers are out. But no medical notes, no full export, and no way to more. The password was stolen all the same, and the damage is smaller.'; },
  acts: [[s => s.thief ? 'Change the password' : 'Steal the password', s => { s.thief = s.thief ? 0 : 1; }]],
  taps: { sw: (s, i) => { s.on[i] = s.on[i] ? 0 : 1; } },
});
const FIELD = ['Name', 'Phone', 'Visit time', 'Birth date', 'Home address', 'ID number', 'Reason'];
Play('p-keep', {
  ask: 'This form books a visit and sends a reminder. Remove what that does not need. Then keep the data for a shorter time.', h: 206,
  init: () => ({ on: [1, 1, 1, 1, 1, 1, 1], y: 8 }),
  ranges: [{ k: 'y', q: 'Keep it for:', min: 1, max: 10, show: v => v + (v > 1 ? ' years' : ' year') }],
  draw: s => { const n = s.on.filter(Boolean).length, t = n * s.y * 2000, ok = s.on[0] && s.on[1] && s.on[2];
    return FIELD.map((f, i) => tap('sw', i, `${s.on[i] ? 'Remove' : 'Ask for'}: ${f}`, B(6, 6 + i * 28, 130, 24, f, s.on[i] ? 'on' : 'off', { s: 13 }))).join('')
      + B(150, 6, 164, 40, ok ? 'Booking works' : 'Cannot book', ok ? '' : 'bad')
      + T(150, 78, 'If it leaks, out go', 'soft', { a: 'start' }) + T(150, 104, num(t), '', { a: 'start', s: 22 }) + T(150, 124, 'facts about people', 'soft', { a: 'start' })
      + B(150, 138, 164, 24, '', 'pale') + (t ? B(150, 138, Math.max(4, t / 140000 * 164), 24, '', t > 40000 ? 'bad' : 'on') : ''); },
  say: s => { const ok = s.on[0] && s.on[1] && s.on[2], x = [3, 4, 5, 6].filter(i => s.on[i]).length, t = s.on.filter(Boolean).length * s.y * 2000;
    if (!ok) return 'Too little. Without a name, a phone number and a time, there is no booking and no reminder.';
    return x ? `${num(t)} facts, from 2,000 patients a year. For each extra box ask: which task fails without it? "It may be useful one day" is not a task.`
      : s.y > 2 ? `Only what the task needs. But ${s.y} years of old bookings still wait to be stolen. Who looks at them?`
      : `${num(t)} facts instead of 112,000, and nobody has to protect the rest. A real clinic must check first: a doctor may need more, and the law may set how long records are kept.`; },
  taps: { sw: (s, i) => { s.on[i] = s.on[i] ? 0 : 1; } },
});

/* ---------- 6 ---------- */
const SIZE = [1, 2, 3, 4, 6, 12], BAD = 7;
Play('p-batch', {
  ask: 'Twelve changes are ready, and one of them is broken. Release them all at once. Then start again with small batches.', h: 170,
  init: () => ({ z: 5, at: 0, fail: 0, out: 0, rel: 0, sus: 0 }), fresh: ['z'],
  ranges: [{ k: 'z', q: 'Changes in one release:', min: 0, max: 5, show: v => SIZE[v] }],
  draw: s => { const z = SIZE[s.z];
    return upTo(12, i => B(6 + i % 6 * 52, 8 + (i / 6 | 0) * 48, 47, 40, i === BAD && s.out ? 'out' : i + 1, i === BAD && s.out ? 'off' : i < s.at ? 'on' : s.fail && i < s.at + z ? 'bad' : i < s.at + z ? '' : 'pale')).join('')
      + T(8, 126, `Releases: ${s.rel}`, '', { a: 'start' }) + T(8, 152, `Suspects when it failed: ${s.sus || '-'}`, s.sus > 3 ? 'warn' : '', { a: 'start' }) + T(312, 126, `Live: ${s.at - (s.out && s.at > BAD ? 1 : 0)} of 12`, '', { a: 'end' }); },
  say: s => { const z = SIZE[s.z];
    if (s.fail) return z === 1 ? 'It failed, and there is one suspect: the change you just made. You still remember why you made it.' : `It failed. Any of these ${z} can be the cause, and rolling back takes ${z - 1} good change${z > 2 ? 's' : ''} away as well.`;
    if (s.at >= 12) return `Eleven good changes are live, after ${s.rel} releases. ` + (z >= 4 ? 'Few releases, and one long search.' : 'More releases and a short search. This pays only if a release is cheap, so automate it first.');
    return s.at ? `${s.at - (s.out && s.at > BAD ? 1 : 0)} change${s.at > 1 ? 's are' : ' is'} live and already of use to someone. The rest are waiting.` : `The next release holds ${z} change${z > 1 ? 's' : ''}. Nothing is live yet.`; },
  acts: [[s => s.fail ? 'Find it and take it out' : 'Release the next batch', s => { const z = SIZE[s.z];
    if (s.fail) { s.fail = 0; s.out = 1; if (z === 1) s.at++; } else { s.rel++; if (!s.out && s.at <= BAD && BAD < s.at + z) { s.fail = 1; s.sus = z; } else s.at = Math.min(12, s.at + z); } }, s => s.at < 12]],
});
const MESS = w => Math.log(1 + .06 * w) / .06, TIDY = w => w <= 3 ? 0 : Math.log(1 + .01 * (w - 3)) / .01;
Play('p-debt', {
  ask: 'Two teams start on the same messy code. One tidies up for three weeks first. Move through the weeks: when does that pay?', h: 200,
  init: () => ({ w: 3 }), ranges: [{ k: 'w', q: 'Week:', min: 1, max: 30 }],
  draw: s => { const X = w => 30 + w * 9.3, Y = v => 160 - v * 5.6, c = f => a => line(upTo(s.w + 1, i => [X(i), Y(f(i))]), a), all = f => line(upTo(31, i => [X(i), Y(f(i))]), 'pale');
    return L(30, 160, 312, 160, '', 0) + L(30, 160, 30, 10, '', 0) + all(MESS) + all(TIDY) + c(MESS)('bad') + c(TIDY)('on') + O(X(s.w), Y(MESS(s.w)), 6, '', 'bad', { k: 'm' }) + O(X(s.w), Y(TIDY(s.w)), 6, '', 'on', { k: 't' })
      + T(38, 20, 'Features done', 'soft', { a: 'start' }) + T(38, 42, `No tidying: ${MESS(s.w).toFixed(0)}`, 'warn', { a: 'start' }) + T(38, 62, `Tidied first: ${TIDY(s.w).toFixed(0)}`, 'good', { a: 'start' }) + T(170, 184, 'Weeks', 'soft'); },
  say: s => { const m = MESS(s.w), t = TIDY(s.w), slow = Math.round(100 / (1 + .06 * s.w));
    return s.w <= 3 ? 'The tidy team has nothing to show. If the product ends here, they wasted three weeks.'
      : t < m - .3 ? `The quick team is ahead, but slows down: it now works at ${slow}% of its first speed. That missing part is the interest.`
      : t < m + .3 ? 'They meet here. Before this week the shortcut was the better choice, and after it the tidy start is.'
      : `The tidy team is ${(t - m).toFixed(0)} feature${(t - m).toFixed(0) === '1' ? '' : 's'} ahead, and the gap grows. The quick team works at ${slow}% of its first speed. (Invented rates: your crossing point will differ.)`; },
});

/* ---------- 7 ---------- */
const lum = c => { const v = c.map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const PAPER = { white: [255, 255, 255], honey: [255, 207, 107] };
const ink = s => { const a = lum(PAPER[s.p]), b = lum([s.g, s.g, s.g]); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
Play('p-ink', {
  ask: 'A designer likes soft grey text. How light can it be before it fails level AA? Then change the paper and the size.', h: 176,
  init: () => ({ g: 160, p: 'white', z: 'body' }),
  picks: [{ k: 'p', q: 'Paper', o: [['white', 'White'], ['honey', 'Honey']] }, { k: 'z', q: 'Text', o: [['body', 'Normal'], ['big', 'Large (24 px)']] }],
  ranges: [{ k: 'g', q: 'Text colour:', min: 0, max: 220, step: 2, show: v => v < 60 ? 'dark' : v < 120 ? 'middle grey' : v < 170 ? 'light grey' : 'very light' }],
  draw: s => { const r = ink(s), need = s.z === 'big' ? 3 : 4.5;
    return `<rect x="8" y="8" width="304" height="84" rx="5" style="fill:rgb(${PAPER[s.p]})"/><text x="160" y="58" text-anchor="middle" style="fill:rgb(${s.g},${s.g},${s.g});font-size:${s.z === 'big' ? 24 : 16}px;font-weight:400">Your visit is on Monday</text>`
      + B(8, 104, 148, 62, `${(Math.floor(r * 100) / 100).toFixed(2)} to 1\nneeds ${need} to 1`, r >= need ? 'on' : 'bad', { s: 17, s2: 13 }) + B(164, 104, 148, 62, r >= need ? 'Passes AA' : 'Fails AA', r >= need ? 'on' : 'bad', { s: 17 }); },
  say: s => { const r = ink(s), need = s.z === 'big' ? 3 : 4.5;
    return r >= need ? (r < need + .5 ? `It passes, just. WCAG does not round up: ${need - .01} would fail. Leave a margin.` : 'It passes. Contrast is a ratio between the brightness of the text and the paper, so a tool can check it on every page.')
      : r >= 3 && need === 4.5 ? 'Too weak for normal text. The same colour would pass for large text, because big letters are easier to see.'
      : 'It fails. You may read it well on your good screen. Someone aged 80, or anyone in the sun, may not.'; },
});
const LOGIN = { en: ['English', 'Log in', 42], de: ['German', 'Anmelden', 68], fr: ['French', 'Se connecter', 88], pt: ['Portuguese', 'Iniciar sessão', 95] };
Play('p-stretch', {
  ask: 'The button was drawn in English. Change the language, then let a reader enlarge the text. When does it break, and what repairs it?', h: 130,
  init: () => ({ l: 'en', b: 'fix', z: 100 }),
  picks: [{ k: 'l', q: 'Language', o: Object.entries(LOGIN).map(([k, v]) => [k, v[0]]) }, { k: 'b', q: 'The button', o: [['fix', 'Fixed width'], ['grow', 'Grows with the text']] }],
  ranges: [{ k: 'z', q: 'Text size:', min: 100, max: 200, step: 25, show: v => v + '%' }],
  draw: s => { const [, t, w0] = LOGIN[s.l], k = s.z / 100, w = w0 * k, need = w + 24, box = s.b === 'fix' ? 80 : need, h = 24 + 16 * k, bad = w > box - 8;
    return `<g class="b ${bad ? 'bad' : 'on'}"><rect x="${160 - box / 2}" y="${56 - h / 2}" width="${box}" height="${h}" rx="6"/></g>` + (bad ? T(160, 56 + 14 * k * .34, t, '', { s: 14 * k }) : `<text x="160" y="${56 + 14 * k * .34}" text-anchor="middle" style="font-size:${14 * k}px;fill:var(--surface)">${t}</text>`)
      + T(160, 116, bad ? 'The text runs over the edge' : 'It fits', bad ? 'warn' : 'soft'); },
  say: s => { const [n, , w0] = LOGIN[s.l], w = w0 * s.z / 100, bad = s.b === 'fix' && w > 72;
    return s.b === 'grow' ? `The box follows the text, so ${n} at ${s.z}% fits. Now check what is beside it: a row of four such buttons must be able to wrap.`
      : bad ? (s.l === 'en' ? 'Even English breaks when someone needs larger text. The fixed width was the fault, not the language.' : `"Log in" has 6 characters. In ${n} the same button needs about ${(w0 / 42).toFixed(1)} times the width. On a real page the end may be cut off.`)
      : s.l === 'en' && s.z === 100 ? 'It fits, in the one case that the designer looked at.' : 'It still fits, with little room left.'; },
});

/* ---------- 8 ---------- */
const PLAN = [['Second server', 'copy'], ['Copy in another city', 'city'], ['Faster database', 'db'], ['Cache for 5 minutes', 'cache'], ['Second login step', 'two']];
const clinic = s => ({ down: 7 * (s.copy ? .1 : 1) * (s.city ? .1 : 1), ms: 1400 + (s.city ? 150 : 0) - (s.db ? 550 : 0) - (s.cache ? 700 : 0), old: s.cache ? 300 : 1, safe: s.two, cost: 200 + (s.copy ? 250 : 0) + (s.city ? 900 : 0) + (s.db ? 200 : 0) + (s.cache ? 30 : 0) + (s.two ? 20 : 0) });
const GOAL = c => [[`Down ${c.down < 1 ? c.down.toFixed(1) : Math.round(c.down)} h/month`, 'at most 1', c.down <= 1], [`Page in ${num(c.ms)} ms`, 'at most 900', c.ms <= 900], [`Slots ${c.old} s old`, 'at most 5', c.old <= 5], [c.safe ? 'Password + code' : 'Password only', 'two needed', c.safe], [`${num(c.cost)} a month`, 'at most 800', c.cost <= 800]];
Play('p-dials', {
  ask: 'The clinic set five limits. Press decisions on the left until all five are met.', h: 220,
  init: () => ({ copy: 0, city: 0, db: 0, cache: 0, two: 0, last: -1 }),
  draw: s => PLAN.map(([n, k], i) => tap('sw', i, `${s[k] ? 'Drop' : 'Choose'}: ${n}`, B(4, 6 + i * 42, 150, 36, n, s[k] ? 'on' : 'off', { s: 13 }))).join('')
    + GOAL(clinic(s)).map(([a, b, ok], i) => B(166, 6 + i * 42, 150, 36, `${a}\n${b}`, ok ? 'on' : 'bad', { s: 13, s2: 11 })).join(''),
  say: s => { const g = GOAL(clinic(s)), n = g.filter(x => x[2]).length, on = s.last >= 0 && s[PLAN[s.last][1]];
    if (n === 5) return 'All five hold. You gave up the copy in another city: a rare disaster there would mean a long day. Tell the client that sentence too.';
    const why = !on ? '' : { copy: 'One server can now fail quietly. It costs money each month. ', city: 'Very safe, and dear. Keeping two cities in step also slows each page. ', db: 'Quicker pages with fresh data, for a price. ', cache: 'Very quick and nearly free. But for 5 minutes people see slots that are already taken. ', two: 'A stolen password is no longer enough. Staff need some seconds more at each login. ' }[PLAN[s.last][1]];
    return `${why}${n} of 5 limits are met.` + (n === 4 && !g[4][2] ? ' Now the money is the problem.' : ''); },
  taps: { sw: (s, i) => { const k = PLAN[i][1]; s[k] = s[k] ? 0 : 1; s.last = i; } },
});
const ADD = [60, 40, 90, 50, 110, 30, 40, 25];
Play('p-gate', {
  ask: 'Merge the changes one by one without a check. Would you have stopped any of them? Then switch the check on.', h: 190,
  init: () => ({ m: 'no', n: 0 }), fresh: ['m'],
  picks: [{ k: 'm', q: 'The build', o: [['no', 'Has no check'], ['yes', 'Fails above 800 ms']] }],
  draw: s => { let v = 520; const h = [[v, 1]]; ADD.slice(0, s.n).forEach(a => { const ok = s.m === 'no' || v + a <= 800; h.push([v + a, ok]); if (ok) v += a; });
    const Y = x => 160 - x * .14;
    return h.map(([x, ok], i) => B(10 + i * 34, Y(x), 28, x * .14, '', !ok ? 'off' : x > 800 ? 'bad' : 'on', { r: 2, k: 'b' + i }) + T(24 + i * 34, 176, i ? `+${ADD[i - 1]}` : 'start', 'soft', { s: 11 })).join('') + L(6, Y(800), 314, Y(800), 'bad', 0) + T(314, 16, `Live: ${v} ms`, '', { a: 'end' }) + T(6, Y(800) - 6, 'limit 800', 'warn', { a: 'start', s: 12 }); },
  say: s => { let v = 520, stop = 0, now = 1; ADD.slice(0, s.n).forEach(a => { now = s.m === 'no' || v + a <= 800; if (now) v += a; else stop++; });
    if (!s.n) return 'The page takes 520 ms. Eight changes are waiting, each small and useful.';
    if (s.m === 'no') return v <= 800 ? `Plus ${ADD[s.n - 1]} ms. Nobody would notice that one.` : s.n < 8 ? `${v} ms, over the limit. No alarm, and no single change to blame.` : `${v} ms. Eight reasonable changes broke the promise together. Finding out now means digging through all of them.`;
    return !now ? `Stopped. This change would bring the page to ${v + ADD[s.n - 1]} ms. Its author hears it today, while they still know the code: make it lighter, or agree to move the limit.`
      : s.n < 8 ? `${v} ms, inside the limit, so it goes through.` : `${8 - stop} changes are in at ${v} ms, and ${stop} went back to their authors. The check also shows that the budget is almost spent.`; },
  acts: [['Merge the next change', s => { s.n++; }, s => s.n < 8]],
});
})();
