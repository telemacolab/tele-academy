/* Which notes have been read, and when. Kept in this browser only: {"<book>": {"<note number>": "YYYY-MM-DD"}} */
{
  const KEY = 'tele-academy:stamps';
  let mem = {};
  const load = () => { try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {} return mem; };
  const save = all => { mem = all; try { localStorage.setItem(KEY, JSON.stringify(all)); return true; } catch { return false; } };
  const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const pretty = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };

  const draw = () => {
    const all = load();
    document.querySelectorAll('[data-note]').forEach(el => {
      const [book, n] = el.dataset.note.split('#'), when = all[book]?.[n];
      el.classList.toggle('on', !!when);
      const em = el.querySelector('em');
      if (em) em.textContent = when ? `Read ${pretty(when)}` : '';
      if (el.dataset.label) el.setAttribute('aria-label', el.dataset.label + (when ? ', read' : ''));
    });
    document.querySelectorAll('[data-count]').forEach(el => {
      const total = +el.dataset.total, done = Object.keys(all[el.dataset.count] || {}).length;
      el.textContent = done === 0 ? el.dataset.none : done >= total ? el.dataset.all : `${done} of ${total} ${el.dataset.some}`;
    });
    // On a tree, a window lights once its book is started, and the ring fills as notes are read.
    const shelf = [...document.querySelectorAll('[data-shelf]')];
    let begun = 0;
    shelf.forEach(el => {
      const total = +el.dataset.total, done = Object.keys(all[el.dataset.shelf] || {}).length;
      if (done) begun++;
      el.classList.toggle('on', done > 0);
      el.querySelector('.ring').setAttribute('stroke-dasharray', `${Math.min(100, done / total * 100)} 100`);
      if (el.dataset.label) el.setAttribute('aria-label', el.dataset.label + (done ? `, ${done} of ${total} read` : ''));
    });
    const books = document.querySelector('[data-books]');
    if (books) books.textContent = begun ? `${begun} of ${shelf.length} started. The ring round a window shows how far you are.` : books.dataset.books;
    const next = document.querySelector('[data-next]');
    if (next) {
      const done = all[next.dataset.next] || {}, rows = [...document.querySelectorAll('.menu li[data-note]')];
      const row = rows.find(r => !done[r.dataset.note.split('#')[1]]);
      if (row && Object.keys(done).length) { next.href = row.querySelector('a').getAttribute('href'); next.textContent = `Continue with ${row.dataset.note.split('#')[1]}`; }
    }
    const btn = document.getElementById('ta-stamp');
    if (btn) {
      const when = all[btn.dataset.book]?.[btn.dataset.n], change = btn.dataset.change;
      btn.textContent = when ? 'Mark as unread' : 'Mark as read';
      document.getElementById('ta-stamped').textContent = when ? `Read ${pretty(when)}.` : `Finished? Mark it, and ${change} on its home page. Only this browser remembers it.`;
    }
  };

  document.getElementById('ta-stamp')?.addEventListener('click', e => {
    const { book, n } = e.currentTarget.dataset, all = load();
    all[book] ??= {};
    if (all[book][n]) delete all[book][n]; else all[book][n] = today();
    const kept = save(all);
    draw();
    if (!kept) document.getElementById('ta-stamped').textContent = 'This browser is blocking storage, so the mark will be lost when you leave the page.';
  });
  addEventListener('pageshow', draw);
  draw();
}

/* Books with more than one edition: remember the choice for each book, in this browser only. */
document.querySelectorAll('.ta-ed').forEach(box => {
  const KEY = 'tele-academy:editions', root = document.documentElement;
  const draw = () => box.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k.dataset.pick === root.dataset.edition));
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  box.addEventListener('click', e => {
    const pick = e.target.closest('button')?.dataset.pick;
    if (!pick) return;
    root.dataset.edition = pick;
    try { localStorage.setItem(KEY, JSON.stringify({ ...saved(), [box.dataset.editions]: pick })); } catch {}
    draw();
  });
  // A page brought back by the Back button may be older than the last choice.
  addEventListener('pageshow', () => { const was = saved()[box.dataset.editions]; if ([...box.querySelectorAll('button')].some(k => k.dataset.pick === was)) root.dataset.edition = was; draw(); });
});

