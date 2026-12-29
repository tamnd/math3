Tales.start('glued-paper', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 330, GAP = 20;
  let v = [0, 6, 2, -4, 0], cut = false, push = 0, held = -1;                  // metres an hour at 0, 2.5, 5, 7.5 and 10 hours after eight
  const X = t => 40 + t * 35, S = s => 66 - s * 4.6;
  const place = t => { let s = 0; for (let i = 0; i < 4; i++) { const u = Math.max(0, Math.min(2.5, t - 2.5 * i)); s += v[i] * u + (v[i + 1] - v[i]) * u * u / 5; } return s; };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', style: 'touch-action:none', 'aria-label': vi ? 'Dải giấy của hai cây bút, và hai chiếc xe suốt đêm' : 'The strip of the two pens, and the two sledges during the night' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (a, b, s, size = 14, c = '#3b3a36', p = 'middle') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': p, fill: c }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  function draw() {
    const c = [], M = 4, late = x => cut && x > M ? push : 0, pts = Array.from({ length: 101 }, (_, i) => i / 10);
    const all = pts.flatMap(x => [place(x), place(x) + GAP + late(x)]), lo = Math.min(...all), hi = Math.max(...all), k = Math.min(3, 150 / (hi - lo)), Y = s => 292 - (s - lo) * k;
    // the strip
    if (cut) c.push(el('rect', { x: 40, y: 14, width: X(M) - 46, height: 104, fill: '#f3e6bd', stroke: '#3b3a36' }), el('rect', { x: X(M) + 6, y: 14, width: 384 - X(M), height: 104, fill: '#f3e6bd', stroke: '#3b3a36' }));
    else c.push(el('rect', { x: 40, y: 14, width: 350, height: 104, fill: '#f3e6bd', stroke: '#3b3a36' }));
    c.push(el('line', { x1: 40, y1: S(0), x2: 390, y2: S(0), stroke: '#c9b77c', 'stroke-width': 1.4 }), t(26, S(0) + 5, 0, 13, '#3b3a36', 'end'));
    c.push(el('path', { d: 'M' + v.map((s, i) => `${X(2.5 * i)} ${S(s)}`).join(' L'), fill: 'none', stroke: '#3b3a36', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    if (cut) c.push(el('rect', { x: X(M) - 6, y: 8, width: 12, height: 116, fill: '#fffdf7' }), t(X(M), 134, '24', 13, '#c2410c'));
    v.forEach((s, i) => c.push(el('circle', { cx: X(2.5 * i), cy: S(s), r: 10, fill: '#c79a2b', 'fill-opacity': .6, stroke: '#3b3a36', 'stroke-width': i === held ? 3 : 1.5, style: 'cursor:ns-resize' })));
    // the places
    const path = (f, a, b) => 'M' + pts.filter(x => x >= a && x <= b).map(x => `${X(x)} ${Y(f(x)).toFixed(1)}`).join(' L');
    c.push(el('line', { x1: 40, y1: 306, x2: 390, y2: 306, stroke: '#3b3a36', 'stroke-width': 1.4 })); [0, 4, 10].forEach((h, i) => c.push(t(X(h), 322, ['20', '24', '6'][i], 13)));
    c.push(el('path', { d: path(place, 0, 10), fill: 'none', stroke: '#8d8a86', 'stroke-width': 4 }));
    c.push(el('path', { d: path(x => place(x) + GAP, 0, cut ? M : 10), fill: 'none', stroke: '#8f3d2c', 'stroke-width': 4 }));
    if (cut) c.push(el('path', { d: path(x => place(x) + GAP + push, M + .1, 10), fill: 'none', stroke: '#8f3d2c', 'stroke-width': 4 }), el('line', { x1: X(M), y1: Y(place(M) + GAP), x2: X(M), y2: Y(place(M) + GAP + push), stroke: '#c2410c', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
    for (const x of [0, 10]) c.push(el('line', { x1: X(x) + (x ? 6 : -6), y1: Y(place(x)), x2: X(x) + (x ? 6 : -6), y2: Y(place(x) + GAP + late(x)), stroke: '#c2410c', 'stroke-width': 3 }));
    svg.replaceChildren(...c);
    const d = GAP + (cut ? push : 0), a = num(Math.abs(d), 0);
    if (!cut) say.textContent = vi ? `Buổi tối hai xe cách nhau 20 mét. Buổi sáng, xe xám đã đi được ${num(place(10), 0)} mét, và hai xe vẫn cách nhau 20 mét.` : `In the evening they are 20 metres apart. In the morning the grey sledge has come ${num(place(10), 0)} metres, and they are still 20 metres apart.`;
    else if (!d) say.textContent = vi ? 'Hai xe đứng cạnh nhau! Mà hai cây bút vẫn viết giống hệt nhau. Chỉ có lúc nửa đêm là không có giấy.' : 'They stand side by side! And both pens have written the same. Only at midnight there was no paper.';
    else say.textContent = vi ? `Lúc nửa đêm không có giấy, và có người đẩy chiếc xe đỏ ${num(Math.abs(push), 0)} mét. Buổi sáng hai xe cách nhau ${a} mét. Hai cây bút không hay biết gì.` : `At midnight there is no paper, and somebody pushes the red sledge by ${num(Math.abs(push), 0)} metres. In the morning they are ${a} metres apart. The pens know nothing of it.`;
    dots.forEach((s, i) => { s.value = v[i]; }); shove.value = push; row.style.display = cut ? '' : 'none'; knife.textContent = cut ? (vi ? 'Dán giấy lại' : 'Mend the paper') : (vi ? 'Lấy kéo cắt giấy' : 'Take the scissors');
  }
  const set = (i, s) => { v[i] = Math.round(Math.max(-10, Math.min(10, s))); draw(); };
  const where = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  svg.addEventListener('pointerdown', e => { const [x, y] = where(e); if (y > 126) return; held = Math.max(0, Math.min(4, Math.round((x - 40) / 87.5))); svg.setPointerCapture(e.pointerId); set(held, (66 - y) / 4.6); });
  svg.addEventListener('pointermove', e => { if (held >= 0) set(held, (66 - where(e)[1]) / 4.6); });
  for (const k of ['pointerup', 'pointercancel']) svg.addEventListener(k, () => { held = -1; draw(); });
  const dots = v.map((s, i) => el('input', { type: 'range', min: -10, max: 10, step: 1, value: s, style: 'flex:1 1 0;min-width:0;width:0', 'aria-label': vi ? `Điểm thứ ${i + 1} trên dải giấy` : `Point ${i + 1} on the strip`, oninput: e => set(i, +e.target.value) }));
  const shove = el('input', { type: 'range', min: -40, max: 40, step: 1, value: 0, 'aria-label': vi ? 'Đẩy bao nhiêu mét' : 'How many metres to push', oninput: e => { push = +e.target.value; draw(); } });
  const row = el('div', { class: 'row' }, el('label', {}, vi ? 'Đẩy xe đỏ lúc nửa đêm' : 'Push the red sledge at midnight'), shove);
  const knife = button('', () => { cut = !cut; push = 0; draw(); });
  box.append(svg, say, el('div', { class: 'row' }, ...dots), row, el('div', { class: 'row' }, knife, button(vi ? 'Đêm của cụ Jothsev' : 'The night of Jothsev', () => { v = [0, 0, 0, 0, 0]; draw(); })));
  draw();
});
