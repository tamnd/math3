Tales.start('two-boards', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GREEN = '#15803d', SPRUCE = '#d8b071', OAK = '#c98f4a', IRON = '#5b6470';
  const A = [8, 4, 2], B0 = [8, -4, 0], N = [-1, -2, 8], X = 285, Y = 310, U = 25;
  let mx = 3, my = 3, turn = 60, beside = false, seen = new Set();
  const dot = (u, v) => u.reduce((s, a, i) => s + a * v[i], 0), mul = (a, v) => v.map(x => a * x), add = (u, v) => u.map((x, i) => x + v[i]), unit = v => mul(1 / Math.sqrt(dot(v, v)), v);
  const angle = (u, v) => Math.acos(Math.max(-1, Math.min(1, dot(unit(u), unit(v))))) * 180 / Math.PI;
  const at = p => [X + U * (p[0] + .62 * p[1]), Y - U * (p[2] + .42 * p[1])];
  // two square arrows of the floor, for the board that turns
  const E = unit(A), n = unit(N), F = [n[1] * E[2] - n[2] * E[1], n[2] * E[0] - n[0] * E[2], n[0] * E[1] - n[1] * E[0]];
  const svg = el('svg', { viewBox: '0 0 640 430', role: 'img', 'aria-label': vi ? 'Sàn dốc, ba tấm ván và cột trên ba sợi dây' : 'A sloping floor, three boards and a mast on ropes' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const seg = (p, q, stroke, w, more = {}) => { const [x1, y1] = at(p), [x2, y2] = at(q); return el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...more }); };
  const bar = (v, c, w) => [seg([0, 0, 0], v, INK, w + 3), seg([0, 0, 0], v, c, w)];
  const label = (p, s, fill, dx = 0, dy = 0) => { const [x, y] = at(p); return el('text', { x: x + dx, y: y + dy, 'text-anchor': 'middle', 'font-size': 22, fill }, s); };
  function draw() {
    const m = [mx, my, 8], top = mul(8.3, unit(m)), r = turn * Math.PI / 180, T = add(mul(7 * Math.cos(r), E), mul(7 * Math.sin(r), F)), B = beside ? mul(.8, A) : B0;
    const off = mul(-.55, [F[0], F[1], F[2]]), fit = v => Math.abs(angle(m, v) - 90) < .05, a = fit(A), b = fit(B), t = fit(T);
    const square = (v, ok) => { if (!ok) return []; const p = mul(1.3, unit(v)), q = mul(1.3, unit(m)); return [el('polyline', { points: [p, add(p, q), q].map(x => at(x).join()).join(' '), fill: 'none', stroke: IRON, 'stroke-width': 3.5 })]; };
    const c = [[-1, -1.2], [1.2, -1.2], [1.2, 1.5], [-1, 1.5]].map(([s, k]) => at(add(mul(s, [8, 0, 1]), mul(k, [0, 4, 1]))).join()).join(' ');
    const side = beside ? el('g', {}, seg(off, add(off, B), INK, 12), seg(off, add(off, B), OAK, 9)) : el('g', {}, ...bar(B, OAK, 9));
    svg.replaceChildren(el('polygon', { points: c, fill: '#efdcb8', stroke: INK }), el('g', {}, ...bar(A, OAK, 9)), side, el('g', {}, ...bar(T, GREEN, 6)),
      ...[[-7, -4, -1.9], [8.6, 3.4, 1.9], [-5, 5, .6]].map(p => seg(top, p, '#9a8866', 2)), ...bar(top, SPRUCE, 11), ...square(A, a), ...square(B, b), ...square(T, t),
      el('circle', { cx: X, cy: Y, r: 9, fill: IRON, stroke: INK, 'stroke-width': 2 }), label(A, 'A', INK, 20, 4), label(beside ? add(off, B) : B, 'B', INK, 18, 20), label(T, 'E', GREEN, 14 * Math.sign(T[0] || 1), -12));
    const g = v => num(angle(m, v), 1) + '°', done = a && b && !beside;
    let w = vi ? `Góc giữa cột với A: ${g(A)}, với B: ${g(B)}, với tấm E của ông Edmund: ${g(T)}. ` : `The mast and A: ${g(A)}. The mast and B: ${g(B)}. The mast and E, the board of Edmund: ${g(T)}. `;
    if (done) { seen.add(turn); box.dataset.won = 1;
      w += seen.size > 6 ? (vi ? 'Ông Edmund gói hàng rồi. Xoay kiểu gì ê ke cũng khít.' : 'Edmund is packing up. The iron square fits in each direction.') : (vi ? 'Cả hai ê ke đều khít. Giờ hãy xoay tấm E và tìm một hướng không khít.' : 'Both squares fit. Now turn E and look for a direction where it does not fit.'); }
    else if (beside && a) w += t ? (vi ? 'A, B và E đều khít. Nhưng thử xoay E đi.' : 'All three fit. But turn E.') : (vi ? 'A khít thì B cũng khít, vì B nói y như A. Mà cột vẫn chưa vuông với sàn.' : 'A fits, so B fits too, because B says what A says. And the mast is still not square to the floor.');
    else if (a || b) w += vi ? 'Một tấm đã khít. Cột còn lắc được như cánh cửa.' : 'One board fits. The mast can still swing like a door.';
    else w += vi ? 'Chưa tấm nào khít.' : 'Neither board fits yet.';
    say.textContent = w; lay.textContent = beside ? (vi ? 'Đặt B sang hướng khác' : 'Lay B in another direction') : (vi ? 'Đặt B nằm cạnh A' : 'Lay B beside A');
  }
  const slider = (name, min, max, step, value, s, act) => { const i = el('input', { type: 'range', name, min, max, step, oninput: () => { act(+i.value); draw(); } }); i.value = value; return el('label', { class: 'row' }, s, i); };
  const lay = el('button', { type: 'button', onclick: () => { beside = !beside; draw(); } });
  box.append(svg, say, slider('side', -5, 5, .5, mx, vi ? 'Cột: trái, phải' : 'Mast: left, right', v => { mx = v; }), slider('back', -5, 5, .5, my, vi ? 'Cột: trước, sau' : 'Mast: front, back', v => { my = v; }),
    slider('turn', 0, 350, 10, turn, vi ? 'Xoay tấm E' : 'Turn board E', v => { turn = v; }), el('div', { class: 'row' }, lay)); draw();
});
