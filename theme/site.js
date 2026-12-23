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
    const next = document.querySelector('[data-next]');
    if (next) {
      const done = all[next.dataset.next] || {}, rows = [...document.querySelectorAll('.menu li')];
      const row = rows.find(r => !done[r.dataset.note.split('#')[1]]);
      if (row && Object.keys(done).length) { next.href = row.querySelector('a').getAttribute('href'); next.textContent = `Continue with note ${row.dataset.note.split('#')[1]}`; }
    }
    const btn = document.getElementById('ta-stamp');
    if (btn) {
      const when = all[btn.dataset.book]?.[btn.dataset.n], tree = 'window' in btn.dataset;
      btn.textContent = when ? 'Mark as unread' : 'Mark as read';
      document.getElementById('ta-stamped').textContent = when ? `Read ${pretty(when)}.${tree ? ' Its window in the tree is lit.' : ''}` : `Finished? Mark it${tree ? ', and its window lights up in the tree on the front page' : ' to see the date on the book page'}. Only this browser remembers it.`;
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
