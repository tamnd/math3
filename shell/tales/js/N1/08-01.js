Tales.start('soup-box', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 300;
  // each sheet: length, width, the deepest cut that the shears can make, the best cut
  const sheets = [[30, 30, 15, 5], [48, 30, 15, 6], [30, 30, 4, 4]];
  let k = 0, x = 2, tried = [], done = false;
  const V = (c, s = sheets[k]) => c * (s[0] - 2 * c) * (s[1] - 2 * c), m = (c, s = sheets[k]) => 12 * c * c - 4 * (s[0] + s[1]) * c + s[0] * s[1];
  const round = v => Math.round(v * 10) / 10;
  const top = () => k === 1 ? 4300 : 2250, X = c => 34 + c * 14, Y = v => 282 - v * 250 / top();
  const big = v => { const n = Math.round(v), s = String(n); return n >= 1000 ? s.slice(0, -3) + (vi ? '.' : ',') + s.slice(-3) : s; };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Các hộp đã gấp và tấm thiếc có đường cắt' : 'The boxes that were folded, and the sheet with the cuts' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('span', {}, '');
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const slide = el('input', { type: 'range', min: .1, max: 15, step: .1, value: x, 'aria-label': vi ? 'Cắt bao nhiêu xăng-ti-mét' : 'How many centimetres to cut', oninput: e => { x = round(+e.target.value); draw(); } });
  const t = (a, b, s, size = 15, c = '#3b3a36', at = 'middle') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': at, fill: c }, s);
  function draw() {
    out.textContent = num(x, 1) + ' cm'; slide.value = x;
    const [a, b, far] = sheets[k], c = [], u = k === 1 ? 2.7 : 3.6, sx = 414 - a * u, sy = 16, q = x * u, w = a * u, h = b * u;
    c.push(el('line', { x1: 34, y1: 282, x2: 250, y2: 282, stroke: '#3b3a36', 'stroke-width': 1.6 }), el('line', { x1: 34, y1: 282, x2: 34, y2: 20, stroke: '#3b3a36', 'stroke-width': 1.6 }));
    for (const g of [5, 10, 15]) c.push(t(X(g), 298, g, 13));
    if (far < 15) c.push(el('line', { x1: X(far), y1: 20, x2: X(far), y2: 282, stroke: '#c2410c', 'stroke-width': 1.6, 'stroke-dasharray': '5 5' }), t(X(far) + 5, 34, vi ? 'hết kéo' : 'shears end', 13, '#c2410c', 'start'));
    if (done) { let d = 'M'; for (let i = 0; i <= far * 10; i++) d += `${i ? ' L' : ''}${X(i / 10).toFixed(1)} ${Y(V(i / 10)).toFixed(1)}`; c.push(el('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 3 })); }
    for (const p of tried) { const s = m(p) * 250 / top() / 14, L = 15 / Math.hypot(1, s); c.push(el('line', { x1: X(p) - L, y1: Y(V(p)) + s * L, x2: X(p) + L, y2: Y(V(p)) - s * L, stroke: '#b08a5b', 'stroke-width': 4, 'stroke-linecap': 'round' }), el('circle', { cx: X(p), cy: Y(V(p)), r: 4.5, fill: '#1d4ed8', stroke: '#fffdf7' })); }
    c.push(el('line', { x1: X(x), y1: 276, x2: X(x), y2: 288, stroke: '#c79a2b', 'stroke-width': 4 }));
    c.push(el('rect', { x: sx, y: sy, width: w, height: h, fill: '#c9d2d6', stroke: '#3b3a36' }), el('rect', { x: sx + q, y: sy + q, width: Math.max(0, w - 2 * q), height: Math.max(0, h - 2 * q), fill: '#e9c88a', stroke: '#3b3a36', 'stroke-dasharray': '3 3' }));
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) c.push(el('rect', { x: sx + i * (w - q), y: sy + j * (h - q), width: q, height: q, fill: '#fffdf7', stroke: '#c2410c', 'stroke-width': 1.4 }));
    const A = (a - 2 * x) * u, D = (b - 2 * x) * u * .4, z = x * u, bx = 414 - w / 2 - (A + D) / 2, by = 270;
    c.push(el('path', { d: `M${bx} ${by - z} l${D} ${-D} h${A} l${-D} ${D} Z`, fill: '#e9c88a', stroke: '#3b3a36' }), el('path', { d: `M${bx + A} ${by - z} l${D} ${-D} v${z} l${-D} ${D} Z`, fill: '#aab6bc', stroke: '#3b3a36' }), el('rect', { x: bx, y: by - z, width: A, height: z, fill: '#c9d2d6', stroke: '#3b3a36' }));
    svg.replaceChildren(...c);
  }
  const gain = v => (v < 0 ? '−' : '+') + num(Math.abs(v), Math.abs(v) < 10 ? 1 : 0);
  function fold() {
    if (done) return;
    if (!tried.includes(x)) tried.push(x);
    const far = sheets[k][2], more = V(x + .1) - V(x), less = V(x - .1) - V(x), n = tried.length, edge = x >= far;
    done = Math.abs(x - sheets[k][3]) < 1e-9;
    const got = vi ? `Hộp ${n}: ${big(V(x))} cm³ súp. ` : `Box ${n}: ${big(V(x))} cm³ of soup. `;
    if (done && k === 2) say.textContent = got + (vi ? `Bớt một mi-li-mét: ${gain(less)}. Thêm một mi-li-mét sẽ được ${gain(more)}, nhưng kéo không với tới. Đây là hộp tốt nhất. Nó nằm ở cuối đường, và ở đó thanh gỗ không nằm ngang.` : `A millimetre less: ${gain(less)}. A millimetre more would give ${gain(more)}, but the shears do not get there. This is the best box. It is at the end of the way, and there the lath is not level.`);
    else if (done) say.textContent = got + (vi ? `Thêm một mi-li-mét: ${gain(more)}. Bớt một mi-li-mét: ${gain(less)}. Bên nào cũng mất, mà mất rất ít. Thanh gỗ nằm ngang: đây là hộp tốt nhất, sau ${n} lần gấp.` : `A millimetre more: ${gain(more)}. A millimetre less: ${gain(less)}. You lose on both sides, and you lose almost nothing. The lath is level: this is the best box, and it took you ${n}.`);
    else say.textContent = got + (vi ? `Thêm một mi-li-mét: ${edge ? 'không còn gì để cắt' : gain(more)}. Bớt một mi-li-mét: ${gain(less)}. Vậy bạn nên đi về phía nào?` : `A millimetre more: ${edge ? 'there is nothing left to cut' : gain(more)}. A millimetre less: ${gain(less)}. So which way do you go?`);
    draw();
  }
  const names = vi ? ['30 × 30', '48 × 30', 'Kéo ngắn'] : ['30 × 30', '48 × 30', 'Short shears'];
  const picks = names.map((s, i) => button(s, () => pick(i)));
  function pick(i) {
    k = i; x = 2; tried = []; done = false; slide.max = sheets[k][2]; picks.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    say.textContent = [vi ? 'Tấm thiếc 30 nhân 30. Bạn cắt mỗi góc bao nhiêu?' : 'A sheet of 30 by 30. How much do you cut from each corner?', vi ? 'Tấm thiếc 48 nhân 30. Năm xăng-ti-mét có còn tốt nhất không?' : 'A sheet of 48 by 30. Is five centimetres still the best?', vi ? 'Tấm thiếc 30 nhân 30, nhưng kéo chỉ cắt sâu được 4 cm.' : 'A sheet of 30 by 30, but the shears cut only 4 cm deep.'][k];
    draw();
  }
  const nudge = d => { x = round(Math.max(.1, Math.min(sheets[k][2], x + d))); draw(); };
  box.append(svg, say, el('div', { class: 'row' }, ...picks),
    el('div', { class: 'row' }, el('label', {}, vi ? 'Cắt ' : 'Cut ', out), slide, button('−1 mm', () => nudge(-.1)), button('+1 mm', () => nudge(.1))),
    el('div', { class: 'row' }, button(vi ? 'Gấp hộp' : 'Fold the box', fold)));
  pick(0);
});
