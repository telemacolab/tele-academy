/* The working models for this guide, in chapter order. Every shop, person and number is invented. */
(() => {
const { T, B, L, O, tap } = PlayKit;
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* ---------- 1 ---------- */
const WHO = ['Ana', 'Ben'], SOLD = [['milk', 2], ['tea', 3]];
Play('p-last-save', {
  ask: 'Let Ana and Ben both open the stock, then let both save. Does the stock come out right?', h: 196,
  init: () => ({ m: 'file', st: { milk: 10, tea: 10 }, c: [null, null], done: [0, 0] }), fresh: ['m'],
  picks: [{ k: 'm', q: 'Where the stock is', o: [['file', 'One shared file'], ['db', 'A database']] }],
  draw: s => { const all = s.done[0] && s.done[1], ok = i => s.st[SOLD[i][0]] === 10 - (s.done[i] ? SOLD[i][1] : 0);
    return T(160, 18, s.m === 'file' ? 'The shared file' : 'The database') + SOLD.map(([n], i) => B(70 + i * 92, 26, 86, 38, `${n} ${s.st[n]}`, ok(i) ? (s.done[i] ? 'on' : '') : 'bad')).join('')
      + WHO.map((w, i) => { const x = 8 + i * 158, c = s.c[i]; return L(x + 73, 112, i ? 206 : 114, 70, s.done[i] ? 'on' : 'pale')
        + B(x, 116, 146, 66, !c ? `${w}\nnot open` : s.m === 'file' ? `${w}'s copy\nmilk ${c.milk}, tea ${c.tea}` : `${w}'s change\n${SOLD[i][0]}: take ${SOLD[i][1]}`, s.done[i] ? '' : c ? 'on' : 'off', { s: 14, s2: 13 }); }).join(''); },
  say: s => { const all = s.done[0] && s.done[1], lost = SOLD.findIndex(([n, k], i) => s.done[i] && s.st[n] !== 10 - k);
    if (lost >= 0) return `${WHO[1 - lost]} saved a whole file, with the old number for ${SOLD[lost][0]} in it. ${WHO[lost]}'s change is gone, and no one gets an error.`;
    if (all) return s.m === 'db' ? 'Both changes are there. Each sent only what changed, and the database did one after the other.' : 'Right this time, because the second person opened the file after the first had saved. Now let both open it first.';
    if (s.done[0] || s.done[1]) return `${WHO[s.done[0] ? 0 : 1]} has saved. The other one may still be looking at older numbers.`;
    return s.c[0] && s.c[1] ? (s.m === 'file' ? 'Two copies are open now. Each holds the whole stock as it was a moment ago.' : 'Both know what they want to change. Nobody holds a copy of everything.') : s.c[0] || s.c[1] ? 'One person has it open and changes one number. Nothing is saved yet.' : 'Ana used 2 milk. Ben used 3 tea. Both will write it down.'; },
  acts: [0, 1].map(i => [s => s.done[i] ? `${WHO[i]} is done` : s.c[i] ? `${WHO[i]} saves` : `${WHO[i]} opens it`, s => { const [n, k] = SOLD[i];
    if (!s.c[i]) { s.c[i] = { ...s.st, [n]: s.st[n] - k }; } else { s.done[i] = 1; if (s.m === 'file') s.st = { ...s.c[i] }; else s.st[n] -= k; } }, s => !s.done[i]]),
});
const ROWS = [['order 8, Ana, 12.00', '', 'A normal order. It fits every rule.', 'A normal order. Nothing to refuse.'], ['order 9, customer 77, 5.00', 'fk', 'Refused: there is no customer 77.', 'An order for nobody. Who gets the bill?'], ['order 10, Ben, -5.00', 'ck', 'Refused: a total cannot be below zero.', 'Minus 5.00 is in the books now, and every sum is wrong.'], ['order 7, Ben, 9.00', 'pk', 'Refused: there already is an order 7.', 'Now there are two orders with number 7. Which one do you mean?']];
const RULE = { pk: 'Number is unique', fk: 'Customer exists', ck: 'Total is 0 or more' };
Play('p-refuse', {
  ask: 'Press the rules to switch them on. Try to save the four orders and see what gets in.', h: 232,
  init: () => ({ r: { pk: 0, fk: 0, ck: 0 }, n: 0, got: [], msg: '' }),
  draw: s => Object.keys(RULE).map((k, i) => tap('rule', i, `Rule: ${RULE[k]}, ${s.r[k] ? 'on' : 'off'}`, B(8, 8 + i * 42, 144, 36, RULE[k], s.r[k] ? 'on' : 'off', { s: 13 }))).join('')
    + T(80, 150, 'Next to save', 'soft') + B(8, 158, 304, 32, s.n < 4 ? ROWS[s.n][0] : 'no more orders', s.n < 4 ? '' : 'off') + T(236, 18, 'orders', 'soft')
    + B(168, 26, 144, 24, 'order 7, Ana, 8.00', '', { s: 12.5 }) + s.got.slice(-3).map((i, j) => B(168, 54 + j * 28, 144, 24, ROWS[i][0].replace('customer ', 'cust. '), ROWS[i][1] ? 'bad' : '', { s: 12, k: 'r' + i })).join('') + T(160, 214, s.got.filter(i => ROWS[i][1]).length + ' wrong in the table', s.got.some(i => ROWS[i][1]) ? 'warn' : 'soft'),
  say: s => s.msg || 'No rules yet, so the table takes everything. One order is already there: number 7.',
  taps: { rule: (s, i) => { const k = Object.keys(RULE)[i], bad = s.got.some(g => ROWS[g][1] === k); if (!s.r[k] && bad) { s.msg = `"${RULE[k]}" cannot be switched on: a row in the table already breaks it. That is why rules belong there from day one. Start again to try.`; return; } s.r[k] ^= 1; s.msg = s.r[k] ? `From now on: ${RULE[k].toLowerCase()}. No program can go around it.` : `"${RULE[k]}" is off again.`; } },
  acts: [['Save this order', s => { const [, k, no, yes] = ROWS[s.n], stop = k && s.r[k]; if (!stop) s.got.push(s.n); s.msg = stop || !k ? no : yes; if (!k) s.msg = yes; s.n++; }, s => s.n < 4]],
});

/* ---------- 2 ---------- */
const SHAPE = {
  rel: { one: [5, 'Five small rows from three tables, put together by a join. More steps, but no fact is stored twice.'], who: [5, 'Nobody planned this question, and it still works: product, orders, customers. An index on the product finds the rows quickly.'], ren: [1, 'The name is in one row. Every order points to it, so one change is enough.'] },
  doc: { one: [1, 'Everything about Ana is together. One read, no join.'], who: [2, 'An index on the items can name the two documents. Without one, all three are read.'], ren: [2, 'The word was copied into each document that uses it. All of them must be changed, and one could be missed.'] },
  kv: { one: [1, 'You know the key, so you get the box at once. This is what a key-value store does best.'], who: [3, 'The store cannot look inside a box. Your program must open every one, or keep a second list by product.'], ren: [3, 'Open each box to see whether "mug" is in it, then write back the ones that have it. Here that is two.'] },
};
const CU = ['Ana', 'Ben', 'Cy'], IT = [['tea', 'cake'], ['mug', 'tea'], ['cake', 'mug']];
Play('p-shape', {
  ask: 'Compare the three shapes on each task. Count what must be opened or changed.', h: 216,
  init: () => ({ m: 'rel', q: 'one' }), picks: [{ k: 'm', q: 'Stored as', o: [['rel', 'Tables'], ['doc', 'Documents'], ['kv', 'Key-value']] }, { k: 'q', q: 'The task', o: [['one', 'Show Ana\'s page'], ['who', 'Who bought tea?'], ['ren', 'Rename "mug"']] }],
  draw: s => { const n = SHAPE[s.m][s.q][0];
    return (s.m === 'rel' ? T(50, 18, 'customers', 'soft') + CU.map((c, i) => B(8, 26 + i * 32, 84, 26, c, s.q === 'one' && !i || s.q === 'who' && i < 2 ? 'on' : '')).join('')
      + T(160, 18, 'orders', 'soft') + CU.flatMap((c, i) => [0, 1].map(j => B(108, 26 + (i * 2 + j) * 26, 104, 22, `${c[0]} : ${IT[i][j]}`, s.q === 'one' && !i || s.q === 'who' && IT[i][j] === 'tea' ? 'on' : '', { s: 13 }))).join('')
      + T(270, 18, 'products', 'soft') + ['tea', 'cake', 'mug'].map((p, i) => B(228, 26 + i * 32, 84, 26, p, s.q === 'ren' && i > 1 || s.q === 'who' && !i || s.q === 'one' && i < 2 ? 'on' : '')).join('')
      : CU.map((c, i) => { const hot = s.q === 'one' ? !i : s.m === 'kv' || IT[i].includes(s.q === 'who' ? 'tea' : 'mug'), x = 8 + i * 104; return T(x + 48, 18, s.m === 'kv' ? `key ${c}` : 'document', 'soft') + (s.m === 'doc' ? B(x, 26, 96, 120, `${c}\n${IT[i][0]}\n${IT[i][1]}`, hot ? 'on' : '') : B(x, 26, 96, 34, c, hot ? 'on' : '') + B(x, 66, 96, 80, 'closed\nbox', hot ? 'bad' : 'off')); }).join(''))
      + T(160, 206, `${n} ${s.m === 'rel' ? 'row' : s.m === 'doc' ? 'document' : 'box'}${n > 1 ? (s.m === 'kv' ? 'es' : 's') : ''} ${s.q === 'ren' && s.m !== 'kv' ? 'to change' : 'to open'}`); },
  say: s => SHAPE[s.m][s.q][1],
});

/* ---------- 3 ---------- */
const HOPS = [5, 1, 6, 3, 0, 4, 2, 7, 3, 6, 1, 5];
Play('p-key-pages', {
  ask: 'Save new rows with each kind of key. Watch which index pages are touched.', h: 176,
  init: () => ({ m: 'v4', n: 0 }), fresh: ['m'], picks: [{ k: 'm', q: 'The key', o: [['v4', 'Version 4, random'], ['v7', 'Version 7, by time']] }],
  draw: s => { const got = Array(8).fill(0), last = Math.max(0, s.n - 4), hot = new Set(); for (let i = 0; i < s.n; i++) { const p = s.m === 'v4' ? HOPS[i] : 5 + (i / 4 | 0); got[p]++; if (i >= last) hot.add(p); }
    return T(160, 20, 'Pages of the index, in key order', 'soft') + got.map((g, p) => { const x = 8 + p * 38.5, base = s.m === 'v4' || p < 5 ? 2 : 0; return B(x, 32, 34, 86, '', hot.has(p) ? 'on' : base || g ? '' : 'off') + upTo(base + g, i => `<rect x="${x + 6}" y="${106 - i * 11}" width="22" height="7" rx="1.5" class="${hot.has(p) ? 'inv' : 'soft'}"/>`).join(''); }).join('')
      + T(160, 146, s.n ? `Last 4 rows: ${hot.size} page${hot.size > 1 ? 's' : ''} touched` : 'Nothing saved yet', hot.size > 1 ? 'warn' : '') + T(160, 166, `${s.n} new rows`, 'soft'); },
  say: s => !s.n ? 'Eight pages. Real indexes have thousands, and only some of them are in memory.' : s.m === 'v4' ? 'Four rows, four different pages. In a large index most of those pages are not in memory, so each must be fetched, changed and written back.' : 'Four rows in one page, at the end. That page is already in memory, and it fills up neatly before the next one starts.',
  acts: [['Save 4 rows', s => { s.n += 4; }, s => s.n < 12]],
});
const FORM = [
  { t: [[8, 'orders', ['order', 'customer', 'city', 'items'], [['1', 'Ana', 'Lyon', 'tea, mug'], ['2', 'Ana', 'Lyon', 'tea']], [[0, 3]], [44, 70, 60, 84]]], s: 'One cell holds a list. You cannot count teas, or check each item, without taking the text apart.' },
  { t: [[8, 'order lines', ['order', 'customer', 'city', 'no.', 'item'], [['1', 'Ana', 'Lyon', '5', 'tea'], ['1', 'Ana', 'Lyon', '6', 'mug'], ['2', 'Ana', 'Lyon', '5', 'tea']], [[1, 1], [1, 2], [2, 1], [2, 2], [2, 4]], [44, 70, 60, 40, 60]]], s: 'One value in each cell. But look at the marked cells: the same facts again and again. The key is order and product number, and the item\'s name needs only the number.' },
  { t: [[8, 'orders', ['order', 'customer', 'city'], [['1', 'Ana', 'Lyon'], ['2', 'Ana', 'Lyon']], [[1, 2]], [44, 70, 60]], [8, 'order lines', ['order', 'no.'], [['1', '5'], ['1', '6'], ['2', '5']], [], [44, 40], 100], [190, 'products', ['no.', 'item'], [['5', 'tea'], ['6', 'mug']], [], [40, 60], 100]], s: 'Order facts and product facts have their own tables. One repeat is left: Ana\'s city is a fact about Ana, not about an order.' },
  { t: [[8, 'orders', ['order', 'customer'], [['1', 'Ana'], ['2', 'Ana']], [], [44, 70]], [190, 'customers', ['customer', 'city'], [['Ana', 'Lyon']], [], [66, 50]], [8, 'order lines', ['order', 'no.'], [['1', '5'], ['1', '6'], ['2', '5']], [], [44, 40], 100], [190, 'products', ['no.', 'item'], [['5', 'tea'], ['6', 'mug']], [], [40, 60], 100]], s: 'Now each fact has one place. Ana moves: one cell. The tea gets a new name: one cell. "Ana" is still in both orders, but as a pointer. In real life that would be her number.' },
];
Play('p-split', {
  ask: 'Move from step to step. Where is the same fact written twice?', h: 204,
  init: () => ({ n: 0 }), ranges: [{ k: 'n', q: 'Step:', min: 0, max: 3, show: v => ['the first list', 'first normal form', 'second', 'third'][v] }],
  draw: s => FORM[s.n].t.map(([x, name, head, rows, bad, w, y = 0]) => { const at = i => x + w.slice(0, i).reduce((a, b) => a + b + 2, 0);
    return T(x, y + 16, name, 'soft', { a: 'start' }) + head.map((h, i) => T(at(i) + w[i] / 2, y + 33, h, '', { s: 12 })).join('') + rows.map((r, j) => r.map((v, i) => B(at(i), y + 38 + j * 20, w[i], 18, v, bad.some(b => b[0] === j && b[1] === i) ? 'bad' : '', { s: 12, r: 2 })).join('')).join(''); }).join(''),
  say: s => FORM[s.n].s,
});

/* ---------- 4 ---------- */
const CS = ['1 Ana', '2 Ben', '3 Cy'], OS = [['tea', 0], ['cake', 0], ['mug', 1], ['pie', -1]];
const JOIN = { inner: 'Only the pairs. Ana is there twice, because she has two orders. Cy and the pie, which was sold without a name, are left out.', left: 'All pairs, and also Cy with an empty order. Every customer is kept. The pie has no customer, so it is left out.', full: 'Everything. Where a partner is missing, the cells are empty (NULL).', semi: 'Customers with at least one order. Ana appears once, because the question is only whether there is a match.', anti: 'Customers for whom there is no match. This finds what is missing, such as people who never ordered.' };
Play('p-join', {
  ask: 'Before you press a join, say how many rows it will give.', h: 226,
  init: () => ({ m: 'inner' }), picks: [{ k: 'm', q: 'Kind of join', o: [['inner', 'Inner'], ['left', 'Left'], ['full', 'Full'], ['semi', 'Exists'], ['anti', 'Not exists']] }],
  draw: s => { const pair = OS.map((o, i) => [o[1], i]).filter(p => p[0] >= 0), few = s.m === 'semi' || s.m === 'anti', out = s.m === 'semi' ? [[0], [1]] : s.m === 'anti' ? [[2]] : [...pair, ...(s.m !== 'inner' ? [[2, null]] : []), ...(s.m === 'full' ? [[null, 3]] : [])];
    const cu = c => out.some(r => r[0] === c), or = o => !few && out.some(r => r[1] === o);
    return T(38, 18, 'customers', 'soft', { s: 13 }) + T(136, 18, 'orders', 'soft', { s: 13 }) + T(248, 18, `result: ${out.length} row${out.length > 1 ? 's' : ''}`)
      + pair.map(([c, o]) => L(72, 43 + c * 46, 106, 40 + o * 38, few ? 'pale' : 'on', 0)).join('') + CS.map((c, i) => B(6, 28 + i * 46, 66, 30, c, cu(i) ? 'on' : '')).join('') + OS.map((o, i) => B(106, 26 + i * 38, 60, 28, o[0], or(i) ? 'on' : '')).join('')
      + out.map((r, j) => B(188, 28 + j * 36, few ? 122 : 60, 28, r[0] == null ? 'NULL' : CS[r[0]].slice(2), r[0] == null ? 'off' : '') + (few ? '' : B(250, 28 + j * 36, 60, 28, r[1] == null ? 'NULL' : OS[r[1]][0], r[1] == null ? 'off' : ''))).join(''); },
  say: s => JOIN[s.m],
});
Play('p-not-in', {
  ask: 'Who is not on the blocked list? Add an unknown entry, then change the way of asking.', h: 176,
  init: () => ({ m: 'in', x: 0 }), picks: [{ k: 'm', q: 'How you ask', o: [['in', 'NOT IN'], ['ex', 'NOT EXISTS']] }],
  draw: s => T(238, 20, 'blocked list', 'soft') + B(180, 28, 54, 28, '2') + B(242, 28, 62, 28, s.x ? 'NULL' : 'none', s.x ? 'bad' : 'off')
    + [0, 1, 2].map(i => { const y = 66 + i * 36, hit = i === 1, unk = s.x && s.m === 'in' && !hit, keep = !hit && !unk; return B(8, y, 76, 28, CS[i], keep ? 'on' : '') + T(134, y + 19, hit ? 'false' : unk ? 'unknown' : 'true', hit || unk ? 'warn' : 'good') + L(170, y + 14, 200, y + 14, keep ? 'on' : 'pale') + B(206, y, 100, 28, keep ? 'in the result' : 'left out', keep ? '' : 'off', { s: 13 }); }).join(''),
  say: s => !s.x ? 'Ben is on the list. Ana and Cy are not. Both ways of asking agree.' : s.m === 'in' ? 'Is 1 different from an unknown number? Nobody can say. So the answer for Ana and Cy is "unknown", and WHERE drops them. The result is empty, with no error.' : 'NOT EXISTS asks another question: is there a row that matches? The unknown entry matches nobody, so Ana and Cy are kept.',
  acts: [[s => s.x ? 'Remove the unknown entry' : 'Add an unknown entry', s => { s.x ^= 1; }]],
});

/* ---------- 5 ---------- */
const KEYS = upTo(16, i => (i + 1) * 5);
Play('p-btree-look', {
  ask: 'Pick an order and take one step at a time. Then read the whole table instead.', h: 190,
  init: () => ({ m: 'tree', want: 55, n: 0 }), fresh: ['m', 'want'],
  picks: [{ k: 'm', q: 'How to look', o: [['tree', 'Use the index'], ['scan', 'Read everything']] }],
  ranges: [{ k: 'want', q: 'Order number:', min: 5, max: 80, step: 5 }],
  draw: s => { const at = KEYS.indexOf(s.want), leaf = at >> 2, tree = s.m === 'tree';
    return (tree ? B(110, 8, 100, 30, '21   41   61', s.n > 0 ? 'on' : '') + upTo(4, i => L(122 + i * 25, 40, 43 + i * 78, 84, s.n > 1 && i === leaf ? 'on' : 'pale')).join('') : T(160, 30, 'The table, from the start', 'soft'))
      + upTo(4, p => B(6 + p * 78, 86, 74, 42, '', tree && s.n > 1 && p === leaf ? 'on' : 'pale')).join('')
      + KEYS.map((k, i) => { const p = i >> 2, x = 9 + p * 78 + (i & 3) * 17.2, seen = tree ? s.n > 2 && i === at : i < s.n;
        return B(x, 94, 16, 26, k, seen ? (i === at ? 'bad' : 'on') : '', { s: 10, r: 2 }); }).join('')
      + T(160, 160, tree ? `${Math.min(s.n, 2)} page${s.n === 1 ? '' : 's'} read` : `${s.n} row${s.n === 1 ? '' : 's'} read`) ; },
  say: s => { const at = KEYS.indexOf(s.want);
    if (s.m === 'scan') return s.n > at ? `Found after ${s.n} rows. With a million orders this grows with the table, and you could not even stop here if the number were not unique.` : s.n ? `${s.n} read, not found yet.` : 'No index. Start at the first row and check each one.';
    return s.n === 0 ? `Looking for order ${s.want}. Start at the top page.` : s.n === 1 ? `The top page says which page below holds ${s.want}. The other three can be ignored.` : s.n === 2 ? 'One page of sorted numbers. The row must be in here.' : `Found after 2 pages. A real page points to hundreds of others, so even millions of orders need only three or four.`; },
  acts: [[s => s.m === 'tree' ? 'Next step' : 'Read 4 more', s => { s.n = s.m === 'tree' ? s.n + 1 : Math.min(KEYS.indexOf(s.want) + 1, s.n + 4); }, s => s.m === 'tree' ? s.n < 3 : s.n <= KEYS.indexOf(s.want)]],
});
const PEOPLE = ['Ana', 'Ben', 'Cy'], DAYS = ['Mon', 'Tue', 'Wed', 'Thu'];
Play('p-composite', {
  ask: 'Change the order of the columns, then ask each question. Which rows of the index must be read?', h: 212,
  init: () => ({ by: 'who', q: 'both' }),
  picks: [{ k: 'by', q: 'The index is sorted by', o: [['who', 'Customer, day'], ['day', 'Day, customer']] }, { k: 'q', q: 'The question', o: [['who', 'All of Ben\'s'], ['day', 'All on Tue'], ['both', 'Ben from Tue on']] }],
  draw: s => { const rows = PEOPLE.flatMap((p, i) => DAYS.map((d, j) => [i, j])).sort((a, b) => s.by === 'who' ? a[0] - b[0] || a[1] - b[1] : a[1] - b[1] || a[0] - b[0]);
    const hit = r => (s.q === 'day' || r[0] === 1) && (s.q === 'who' || (s.q === 'day' ? r[1] === 1 : r[1] >= 1)), first = rows.findIndex(hit), last = rows.findLastIndex(hit);
    return rows.map((r, i) => { const n = [PEOPLE[r[0]], DAYS[r[1]]], read = i >= first && i <= last; return B(10 + (i / 6 | 0) * 154, 8 + (i % 6) * 33, 146, 28, (s.by === 'who' ? n : n.reverse()).join(', '), hit(r) ? 'on' : read ? 'bad' : '', { k: r.join() }); }).join(''); },
  say: s => ({ who: { who: 'Ben\'s orders lie next to each other. Go to the first and read on.', day: 'Tuesdays are spread over the whole index, one group for each customer. The orange rows are read for nothing.', both: 'Best case. One start, one end, and nothing in between is wasted: equal first, then the range.' },
    day: { who: 'Now Ben is scattered, once for each day. This order does not suit the question.', day: 'All Tuesdays are together. This order suits the question.', both: 'It starts at Tuesday, but then every customer is in the way. The range comes first, so the name cannot narrow it.' } })[s.by][s.q],
});

/* ---------- 6 ---------- */
const num = v => Math.round(v).toLocaleString('en');
const NEST = r => 4 * r, HASH = r => 20000 + r / 100;
Play('p-wrong-guess', {
  ask: 'Make the guess and the truth differ a lot. When does the wrong guess hurt, and when does it not matter?', h: 194,
  init: () => ({ g: 1, r: 5 }), ranges: [['g', 'The guess: rows from the left side:'], ['r', 'The truth: rows from the left side:']].map(([k, q]) => ({ k, q, min: 0, max: 6, show: v => num(10 ** v) })),
  draw: s => { const g = 10 ** s.g, r = 10 ** s.r, nest = NEST(g) < HASH(g), best = NEST(r) < HASH(r), w = v => Math.log10(v) / 6.61 * 296;
    return [['Nested loop with an index', NEST, nest], ['Hash join', HASH, !nest]].map(([t, f, on], i) => { const y = 24 + i * 72, bad = on && nest !== best; return T(12, y, t, '', { a: 'start' }) + (on ? T(308, y, 'chosen', bad ? 'warn' : 'good', { a: 'end' }) : '') + B(12, y + 8, Math.max(4, w(f(r))), 18, '', on ? (bad ? 'bad' : 'on') : 'pale', { r: 3 }) + T(12, y + 42, `${num(f(r))} steps of real work`, 'soft', { a: 'start' }); }).join('') + T(160, 180, 'A little longer is a lot more (scale: times 10)', 'soft', { s: 11.5 }); },
  say: s => { const g = 10 ** s.g, r = 10 ** s.r, nest = NEST(g) < HASH(g), best = NEST(r) < HASH(r), used = nest ? NEST(r) : HASH(r), min = Math.min(NEST(r), HASH(r));
    return nest !== best ? `It planned for ${num(g)} and got ${num(r)}. The other route would do the job with ${num(used / min)} times less work. The index is fine. The guess is not.` : s.g === s.r ? `The guess is right, so the choice is right: ${nest ? 'few rows, so look each one up' : 'many rows, so read both sides once'}.` : `The guess is off by a factor of ${num(Math.max(g / r, r / g))}, but it led to the same route. Not every wrong guess hurts.`; },
});
const topOf = s => 24 + s.add;
Play('p-next-page', {
  ask: 'Go a few pages down. Then let a new order arrive, and go on.', h: 206,
  init: () => ({ m: 'off', p: 0, add: 0, now: [24, 23, 22, 21], top: 24, seen: [], rep: [] }), fresh: ['m'], picks: [{ k: 'm', q: 'How to find the next page', o: [['off', 'OFFSET'], ['key', 'Last one seen']] }],
  draw: s => T(160, 18, 'Orders, newest first', 'soft') + upTo(24, i => { const id = topOf(s) - i, on = s.now.includes(id), skip = s.m === 'off' && id <= s.top && id > s.now[0]; return B(8 + i % 8 * 38.3, 28 + (i / 8 | 0) * 40, 34, 32, id, on ? (s.rep.includes(id) ? 'bad' : 'on') : skip ? 'off' : '', { s: 13, k: 'o' + id }); }).join('') + T(160, 170, `Page ${s.p + 1}: ${s.m === 'off' ? s.p * 4 + 4 : 4} rows read, 4 shown`, s.m === 'off' && s.p > 2 ? 'warn' : '') + T(160, 192, s.rep.length ? `Order ${s.rep[0]} is shown a second time` : 'dashed: read and thrown away', s.rep.length ? 'warn' : 'soft', { s: 13 }),
  say: s => s.rep.length ? `The new order pushed everything one place on. "Skip ${s.p * 4}" now begins too early, so ${s.rep[0]} is on two pages.` : s.wait ? `Order ${topOf(s)} arrived at the top. The page on screen has not changed. Now ask for the next one.` : !s.p ? 'The first page is cheap in both ways.' : s.m === 'off' ? `To show 4 rows it first walked past ${s.p * 4}. On page 500 it would walk past 1,996.` : `"Give me the 4 after order ${s.now[0] + 1}." The index leads straight there, however deep you are.`,
  acts: [['Next page', s => { s.seen.push(...s.now); const top = s.top = topOf(s), low = s.now[3]; s.p++; const a = s.m === 'off' ? top - s.p * 4 : low - 1; s.now = [a, a - 1, a - 2, a - 3]; s.rep = s.now.filter(i => s.seen.includes(i)); s.wait = 0; }, s => s.p < 4],
    ['A new order arrives', s => { s.add++; s.wait = 1; s.rep = []; }, s => s.add < 2 && s.p < 4]],
});

/* ---------- 7 ---------- */
const TAKE = [1, 2];
Play('p-two-tills', {
  ask: 'Press the two sellers in different orders. Try to lose a sale, then try the other ways.', h: 190,
  init: () => ({ m: 'plain', st: 5, v: 1, a: [{ n: 0 }, { n: 0 }], msg: '' }), fresh: ['m'], picks: [{ k: 'm', q: 'How they sell', o: [['plain', 'Read, then write'], ['lock', 'Lock the row first'], ['ver', 'Check the version']] }],
  draw: s => { const sold = TAKE.reduce((t, k, i) => t + (s.a[i].n === 2 ? k : 0), 0), bad = s.st !== 5 - sold, own = s.m === 'lock' ? s.a.findIndex(x => x.n === 1) : -1;
    return B(80, 10, 160, 44, `Free tickets: ${s.st}${s.m === 'ver' ? `\nversion ${s.v}` : own >= 0 ? `\nlocked by ${WHO[own]}` : ''}`, bad ? 'bad' : own >= 0 ? 'on' : '', { s2: 13 })
      + WHO.map((w, i) => { const x = 8 + i * 158, a = s.a[i]; return L(i ? 206 : 114, 58, x + 73, 80, a.n ? 'on' : 'pale') + B(x, 84, 146, 62, `${w} sells ${TAKE[i]}\n${a.n === 2 ? 'done' : a.n ? `saw ${a.saw}${s.m === 'ver' ? `, version ${a.v}` : ''}` : a.wait ? 'waits' : 'not started'}`, a.n === 1 ? 'on' : a.wait ? 'off' : '', { s2: 13 }); }).join('')
      + T(160, 174, `Sold ${sold}, so ${5 - sold} should be free`, bad ? 'warn' : 'soft'); },
  say: s => s.msg || 'Five tickets are free. Selling takes two steps: read the number, then write the new one.',
  acts: [0, 1].map(i => [s => { const a = s.a[i]; return a.n === 2 ? `${WHO[i]} is done` : a.n ? `${WHO[i]} writes ${a.saw - TAKE[i]}` : `${WHO[i]} reads`; }, s => { const a = s.a[i], b = s.a[1 - i], w = WHO[i], o = WHO[1 - i];
    if (!a.n) { if (s.m === 'lock' && b.n === 1) { a.wait = 1; s.msg = `${o} has the row. ${w} must wait, and will then read the new number. Let ${o} finish.`; return; }
      Object.assign(a, { n: 1, saw: s.st, v: s.v, wait: 0 }); s.msg = `${w} read ${s.st}${s.m === 'lock' ? ' and holds the row until the sale is written' : ' and will write ' + (s.st - TAKE[i])}. ${b.n === 1 ? 'Both are working from the same number now.' : 'Nothing is written yet.'}`; return; }
    if (s.m === 'ver' && a.v !== s.v) { a.n = 0; s.msg = `${w} says "only if it is still version ${a.v}". It is version ${s.v}, so nothing is written. ${w} reads again.`; return; }
    s.st = a.saw - TAKE[i]; s.v++; a.n = 2; const sold = TAKE.reduce((t, k, j) => t + (s.a[j].n === 2 ? k : 0), 0);
    s.msg = s.st !== 5 - sold ? `${w} wrote ${s.st}, based on an old number. ${o}'s sale has vanished, and ${sold} people hold a ticket.` : b.n === 2 ? (s.m === 'plain' ? 'Right this time: the second seller read after the first had written. Now let both read first.' : 'Both sales count, whatever order you press.') : `${w} is done, and ${s.st} are free.${b.wait ? ` The row is free again, so ${o} can go on.` : ''}`; if (b.wait) b.wait = 0; }, s => s.a[i].n < 2]),
});
Play('p-lock-order', {
  ask: 'Both move money between the same two accounts. Make them block each other.', h: 196,
  init: () => ({ m: 'opp', p: [0, 0], w: [0, 0], own: [-1, -1], msg: '' }), fresh: ['m'], picks: [{ k: 'm', q: 'Which row Ben locks first', o: [['opp', 'Account 2 first'], ['same', 'Account 1 first']] }],
  draw: s => [0, 1].map(r => B(210, 26 + r * 86, 102, 52, `Account ${r + 1}\n${s.own[r] < 0 ? 'free' : `held by ${WHO[s.own[r]]}`}`, s.own[r] < 0 ? '' : 'on', { s2: 13 })).join('')
    + WHO.map((w, i) => { const y = 52 + i * 86, want = s.w[i] ? wants(s, i, s.p[i]) : -1; return [0, 1].map(r => s.own[r] === i ? L(94, y, 206, 48 + r * 86, 'on') : '').join('') + (want >= 0 ? L(94, y + 6, 206, 58 + want * 86, 'bad') : '') + B(8, y - 26, 86, 52, `${w}\n${s.p[i] === 3 ? 'done' : s.w[i] ? 'waits' : `${s.p[i]} lock${s.p[i] === 1 ? '' : 's'}`}`, s.w[i] ? 'bad' : '', { s2: 13 }); }).join('') + T(160, 188, s.w[0] && s.w[1] ? 'Nobody can move' : 'An arrow leads to each row held or wanted', s.w[0] && s.w[1] ? 'warn' : 'soft', { s: 13 }),
  say: s => s.msg || `Ana locks account 1, then 2. Ben locks ${s.m === 'opp' ? '2, then 1' : '1, then 2, like Ana'}. Each needs both before the money can move.`,
  acts: [...[0, 1].map(i => [s => s.p[i] === 3 ? `${WHO[i]} is done` : s.p[i] === 2 ? `${WHO[i]} commits` : `${WHO[i]} locks ${wants(s, i, s.p[i]) + 1}`, s => { const w = WHO[i], o = WHO[1 - i];
    if (s.p[i] === 2) { s.p[i] = 3; s.own = s.own.map(x => x === i ? -1 : x); s.msg = `${w} is done and lets go of both rows.`; if (s.w[1 - i]) { grab(s, 1 - i); s.msg += ` ${o} gets the row at once.`; } if (s.p[1 - i] === 3) s.msg = s.m === 'same' ? 'Both done. One waited for a moment, and no circle could form.' : 'Both done.'; return; }
    grab(s, i); s.msg = s.w[0] && s.w[1] ? 'A circle. Ana waits for Ben, and Ben waits for Ana. Neither will ever let go by itself.' : s.w[i] ? `${o} holds that row, so ${w} waits. Waiting is normal: ${o} can still finish.` : `${w} holds ${s.p[i] === 1 ? 'one row' : 'both rows and can commit'}.`; }, s => s.p[i] < 3 && !s.w[i]]),
    ['The database steps in', s => { s.own = s.own.map(x => x === 1 ? -1 : x); s.p[1] = 0; s.w = [0, 0]; grab(s, 0); s.msg = 'It ended one transaction, here Ben\'s, and undid it. Ana can finish. Ben\'s program gets an error and must start over.'; }, s => s.w[0] && s.w[1]]],
});
function wants(s, i, n) { return i && s.m === 'opp' ? 1 - n : n; }
function grab(s, i) { const r = wants(s, i, s.p[i]); if (s.own[r] < 0) { s.own[r] = i; s.p[i]++; s.w[i] = 0; } else s.w[i] = 1; }

/* ---------- 8 ---------- */
Play('p-pull-plug', {
  ask: 'Sell a few cups, then pull the plug at the worst moment. What is left after the restart?', h: 196,
  init: () => ({ m: 'wait', mem: 10, buf: 0, log: 0, disk: 10, sold: 0, lost: 0, up: 1, msg: '' }), fresh: ['m'], picks: [{ k: 'm', q: 'Before saying "sold"', o: [['wait', 'Wait for the log'], ['off', 'Do not wait']] }],
  draw: s => T(8, 20, 'In memory', 'soft', { a: 'start' }) + B(8, 28, 146, 44, s.up ? `Page: ${s.mem} cups` : 'empty', !s.up ? 'off' : s.mem !== s.disk ? 'on' : '') + B(166, 28, 146, 44, s.up ? `Log, not stored: ${s.buf}` : 'empty', !s.up ? 'off' : s.buf ? 'bad' : '', { s: 13 })
    + L(81, 76, 81, 108, s.up && s.mem !== s.disk ? '' : 'pale') + L(239, 76, 239, 108, s.buf ? '' : 'pale') + T(8, 106, 'On disk', 'soft', { a: 'start' }) + B(8, 114, 146, 44, `Page: ${s.disk} cups`) + B(166, 114, 146, 44, `Log: ${s.log} change${s.log === 1 ? '' : 's'}`, s.log ? 'on' : '')
    + T(160, 184, `${s.sold} customer${s.sold === 1 ? '' : 's'} heard "sold"${s.lost ? `, ${s.lost} not recorded` : ''}`, s.lost ? 'warn' : ''),
  say: s => s.msg || 'Ten cups in stock. The upper half is lost when the power fails. The lower half stays.',
  acts: [['Sell a cup', s => { s.mem--; s.sold++; if (s.m === 'wait') s.log++; else s.buf++; s.msg = s.m === 'wait' ? 'The change is in the log on disk, so the customer can be told. The page itself is still old.' : 'The customer was told at once. The change exists only in memory for now.'; }, s => s.up && s.sold < 6],
    [s => s.m === 'wait' ? 'Checkpoint' : 'A moment passes', s => { if (s.m === 'off') { s.log += s.buf; s.buf = 0; s.msg = 'The log is written now, a fraction of a second later. These sales are safe.'; } else { s.disk = s.mem; s.log = 0; s.msg = 'The page is written, so the old part of the log is no longer needed for a restart.'; } }, s => s.up && (s.m === 'off' ? s.buf : s.log)],
    [s => s.up ? 'Pull the plug' : 'Restart', s => { if (s.up) { s.gone = s.buf; s.up = 0; s.buf = 0; s.msg = 'Memory is empty. Only the disk is left.'; } else { s.up = 1; const n = s.log; s.mem = s.disk = s.disk - n; s.log = 0; s.lost += s.gone; s.msg = `${n ? `It took the page from disk and repeated ${n} change${n > 1 ? 's' : ''} from the log.` : 'There was nothing to repeat.'} ${s.gone ? `But ${s.gone} sale${s.gone > 1 ? 's' : ''} never reached the log. The customer${s.gone > 1 ? 's were' : ' was'} told "sold", and the database knows nothing of it.` : 'Every sale that a customer heard about is there.'}`; } }]],
});
Play('p-rewind', {
  ask: 'At 14:30 someone deleted all orders. Now it is 16:00. Find the best moment to go back to.', h: 176,
  init: () => ({ m: 'night', t: 16 }), picks: [{ k: 'm', q: 'What you have', o: [['night', 'Only a nightly backup'], ['log', 'Backup and the log']] }], ranges: [{ k: 't', q: 'Go back to:', min: 2, max: 16, show: (v, s) => s && s.m === 'night' ? '02:00, the only choice' : `${v}:00` }],
  draw: s => { const t = s.m === 'night' ? 2 : s.t, X = h => 24 + (h - 2) / 14 * 272, dead = t > 14.5; return T(X(2), 18, '02:00', 'soft', { s: 12 }) + T(X(14.5) - 4, 18, '14:30', 'warn', { s: 12 }) + T(X(16) + 2, 18, '16:00', 'soft', { s: 12 }) + L(24, 44, 296, 44, '', 0)
      + B(X(2) - 12, 30, 24, 28, '', '') + T(X(2), 74, 'backup', 'soft', { s: 12, a: 'middle' }) + L(X(14.5), 28, X(14.5), 60, 'bad', 0) + (t > 2 ? L(X(2) + 14, 44, X(t), 44, dead ? 'bad' : 'on') : '') + O(X(t), 44, 8, '', dead ? 'bad' : 'on', { k: 'at' })
      + T(12, 104, 'Orders of today that you get back', '', { a: 'start' }) + upTo(14, i => B(12 + i * 21.3, 114, 18, 22, '', !dead && i + 2 < t ? 'on' : 'off', { r: 2 })).join('') + T(160, 160, dead ? 'All orders gone' : t === 2 ? 'Yesterday\'s orders only' : `Orders up to ${t}:00`, dead ? 'warn' : t === 14 ? 'good' : 'soft'); },
  say: s => s.m === 'night' ? 'A nightly backup knows only one moment. Everything since 02:00 is lost, even though the mistake was at 14:30.' : s.t > 14 ? 'Too far. The log repeats everything faithfully, the mistake as well. Stop before it.' : s.t === 14 ? 'Good. The backup of 02:00, plus twelve hours of log, stopped before the mistake. In real life you name the exact second, and fetch the later orders from the damaged copy.' : `It works, but ${14 - s.t} hour${s.t < 13 ? 's' : ''} of good work before the mistake would be thrown away.`,
});

/* ---------- 9 ---------- */
Play('p-stale-copy', {
  ask: 'Ana saves a new address and looks at her page. Make her see the old one.', h: 196,
  init: () => ({ m: 'any', a: 0, b: 0, see: null, msg: '' }), fresh: ['m'], picks: [{ k: 'm', q: 'Where Ana\'s page is read from', o: [['any', 'The replica'], ['own', 'The primary, after a save']] }],
  draw: s => { const st = ['Oak Rd', 'Elm St'], pri = s.m === 'own' && s.a, src = s.see === null ? 0 : pri ? 1 : 2; return T(66, 18, 'Primary') + T(254, 18, 'Replica') + B(8, 26, 116, 44, st[s.a], s.a ? 'on' : '') + B(196, 26, 116, 44, st[s.b], s.a !== s.b ? 'bad' : s.b ? 'on' : '') + L(128, 48, 192, 48, s.a !== s.b ? 'pale' : 'on') + T(160, 40, s.a !== s.b ? 'behind' : 'same', s.a !== s.b ? 'warn' : 'soft', { s: 12 })
      + L(76, 74, 136, 118, src === 1 ? 'on' : 'pale') + L(244, 74, 184, 118, src === 2 ? 'on' : 'pale') + B(92, 122, 136, 56, s.see === null ? 'Ana\'s page\nnot loaded' : `Ana's page\n${st[s.see]}`, s.see === null ? 'off' : s.see !== s.a ? 'bad' : 'on'); },
  say: s => s.msg || 'Both copies say Oak Rd. Ana is moving to Elm St.',
  acts: [['Ana saves Elm St', s => { s.a = 1; s.see = null; s.msg = 'The primary has it. The change is on its way to the replica.'; }, s => !s.a],
    ['Ana opens her page', s => { s.see = s.m === 'own' && s.a ? 1 : s.b; s.msg = s.see !== s.a ? 'She sees her old address, right after saving the new one. She will probably save it again, or call you.' : !s.a ? 'Her address as it is now.' : s.b ? 'The replica has caught up, so any copy would do.' : 'She just saved, so her page is read from the primary for a while. Everybody else can still use the replica.'; }],
    ['The replica catches up', s => { s.b = s.a; s.msg = `The replica has repeated the change.${s.see === 0 ? ' Ana\'s screen still shows what it loaded before.' : ''}`; }, s => s.a !== s.b]],
});
Play('p-old-price', {
  ask: 'Read the price twice, change it, and read again. Which reads are quick, and which are wrong?', h: 186,
  init: () => ({ m: 'ttl', db: 4, c: 0, got: 0, from: '', dbn: 0, cn: 0, msg: '' }), fresh: ['m'], picks: [{ k: 'm', q: 'When the price changes', o: [['ttl', 'Wait until it expires'], ['del', 'Delete the cached copy']] }],
  draw: s => { const p = v => v ? v.toFixed(2) : 'empty', old = s.got && s.got !== s.db; return T(56, 18, 'Shopper sees') + T(168, 18, 'Cache') + T(268, 18, 'Database') + B(8, 28, 96, 46, s.got ? s.got.toFixed(2) : '?', !s.got ? 'off' : old ? 'bad' : 'on') + B(124, 28, 88, 46, p(s.c), !s.c ? 'off' : s.c !== s.db ? 'bad' : '') + B(228, 28, 84, 46, p(s.db))
      + (s.from ? (s.from === 'c' ? L(166, 90, 60, 90, 'on') + L(60, 90, 60, 78, '', 0) + L(166, 78, 166, 90, '', 0) : L(270, 78, 270, 100, '', 0) + L(270, 100, 60, 100, 'on') + L(166, 100, 166, 80, '')) : '')
      + T(160, 134, `Read from the cache: ${s.cn}`, 'soft') + T(160, 158, `Read from the database: ${s.dbn}`, 'soft'); },
  say: s => s.msg || 'The cache is empty. The database says 4.00.',
  acts: [['Read the price', s => { if (s.c) { s.got = s.c; s.from = 'c'; s.cn++; s.msg = s.c === s.db ? 'A hit. The cache answered, and the database did nothing.' : `A quick answer, and a wrong one. It is ${s.db.toFixed(2)} now, and shoppers see ${s.c.toFixed(2)} until the copy expires.`; } else { s.c = s.got = s.db; s.from = 'd'; s.dbn++; s.msg = 'A miss. The program read the database and put a copy in the cache for next time.'; } }],
    ['Change the price', s => { s.db += .5; s.from = ''; s.msg = s.m === 'del' ? (s.c ? 'The new price is saved, then the cached copy is deleted. The next read must ask the database.' : 'The new price is saved. There is no copy to delete.') : s.c ? 'The new price is saved. The cache was not told.' : 'The new price is saved. The cache is empty, so nothing is old.'; if (s.m === 'del') s.c = 0; }, s => s.db < 9],
    ['The copy expires', s => { s.c = 0; s.from = ''; s.msg = 'Time is up, and the copy is dropped. The next read fetches a fresh one.'; }, s => s.c]],
});

/* ---------- 10 ---------- */
const MOVE = {
  once: [[['phone'], 'A', 'A', 'Both servers run version A. It reads the column "phone". You want to call it "mobile".'], [['mobile'], 'B', 'A', 'The column was renamed, and version B reached server 1. Server 2 still asks for "phone" and fails, until its turn comes.', 1], [['mobile'], 'B', 'B', 'Now it works again. Some people saw errors in between. And if B has a mistake, going back to A breaks it all once more.']],
  safe: [[['phone'], 'A', 'A', 'Both servers run version A. It reads the column "phone". You want to call it "mobile".'], [['phone', 'mobile, empty'], 'A', 'A', 'Expand. There is a new, empty column. Version A does not notice.'], [['phone', 'mobile, new rows'], 'B', 'A', 'Version B writes both columns and reads the old one. A and B can run side by side.'], [['phone', 'mobile, all rows'], 'B', 'B', 'Every server runs B. Only now are the old rows copied, in small batches. Both columns are the same.'], [['phone', 'mobile, all rows'], 'C', 'B', 'Version C reads the new column and still writes both. If it goes wrong, go back to B. Nothing is lost.'], [['phone, not used', 'mobile'], 'D', 'D', 'Version D uses only "mobile". Wait a while before the last step, because it cannot be undone.'], [['mobile'], 'D', 'D', 'Contract. The old column is dropped. More steps, and not one error on the way.']],
};
Play('p-two-versions', {
  ask: 'Give a column a new name while the shop stays open. Step through both ways and look for errors.', h: 196,
  init: () => ({ m: 'once', n: 0 }), fresh: ['m'], picks: [{ k: 'm', q: 'How to change it', o: [['once', 'Rename at once'], ['safe', 'Expand and contract']] }],
  draw: s => { const [col, a, b, , bad] = MOVE[s.m][s.n]; return [a, b].map((v, i) => { const x = 8 + i * 158, no = bad && i; return B(x, 24, 146, 46, `Server ${i + 1}: version ${v}\n${no ? 'error' : 'works'}`, no ? 'bad' : 'on', { s: 13, s2: 13 }) + L(x + 73, 74, x + 73, 100, no ? 'bad' : ''); }).join('') + B(8, 104, 304, 66, '', 'pale') + T(18, 122, 'Table of customers', 'soft', { a: 'start', s: 12 }) + B(16, 130, 60, 32, 'name') + col.map((c, i) => { const two = col.length > 1; return B(two ? 82 + i * 108 : 82, 130, two && i ? 116 : 102, 32, c, /empty|not used/.test(c) ? 'off' : '', { s: 12.5 }); }).join('') + T(160, 188, `Step ${s.n} of ${MOVE[s.m].length - 1}`, 'soft', { s: 12 }); },
  say: s => MOVE[s.m][s.n][3],
  acts: [['Next step', s => { s.n++; }, s => s.n < MOVE[s.m].length - 1]],
});
Play('p-lock-queue', {
  ask: 'A long report is reading the table. Send your change, let shoppers come, and let time pass.', h: 190,
  init: () => ({ m: 'none', rep: 1, alt: 0, t: 0, q: 0, ok: 0, msg: '' }), fresh: ['m'], picks: [{ k: 'm', q: 'How long the change may wait', o: [['none', 'No limit'], ['two', 'lock_timeout 2 s']] }],
  draw: s => { const line = [...(s.alt === 1 ? ['A'] : []), ...upTo(s.q, () => 's')]; return T(8, 20, 'Using the table', 'soft', { a: 'start' }) + B(8, 28, 116, 36, s.rep ? 'long report' : 'free', s.rep ? 'on' : 'off') + T(8, 92, `Waiting in line: ${line.length}`, line.length > 1 ? 'warn' : 'soft', { a: 'start' })
      + (line.length ? line.map((v, i) => v === 'A' ? B(8, 100, 116, 36, 'your change', 'bad') : O(142 + (i - 1) * 29, 118, 12, '', 'bad')).join('') : B(8, 100, 116, 36, 'nobody', 'off')) + T(8, 166, `Shoppers served: ${s.ok}`, 'good', { a: 'start' }) + T(312, 166, s.alt === 2 ? 'Change made' : s.alt === 3 ? 'Change gave up' : s.alt ? `Waited ${s.t} s` : 'Change not sent', 'soft', { a: 'end' }); },
  say: s => s.msg || 'The report only reads, and shoppers can read at the same time. Your change needs the table for itself, for a millisecond.',
  acts: [['Send the change', s => { s.t = 0; if (s.rep) { s.alt = 1; s.msg = 'It cannot start while the report is reading, so it stands in line. Now send a shopper.'; } else { s.alt = 2; s.msg = 'The table was free. The change took a millisecond, and nobody noticed.'; } }, s => s.alt === 0 || s.alt === 3],
    ['A shopper comes', s => { if (s.alt === 1) { s.q++; s.msg = 'The shopper only wants to read, but may not pass your change in the line. The shop looks down, and the cause is one tiny change.'; } else { s.ok++; s.msg = s.rep ? 'Reading next to the report is fine. Served at once.' : 'Served at once.'; } }, s => s.alt !== 1 || s.q < 6],
    ['A second passes', s => { s.t++; if (s.m === 'two' && s.t >= 2) { s.alt = 3; s.msg = `Two seconds are over, so your change gives up.${s.q ? ` ${s.q === 1 ? 'The shopper is' : `All ${s.q} shoppers are`} served.` : ''} Try again when the report has ended.`; s.ok += s.q; s.q = 0; } else s.msg = `Your change has waited ${s.t} second${s.t > 1 ? 's' : ''}. ${s.q ? 'So have the shoppers behind it.' : 'Nobody is behind it yet.'}`; }, s => s.alt === 1],
    ['The report ends', s => { s.rep = 0; const w = s.alt === 1; if (w) { s.alt = 2; s.ok += s.q; } s.msg = w ? `Your change runs at last, in a millisecond${s.q ? `, and then the ${s.q === 1 ? 'shopper' : 'shoppers'} behind it` : ''}. The wait was never about your change. It was about the report.` : 'The table is free now.'; s.q = 0; }, s => s.rep]],
});
})();
