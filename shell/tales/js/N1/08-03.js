Tales.start('never-eighteen', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 300;
  let v = [10, 14, 16, 16, 16, 10], jump = false, held = -1;
  const X = t => 34 + t * 12.2, Y = s => 196 - s * 4.8, clock = t => { const s = Math.round(t * 60), m = Math.floor(s / 60), r = String(s % 60).padStart(2, '0'), a = String(m).padStart(2, '0'); return `10.${a}.${r}`; };
  const at = i => jump ? 5 * i + 2.5 : 6 * i;                                  // where the point i stands, in minutes
  const metres = t => {                                                        // the way after t minutes
    if (jump) { let s = 0; for (let i = 0; i < 6; i++) s += Math.max(0, Math.min(5, t - 5 * i)) * v[i] * 1000 / 60; return s; }
    let s = 0; for (let i = 0; i < 5; i++) { const u = Math.max(0, Math.min(6, t - 6 * i)); s += (v[i] * u + (v[i + 1] - v[i]) * u * u / 12) * 1000 / 60; } return s;
  };
  function hits() {                                                            // the instants with exactly 18, and whole stretches with it
    const out = [], long = [];
    for (let i = 0; i < (jump ? 6 : 5); i++) {
      const a = v[i] - 18, b = jump ? a : v[i + 1] - 18;
      if (!a && !b) long.push(i); else if (!jump && a * b <= 0) { const t = 6 * i + 6 * a / (a - b); if (!out.some(o => Math.abs(o - t) < 1e-6)) out.push(t); }
    }
    return [out, long];
  }
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', style: 'touch-action:none', 'aria-label': vi ? 'Vận tốc của bạn, và hai chiếc xe trên đường' : 'Your speed, and two sledges on the road' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (a, b, s, size = 14, c = '#3b3a36', p = 'middle') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': p, fill: c }, s);
  const sledge = (x, y, c) => el('path', { d: `M${x - 13} ${y} h22 q5 -1 4 -7 M${x - 12} ${y - 4} l-2 -11 h4 l2 5 h16 l2 6 Z`, fill: c, stroke: '#3b3a36', 'stroke-width': 1.6 });
  function draw() {
    const c = [], way = metres(30), [now, long] = hits();
    c.push(el('line', { x1: 34, y1: 196, x2: 406, y2: 196, stroke: '#3b3a36', 'stroke-width': 1.6 }), el('line', { x1: 34, y1: 196, x2: 34, y2: 34, stroke: '#3b3a36', 'stroke-width': 1.6 }));
    c.push(el('line', { x1: 34, y1: Y(18), x2: 400, y2: Y(18), stroke: '#c2410c', 'stroke-width': 2, 'stroke-dasharray': '6 5' }), t(29, Y(18) + 5, 18, 14, '#c2410c', 'end'), t(29, Y(0) + 4, 0, 13, '#3b3a36', 'end'), t(29, Y(30) + 5, 30, 13, '#3b3a36', 'end'), t(34, 24, 'km/h', 13), t(X(0) + 6, 213, '10.00', 13), t(X(30) - 4, 213, '10.30', 13));
    const d = jump ? v.map((s, i) => `M${X(5 * i)} ${Y(s)} H${X(5 * i + 5)}`).join(' ') : 'M' + v.map((s, i) => `${X(6 * i)} ${Y(s)}`).join(' L');
    c.push(el('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    v.forEach((s, i) => c.push(el('circle', { cx: X(at(i)), cy: Y(s), r: 10, fill: '#c79a2b', 'fill-opacity': .6, stroke: '#3b3a36', 'stroke-width': i === held ? 3 : 1.5, style: 'cursor:ns-resize' })));
    for (const m of now) c.push(el('circle', { cx: X(m), cy: Y(18), r: 5, fill: '#c2410c', stroke: '#fffdf7' }));
    const R = k => 40 + Math.min(k, 13500) * 330 / 13500 * 1.08;
    c.push(el('line', { x1: 22, y1: 262, x2: 412, y2: 262, stroke: '#3b3a36', 'stroke-width': 1.4 }), el('line', { x1: R(9000), y1: 236, x2: R(9000), y2: 270, stroke: '#3b3a36', 'stroke-width': 3 }), t(R(9000), 288, '9 km', 13), sledge(R(9000), 262, '#d8d5cc'), sledge(R(way), 262, '#8f3d2c'));
    svg.replaceChildren(...c);
    const off = Math.round(way - 9000), many = now.length, list = now.slice(0, 3).map(clock).join(vi ? '; ' : ', ');
    const seen = long.length ? (vi ? 'Có cả một quãng bạn đi đúng 18.' : 'For a whole stretch you went at 18.') : many ? (vi ? `Bạn đi đúng 18 lúc ${list}.` : `You were at 18 at ${list}.`) : '';
    if (off) say.textContent = (vi ? `Lúc 10 giờ 30 bạn ${off < 0 ? 'còn cách trạm' : 'đã đi quá trạm'} ${num(Math.abs(off), 0)} mét. ` : `At half past ten you are ${num(Math.abs(off), 0)} metres ${off < 0 ? 'short of' : 'past'} the post. `) + (seen || (vi ? 'Bạn chưa lần nào đi đúng 18, nhưng bạn cũng không đến nơi lúc 10 giờ 30.' : 'You never went at 18, but you did not arrive at half past ten either.'));
    else say.textContent = (vi ? 'Đến đúng giờ! ' : 'You arrive on the dot! ') + (seen ? seen + (jump || long.length ? '' : vi ? ' Thử lại xem?' : ' Try again?') : vi ? 'Và không lúc nào bạn đi đúng 18. Nhưng xe của bạn đổi vận tốc mà chẳng mất chút thời gian nào. Không con ngựa nào làm được thế.' : 'And you never went at 18. But your sledge changed its speed in no time at all. No pony can do that.');
    dots.forEach((s, i) => { s.value = v[i]; s.setAttribute('aria-valuetext', v[i] + ' km/h'); s.setAttribute('aria-label', (vi ? 'Vận tốc lúc ' : 'Speed at ') + clock(at(i))); });
  }
  const set = (i, s) => { v[i] = Math.round(Math.max(0, Math.min(30, s))); draw(); };
  const where = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  svg.addEventListener('pointerdown', e => { const [x, y] = where(e); if (y > 215) return; held = v.map((_, i) => Math.abs(X(at(i)) - x)).reduce((b, d, i, a) => d < a[b] ? i : b, 0); svg.setPointerCapture(e.pointerId); set(held, (196 - y) / 4.8); });
  svg.addEventListener('pointermove', e => { if (held >= 0) set(held, (196 - where(e)[1]) / 4.8); });
  for (const k of ['pointerup', 'pointercancel']) svg.addEventListener(k, () => { held = -1; draw(); });
  const dots = v.map((s, i) => el('input', { type: 'range', min: 0, max: 30, step: 1, value: s, style: 'flex:1 1 0;min-width:0;width:0', oninput: e => set(i, +e.target.value) }));
  const modes = [[vi ? 'Con ngựa thật' : 'A real pony', false], [vi ? 'Vận tốc được nhảy' : 'The speed may jump', true]].map(([s, j]) => el('button', { type: 'button', 'aria-pressed': !j, onclick: () => { jump = j; modes.forEach((b, k) => b.setAttribute('aria-pressed', (k === 1) === jump)); draw(); } }, s));
  box.append(svg, say, el('div', { class: 'row' }, ...dots), el('div', { class: 'row' }, ...modes));
  draw();
});
