/* Small working models inside a note. A book's play.js calls Play(id, model); this file draws the picture, the controls and the caption.
   model: ask, h, init(), draw(s), say(s), picks [{k,q,o}], ranges [{k,q,min,max,step,show}], acts [[label, do, can]], taps {name(s,arg)}, change(s,key), at(s,x,y) */
(() => {
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const n = v => Math.round(v * 100) / 100;
  // Drawing helpers. k names a thing, so that it slides when it moves between two pictures.
  const T = (x, y, t, c = '', o = {}) => `<text x="${n(x)}" y="${n(y)}" class="${c}" text-anchor="${o.a || 'middle'}"${o.s ? ` style="font-size:${o.s}px"` : ''}>${esc(t)}</text>`;
  const B = (x, y, w, h, t = '', c = '', o = {}) => {
    const l = String(t).split('\n'), s = o.s || 14, g = s * 1.2;
    return `<g class="b ${c}"${o.k ? ` data-k="${esc(o.k)}" data-x="${n(x)}" data-y="${n(y)}"` : ''} data-w="${n(w)}"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${o.r ?? 5}"/>${l.map((v, i) => v && T(x + w / 2, y + h / 2 + s * .34 + (i - (l.length - 1) / 2) * g, v, '', { s: i && o.s2 || s })).join('')}</g>`;
  };
  const L = (x1, y1, x2, y2, c = '', head = 1) => {
    const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${n(x2 - 8 * Math.cos(a + d))},${n(y2 - 8 * Math.sin(a + d))}`;
    return `<g class="l ${c}"><path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}"/>${head ? `<polygon points="${n(x2)},${n(y2)} ${p(.45)} ${p(-.45)}"/>` : ''}</g>`;
  };
  const O = (x, y, r, t = '', c = '', o = {}) => `<g class="b ${c}"${o.k ? ` data-k="${esc(o.k)}" data-x="${n(x)}" data-y="${n(y)}"` : ''}><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>${t === '' ? '' : T(x, y + (o.s || 14) * .34, t, '', { s: o.s })}</g>`;
  const tap = (name, arg, label, inner) => `<g class="tap" role="button" tabindex="0" data-tap="${name}" data-arg="${arg}" aria-label="${esc(label)}">${inner}</g>`;

  const all = [];
  const Play = (id, d) => {
    const box = document.getElementById(id);
    if (!box) return;
    let s = d.init();
    box.innerHTML = `<p class="play-ask"><b>Try it.</b> ${esc(d.ask)}</p>`
      + (d.picks || []).map(p => `<fieldset class="play-pick"><legend>${esc(p.q)}</legend>${p.o.map(([v, t]) => `<label><input type="radio" name="${id}-${p.k}" value="${v}"${v === s[p.k] ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</fieldset>`).join('')
      + (d.ranges || []).map(r => `<label class="play-range"><span>${esc(r.q)} <output></output></span><input type="range" data-k="${r.k}" min="${r.min}" max="${r.max}" step="${r.step || 1}" value="${s[r.k]}"></label>`).join('')
      + `<svg viewBox="0 0 320 ${d.h}" role="${d.taps ? 'group' : 'img'}"></svg><p class="play-say" aria-live="polite"></p>`
      + (d.acts || d.taps ? `<div class="play-acts">${(d.acts || []).map((a, i) => `<button type="button" data-act="${i}"></button>`).join('')}<button type="button" data-act="reset">Start again</button></div>` : '');
    const svg = box.querySelector('svg'), say = box.querySelector('.play-say');
    const draw = () => {
      const was = {}, held = document.activeElement?.closest?.('.tap'), keep = held && svg.contains(held) && [held.dataset.tap, held.dataset.arg];
      svg.querySelectorAll('[data-k]').forEach(e => { was[e.dataset.k] = [+e.dataset.x, +e.dataset.y]; });
      svg.innerHTML = d.draw(s);
      const text = d.say(s);
      say.textContent = text;
      svg.setAttribute('aria-label', d.taps ? 'Picture you can press' : 'Picture. ' + text);
      if (!calm.matches) svg.querySelectorAll('[data-k]').forEach(e => {
        const o = was[e.dataset.k], x = +e.dataset.x, y = +e.dataset.y;
        if (o && (o[0] !== x || o[1] !== y)) e.animate([{ transform: `translate(${o[0] - x}px,${o[1] - y}px)` }, { transform: 'none' }], { duration: 450, easing: 'ease-out' });
        else if (!o && Object.keys(was).length) e.animate([{ opacity: 0 }, { opacity: 1 }], 300);
      });
      if (keep) svg.querySelector(`[data-tap="${keep[0]}"][data-arg="${keep[1]}"]`)?.focus();
      (d.acts || []).forEach(([t, , can], i) => {
        const b = box.querySelector(`[data-act="${i}"]`);
        b.textContent = typeof t === 'function' ? t(s) : t;
        b.setAttribute('aria-disabled', can && !can(s) ? 'true' : 'false');
      });
      (d.ranges || []).forEach(r => {
        const e = box.querySelector(`[data-k="${r.k}"]`), t = r.show ? r.show(s[r.k], s) : s[r.k];
        e.value = s[r.k]; e.setAttribute('aria-valuetext', t); e.parentNode.querySelector('output').textContent = t;
      });
    };
    const again = () => { const p = {}; [...(d.picks || []), ...(d.ranges || [])].forEach(x => { p[x.k] = s[x.k]; }); s = Object.assign(d.init(), p); d.change?.(s); };
    const act = i => { if (i === 'reset') again(); else { const [, go, can] = d.acts[i]; if (can && !can(s)) return; go(s); } draw(); };
    const press = e => { d.taps[e.dataset.tap](s, +e.dataset.arg); draw(); };
    const set = (k, v) => { s[k] = v; if (d.fresh?.includes(k)) again(); else d.change?.(s, k); draw(); };
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-act]'), t = e.target.closest('.tap');
      if (b) act(b.dataset.act === 'reset' ? 'reset' : +b.dataset.act);
      else if (t) press(t);
      else if (d.at && svg.contains(e.target)) { const r = svg.getBoundingClientRect(); d.at(s, (e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * d.h); draw(); }
    });
    box.addEventListener('keydown', e => { const t = e.target.closest?.('.tap'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(t); } });
    box.addEventListener('input', e => { if (e.target.type === 'range') set(e.target.dataset.k, +e.target.value); });
    box.addEventListener('change', e => { if (e.target.type === 'radio') set(e.target.name.slice(id.length + 1), e.target.value); });
    draw();
    all.push({ id, d, state: () => s });
  };
  Object.assign(window, { Play, PlayKit: { T, B, L, O, tap }, Plays: all });
})();