/* Search on the front page. The index loads the first time it is needed, and nothing typed here leaves the browser. */
{
  const form = document.querySelector('.find'), box = document.getElementById('q');
  if (form) {
    const front = document.querySelector('.front'), found = document.getElementById('found'), hits = document.getElementById('hits'), tally = document.getElementById('tally');
    const SHOW = 12;
    let rows, loading;
    const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['\u2019]/g, '');
    const split = s => plain(s).split(/[^a-z0-9%.:]+/).map(w => w.replace(/^[.:]+|[.:]+$/g, '')).filter(Boolean);
    const load = () => loading ??= new Promise((ok, no) => {
      const el = document.createElement('script');
      el.src = 'assets/search-index.js';
      el.onload = ok;
      el.onerror = () => { loading = null; no(); };
      document.head.append(el);
    }).then(() => {
      rows = [];
      for (const b of teleIndex) {
        rows.push({ book: b.g ? 'guide' : 'book', url: b.u, title: b.t, sub: `${b.s}. ${b.f}`, main: split(b.t), more: split(`${b.s} ${b.k}`), from: '' });
        for (const [file, title, summary, n, extra = ''] of b.n) rows.push({ url: b.d + file, title, sub: summary, from: `${b.t}, ${b.w} ${n}`, main: split(title), more: split(`${summary} ${extra}`), last: split(b.t) });
      }
    });
    // A word in the title counts most, then in the text around it, then (for a note) in its book's title. Every word typed must be found.
    const score = (row, words) => {
      let sum = 0;
      for (const w of words) {
        const s = row.main.includes(w) ? 6 : row.main.some(m => m.startsWith(w)) ? 4 : row.more.includes(w) ? 3 : row.more.some(m => m.startsWith(w)) ? 2 : row.last?.some(m => m.startsWith(w)) ? 1 : 0;
        if (!s) return 0;
        sum += s;
      }
      return sum + (row.main.join(' ').startsWith(words.join(' ')) ? 3 : 0);
    };
    const near = (a, b) => { // one letter wrong, missing, extra, or two swapped
      if (Math.abs(a.length - b.length) > 1) return false;
      let i = 0;
      while (i < a.length && a[i] === b[i]) i++;
      return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i)
        || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    };
    const find = words => rows.map(row => ({ row, s: score(row, words) })).filter(x => x.s).sort((a, b) => b.s - a.s).map(x => x.row);
    const mend = words => {
      const known = new Set(rows.flatMap(r => [...r.main, ...r.more]));
      return words.map(w => w.length < 4 || [...known].some(k => k.startsWith(w)) ? w : [...known].find(k => near(w, k)) ?? w);
    };
    const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const list = (name, items, all) => {
      const part = document.createElement('section'), head = document.createElement('h2'), ul = document.createElement('ul');
      head.textContent = name;
      items.slice(0, all ? undefined : SHOW).forEach(r => {
        const li = document.createElement('li'), a = document.createElement('a'), t = document.createElement('strong'), p = document.createElement('span');
        a.href = r.url; t.textContent = r.title; p.textContent = r.sub;
        a.append(t, p);
        if (r.from) { const f = document.createElement('em'); f.textContent = r.from; a.append(f); }
        li.append(a); ul.append(li);
      });
      part.append(head, ul);
      if (!all && items.length > SHOW) {
        const more = document.createElement('button');
        more.type = 'button'; more.className = 'ta-btn'; more.textContent = `Show all ${items.length} notes`;
        more.onclick = () => { const full = list(name, items, true); part.replaceWith(full); full.querySelectorAll('a')[SHOW].focus(); };
        part.append(more);
      }
      return part;
    };
    const show = async () => {
      const typed = box.value.trim(), url = new URL(location.href);
      typed ? url.searchParams.set('q', typed) : url.searchParams.delete('q');
      try { history.replaceState(null, '', url); } catch {}
      let words = split(typed);
      front.classList.toggle('busy', words.length > 0);
      found.hidden = !words.length;
      if (!words.length) { hits.replaceChildren(); tally.textContent = ''; return; }
      try { await load(); } catch { tally.textContent = 'Search could not load. The books are all listed below.'; return; }
      if (box.value.trim() !== typed) return; // more was typed while the index loaded
      let got = find(words), said = typed;
      if (!got.length) {
        const fixed = mend(words);
        if (fixed.join() !== words.join()) { got = find(fixed); if (got.length) said = fixed.join(' '); }
      }
      const books = got.filter(r => r.book), notes = got.filter(r => !r.book);
      tally.textContent = !got.length ? `Nothing for "${typed}". Try one word, such as teams, data or habits.`
        : `${said === typed ? '' : `Nothing for "${typed}". Showing "${said}": `}${[...['book', 'guide'].map(k => { const n = books.filter(r => r.book === k).length; return n && count(n, k); }), notes.length && count(notes.length, 'note')].filter(Boolean).join(', ')}`;
      hits.replaceChildren(...[books.length && list(books.every(r => r.book === 'book') ? 'Books' : books.some(r => r.book === 'book') ? 'Books and guides' : 'Guides', books, true), notes.length && list('Notes', notes)].filter(Boolean));
    };
    form.hidden = false;
    form.addEventListener('submit', e => { e.preventDefault(); show(); box.blur(); });
    box.addEventListener('focus', () => load().catch(() => {}), { once: true });
    box.addEventListener('input', show);
    box.addEventListener('keydown', e => { if (e.key === 'Escape' && box.value) { e.preventDefault(); box.value = ''; show(); } });
    const start = () => {
      const q = new URL(location.href).searchParams.get('q');
      if (q !== null && !box.value) box.value = q;
      if (box.value) show();
      if (location.hash === '#q') box.focus();
    };
    addEventListener('pageshow', start);
  }
}

/* Questions at the end of a guide's chapter. The first answer shows whether it was right, and why. */
document.querySelectorAll('.quiz').forEach(box => {
  const all = [...box.querySelectorAll('.q')], tell = document.createElement('p');
  tell.className = 'score'; tell.setAttribute('role', 'status');
  box.append(tell);
  box.addEventListener('click', e => {
    const b = e.target.closest('.q button'), q = b?.parentElement;
    if (!q || q.dataset.done) return;
    const right = 'ok' in b.dataset, why = q.querySelector('.why');
    q.dataset.done = right ? 1 : 0;
    q.querySelectorAll('button').forEach(o => { o.setAttribute('aria-disabled', 'true'); if ('ok' in o.dataset) o.classList.add('good'); });
    if (!right) b.classList.add('bad');
    why.innerHTML = `<strong>${right ? 'Right.' : 'Not quite.'}</strong> ${why.dataset.why}`;
    const done = all.filter(x => x.dataset.done);
    if (done.length === all.length) tell.textContent = `${done.filter(x => x.dataset.done === '1').length} of ${all.length} right the first time.`;
  });
});
