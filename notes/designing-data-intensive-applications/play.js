/* The working models for this book, in chapter order. Every shop, person and number is invented. */
(() => {
const { T, B, L, O, tap } = PlayKit;
const num = v => v.toLocaleString('en');
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* ---------- 1 ---------- */
Play('p-copies', {
  ask: 'Change the price, then see who knows about it. After that, lose one side.', h: 150,
  init: () => ({ v: 4, w: 4, src: 1, wh: 1 }),
  draw: s => B(8, 45, 122, 62, s.src ? `Shop database\nLatte ${s.v.toFixed(2)}` : 'Shop database\nLost', s.src ? 'on' : 'off')
    + L(134, 76, 186, 76, s.src && s.wh && s.v === s.w ? 'on' : 'pale') + T(160, 66, 'copy', 'soft')
    + B(190, 45, 122, 62, s.wh ? `Warehouse\nLatte ${s.w.toFixed(2)}` : 'Warehouse\nEmpty', !s.wh ? 'off' : s.v === s.w ? '' : 'bad')
    + T(69, 32, 'The original') + T(251, 32, 'The copy') + T(251, 128, !s.wh ? (s.src ? 'can be rebuilt' : 'cannot be rebuilt') : s.v === s.w ? 'up to date' : 'behind', (s.wh ? s.v === s.w : s.src) ? 'soft' : 'warn'),
  say: s => !s.src ? (s.wh ? `The original is gone. The warehouse can only tell you what it heard at the last copy, ${s.w.toFixed(2)}${s.v === s.w ? '' : `, and the change to ${s.v.toFixed(2)} is lost`}. This is the one to back up.` : 'Both are gone. A copy cannot save you if nobody kept the original.')
    : !s.wh ? 'Annoying, but not a disaster. Everything in the warehouse came from the shop, so copy it again.'
    : s.v !== s.w ? `Analysts still see ${s.w.toFixed(2)}. The two disagree, and you know which one to believe: the original.` : 'Both agree. One of them is the original, and the other is derived from it.',
  acts: [['Raise the price', s => { s.v += .5; }, s => s.src && s.v < 9], ['Copy it now', s => { s.w = s.v; s.wh = 1; }, s => s.src && (!s.wh || s.v !== s.w)],
    ['Lose the warehouse', s => { s.wh = 0; }, s => s.wh], ['Lose the shop database', s => { s.src = 0; }, s => s.src]],
});
Play('p-apart', {
  ask: 'Give it a lot of data and little work. How much do you pay for and not use?', h: 170,
  init: () => ({ m: 'one', work: 2, data: 5 }), picks: [{ k: 'm', q: 'How it is built', o: [['one', 'Together'], ['two', 'Apart']] }],
  ranges: [{ k: 'work', q: 'Work to do:', min: 1, max: 6 }, { k: 'data', q: 'Data to keep:', min: 1, max: 6 }],
  draw: s => { const top = Math.max(s.work, s.data), one = s.m === 'one';
    return T(8, 20, 'Computing', 'soft', { a: 'start' }) + T(8, 160, 'Storage', 'soft', { a: 'start' })
      + upTo(6, i => { const x = 10 + i * 51, c = i < s.work, d = i < s.data, on = one ? i < top : 0;
        return (on ? B(x - 3, 28, 50, 116, '', 'pale') : '') + (c || on ? B(x + 2, 34, 40, 40, c ? 'busy' : 'idle', c ? 'on' : 'off') : '') + (d || on ? B(x + 2, 96, 40, 40, d ? 'full' : 'none', d ? 'on' : 'off') : ''); }).join('')
      + (one ? '' : L(160, 78, 160, 93, '', 1)); },
  say: s => { const t = Math.max(s.work, s.data), idle = t * 2 - s.work - s.data;
    return s.m === 'one' ? (idle ? `You need ${t} machines, because each brings both parts. ${idle} part${idle > 1 ? 's are' : ' is'} paid for and unused.` : 'Work and data happen to match, so nothing is wasted. That rarely lasts.')
      : `You rent ${s.work} for computing and ${s.data} for storage, and each grows by itself. The price: all data now travels over the network.`; },
});

/* ---------- 2 ---------- */
Play('p-queue', {
  ask: 'Move the slider slowly from left to right. Where does it start to hurt?', h: 190,
  init: () => ({ p: 50 }), ranges: [{ k: 'p', q: 'How busy the server is:', min: 10, max: 95, step: 5, show: v => v + '%' }],
  draw: s => { const X = p => 40 + p * 2.7, Y = p => 160 - Math.min(2000, 100 / (1 - p / 100)) / 2000 * 135, w = Math.round(s.p / (100 - s.p));
    return `<g class="l on"><path d="M${upTo(96, i => `${X(i).toFixed(1)} ${Y(i).toFixed(1)}`).join('L')}"/></g>` + L(40, 160, 312, 160, '', 0) + L(40, 160, 40, 14, '', 0) + T(176, 180, 'How busy', 'soft') + T(46, 20, 'Wait', 'soft', { a: 'start' })
      + upTo(w, i => O(58 + i % 10 * 15, 50 + (i / 10 | 0) * 17, 6, '', 'dot', {})).join('') + (w ? T(52, 38, `${w} waiting or served`, '', { a: 'start' }) : '') + O(X(s.p), Y(s.p), 7, '', 'bad', { k: 'pt' }); },
  say: s => { const r = Math.round(100 / (1 - s.p / 100)); return `The work itself takes 100 ms. On average people wait ${num(r)} ms. ` + (s.p < 60 ? 'There is room, so nobody queues for long.' : s.p < 85 ? 'The machine still has time to spare, and the queue is already most of the wait.' : 'Five more points of load now cost more than the first fifty did.') + ' (One queue, random arrivals.)'; },
});
const FOL = [10, 1000, 100000, 1000000];
Play('p-feed', {
  ask: 'Find the setting where a famous account hurts the least.', h: 175,
  init: () => ({ m: 'write', f: 1 }), picks: [{ k: 'm', q: 'When the work is done', o: [['read', 'When someone reads'], ['write', 'When someone posts'], ['mix', 'A mix']] }],
  ranges: [{ k: 'f', q: 'Followers of the person posting:', min: 0, max: 3, show: v => num(FOL[v]) }],
  draw: s => { const F = FOL[s.f], big = F >= 100000, push = s.m === 'write' || s.m === 'mix' && !big, p = push ? F : 1, r = s.m === 'read' ? 200 : s.m === 'mix' && big ? 2 : 1, w = v => Math.max(4, Math.log10(v) / 6 * 296);
    return O(34, 38, 20, 'Post', 'on', { s: 12 }) + upTo(5, i => L(58, 38, 178, 14 + i * 13, push ? (big ? 'bad' : 'on') : 'pale', 0) + B(180, 8 + i * 13, 60, 11, '', push ? 'on' : 'off', { r: 3 })).join('') + T(280, 42, 'feeds', 'soft')
      + T(12, 98, `One post: ${num(p)} write${p > 1 ? 's' : ''}`, '', { a: 'start' }) + B(12, 104, w(p), 12, '', p > 50000 ? 'bad' : 'on', { r: 3 }) + T(12, 142, `One refresh: ${r} place${r > 1 ? 's' : ''} to look`, '', { a: 'start' }) + B(12, 148, w(r), 12, '', r > 50 ? 'bad' : 'on', { r: 3 }); },
  say: s => s.m === 'read' ? 'Posting is easy for everyone. But each reader follows 200 people here, so every refresh looks in 200 places, and people refresh all the time.'
    : s.m === 'write' ? (s.f > 1 ? `Reading is easy, but this one post means ${num(FOL[s.f])} deliveries.` : 'The post goes into each follower\'s feed. Reading then takes one look.')
    : s.f > 1 ? 'This account is too big to deliver. Its posts stay in one place, and readers add them when they look: two places, not 200.' : 'A normal account, so its posts are delivered. Only the famous few are handled differently.',
});

/* ---------- 3 ---------- */
Play('p-city', {
  ask: 'Rename the street. In "copied", press the records to correct them, and leave one out.', h: 170,
  init: () => ({ m: 'copy', ren: 0, ok: [0, 0, 0] }), fresh: ['m'], picks: [{ k: 'm', q: 'Where the street name is', o: [['copy', 'Copied into each record'], ['ref', 'Stored once']] }],
  draw: s => ['Ana', 'Ben', 'Cy'].map((p, i) => { const y = 14 + i * 50, now = s.ok[i] ? 'New Street' : 'Mill Street', bad = s.ren && !s.ok[i];
    return s.m === 'copy' ? tap('fix', i, `Correct ${p}'s record`, B(60, y, 200, 40, `${p}, ${now}`, bad ? 'bad' : s.ok[i] ? 'on' : '')) : B(8, y, 110, 40, `${p}, street 7`) + L(120, y + 20, 196, 84, 'on'); }).join('')
    + (s.m === 'ref' ? B(200, 60, 112, 50, `Street 7\n${s.ren ? 'New Street' : 'Mill Street'}`, 'on') : ''),
  say: s => { const k = s.ok.filter(Boolean).length; return s.m === 'ref' ? (s.ren ? 'One change, and everybody is right. The price: to show a record you must also look up the street. That is a join.' : 'Records hold only a number. The name is stored in one place.')
    : !s.ren ? 'Every record holds the full address, so showing one takes a single look. Now rename the street.' : k < 3 ? `${3 - k} of 3 still say Mill Street. If your program stops here, the data contradicts itself, and nothing tells you.` : 'All three are right again, after three changes. With a million records it would be a million.'; },
  acts: [['Rename the street', s => { s.ren = 1; }, s => !s.ren]], taps: { fix: (s, i) => { if (s.ren) s.ok[i] = 1; } },
});
const EV = [['Ana', 1], ['Ben', 1], ['Ana', 0], ['Cy', 1], ['Ben', 0], ['Ana', 1]];
Play('p-events', {
  ask: 'Add a few events and go back in time. Then invent a new view, and see that it already knows the past.', h: 190,
  init: () => ({ n: 0, at: 0, more: 0 }),
  draw: s => { const e = EV.slice(0, s.at), now = [...new Set(e.map(x => x[0]))].filter(p => e.findLast(x => x[0] === p)[1]), off = e.filter(x => !x[1]).length;
    return T(8, 18, 'Events, never changed', 'soft', { a: 'start' }) + EV.map((x, i) => i < s.n ? B(8 + i * 51, 26, 47, 44, `${x[0]}\n${x[1] ? 'booked' : 'left'}`, i < s.at ? 'on' : 'off', { s: 12, k: 'e' + i }) : B(8 + i * 51, 26, 47, 44, '', 'pale')).join('')
      + L(160, 74, 160, 92) + T(8, 104, 'Views, worked out from them', 'soft', { a: 'start' }) + B(8, 112, 148, 32, `Now: ${now.join(', ') || 'nobody'}`, '', { s: 13 }) + B(164, 112, 148, 32, `Cancelled: ${off}`, '', { s: 13 })
      + (s.more ? B(8, 150, 304, 32, `Ever booked: ${[...new Set(e.filter(x => x[1]).map(x => x[0]))].join(', ') || 'nobody'}`, 'on', { s: 13 }) : ''); },
  say: s => !s.n ? 'Nothing has happened yet.' : s.at < s.n ? `You are looking at the past, after ${s.at} of ${s.n} events. A table that only keeps the present could not show you this.` : s.more && s.n > 1 ? 'The new view is filled from the old events. Nobody planned it when they were written.' : EV[s.n - 1][1] ? `${EV[s.n - 1][0]} booked. The event was added at the end, and the views were worked out again.` : `${EV[s.n - 1][0]} cancelled. The booking is not erased. A second event says that it ended.`,
  acts: [['Next event', s => { s.n++; s.at = s.n; }, s => s.n < 6], ['Back in time', s => { s.at--; }, s => s.at > 0], ['Forward', s => { s.at++; }, s => s.at < s.n], ['Invent a view', s => { s.more = 1; }, s => !s.more]],
});

/* ---------- 4 ---------- */
Play('p-btree', {
  ask: 'Find 45. Then add 50, and watch what a full leaf does.', h: 190,
  init: () => ({ k: 45, lv: [[5, 12, 20], [30, 38, 45], [60, 71, 84]], st: 0, msg: '' }), change: s => { s.st = 0; s.msg = ''; },
  ranges: [{ k: 'k', q: 'Key:', min: 1, max: 99 }],
  draw: s => { const n = s.lv.length, sg = s.lv.slice(1).map(l => l[0]), i = s.lv.findLastIndex((l, j) => !j || s.k >= l[0]), w = 304 / n, X = j => 8 + w * j + w / 2, rw = Math.max(70, n * 34), rx = j => 160 - rw / 2 + rw * (j + .5) / n;
    return B(160 - rw / 2, 12, rw, 34, '', s.st > 0 ? 'on' : '') + sg.map((v, j) => T(160 - rw / 2 + rw * (j + 1) / n, 34, v, s.st > 0 ? 'inv' : '')).join('')
      + s.lv.map((l, j) => L(rx(j), 48, X(j), 88, s.st > 1 && j === i ? 'on' : 'pale') + upTo(3, r => B(X(j) - 23, 92 + r * 30, 46, 26, l[r] ?? '', l[r] == null ? 'pale' : s.st > 1 && j === i && l[r] === s.k ? 'on' : s.st > 1 && j !== i ? 'pale' : '', { k: l[r] == null ? '' : 'k' + l[r] })).join('')).join(''); },
  say: s => { const i = s.lv.findLastIndex((l, j) => !j || s.k >= l[0]), sg = s.lv.slice(1).map(l => l[0]), all = s.lv.flat().length, lo = sg[i - 1], hi = sg[i];
    if (s.msg) return s.msg; if (!s.st) return `${all} keys, in order, in small groups. The sign on top says where each group begins. We look for ${s.k}.`;
    const way = lo == null ? `${s.k} is below ${hi}` : hi == null ? `${s.k} is not below ${lo}` : `${s.k} is not below ${lo}, and it is below ${hi}`;
    return s.st === 1 ? `Stop 1, the sign. ${way}, so there is only one way to go.` : `Stop 2, the leaf. ${s.lv[i].includes(s.k) ? 'Found' : `${s.k} is not here, so it is nowhere`}. The other groups were never opened.`; },
  acts: [['Follow the sign', s => { s.msg = ''; s.st = s.st > 1 ? 1 : s.st + 1; }], ['Add this key', s => { const i = s.lv.findLastIndex((l, j) => !j || s.k >= l[0]), l = s.lv[i]; s.st = 2;
    if (l.includes(s.k)) { s.msg = `${s.k} is there already.`; return; }
    if (l.length === 3 && s.lv.length === 5) { s.msg = 'This leaf is full, and so is the sign above it. The sign would now split too, and get a new sign on top. That is the only way a B-tree grows taller.'; return; }
    l.push(s.k); l.sort((a, b) => a - b);
    if (l.length > 3) { s.lv.splice(i, 1, l.slice(0, 2), l.slice(2)); s.msg = `The leaf was full. It split into two, and the sign got a new entry, ${l[2]}. This extra work is what a write pays so that reads stay short.`; }
    else s.msg = `There was room, so only one leaf changed.`; }]],
});
Play('p-cols', {
  ask: 'Try all four combinations. When is a lot read for nothing?', h: 215,
  init: () => ({ q: 'avg', m: 'row' }), picks: [{ k: 'q', q: 'The question', o: [['one', 'Show order 3'], ['avg', 'Average price']] }, { k: 'm', q: 'How it lies on disk', o: [['row', 'Row by row'], ['col', 'Column by column']] }],
  draw: s => { const D = [['1', 'Tea', 'Mon', '3'], ['2', 'Cake', 'Mon', '5'], ['3', 'Tea', 'Tue', '3'], ['4', 'Soup', 'Tue', '7'], ['5', 'Cake', 'Wed', '5']], want = (r, c) => s.q === 'one' ? r === 2 : c === 3, read = (r, c) => want(r, c) || s.q === 'avg' && s.m === 'row', cl = (r, c) => want(r, c) ? 'on' : read(r, c) ? 'bad' : '';
    let o = ['Order', 'Item', 'Day', 'Price'].map((h, c) => T(50 + c * 73, 16, h, 'soft')).join('') + D.map((l, r) => l.map((v, c) => B(16 + c * 73, 23 + r * 24, 68, 21, v, cl(r, c), { s: 13, r: 3 })).join('')).join('') + T(8, 168, 'On disk, in one long line', 'soft', { a: 'start' });
    for (let i = 0; i < 20; i++) { const r = s.m === 'row' ? i / 4 | 0 : i % 5, c = s.m === 'row' ? i % 4 : i / 5 | 0; o += B(8 + i * 15.2, 176, 13.5, 24, D[r][c][0], cl(r, c), { s: 10, r: 2, k: 'd' + r + c }); } return o; },
  say: s => ({ onerow: 'All four values lie next to each other. One short read. This is what a till needs.', onecol: 'The four values lie in four different places. Fine for one order, and slow for a busy till.', avgrow: 'You wanted 5 prices and read all 20 values. The red ones were read for nothing. Real tables can have a hundred columns.', avgcol: 'The 5 prices lie together, so nothing else is read. Similar values side by side also pack down well.' })[s.q + s.m],
});
const PTS = (() => { const c = [[75, 60], [235, 52], [88, 168], [240, 165]], o = []; let r = 7; const f = () => (r = r * 16807 % 2147483647) / 2147483647; c.forEach(([x, y]) => upTo(10, () => { const a = f() * 6.28, d = 14 + f() * 48; o.push([x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d * .9]); })); return { c, o }; })();
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const near = s => { const g = p => PTS.c.map((c, i) => [dist(c, p), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), q = [s.x, s.y], k = s.m === 'all' ? 4 : +s.m, open = g(q).slice(0, k), see = PTS.o.map((p, i) => open.includes(g(p)[0]) ? i : -1).filter(i => i >= 0), best = l => l.reduce((a, b) => dist(PTS.o[b], q) < dist(PTS.o[a], q) ? b : a); return { see, found: best(see), real: best(PTS.o.map((_, i) => i)) }; };
const ASK = (() => { const o = [[125, 88]]; for (let y = 60; y < 170 && o.length < 2; y += 3) for (let x = 100; x < 230 && o.length < 2; x += 3) { const r = near({ x, y, m: '1' }); if (r.found !== r.real && dist(PTS.o[r.real], [x, y]) > 22 && near({ x, y, m: '2' }).found === r.real) o.push([x, y]); } o.push([245, 175], [215, 95]); return o; })();
Play('p-near', {
  ask: 'Press anywhere on the map to ask something. Find a place where the quick way misses the best answer.', h: 225,
  init: () => ({ m: '1', i: 0, x: ASK[0][0], y: ASK[0][1] }), picks: [{ k: 'm', q: 'Where to look', o: [['all', 'Everywhere'], ['1', 'Nearest group'], ['2', 'Two groups']] }],
  at: (s, x, y) => { s.x = Math.max(10, Math.min(310, x)); s.y = Math.max(10, Math.min(215, y)); },
  draw: s => { const n = near(s); return PTS.o.map((p, i) => i === n.found || i === n.real ? '' : O(p[0], p[1], 5, '', n.see.includes(i) ? '' : 'pale')).join('') + PTS.c.map(c => T(c[0], c[1] + 5, '+', 'soft', { s: 20 })).join('')
    + L(s.x, s.y, PTS.o[n.found][0], PTS.o[n.found][1], 'on', 0) + O(...PTS.o[n.found], 7, '', 'on') + (n.real !== n.found ? O(...PTS.o[n.real], 7, '', 'bad') : '') + O(s.x, s.y, 10, '?', '', { k: 'q', s: 13 }); },
  say: s => { const n = near(s); return `Compared with ${n.see.length} of 40 texts. ` + (n.real === n.found ? (s.m === 'all' ? 'Always right, and always the full amount of work. With a million texts that is too slow.' : 'It found the best one, with less work.') : 'It missed. The red one is closer, but it belongs to a group that was not opened. No error is shown.') + ' Each dot is a text, and close means similar.'; },
  acts: [['Another question', s => { s.i = (s.i + 1) % ASK.length; [s.x, s.y] = ASK[s.i]; }]],
});

/* ---------- 5 ---------- */
const FM = {
  json: [['{"name":', 'n', 8], ['"Ana"', 'v', 5], [',"seat":', 'n', 8], ['300', 'v', 3], ['}', 's', 1]],
  proto: [['0A', 't', 1, 'field 1, text'], ['03', 's', 1, 'length 3'], ['41 6E 61', 'v', 3, 'Ana'], ['10', 't', 1, 'field 2, number'], ['AC 02', 'v', 2, '300']],
  avro: [['06', 's', 1, 'length 3'], ['41 6E 61', 'v', 3, 'Ana'], ['D8 04', 'v', 2, '300']] };
Play('p-bytes', {
  ask: 'The same record, three ways. Look for the field names, then see what happens later.', h: 180,
  init: () => ({ f: 'json', c: 'no' }), picks: [{ k: 'f', q: 'Format', o: [['json', 'JSON'], ['proto', 'Protocol Buffers'], ['avro', 'Avro']] }, { k: 'c', q: 'Later', o: [['no', 'Nothing changes'], ['ren', 'A field is renamed'], ['lost', 'The schema is lost']] }],
  draw: s => { const l = FM[s.f], w = l.map(x => Math.max(34, x[0].length * 7.6 + 12)), tot = l.reduce((a, x) => a + x[2], 0); let x = 8, y = 34, o = T(8, 20, 'name: Ana, seat: 300', 'soft', { a: 'start' });
    l.forEach((t, i) => { const bad = s.c === 'ren' && t[1] === 'n' || s.c === 'lost' && (s.f === 'avro' || s.f === 'proto' && t[1] === 't'); if (s.f === 'json') { if (x + w[i] > 312) { x = 8; y += 40; } o += B(x, y, w[i], 32, t[0], bad ? 'bad' : t[1] === 'v' ? 'on' : ''); x += w[i] + 5; } else { o += B(8, y, 84, 23, t[0], bad ? 'bad' : t[1] === 'v' ? 'on' : '', { s: 13 }) + T(102, y + 16, t[3], '', { a: 'start' }); y += 26; } });
    return o + T(312, 20, `${tot} bytes`, '', { a: 'end' }); },
  say: s => ({ jsonno: 'The names travel with every record. Easy to read, and wasteful when there are a million of them.', protono: 'Names are replaced by field numbers. The schema says that 1 is the name and 2 is the seat.', avrono: 'Only the values. The reader needs the schema the data was written with to know what they are.',
    jsonren: 'Old records still carry the old name. New code looks for the new one and finds nothing.', protoren: 'Nothing breaks. Only the number is in the data, so the name may change. The number never may.', avroren: 'Avro matches by name. If the new schema lists the old name as an alias, new code can read old data. Old code still cannot read the new data.',
    jsonlost: 'You can still read it and guess what it means. This is why JSON is popular between strangers.', protolost: 'You can still tell the fields apart, but nobody knows what field 2 is.', avrolost: 'Now these are just six bytes. Nothing says where one value ends. So keep the schema with the file, or in a registry.' })[s.f + s.c],
});
const JOB = ['Check', 'Charge', 'Send'];
Play('p-durable', {
  ask: 'Try to charge the customer twice. Crash in the middle of "Charge", then restart.', h: 170, fresh: ['m'],
  init: () => ({ m: 'top', i: 0, n: [0, 0, 0], up: 1, twice: 0 }), picks: [{ k: 'm', q: 'After a crash', o: [['top', 'Start from the top'], ['log', 'Skip finished steps'], ['id', 'Skip, and send a number']] }],
  draw: s => JOB.map((j, i) => B(8 + i * 106, 18, 92, 40, j, i < s.i ? 'on' : i === s.i && !s.up ? 'bad' : '') + (i < 2 ? L(101 + i * 106, 38, 112 + i * 106, 38) : '') + T(54 + i * 106, 78, i < s.i ? (s.m === 'top' ? 'done' : 'written down') : '', 'soft', { s: 12 })).join('')
    + B(8, 98, 148, 56, `Card charged\n${s.n[1]} time${s.n[1] === 1 ? '' : 's'}`, s.n[1] > 1 ? 'bad' : s.n[1] ? 'on' : '') + B(164, 98, 148, 56, `Parcels sent\n${s.n[2]}`, s.n[2] > 1 ? 'bad' : s.n[2] ? 'on' : ''),
  say: s => !s.up ? `The program stopped${s.mid ? ` during "${JOB[s.i]}". The step was done, but there was no time to write that down` : ''}. Now restart it.` : s.n[1] > 1 || s.n[2] > 1 ? (s.m === 'top' ? 'It began again and repeated what was already done. The customer notices before you do.' : 'Skipping finished steps was not enough. The step was done but not written down, so it was done again.')
    : s.twice ? 'The step ran twice, but with the same number. The other side saw that and did nothing the second time.' : s.i > 2 ? 'Order finished. One charge, one parcel.' : s.i ? `"${JOB[s.i - 1]}" is done. Next comes "${JOB[s.i]}".` : 'An order comes in. Three steps, on systems that do not belong to you.',
  acts: [['Do the next step', s => { step(s); s.i++; }, s => s.up && s.i < 3], ['Crash in the middle of it', s => { step(s); s.up = 0; s.mid = 1; }, s => s.up && s.i < 3], ['Restart', s => { s.up = 1; s.mid = 0; if (s.m === 'top') { s.i = 0; } }, s => !s.up]],
});
function step(s) { if (s.m === 'id' && s.n[s.i]) s.twice = 1; else s.n[s.i]++; }

/* ---------- 6 ---------- */
Play('p-conflict', {
  ask: 'Two phones without a network change the same list. Bring them together in four ways.', h: 200, fresh: ['m'],
  init: () => ({ m: 'last', done: 0 }), picks: [{ k: 'm', q: 'How to settle it', o: [['last', 'Last one wins'], ['both', 'Keep both'], ['join', 'Join the lists'], ['ops', 'Merge the changes']] }],
  draw: s => B(8, 26, 146, 62, 'milk, tea\n(added tea)') + B(166, 26, 146, 62, 'jam\n(added jam, no milk)', '', { s: 13 }) + T(81, 18, 'Ana, at 10:01') + T(239, 18, 'Ben, at 10:02')
    + (s.done ? L(81, 92, 130, 126, s.m === 'last' ? 'pale' : 'on') + L(239, 92, 190, 126, 'on') + (s.m === 'both' ? B(30, 130, 126, 46, 'milk, tea') + B(164, 130, 126, 46, 'jam') : B(70, 130, 180, 46, { last: 'jam', join: 'milk, tea, jam', ops: 'tea, jam' }[s.m], s.m === 'ops' ? 'on' : 'bad')) + T(160, 194, 'After they meet', 'soft') : T(160, 150, 'Both began with: milk', 'soft')),
  say: s => !s.done ? 'Both were told "saved". Neither knows about the other.' : { last: 'Ben\'s phone shows the later time, so that list wins. Neither knew of the other, so this is close to a coin toss. Ana\'s tea is gone, and Ana was told that it was saved.', both: 'Nothing is lost, and a person has to choose. Honest, but tiring if it happens often.', join: 'Everything from both lists. But Ben had taken the milk off, and it came back.', ops: 'It joins what each of them did: add tea, add jam, remove milk. Types of data that do this by themselves are called CRDTs.' }[s.m],
  acts: [['The network is back', s => { s.done = 1; }, s => !s.done]],
});
Play('p-quorum', {
  ask: 'Set both numbers so that a reader always meets the newest value. Both go to every machine, and the numbers say how many answers are enough. Then press machines to switch them off.', h: 170,
  init: () => ({ w: 2, r: 2, off: [0, 0, 0, 0, 0] }), ranges: [{ k: 'w', q: 'A write waits for:', min: 1, max: 5, show: v => `${v} of 5` }, { k: 'r', q: 'A read waits for:', min: 1, max: 5, show: v => `${v} of 5` }],
  draw: s => { const up = [0, 1, 2, 3, 4].filter(i => !s.off[i]), W = up.length >= s.w ? up.slice(0, s.w) : [], R = up.length >= s.r ? up.slice(-s.r) : [];
    return [0, 1, 2, 3, 4].map(i => { const w = W.includes(i), r = R.includes(i), x = 35 + i * 62.5; return T(x, 24, w ? 'write' : '', 'good') + tap('off', i, `Machine ${i + 1}, ${s.off[i] ? 'off' : 'on'}`, B(x - 26, 36, 52, 62, s.off[i] ? 'off' : w ? 'new' : 'old', s.off[i] ? 'off' : w && r ? 'on' : w ? 'on' : r ? 'bad' : '')) + T(x, 122, r ? 'read' : '', '') + (w && r ? T(x, 142, 'meets', 'good') : ''); }).join(''); },
  say: s => { const u = 5 - s.off.filter(Boolean).length, sum = s.w + s.r; if (u < s.w) return `Only ${u} machines are up and a write needs ${s.w}, so nobody can save.`; if (u < s.r) return `Only ${u} machines are up and a read needs ${s.r}, so nobody can read.`;
    const meet = s.w + s.r - u; return sum > 5 ? `${s.w} + ${s.r} is more than 5, so the two groups must share a machine. Here they share ${Math.min(meet, s.w, s.r)}, and the reader should see the new value.` : meet > 0 ? 'They meet now, but only because machines are off. With all five up it would be luck.' : `${s.w} + ${s.r} is not more than 5. This is the unlucky case: the first answers came only from machines that missed the write.`; },
  taps: { off: (s, i) => { s.off[i] ^= 1; } },
});

/* ---------- 7 ---------- */
const PC = [1, 2, 5, 10, 100];
Play('p-hot', {
  ask: 'One post gets 1,000 likes a second. Cut its key into pieces until no machine is overloaded.', h: 185,
  init: () => ({ p: 0 }), ranges: [{ k: 'p', q: 'Pieces of the key:', min: 0, max: 4, show: v => PC[v] }],
  draw: s => { const p = PC[s.p]; return L(8, 88, 312, 88, 'bad', 0) + T(312, 82, 'more than this is too much', 'warn', { a: 'end', s: 12 }) + upTo(10, i => { const v = i < p ? 1000 / Math.min(p, 10) : 0, h = v / 1000 * 135; return (v ? B(12 + i * 30, 155 - h, 24, h, '', v > 500 ? 'bad' : 'on', { r: 2 }) : '') + T(24 + i * 30, 172, i + 1, 'soft', { s: 12 }); }).join(''); },
  say: s => { const p = PC[s.p], m = 1000 / Math.min(p, 10); return `The busiest machine takes ${num(m)} writes a second. To show the total, a reader must collect ${p === 1 ? 'one number' : p + ' numbers and add them up'}. ` + (p === 1 ? 'Hashing does not help, because one key lives in one place.' : p === 100 ? 'With this tidy placement, more pieces than machines gain nothing. In reality pieces land by chance, so some extra ones even out the load. Every piece still makes reading harder.' : 'So do this only for the few keys that need it.'); },
});
Play('p-index', {
  ask: 'Count the machines that must work in each of the four cases.', h: 190,
  init: () => ({ m: 'local', q: 'find' }), picks: [{ k: 'm', q: 'Kind of index', o: [['local', 'Local'], ['global', 'Global']] }, { k: 'q', q: 'What happens', o: [['find', 'Find all red things'], ['save', 'Save a red mug']] }],
  draw: s => { const g = s.m === 'global', f = s.q === 'find', order = f ? (g ? [0, 3] : [0, 3]) : [2], index = f ? (g ? [1] : [0, 1, 2, 3]) : g ? [1, 3] : [2], it = ['red cup', 'blue mug', f ? 'blue cup' : 'red mug', 'red hat'], ix = g ? ['blue', 'red', 'cup, hat', 'mug'] : ['its own', 'its own', 'its own', 'its own'];
    return T(8, 18, 'Orders', 'soft', { a: 'start' }) + T(8, 106, 'Index', 'soft', { a: 'start' }) + upTo(4, i => { const x = 8 + i * 77; return B(x, 26, 72, 50, it[i], order.includes(i) ? 'on' : '', { s: 13 }) + B(x, 114, 72, 44, ix[i], index.includes(i) ? 'on' : '', { s: 13 }) + T(x + 36, 178, `Machine ${i + 1}`, 'soft', { s: 12 }); }).join(''); },
  say: s => ({ localfind: 'Every machine must search its own index, because any of them may have something red. All 4 work, and you wait for the slowest.', localsave: 'Order and index entry are on the same machine. Only 1 works. Quick and simple.', globalfind: 'Machine 2 has the whole list for "red". It names two orders, and you fetch them from machines 1 and 4. Machine 3 is left alone.', globalsave: 'The order goes to machine 3, "red" is on machine 2 and "mug" on machine 4. One save, 3 machines. Often the index is updated a little later.' })[s.m + s.q],
});

/* ---------- 8 ---------- */
Play('p-snap', {
  ask: 'The report adds up two accounts while money moves between them. Get a wrong total.', h: 190, fresh: ['m'],
  init: () => ({ m: 'rc', mv: 0, r: [null, null] }), picks: [{ k: 'm', q: 'Isolation level', o: [['rc', 'Read committed'], ['si', 'Snapshot']] }],
  draw: s => ['A', 'B'].map((a, i) => { const x = 8 + i * 158; return T(x + 73, 18, `Account ${a}`) + B(x, 26, 146, 30, '500, first version', s.mv ? (s.m === 'si' ? '' : 'off') : '', { s: 13 }) + (s.mv ? B(x, 60, 146, 30, `${i ? 600 : 400}, after the move`, '', { s: 13, k: 'n' + i }) : '') + (s.r[i] != null ? L(x + 73, 96, x + 73, 116, 'on') : '') + B(x, 120, 146, 28, s.r[i] == null ? 'not read yet' : `report read ${s.r[i]}`, s.r[i] == null ? 'off' : 'on', { s: 13 }); }).join('')
    + (s.r[0] != null && s.r[1] != null ? T(160, 176, `Total in the report: ${num(s.r[0] + s.r[1])}`, s.r[0] + s.r[1] === 1000 ? 'good' : 'warn', { s: 16 }) : T(160, 176, 'There is 1,000 in all, always', 'soft')),
  say: s => { const [a, b] = s.r, t = a + b; if (a == null || b == null) return !s.mv && a == null && b == null ? 'The report has begun and has read nothing yet. You decide what happens next.' : s.mv && s.m === 'si' ? 'The money moved. The old versions are kept, because a report that began earlier still needs them.' : s.mv ? 'The money moved, and the report sees only what is newest at each moment.' : 'One account is read. If the money moves now, what will the report add up?';
    return t === 1000 ? (s.m === 'si' ? 'Right. The report saw everything as it was when it began, whatever happened since.' : 'Right this time, because nothing moved between the two reads. Try another order.') : `Wrong. It saw one account before the move and one after it. Every number it read was true, and the total never was.`; },
  acts: [['Report reads A', s => { s.r[0] = s.mv && s.m === 'rc' ? 400 : 500; }, s => s.r[0] == null], ['Money moves from A to B', s => { s.mv = 1; }, s => !s.mv], ['Report reads B', s => { s.r[1] = s.mv && s.m === 'rc' ? 600 : 500; }, s => s.r[1] == null]],
});
Play('p-2pc', {
  ask: 'Stop the coordinator at different moments. Find the one where everybody is stuck.', h: 200, fresh: ['v'],
  init: () => ({ v: 'yes', p: 0, up: 1, end: '' }), picks: [{ k: 'v', q: 'The stock service', o: [['yes', 'Can do it'], ['no', 'Cannot']] }],
  draw: s => { const st = i => s.end ? s.end : s.p < 2 ? 'waiting' : i && s.v === 'no' ? 'said no' : 'said yes', lock = i => !s.end && s.p >= 2 && !(i && s.v === 'no');
    return B(90, 12, 140, 46, s.up ? `Coordinator\n${s.p >= 3 ? 'decision written' : s.p ? 'asking' : 'ready'}` : 'Coordinator\nstopped', s.up ? '' : 'bad', { s: 13 }) + [0, 1].map(i => { const x = 8 + i * 164, c = x + 70; return L(i ? 190 : 130, 62, c, 104, s.p && s.up ? 'on' : 'pale') + B(x, 108, 140, 48, `${i ? 'Stock' : 'Payments'}\n${st(i)}`, s.end === 'committed' ? 'on' : lock(i) && !s.up ? 'bad' : '') + T(c, 178, lock(i) ? 'data locked' : '', !s.up ? 'warn' : 'soft'); }).join(''); },
  say: s => s.end === 'committed' ? 'Both did it. The locks are open again.' : s.end ? (s.p === 2 && s.back ? 'It came back and found no decision in its notes, so it cancelled. Safe, but everybody waited.' : 'Both cancelled, so nothing is half done.')
    : !s.up ? (s.p === 2 && s.v === 'yes' ? 'This is the bad moment. Both promised to go along, and nobody told them how. They may not decide alone, so they wait, and their data stays locked for everybody.' : s.p === 3 && s.v === 'no' ? 'The decision to cancel is written down but not passed on. Payments said yes, so it must wait, still holding its lock. Stock said no and is free.' : s.p === 3 ? `The decision is written down but not passed on. The others must wait, still holding locks. When it returns, it reads its notes and goes on.` : s.p === 2 ? 'Payments said yes and must wait. Stock said no, so it may already let go.' : 'Nobody has promised anything yet, so each may simply give up.')
    : ['An order must be paid and taken from stock. Both, or neither.', 'Phase 1. "Can you do it?" Nobody has answered yet.', s.v === 'yes' ? 'Both say yes. That is a promise: they may no longer change their mind.' : 'Stock says no. One no is enough to cancel.', s.v === 'yes' ? 'The coordinator writes down "do it". From here there is no way back.' : 'The coordinator writes down "cancel".'][s.p],
  acts: [['Next', s => { if (s.p < 3) s.p++; else s.end = s.v === 'yes' ? 'committed' : 'cancelled'; }, s => s.up && !s.end], ['Stop the coordinator', s => { s.up = 0; }, s => s.up && !s.end && s.p], ['It comes back', s => { s.up = 1; s.back = 1; s.end = s.p === 3 && s.v === 'yes' ? 'committed' : 'cancelled'; }, s => !s.up]],
});

/* ---------- 9 ---------- */
Play('p-clock', {
  ask: 'Ben writes two seconds after Ana. Set Ben\'s clock wrong until the change disappears.', h: 180,
  init: () => ({ o: 0 }), ranges: [{ k: 'o', q: 'Ben\'s clock is', min: -5, max: 5, show: v => v ? `${Math.abs(v)} second${Math.abs(v) > 1 ? 's' : ''} ${v < 0 ? 'slow' : 'fast'}` : 'right' }],
  draw: s => { const X = t => 118 + t * 22, b = 2 + s.o, win = b > 0 ? 'b' : b < 0 ? 'a' : ''; return T(8, 28, 'What happened', 'soft', { a: 'start' }) + L(20, 58, 308, 58) + O(X(0), 58, 13, 'A', 'on') + O(X(2), 58, 13, 'B', 'on') + T(8, 108, 'What the times say', 'soft', { a: 'start' }) + L(20, 142, 308, 142)
    + (b ? O(X(0), 142, 13, 'A', win === 'a' ? 'on' : 'off') : O(X(0) - 13, 142, 13, 'A', 'off')) + O(X(b) + (b ? 0 : 14), 142, 13, 'B', win === 'b' ? 'on' : win ? 'bad' : 'off', { k: 'b' }); },
  say: s => { const b = 2 + s.o; return b > 0 ? 'Ben\'s time is later, so Ben\'s change is kept. ' + (s.o ? 'The clock is wrong, and this time you got away with it.' : 'This is what you hoped for.') : b < 0 ? 'Ben was really later, but the time on it says earlier. The database keeps Ana\'s old value and throws Ben\'s away. Ben was told "saved".' : 'Both have the same time. Now something random decides.'; },
});
Play('p-fence', {
  ask: 'Go through it once without numbers and once with them.', h: 215, fresh: ['m'],
  init: () => ({ m: 'no', p: 0 }), picks: [{ k: 'm', q: 'The keys', o: [['no', 'No numbers'], ['yes', 'Numbered']] }],
  draw: s => { const y = s.m === 'yes', p = s.p, k = v => y ? ` ${v}` : ''; return B(8, 14, 96, 52, `Ana\n${p < 1 ? 'no key' : p === 2 || p === 3 ? 'frozen' : 'has key' + k(33)}`, p === 2 || p === 3 ? 'off' : p === 4 ? 'bad' : p === 1 ? 'on' : '', { s: 13 }) + B(216, 14, 96, 52, `Ben\n${p < 3 ? 'no key' : 'has key' + k(34)}`, p > 2 ? 'on' : '', { s: 13 })
    + B(112, 14, 96, 52, `Lock service\n${p < 1 ? 'free' : p < 3 ? 'Ana\'s' : 'Ben\'s'}`, '', { s: 13 }) + B(80, 142, 160, 56, `Store room\n${p < 3 ? 'empty' : p === 4 && !y ? 'Ana\'s old data' : 'Ben\'s data'}`, p === 4 && !y ? 'bad' : p > 2 ? 'on' : '') + (p === 3 ? L(264, 70, 210, 138, 'on') : '') + (p === 4 ? L(56, 70, 110, 138, 'bad') + (y ? T(62, 118, 'refused', 'warn') : '') : '') + (y && p > 2 ? T(300, 172, 'saw 34', 'soft', { a: 'end', s: 12 }) : ''); },
  say: s => ['A store room that only one person may change at a time.', 'Ana gets the key. It is valid for ten seconds.', 'Ana\'s program freezes. Nobody can tell whether it is dead or slow, not even Ana.', 'The key has run out, so Ben gets the next one and writes. All correct so far.', s.m === 'yes' ? 'Ana wakes up and writes with key 33. The store room has already seen 34, and refuses. The storage does the checking, not Ana.' : 'Ana wakes up, still believes the key is valid, and writes over Ben\'s work. Every single part did what it should.'][s.p],
  acts: [['Next', s => { s.p++; }, s => s.p < 4], ['Back', s => { s.p--; }, s => s.p > 0]],
});

/* ---------- 10 ---------- */
Play('p-linear', {
  ask: 'A seat is being sold between 3 and 7. Make Ana see "sold" and then Ben, later, see "free".', h: 190,
  init: () => ({ a: 4, b: 6, sa: 'new', sb: 'new' }), picks: [{ k: 'sa', q: 'Ana sees', o: [['old', 'Free'], ['new', 'Sold']] }, { k: 'sb', q: 'Ben sees', o: [['old', 'Free'], ['new', 'Sold']] }],
  ranges: [{ k: 'a', q: 'Ana looks at', min: 1, max: 9 }, { k: 'b', q: 'Ben looks at', min: 1, max: 9 }],
  draw: s => { const X = t => 48 + t * 26, j = judge(s); return ['Shop', 'Ana', 'Ben'].map((n, i) => T(8, 45 + i * 48, n, '', { a: 'start' }) + L(48, 40 + i * 48, 312, 40 + i * 48, 'pale', 0)).join('') + B(X(3), 26, X(7) - X(3), 28, 'selling') + (j.p != null ? L(X(j.p), 20, X(j.p), 158, 'on', 0) : '')
    + O(X(s.a), 88, 14, '', s.sa === 'new' ? 'on' : '', { k: 'a' }) + O(X(s.b), 136, 14, '', s.sb === 'new' ? 'on' : '', { k: 'b' }) + upTo(9, i => T(X(i + 1), 180, i + 1, 'soft', { s: 12 })).join(''); },
  say: s => judge(s).t,
});
function judge(s) { const r = [['Ana', s.a, s.sa], ['Ben', s.b, s.sb]], f = r.filter(x => x[2] === 'old').sort((a, b) => b[1] - a[1])[0], n = r.filter(x => x[2] === 'new').sort((a, b) => a[1] - b[1])[0], lo = f ? f[1] : -1, hi = n ? n[1] : 99;
  if (n && hi < 3) return { t: `${n[0]} saw "sold" before the sale had begun. That can never be right.` }; if (f && lo >= 7) return { t: `The sale was finished at 7, and ${f[0]} still saw "free". Somebody read an old copy.` };
  if (n && f && n[1] === f[1]) return { p: hi, t: 'Fine. They asked at the same moment, so one request may have been handled just before the sale and the other just after. Now let one of them look a little later.' };
  if (n && f && lo > hi) return { t: `${n[0]} saw "sold", and later ${f[0]} saw "free". No single moment of sale fits both. The system is not linearizable.` };
  const L0 = Math.max(3, lo), H0 = Math.min(7, hi), p = (Math.max(L0, lo) + H0) / 2; return { p, t: `Fine. The green line is a moment at which the seat could have changed for everybody at once.${!f || !n ? '' : ' Before it all see "free", and after it all see "sold".'} During the sale, both answers are allowed.` }; }
Play('p-lamport', {
  ask: 'Let machine A do several things, then tell B. Watch B\'s number jump.', h: 200,
  init: () => ({ c: [0, 0, 0], e: [], m: [], t: '' }),
  draw: s => { const X = i => 46 + i * 31, Y = m => 34 + m * 62; return ['A', 'B', 'C'].map((n, i) => T(16, Y(i) + 5, n, '', { s: 17 }) + L(30, Y(i), 312, Y(i), 'pale', 0)).join('') + s.m.map(([a, b]) => { const p = s.e[a], q = s.e[b], x1 = X(p[2]), y1 = Y(p[0]), x2 = X(q[2]), y2 = Y(q[0]), d = Math.hypot(x2 - x1, y2 - y1), f = 15 / d; return L(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, x2 - (x2 - x1) * f, y2 - (y2 - y1) * f, 'on'); }).join('') + s.e.map(([m, v, x], i) => O(X(x), Y(m), 13, v, i === s.e.length - 1 ? 'on' : '', { k: 'e' + i })).join(''); },
  say: s => (s.t || 'Three machines, no shared clock. Each counts its own steps.') + (room(s) ? '' : ' The picture is full. Start again to try another order.'),
  acts: [...'ABC'].map((n, i) => [`${n} does something`, s => { add(s, i, s.c[i] + 1); s.t = `${n} counts one more, ${s.c[i]}. If two machines have the same number, neither step knew of the other, and the machine's name decides the order.`; }, room])
    .concat([[0, 1], [1, 2], [2, 0]].map(([a, b]) => [`${'ABC'[a]} tells ${'ABC'[b]}`, s => { add(s, a, s.c[a] + 1); const v = s.c[a], o = s.c[b]; add(s, b, Math.max(o, v) + 1); s.m.push([s.e.length - 2, s.e.length - 1]); s.t = `${'ABC'[a]} sends its number, ${v}. ${'ABC'[b]} was at ${o}, takes the larger of the two, and adds one: ${s.c[b]}. Receiving counts as a step here, so a message always arrives with a higher number than it left with.`; }, s => s.e.length < 8])),
});
function room(s) { return s.e.length < 9; } function add(s, m, v) { s.c[m] = v; s.e.push([m, v, s.e.length]); }

/* ---------- 11 ---------- */
const LOG = [['09:01 Ana /menu', '/menu'], ['09:01 Ben /home', '/home'], ['09:02 Cy /menu', '/menu'], ['09:04 Ana /map', '/map'], ['09:05 Eve /menu', '/menu'], ['09:07 Ben /home', '/home']];
const PIPE = [['cat', 'The log, one line for each visit. Which page is visited most?'], ['awk', 'Keep only the address. This tool does nothing else.'], ['sort', 'Put equal lines next to each other. Now counting is easy.'], ['uniq -c', 'Count neighbours that are the same. It needs to remember only one line at a time, so the file may be larger than memory.'], ['sort -rn', 'Sort again, now by the count, largest first.'], ['head -n 1', 'Keep the first line. /menu wins. Every tool was simple, and none knew about the others.']];
Play('p-pipe', {
  ask: 'Go through the chain one tool at a time.', h: 215, init: () => ({ p: 0 }),
  draw: s => { const p = s.p, idx = [0, 1, 2, 3, 4, 5], srt = [1, 5, 3, 0, 2, 4], cnt = [['2 /home', 1], ['1 /map', 3], ['3 /menu', 0]], rows = p < 2 ? idx.map(i => [i, LOG[i][p]]) : p === 2 ? srt.map(i => [i, LOG[i][1]]) : p === 3 ? cnt.map(c => [c[1], c[0]]) : p === 4 ? [cnt[2], cnt[0], cnt[1]].map(c => [c[1], c[0]]) : [[0, '3 /menu']];
    return PIPE.map((t, i) => B(6 + i * 52, 10, 48, 26, t[0], i === p ? 'on' : i < p ? '' : 'pale', { s: 11 })).join('') + rows.map((r, i) => B(70, 48 + i * 27, 180, 23, r[1], p > 2 && r[1].includes('menu') ? 'on' : '', { k: 'r' + r[0] })).join(''); },
  say: s => PIPE[s.p][1], acts: [['Next tool', s => { s.p++; }, s => s.p < 5], ['Back', s => { s.p--; }, s => s.p > 0]],
});
const WD = [['tea', 'tea', 'milk'], ['tea', 'tea', 'jam'], ['jam', 'jam', 'milk']];
Play('p-shuffle', {
  ask: 'Count words on three machines. Watch what has to travel, and make it less.', h: 220, fresh: ['m'],
  init: () => ({ m: 'raw', p: 0 }), picks: [{ k: 'm', q: 'Before sending', o: [['raw', 'Send every word'], ['pre', 'Add up first']] }],
  draw: s => { const it = []; WD.forEach((l, i) => { if (s.m === 'pre' && s.p) [...new Set(l)].forEach((w, j) => it.push([i, j, w, l.filter(x => x === w).length, `${i}${l.indexOf(w)}`])); else l.forEach((w, j) => it.push([i, j, w, 1, `${i}${j}`])); });
    let o = upTo(3, i => B(8 + i * 104, 24, 96, 82, '', 'pale') + T(56 + i * 104, 18, `Machine ${i + 1}`, 'soft')).join('') + ['jam and milk', 'tea'].map((t, i) => B(8 + i * 156, 146, 148, 50, '', 'pale') + T(82 + i * 156, 214, t, 'soft')).join('');
    if (s.p < 3) { const c = [0, 0]; if (s.p === 2) it.sort((a, b) => a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : 0); it.forEach(([i, j, w, v, k]) => { const r = w === 'tea' ? 1 : 0, t = s.p ? `${w} ${v}` : w, z = it.filter(x => (x[2] === 'tea' ? 1 : 0) === r).length; if (s.p < 2) o += B(14 + i * 104, 29 + j * 25, 84, 22, t, s.p ? 'on' : '', { s: 13, k }); else { const n = c[r]++, w0 = 140 / 3; o += B(12 + r * 156 + n % 3 * w0, 150 + (n / 3 | 0) * 22, w0 - 3, 19, t, 'on', { s: 11, k }); } }); }
    else o += B(16, 156, 62, 30, 'jam 3', 'on') + B(88, 156, 62, 30, 'milk 2', 'on') + B(196, 156, 84, 30, 'tea 4', 'on'); return o; },
  say: s => { const k = s.m === 'pre' ? 6 : 9; return ['Each machine has a part of the text. No machine can count "tea" alone.', s.m === 'pre' ? 'Map, and add up what is on the same machine. "tea" twice becomes one record, "tea 2".' : 'Map. Each word becomes a small record with a 1.', `Shuffle. ${k} records are sent on, most of them over the network, so that equal words meet on one machine. They arrive sorted, equal words side by side.${s.m === 'pre' ? ' Without adding up first, it was 9.' : ''}`, 'Reduce. Each machine adds up its own words, without asking anybody.'][s.p]; },
  acts: [['Next', s => { s.p++; }, s => s.p < 3], ['Back', s => { s.p--; }, s => s.p > 0]],
});

/* ---------- 12 ---------- */
Play('p-cdc', {
  ask: 'Ana and Ben change the same price at nearly the same time. Do the two systems end up equal?', h: 215, fresh: ['m'],
  init: () => ({ m: 'dual', p: 0 }), picks: [{ k: 'm', q: 'How search learns of it', o: [['dual', 'App writes to both'], ['log', 'Search follows the log']] }],
  draw: s => { const p = s.p, g = s.m === 'log', db = p < 1 ? '3' : p < 2 ? '4 (Ana)' : '5 (Ben)', se = p < 3 ? '3' : g ? (p < 4 ? '4 (Ana)' : '5 (Ben)') : p < 4 ? '5 (Ben)' : '4 (Ana)', end = p === 4, ok = db === se;
    return B(8, 14, 80, 34, 'Ana: 4', p === 1 || p === 4 && !g ? 'on' : '') + B(232, 14, 80, 34, 'Ben: 5', p === 2 || p === 3 && !g ? 'on' : '') + B(8, 130, 130, 56, `Database\n${db}`, end ? 'on' : '') + B(182, 130, 130, 56, `Search\n${se}`, end ? (ok ? 'on' : 'bad') : '')
      + (p === 1 ? L(48, 52, 62, 126, 'on') : p === 2 ? L(262, 52, 100, 126, 'on') : '') + (!g && p === 3 ? L(272, 52, 258, 126, 'on') : '') + (!g && p === 4 ? L(58, 52, 220, 126, 'bad') : '')
      + (g ? [1, 2].map(i => p >= i ? B(108 + (i - 1) * 54, 66, 50, 28, i === 1 ? 'Ana 4' : 'Ben 5', p >= i + 2 ? 'on' : '', { s: 12, k: 'g' + i }) : B(108 + (i - 1) * 54, 66, 50, 28, '', 'pale')).join('') + T(160, 60, 'log', 'soft') + (p > 2 ? L(180, 98, 232, 126, 'on') : '') : '') + T(160, 208, end ? (ok ? 'Equal' : 'Different, and nobody knows') : '', ok ? 'good' : 'warn'); },
  say: s => s.m === 'dual' ? ['The price is 3 in both. Each app will write to the database and then to search.', 'Ana\'s 4 reaches the database.', 'Ben\'s 5 reaches the database. It is the newer one.', 'Ben\'s 5 reaches search first. The network was quicker.', 'Ana\'s late 4 arrives and overwrites it. Nothing failed, no error was shown, and the two stay different until somebody changes this price again.'][s.p]
    : ['The apps write only to the database. It keeps a log of its changes.', 'Ana\'s 4 is saved, and becomes entry 1 in the log.', 'Ben\'s 5 is saved, and becomes entry 2.', 'Search reads entry 1. It is behind for a moment.', 'Search reads entry 2. One order, decided in one place, so both end up the same.'][s.p],
  acts: [['Next', s => { s.p++; }, s => s.p < 4], ['Back', s => { s.p--; }, s => s.p > 0]],
});
const EVT = [1, 2, 4, 7, 9, 13, 14, 18];
Play('p-window', {
  ask: 'The same eight events, grouped in three ways. Which one follows what a visitor does?', h: 180,
  init: () => ({ m: 'fix', n: 5 }), picks: [{ k: 'm', q: 'Kind of window', o: [['fix', 'Fixed'], ['hop', 'Overlapping'], ['ses', 'Session']] }],
  ranges: [{ k: 'n', q: 'Minutes:', min: 2, max: 10, show: (v, s) => s.m === 'ses' ? `ends after more than ${v} quiet` : `${v} long${s.m === 'hop' ? ', a new one halfway' : ''}` }],
  draw: s => { const w = wins(s), X = t => 14 + t * 14.6; return L(10, 40, 312, 40, '', 0) + EVT.map(t => O(X(t), 40, 6, '', 'on')).join('') + [0, 5, 10, 15, 20].map(t => T(X(t), 22, t, 'soft', { s: 12 })).join('') + w.map((q, i) => { const a = Math.max(0, q[0]), b = Math.min(20, q[1]), y = s.m === 'hop' ? 62 + i % 2 * 48 : 72; return B(X(a) + 1, y, Math.max(12, X(b) - X(a) - 2), 38, q[2] || '', q[2] ? 'on' : 'off'); }).join('') + T(160, 172, 'The number is how many events are in it', 'soft', { s: 12 }); },
  say: s => { const w = wins(s), sum = w.reduce((a, q) => a + q[2], 0); return s.m === 'fix' ? `${w.length} windows, and each event is in exactly one. Simple. But a burst that crosses a border is cut in two.` : s.m === 'hop' ? `The counts add up to ${sum}, for only 8 events, because each is in two windows. Smoother, and never to be added up.` : `${w.length} session${w.length > 1 ? 's' : ''}. They have no fixed length. One ends when nothing has come for more than ${s.n} minutes, so you only know that it is over afterwards.`; },
});
function wins(s) { const c = (a, b) => EVT.filter(t => t >= a && t < b).length, o = [], n = s.n; if (s.m === 'fix') for (let a = 0; a < 20; a += n) o.push([a, a + n, c(a, a + n)]); else if (s.m === 'hop') for (let a = -n / 2; a < 20; a += n / 2) o.push([a, a + n, c(a, a + n)]); else { let a = EVT[0], p = a, k = 1; EVT.slice(1).concat(99).forEach(t => { if (t - p > n) { o.push([a - .4, p + .4, k]); a = t; k = 0; } k++; p = t; }); } return o; }

/* ---------- 13 ---------- */
const nm = { 0: ['Ana', 'luna'], 1: ['Ben', 'luna'], 2: ['Cy', 'sol'] };
Play('p-claim', {
  ask: 'Let Ana and Ben both ask for "luna", in either order. Then read the requests.', h: 190,
  init: () => ({ q: [], r: 0 }),
  draw: s => { const got = {}; s.q.slice(0, s.r).forEach(i => { got[nm[i][1]] ??= nm[i][0]; }); return T(8, 18, 'Requests, in the order they arrived', 'soft', { a: 'start' }) + upTo(5, j => { const i = s.q[j]; if (i == null) return B(8 + j * 61, 26, 57, 46, '', 'pale'); const [p, w] = nm[i], first = s.q.findIndex(k => nm[k][1] === w), ok = nm[s.q[first]][0] === p, d = j < s.r; return B(8 + j * 61, 26, 57, 46, `${p}\n${w}`, d ? (ok ? 'on' : 'bad') : '', { s: 13, k: 'q' + j }) + (d ? T(36 + j * 61, 92, ok ? 'yes' : 'no', ok ? 'good' : 'warn') : ''); }).join('')
    + T(8, 124, 'Names given out', 'soft', { a: 'start' }) + ['luna', 'sol'].map((w, i) => B(8 + i * 156, 132, 148, 40, `${w}: ${got[w] || 'free'}`, got[w] ? 'on' : 'off')).join(''); },
  say: s => { if (!s.q.length) return 'Two people may want the same name at the same moment. Only one may get it.'; if (!s.r) return 'The requests are in line. Nobody has an answer yet, and nothing is locked.'; const j = s.r - 1, [p, w] = nm[s.q[j]], f = nm[s.q.find(k => nm[k][1] === w)][0]; return f !== p ? `${p} was behind ${f} in the line, so the answer is no. One reader, one order, no argument. If the program crashes, reading again gives the same result.` : s.q.findIndex(k => k === s.q[j]) < j ? `${p} asked twice and already has it. The answer is the same.` : `${p} is the first in the line to ask for "${w}", and gets it.`; },
  acts: [0, 1, 2].map(i => [`${nm[i][0]} asks for "${nm[i][1]}"`, s => { s.q.push(i); }, s => s.q.length < 5]).concat([['Read the next one', s => { s.r++; }, s => s.r < s.q.length]]),
});
const TRUE = [12, 30, 7, 25, 18];
Play('p-audit', {
  ask: 'Damage the copy. Then see how long it takes until anybody notices.', h: 180,
  init: () => ({ c: [...TRUE], ck: 0, d: 0, n: 0, fix: 0 }),
  draw: s => T(8, 18, 'The log', 'soft', { a: 'start' }) + TRUE.map((v, i) => B(8 + i * 61, 26, 57, 34, v)).join('') + T(8, 92, 'The copy that everybody reads', 'soft', { a: 'start' }) + s.c.map((v, i) => B(8 + i * 61, 100, 57, 34, v, s.ck ? (v === TRUE[i] ? 'on' : 'bad') : '')).join('') + T(160, 162, `Total shown to customers: ${s.c.reduce((a, b) => a + b, 0)}`),
  say: s => { const bad = s.c.filter((v, i) => v !== TRUE[i]).length; return s.ck ? (bad ? `Found. ${bad} value${bad > 1 ? 's do' : ' does'} not match. You know it now because you looked.` : 'Compared, and all the same.') : s.fix ? 'Made again from the log. Nobody had to guess what the right value was.' : bad ? `A disk changed a digit${s.d > 1 ? ` ${s.d} times` : ''}. No error, no alarm. The page loads quickly and shows a wrong total.` : 'The log has the truth, and a copy is made from it.'; },
  acts: [['A disk makes a mistake', s => { const i = [2, 0, 3, 1, 4][s.n++ % 5]; s.c[i] = TRUE[i] + 10 * (1 + s.n % 3); s.d++; s.ck = s.fix = 0; }, s => s.c.filter((v, i) => v !== TRUE[i]).length < 5], ['Compare the two', s => { s.ck = 1; s.fix = 0; }], ['Make the copy again', s => { s.c = [...TRUE]; s.ck = s.d = 0; s.fix = 1; }]],
});

/* ---------- 14 ---------- */
Play('p-loop', {
  ask: 'Both streets have exactly the same number of problems. Send inspectors for a few weeks.', h: 180, fresh: ['m'],
  init: () => ({ m: 'top', w: 0, a: 6, b: 4 }), picks: [{ k: 'm', q: 'Where the 10 inspectors go', o: [['top', 'Follow the numbers'], ['even', 'Half and half']] }],
  draw: s => { const t = s.a + s.b, W = v => v / 66 * 290, na = s.m === 'top' ? 8 : 5; return [['North Street', s.a, na], ['South Street', s.b, 10 - na]].map(([n, v, k], i) => { const y = 24 + i * 74; return T(10, y, n, '', { a: 'start' }) + T(310, y, `${k} inspectors`, 'soft', { a: 'end' }) + B(10, y + 8, W(v), 26, '', i || s.m === 'even' ? 'on' : 'bad', { r: 3 }) + T(10, y + 50, `${v} problems found, ${Math.round(v / t * 100)}%`, '', { a: 'start' }); }).join(''); },
  say: s => !s.w ? 'By chance, 6 were found in North Street and 4 in South Street. That is all the system knows.' : s.m === 'top' ? `After ${s.w} week${s.w > 1 ? 's' : ''}, ${Math.round(s.a / (s.a + s.b) * 100)}% come from North Street. More people look there, so more is found there, and that keeps sending most people there. The system "proves" itself right.` : `After ${s.w} week${s.w > 1 ? 's' : ''}, the share of North Street is ${Math.round(s.a / (s.a + s.b) * 100)}%. The first bit of chance slowly fades.`,
  acts: [['One more week', s => { s.w++; const k = s.m === 'top' ? 8 : 5; s.a += k; s.b += 10 - k; }, s => s.w < 6]],
});
const PL = ['Database', 'Search', 'Event log', 'Backup', 'Partner'];
Play('p-forget', {
  ask: 'Ana asks you to delete everything about them. Press each place. Then try it with a key for each person.', h: 200, fresh: ['m'],
  init: () => ({ m: 'plain', g: [0, 0, 0, 0, 0], key: 1, t: '' }), picks: [{ k: 'm', q: 'How Ana\'s data is stored', o: [['plain', 'As it is'], ['key', 'Locked with a key for Ana']] }],
  draw: s => PL.map((p, i) => { const g = s.g[i], x = i < 3 ? 8 + i * 104 : 60 + (i - 3) * 104, y = i < 3 ? 14 : 80; return tap('del', i, `Delete Ana from: ${p}`, B(x, y, 96, 54, `${p}\n${g === 2 ? 'unreadable' : g ? 'gone' : 'has Ana'}`, g ? 'on' : 'bad')); }).join('') + (s.m === 'key' ? B(100, 152, 120, 34, s.key ? 'Ana\'s key' : 'key destroyed', s.key ? '' : 'off') : ''),
  say: s => { const k = s.g.filter(x => !x).length; return !k ? 'Done. Now nobody can read Ana\'s data, as far as you know. That took planning before the first record was written.' : s.t || (s.m === 'key' ? 'Everything about Ana is locked with a key used for nobody else.' : 'One person, five places. Which of them can you really change?'); },
  acts: [['Destroy Ana\'s key', s => { s.key = 0; s.g = s.g.map((g, i) => g || (i < 4 ? 2 : 0)); s.t = 'The log and the backup did not change by a single byte, and still nobody can read Ana\'s part. The partner has a copy without the lock, so you must ask them.'; }, s => s.m === 'key' && s.key], ['Ask the partner', s => { s.g[4] = 1; s.t = 'They say that it is deleted. You have to believe them.'; }, s => !s.g[4]]],
  taps: { del: (s, i) => { if (s.g[i]) return; if (i < 2) { s.g[i] = 1; s.t = i ? 'Removed from search. An index often drops it for good only when it tidies up.' : 'Easy. But the database was only the first place.'; } else s.t = ['', '', 'The log is never changed. That is the whole idea of it, and now it is in the way.', 'You cannot take one person out of a backup. You can wait until it is old enough to be thrown away.', 'This copy is not yours. You can only ask.'][i]; } },
});
})();
