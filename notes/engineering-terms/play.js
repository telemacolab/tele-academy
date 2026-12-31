/* The working models for this guide, in chapter order. Every shop, person and number is invented. */
(() => {
const { T, B, L, O, tap } = PlayKit;
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const left = { a: 'start' }, right = { a: 'end' };

/* ---------- 1 ---------- */
const newer = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2], ver = v => v.join('.');
const APPS = [['Cafe', '2.4.1', v => v[1] === 4 && v[2] === 1], ['Library', '~2.4.1', v => v[1] === 4], ['Clinic', '^2.4.1', () => true]];
const gets = (s, ok) => s.all.filter(v => v[0] === 2 && ok(v)).sort(newer).at(-1);
const publish = f => [s => { s.all.push(f(s.all.at(-1))); s.last = f.kind; }, s => s.all.length < 8];
const fix = v => [v[0], v[1], v[2] + 1], add = v => [v[0], v[1] + 1, 0], brk = v => [v[0] + 1, 0, 0];
fix.kind = 'fix'; add.kind = 'add'; brk.kind = 'brk';
Play('p-term-semver', {
  ask: 'You publish a package. Three programs use it, each with its own rule. Publish a few versions and see who gets them at the next update.', h: 196,
  init: () => ({ all: [[2, 4, 1]], last: '' }),
  draw: s => { const top = ver(s.all.at(-1));
    return B(80, 6, 160, 32, `Newest: ${top}`, 'on') + T(12, 60, 'Program and its rule', 'soft', left) + T(308, 60, 'It gets', 'soft', right)
      + APPS.map(([who, rule, ok], i) => { const v = ver(gets(s, ok)); return B(8, 70 + i * 41, 178, 34, `${who}: ${rule}`) + L(190, 87 + i * 41, 222, 87 + i * 41, v === top ? 'on' : 'pale') + B(228, 70 + i * 41, 84, 34, v, v === top ? 'on' : ''); }).join(''); },
  say: s => { const top = ver(s.all.at(-1)), n = APPS.filter(a => ver(gets(s, a[2])) === top).map(a => a[0]), who = n.length ? `${n.join(' and ')} will get it.` : 'Nobody gets it by itself.';
    return !s.last ? 'All three use 2.4.1. A plain number means exactly this one.'
      : s.last === 'brk' ? `The first number went up: ${top} is not compatible. Nobody gets it by itself, and that is the purpose. Someone must choose to move.`
      : s.all.at(-1)[0] > 2 ? `${top} belongs to the new major version. All three stay on version 2, even for ${s.last === 'fix' ? 'a fix' : 'a new feature'}.`
      : s.last === 'fix' ? `A fix, so only the last number went up. ${who}${n.length < 3 ? ' The others stay safe from surprises, and also miss the fix.' : ''}`
      : `A new feature that breaks nothing, so the middle number went up. ${who} The Library accepts only fixes to 2.4.`; },
  acts: [['Fix a bug', ...publish(fix)], ['Add a feature', ...publish(add)], ['Break something', ...publish(brk)]],
});

/* ---------- 2 ---------- */
const N = [10, 100, 1000, 10000, 100000, 1000000], count = v => v.toLocaleString('en');
const BIG = [['O(1)', () => 1], ['O(log n)', n => Math.ceil(Math.log2(n))], ['O(n)', n => n], ['O(n log n)', n => n * Math.log2(n)], ['O(n²)', n => n * n]];
const took = us => us < 1000 ? `${Math.round(us)} µs` : us < 1e6 ? `${Math.round(us / 1000)} ms` : us < 12e7 ? `${Math.round(us / 1e6)} s` : us < 864e8 ? `${(us / 36e8).toFixed(1)} hours` : `${Math.round(us / 864e8)} days`;
Play('p-term-bigo', {
  ask: 'Each step takes one millionth of a second. How far can you raise the number of items before one of them needs more than a second?', h: 212,
  init: () => ({ e: 1 }), ranges: [{ k: 'e', q: 'Items (n):', min: 0, max: 5, show: v => count(N[v]) }],
  draw: s => T(160, 18, 'The frame is one second', 'soft') + BIG.map(([name, f], i) => { const us = f(N[s.e]), y = 28 + i * 36, over = us > 1e6;
    return T(8, y + 19, name, '', left) + B(88, y, 150, 28, '', 'pale') + B(88, y, Math.max(3, Math.min(1, us / 1e6) * 150), 28, '', over ? 'bad' : 'on', { r: 3 }) + T(314, y + 19, took(us), over ? 'warn' : '', { a: 'end', s: 13 }); }).join(''),
  say: s => ['With 10 items, all five are done before you can blink. The choice hardly matters.', 'Still nothing to worry about. A test with 100 items would show no problem at all.', 'O(n²) has filled the frame: a thousand times a thousand is a million steps. The others still look like nothing.', 'Ten times more items, a hundred times more work for O(n²). People now wait for more than a minute and a half.', 'O(n log n) needs a little under two seconds. O(n²) needs hours. A machine twice as fast would still need more than an hour.', 'O(log n) took only 20 steps for a million items. O(n²) would run for about 12 days.'][s.e],
});
const step = (me, other) => [s => { if (s[me].at === 0) { s[me].saw = s.v; s[me].at = 1; } else { s.v = s[me].saw + 1; s[me].at = 2; } }, s => s[me].at < 2 && !(s.m === 'lock' && s[other].at === 1)];
const racer = (x, name, t) => B(x, 86, 138, 58, `${name}\n${['has not begun', `saw ${t.saw}`, `wrote ${t.saw + 1}`][t.at]}`, t.at === 1 ? 'on' : '', { s2: 13 });
Play('p-term-race', {
  ask: 'Two tills each sell one cake. Each first reads the counter, then writes back one more. Find an order that loses a sale. Then try it with a lock.', h: 152,
  init: () => ({ m: 'free', v: 5, a: { at: 0, saw: 0 }, b: { at: 0, saw: 0 } }), fresh: ['m'],
  picks: [{ k: 'm', q: 'Protection', o: [['free', 'None'], ['lock', 'A lock']] }],
  draw: s => { const done = s.a.at + s.b.at === 4; return B(100, 6, 120, 42, `Cakes sold: ${s.v}`, done ? (s.v === 7 ? 'on' : 'bad') : '') + L(77, 82, 125, 52, s.a.at === 1 ? 'on' : 'pale', 0) + L(243, 82, 195, 52, s.b.at === 1 ? 'on' : 'pale', 0)
    + racer(8, 'Till 1', s.a) + racer(174, 'Till 2', s.b); },
  say: s => { const sum = s.a.at + s.b.at, lock = s.m === 'lock';
    return sum === 4 ? (s.v === 7 ? (lock ? 'Seven, as it should be. With the lock, no other order was possible. The price: the second till had to wait.' : 'Seven, which is right. This time one was finished before the other began. That was luck, not protection.') : 'Two cakes were sold, and the counter rose by one. Both tills saw 5, so both wrote 6. No error, no message.')
      : s.a.at === 1 && s.b.at === 1 ? 'Both have seen the same number, and neither has written yet. The loss can no longer be avoided.'
      : sum === 0 ? 'The counter says 5. After two sales it should say 7.'
      : (s.a.at === 1 && s.a.saw < s.v) || (s.b.at === 1 && s.b.saw < s.v) ? 'The counter says 6. The other till still remembers 5, so it is about to write 6 again.'
      : s.a.at === 1 || s.b.at === 1 ? (lock ? 'This till holds the lock. The other cannot even read until it is done.' : 'One till has read the number and not yet written. This gap is the danger.')
      : 'One sale is recorded. The other till has not begun.'; },
  acts: [['Till 1: next step', ...step('a', 'b')], ['Till 2: next step', ...step('b', 'a')]],
});

/* ---------- 3 ---------- */
const trip = s => { const far = s.to === 'far', r = far ? 150 : 10;
  return [...(s.c === 'new' ? [['Find the address', 30, 'dns', 'DNS turns the name into an IP address.'], ['Connect', r, 'net', 'One round trip to say hello to each other.'], ['Agree on keys', r, 'net', 'Another round trip to set up the encryption.']] : []),
    ['Ask', r + (far ? 60 : 5), 'net', far ? 'The question travels, the server works for 60 ms, and the answer travels back.' : 'A nearby server had a copy ready, so it hardly has to work.'], ['Draw the page', 50, 'you', 'The browser turns the answer into a page.']]; };
Play('p-term-request', {
  ask: 'Go through one visit step by step. Then change the settings: what makes the bar shortest?', h: 186,
  init: () => ({ c: 'new', to: 'far', n: 0 }), fresh: ['c', 'to'],
  picks: [{ k: 'c', q: 'Connection', o: [['new', 'First visit'], ['open', 'Still open']] }, { k: 'to', q: 'Who answers', o: [['far', 'A server far away'], ['near', 'A copy nearby']] }],
  draw: s => { const all = trip(s), now = s.n ? all[s.n - 1] : null, at = now?.[2], X = s.to === 'far' ? 214 : 130; let x = 8, sum = 0;
    return B(8, 62, 78, 40, 'Browser', at === 'you' ? 'on' : '') + B(8, 6, 78, 32, 'DNS', at === 'dns' ? 'on' : s.c === 'new' ? '' : 'off') + L(47, 60, 47, 41, at === 'dns' ? 'on' : 'pale') + L(90, 82, X - 4, 82, at === 'net' ? 'on' : 'pale') + B(X, 62, 98, 40, s.to === 'far' ? 'Server' : 'Copy (CDN)')
      + (now ? T(200, 27, now[0]) : '') + all.map((e, i) => { const w = e[1] / 590 * 304, px = x; x += w; if (i < s.n) sum += e[1]; return B(px, 128, w, 24, '', i < s.n ? (i === s.n - 1 ? 'on' : '') : 'pale', { r: 2 }); }).join('') + T(8, 174, `${sum} ms so far`, '', left); },
  say: s => { const all = trip(s), total = all.reduce((a, e) => a + e[1], 0);
    return !s.n ? 'Nothing sent yet. Each block in the bar is one step, and its length is its time.' : s.n < all.length ? all[s.n - 1][3]
      : `Done in ${total} ms. ` + (s.to === 'far' ? (s.c === 'new' ? 'Three round trips to a distant server took 450 of them. The server itself worked for 60.' : 'With the connection still open, there was only one round trip.') : s.c === 'new' ? 'The same number of round trips, and each one is short.' : 'One short trip, and most of the time is now drawing.') + ' The times are examples.'; },
  acts: [['Next step', s => { s.n++; }, s => s.n < trip(s).length]],
});

/* ---------- 4 ---------- */
const slots = (y, used, kind, k) => upTo(8, i => B(14 + i * 37, y, 33, 28, i < used.length ? used[i] : '', i < used.length ? (used[i] === 'R' ? 'bad' : 'on') : 'off', { s: 13 })).join('');
Play('p-term-olap', {
  ask: 'Four people are paying, and each database can do eight things at once. Start more and more reports. Then give the reports a place of their own.', h: 196,
  init: () => ({ m: 'one', r: 2 }), picks: [{ k: 'm', q: 'Reports read from', o: [['one', 'The shop database'], ['two', 'A warehouse']] }], ranges: [{ k: 'r', q: 'Reports running:', min: 0, max: 8 }],
  draw: s => { const one = s.m === 'one', pay = one ? Math.min(4, 8 - s.r) : 4, wait = 4 - pay;
    return T(14, 20, 'Shop database', '', left) + slots(28, [...upTo(one ? s.r : 0, () => 'R'), ...upTo(pay, () => '€')])
      + (one ? T(14, 96, wait ? `${wait} waiting to pay` : 'Nobody is waiting', wait ? 'warn' : 'good', left) + upTo(wait, i => O(28 + i * 34, 120, 12, '€', '', { s: 13 })).join('')
        : L(160, 60, 160, 82, 'on') + T(170, 77, 'copied each night', 'soft', left) + T(14, 104, 'Warehouse', '', left) + slots(112, upTo(s.r, () => 'R')))
      + T(14, 182, '€ a payment, R a report', 'soft', left); },
  say: s => { const wait = s.m === 'one' ? Math.max(0, s.r - 4) : 0;
    return s.m === 'two' ? `Payments (OLTP) and reports (OLAP) no longer meet. The price: a second system, and ${s.r === 1 ? 'the report shows' : 'reports show'} yesterday's sales.`
      : !s.r ? 'Only payments. Each is small and gone in a moment.' : !wait ? `${s.r} report${s.r > 1 ? 's' : ''} and four payments fit together. In a small shop this is fine, and the reports are up to date.` : s.r === 8 ? 'The reports have taken every place. Nobody can pay until one of them is finished.' : `Each report reads years of sales and holds its place for a long time. ${wait} customer${wait > 1 ? 's' : ''} must wait for ${wait > 1 ? 'their turn' : 'a turn'}.`; },
});

/* ---------- 5 ---------- */
const PLACE = ['Head office', 'Shop A', 'Shop B'];
Play('p-term-eventual', {
  ask: 'Change the price, then press a place to ask it. Can you get two different answers? Then cut the cable.', h: 178,
  init: () => ({ v: [3, 3, 3], cut: 0, ask: -1 }),
  draw: s => { const at = [[110, 8], [8, 112], [212, 112]], line = i => i === 2 && s.cut ? 'bad' : s.v[i] === s.v[0] ? 'on' : 'pale';
    return L(120, 60, 66, 108, line(1)) + (s.cut ? L(200, 60, 222, 78, 'bad', 0) + L(238, 92, 254, 108, 'bad', 0) + T(262, 84, 'cut', 'warn', left) : L(200, 60, 254, 108, line(2)))
      + PLACE.map((p, i) => tap('ask', i, `Ask ${p}`, B(at[i][0], at[i][1], 100, 50, `${p}\nTea ${s.v[i]} €`, s.ask === i ? (s.v[i] === s.v[0] ? 'on' : 'bad') : ''))).join(''); },
  say: s => { const i = s.ask, old = s.v.filter(x => x !== s.v[0]).length;
    return i === 0 ? `Head office says ${s.v[0]} €. It takes the changes, so its answer is the latest. If everyone asked here, it would be busy, and far away for some.`
      : i > 0 ? (s.v[i] === s.v[0] ? `${PLACE[i]} says ${s.v[i]} €, which is the latest. It has no way to tell you that.` : `${PLACE[i]} says ${s.v[i]} €. That is old. There was no error, and it does not know that it is behind.${i === 2 && s.cut ? ' It will stay so until the cable is repaired.' : ''}`)
      : s.cut && s.v[2] !== s.v[0] ? 'Shop B still answers, with an old price. "Eventually" has no time limit: it stays old for as long as the cable is cut.'
      : old ? `The change is confirmed at head office. ${old === 2 ? 'Both shops are' : 'One shop is'} still behind.` : s.cut ? 'All agree for now. The next change will not reach Shop B.' : 'All three agree. If nothing changes any more, it stays so.'; },
  acts: [['Raise the price', s => { s.v[0]++; s.ask = -1; }, s => s.v[0] < 9],
    ['One copy catches up', s => { s.v[s.v[1] !== s.v[0] ? 1 : 2] = s.v[0]; s.ask = -1; }, s => s.v[1] !== s.v[0] || s.v[2] !== s.v[0] && !s.cut],
    [s => s.cut ? 'Repair the cable' : 'Cut the cable to B', s => { s.cut = 1 - s.cut; s.ask = -1; }]], taps: { ask: (s, i) => { s.ask = i; } },
});

/* ---------- 6 ---------- */
const PART = { bg: [0, 10], can: [0, 1, 3, 10] };
Play('p-term-release', {
  ask: 'The new version has a fault that no test has found. Send people to it, and go back as soon as you see trouble. How many met the fault?', h: 194,
  init: () => ({ how: 'bg', n: 0, hurt: 0, back: 0 }), fresh: ['how'], picks: [{ k: 'how', q: 'Method', o: [['bg', 'Blue-green'], ['can', 'Canary']] }],
  draw: s => { const on = PART[s.how][s.n]; return upTo(10, i => { const x = 25 + i * 30, isNew = i >= 10 - on; return L(x, 36, isNew ? 238 + (i - 5) * 6 : 62 + i * 6, 98, isNew ? 'bad' : 'pale', 0) + O(x, 24, 11, '', isNew ? 'bad' : 'on'); }).join('')
      + B(14, 100, 140, 46, 'Old version\nworks', on < 10 ? 'on' : '', { s2: 13 }) + B(166, 100, 140, 46, 'New version\nhas a fault', on ? 'bad' : 'off', { s2: 13 })
      + T(160, 176, `Met the fault so far: ${s.hurt} of 10`, s.hurt ? 'warn' : ''); },
  say: s => { const on = PART[s.how][s.n];
    return s.back ? `Everybody is back on the old version, which was still running. ${s.hurt} of 10 had trouble.${s.how === 'can' ? s.hurt < 10 ? ' A small first share kept the damage small.' : ' The canary helps only if you look at it before you go on.' : ' The way back was quick, and everyone had been hit.'}`
      : !on ? (s.how === 'bg' ? 'Two full environments stand ready. All ten people use the old one.' : 'All ten people use the old version. A few servers have the new one.')
      : s.how === 'bg' ? 'One switch, and everyone is on the new version. All ten meet the fault. The old one is still there, unused.'
      : on === 10 ? 'Everyone is on the new version, fault included. The warning was there from the first person on.' : `${on} of 10 now use${on === 1 ? 's' : ''} the new version, and errors show up there. The others notice nothing. Go on, or go back?`; },
  acts: [[s => s.how === 'bg' ? 'Switch' : 'Send more people', s => { s.n++; s.back = 0; s.hurt = Math.max(s.hurt, PART[s.how][s.n]); }, s => s.n < PART[s.how].length - 1],
    ['Go back', s => { s.n = 0; s.back = 1; }, s => s.n > 0]],
});

/* ---------- 7 ---------- */
const WHO = ['Ana', 'Ben', 'Cy'], WORD = ['sunny1', 'sunny1', 'v9#Lq2!x'];   // the fingerprints are the first characters of real SHA-256 values
const KEPT = { plain: WORD, enc: ['Qm4x/81a', 'h7Zt+c0e', 'Yp2w/93k'], hash: ['9ea3c603', '9ea3c603', '4f89784e'], salt: ['k7: 55c8562a', 'x2: 93143204', 'p4: e7a851a3'] };
const known = (s, i) => s.got && (s.how === 'plain' || s.how === 'enc' && s.more || s.how === 'hash' && s.more && i < 2 || s.how === 'salt' && i < s.more);
Play('p-term-thief', {
  ask: 'Ana and Ben chose the same weak password. Pick how it is stored, then play the thief.', h: 172,
  init: () => ({ how: 'plain', got: 0, more: 0 }), fresh: ['how'], picks: [{ k: 'how', q: 'What the database holds', o: [['plain', 'Plain text'], ['enc', 'Encrypted'], ['hash', 'Hash'], ['salt', 'Salt and hash']] }],
  draw: s => T(128, 20, 'Stored', 'soft') + T(254, 20, 'The thief knows', 'soft') + WHO.map((w, i) => { const y = 32 + i * 46, k = known(s, i);
    return T(8, y + 24, w, '', left) + B(56, y, 144, 36, KEPT[s.how][i], s.got ? '' : 'pale', { s: 13 }) + B(208, y, 104, 36, k ? WORD[i] : s.got ? '?' : '', k ? 'bad' : 'off', { s: 13 }); }).join(''),
  say: s => !s.got ? { plain: 'The passwords are stored as they are.', enc: 'Encrypted. The program holds a key, because it must be able to read them again.', hash: 'Only fingerprints. To check a sign-in, hash what was typed and compare.', salt: 'A random salt, stored next to it, was mixed into each password before hashing.' }[s.how]
    : s.how === 'plain' ? 'All three are lost at once, and also every other site where they use the same password.'
    : s.how === 'enc' ? (s.more ? 'One key opened all of them, even the strong one. That is why passwords are not encrypted.' : 'Useless without the key. But the key is somewhere, often on the server next door.')
    : s.how === 'hash' ? (s.more ? 'The thief hashed a list of common passwords and compared. One hit gave two people. Cy\'s was not on the list.' : 'Nothing to read. But look: two fingerprints are equal, so two people have the same password.')
    : !s.more ? 'All three look different. Nobody can see that Ana and Ben chose the same.' : s.more === 1 ? 'Ana\'s weak password was guessed, using her salt. That work is no help with Ben. It must be done again.' : 'Ben is guessed too, after the same work again. The salt slows the thief down. It does not make a weak password strong. Cy is still safe.',
  acts: [['Steal the list', s => { s.got = 1; }, s => !s.got], [s => s.how === 'enc' ? 'Steal the key too' : s.how === 'salt' && s.more ? 'Try them on the next' : 'Try common passwords', s => { s.more++; }, s => s.got && s.how !== 'plain' && s.more < (s.how === 'salt' ? 2 : 1)]],
});

/* ---------- 8 ---------- */
Play('p-term-debt', {
  ask: 'A clean change takes 4 days. Tidying up first costs 10 days. When is it worth it?', h: 176,
  init: () => ({ n: 2, i: 2 }), ranges: [{ k: 'n', q: 'Changes still to come:', min: 1, max: 10 }, { k: 'i', q: 'Extra days for each, in the mess:', min: 1, max: 5 }],
  draw: s => { const d = 304 / 90, row = (y, a) => { let x = 8; return a.map(([w, c]) => { const r = B(x, y, w * d, 30, '', c, { r: 2 }); x += w * d; return r; }).join(''); }, a = s.n * (4 + s.i), b = 10 + s.n * 4;
    return T(8, 20, `Leave it: ${a} days`, a > b ? 'warn' : '', left) + row(28, upTo(s.n * 2, k => k % 2 ? [s.i, 'bad'] : [4, 'on'])) + T(8, 88, `Tidy up first: ${b} days`, b > a ? 'warn' : '', left) + row(96, [[10, ''], ...upTo(s.n, () => [4, 'on'])])
      + B(8, 146, 14, 14, '', 'on', { r: 2 }) + T(28, 158, 'the work', 'soft', left) + B(106, 146, 14, 14, '', 'bad', { r: 2 }) + T(126, 158, 'interest', 'soft', left) + B(200, 146, 14, 14, '', '', { r: 2 }) + T(220, 158, 'tidying up', 'soft', left); },
  say: s => { const pay = s.n * s.i, gap = Math.abs(pay - 10), days = `${gap} day${gap === 1 ? '' : 's'}`;
    return (pay < 10 ? `The interest adds up to ${pay} days, less than the 10 for tidying up. Leaving it saves ${days}. For a part that hardly changes, that is a sound choice.` : pay === 10 ? 'Exactly even. From the next change on, tidying up wins.' : `The interest is ${pay} days. Tidying up first saves ${days}, and every further change saves ${s.i} more.`) + (s.n > 7 ? ' In real life the mess often grows as well.' : ''); },
});
})();
