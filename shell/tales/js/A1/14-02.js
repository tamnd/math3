Tales.start('four-fields', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e;
  const sets = {
    seedlings: [[1, 2], [3, 4], [4, 5], [5, 8], [7, 6]],
    bowl: [[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]].map(([a, b]) => [a + 5, b + 3]),
    corners: [[2, 2], [2, 8], [8, 2], [8, 8], [5, 5]] };
  let pts = sets.seedlings.map(q => [...q]), pick = 0, mm = false;
  const S = 360, u = 34, X = a => 10 + u * a, Y = b => S - 10 - u * b, cut = t => Math.min(10, Math.max(0, Math.round(t * 2) / 2));
  const svg = el('svg', { viewBox: `0 0 ${S} ${S}`, role: 'img', 'aria-label': T('A lawn with five pebbles and a rectangle for each', 'Bãi cỏ với năm viên sỏi, mỗi viên một hình chữ nhật') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (label, f, more = {}) => el('button', { type: 'button', onclick: () => { f(); draw(); }, ...more }, label);
  const step = (dx, dy, sign, label) => button(sign, () => { pts[pick] = [cut(pts[pick][0] + dx), cut(pts[pick][1] + dy)]; }, { 'aria-label': label });
  const next = button('', () => { pick = (pick + 1) % pts.length; });
  const unit = button(T('In millimetres', 'Tính bằng mi-li-mét'), () => { mm = !mm; });
  const load = (k, label) => button(label, () => { pts = sets[k].map(q => [...q]); });
  function draw() {
    const n = pts.length, m = [0, 1].map(j => pts.reduce((s, q) => s + q[j], 0) / n), c = pts.map(q => [q[0] - m[0], q[1] - m[1]]);
    const sum = f => c.reduce((s, q) => s + f(q), 0), ab = sum(q => q[0] * q[1]), aa = sum(q => q[0] ** 2), bb = sum(q => q[1] ** 2);
    const px = X(m[0]), py = Y(m[1]), kids = [el('rect', { width: S, height: S, fill: '#cfe0b8' })];
    for (let i = 0; i < S; i += 40) kids.push(el('rect', { x: i, width: 20, height: S, fill: '#c2d6a8' }));
    kids.push(el('rect', { x: 0, y: py - 5, width: S, height: 10, fill: '#ecf1dc' }), el('rect', { x: px - 5, y: 0, width: 10, height: S, fill: '#ecf1dc' }));
    pts.forEach((q, i) => { const x = X(q[0]), y = Y(q[1]), t = c[i][0] * c[i][1], col = t < 0 ? '#c2410c' : '#2f7d5b';
      kids.push(el('rect', { x: Math.min(x, px), y: Math.min(y, py), width: Math.abs(x - px), height: Math.abs(y - py), fill: col, 'fill-opacity': 0.26, stroke: col, 'stroke-width': 1.6 })); });
    kids.push(el('rect', { x: px - 9, y: py - 9, width: 18, height: 18, fill: '#fffdf7', stroke: '#2e2d29', 'stroke-width': 2 }));
    pts.forEach((q, i) => kids.push(el('circle', { cx: X(q[0]), cy: Y(q[1]), r: i === pick ? 11 : 9, fill: i === pick ? '#f2cf63' : '#8f8b80', stroke: '#2e2d29', 'stroke-width': 1.6 }),
      el('text', { x: X(q[0]), y: Y(q[1]) + 4, 'text-anchor': 'middle', 'font-size': 11, fill: i === pick ? '#2e2d29' : '#fff' }, String(i + 1))));
    svg.replaceChildren(...kids);
    next.textContent = T(`Pebble ${pick + 1}`, `Viên số ${pick + 1}`); unit.setAttribute('aria-pressed', mm);
    const cov = ab / (n - 1) * (mm ? 100 : 1), flat = aa < 1e-9 || bb < 1e-9, r = flat ? 0 : ab / Math.sqrt(aa * bb), zero = Math.abs(ab) < 1e-9;
    say.textContent = T(`Covariance ${num(cov, mm ? 0 : 2)} ${mm ? 'square millimetres' : 'square fingers'}. `, `Hiệp phương sai ${num(cov, mm ? 0 : 2)} ${mm ? 'mi-li-mét vuông' : 'ngón tay vuông'}. `)
      + (flat ? T('All pebbles lie on one path, so there is no correlation.', 'Mọi viên sỏi nằm trên một lối đi, nên không có tương quan.')
        : T(`Correlation ${num(r, 2)}: `, `Tương quan ${num(r, 2)}: `)
          + (r > 0.9999 ? T('together, to the hair!', 'đi cùng nhau, không sai một li!') : r < -0.9999 ? T('against each other, to the hair!', 'ngược nhau, không sai một li!') : zero ? T('green and red are equal.', 'phần xanh và phần đỏ bằng nhau.') : r > 0 ? T('green wins.', 'phần xanh thắng.') : T('red wins.', 'phần đỏ thắng.')));
  }
  const drag = e => { const r = svg.getBoundingClientRect(), a = ((e.clientX - r.left) * S / r.width - 10) / u, b = (S - 10 - (e.clientY - r.top) * S / r.height) / u;
    if (e.type === 'pointerdown') { svg.setPointerCapture(e.pointerId); let best = 1.2; pts.forEach((q, i) => { const d = Math.hypot(q[0] - a, q[1] - b); if (d < best) { best = d; pick = i; } }); draw(); if (best === 1.2) svg.releasePointerCapture(e.pointerId); return; }
    if (!e.buttons || !svg.hasPointerCapture(e.pointerId)) return; pts[pick] = [cut(a), cut(b)]; draw(); };
  svg.addEventListener('pointerdown', drag); svg.addEventListener('pointermove', drag);
  box.append(svg, say, el('div', { class: 'row' }, next, step(-0.5, 0, '←', T('To the left', 'Sang trái')), step(0.5, 0, '→', T('To the right', 'Sang phải')), step(0, 0.5, '↑', T('Up', 'Lên')), step(0, -0.5, '↓', T('Down', 'Xuống'))),
    el('div', { class: 'row' }, unit, load('seedlings', T('The five seedlings', 'Năm cây con')), load('bowl', T('The bowl of puzzle 3', 'Cái bát của câu 3')), load('corners', T('Four corners', 'Bốn góc')))); draw();
});
