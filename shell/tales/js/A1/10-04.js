Tales.start('short-ladder', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GREEN = '#15803d', BEAM = '#6b3f22', END = [2, 2, 3], N = [1, -1, 1], R3 = Math.sqrt(3);
  let a = 0, b = 0;
  const RIGHT = [-0.30850, 0.95122, 0.00000], UP = [-0.29103, -0.09439, 0.95205], dot = (u, v) => u.reduce((s, t, i) => s + t * v[i], 0), at = p => [165 + 82 * dot(p, RIGHT), 312 - 82 * dot(p, UP)];
  const place = (x, y) => [x, x + y, y], plus = (u, v, t = 1) => u.map((x, i) => x + t * v[i]);
  const svg = el('svg', { viewBox: '0 0 640 440', role: 'img', 'aria-label': vi ? 'Mái nhà dốc, hai thanh xà và cái thang ngắn' : 'A steep roof, two beams and the short ladder' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const seg = (p, q, stroke, w, more = {}) => { const [x1, y1] = at(p), [x2, y2] = at(q); return el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...more }); };
  const dotAt = (p, r, fill) => { const [cx, cy] = at(p); return el('circle', { cx, cy, r, fill, stroke: INK, 'stroke-width': 2 }); };
  const rungs = (p, q) => { const [x1, y1] = at(p), [x2, y2] = at(q), d = Math.hypot(x2 - x1, y2 - y1) || 1, px = -(y2 - y1) / d * 8, py = (x2 - x1) / d * 8, g = [];
    for (const [c, w] of [[INK, 7], ['#8d6b45', 4]]) for (const s of [-1, 1]) g.push(el('line', { x1: x1 + s * px, y1: y1 + s * py, x2: x2 + s * px, y2: y2 + s * py, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }));
    for (let k = 1; k < 7; k++) { const x = x1 + (x2 - x1) * k / 7, y = y1 + (y2 - y1) * k / 7; g.push(el('line', { x1: x - px, y1: y - py, x2: x + px, y2: y + py, stroke: '#8d6b45', 'stroke-width': 4 })); } return el('g', {}, ...g); };
  function draw() {
    const w = place(a, b), e = plus(END, w, -1), d = Math.sqrt(dot(e, e)), reach = d <= 1.8, best = Math.abs(d - R3) < 1e-6, tilt = Math.acos(Math.min(1, R3 / d)) * 180 / Math.PI;
    const roof = [[-.4, -.4], [2.7, -.4], [2.7, 3.2], [-.4, 3.2]].map(q => at(place(...q)).join()).join(' ');
    const lines = []; for (let k = 0; k < 7; k++) lines.push(seg(place(-.4, k / 2), place(2.7, k / 2), '#b97c5c', 1.2));
    const foot = reach ? w : plus(END, e, -1.8 / d), marks = [1, 2].map(k => dotAt(place(k, 0), 5, '#fffdf8')).concat([1, 2].map(k => dotAt(place(0, k), 5, '#fffdf8')));
    svg.replaceChildren(el('polygon', { points: roof, fill: '#d99a78', stroke: INK, 'stroke-width': 2 }), ...lines, seg([0, 0, 0], place(2.6, 0), BEAM, 6), seg([0, 0, 0], place(0, 3.1), BEAM, 6), ...marks, dotAt([0, 0, 0], 7, INK),
      seg(place(a, 0), w, INK, 1.5, { 'stroke-dasharray': '4 6' }), seg(place(0, b), w, INK, 1.5, { 'stroke-dasharray': '4 6' }), seg(END, w, RED, 3, { 'stroke-dasharray': '8 7' }), rungs(END, foot), dotAt(w, 9, best ? GREEN : RED), dotAt(END, 8, INK));
    const m = num(d, 2), l = num(d * d, 2), r = num(d * d - 3, 2);
    let t = vi ? `Từ ván tới chỗ này: ${m} mét. ` : `From the plank to this place: ${m} metres. `;
    if (best) { box.dataset.won = 1; t += vi ? 'Thang vuông góc với cả hai thanh xà và không trượt. Không chỗ nào gần hơn.' : 'The ladder is square to both beams and does not slide. No place is nearer.'; }
    else { t += reach ? (vi ? `Thang tới nơi, nhưng nghiêng ${num(tilt, 0)} độ, nên trượt mất. ` : `The ladder reaches, but it leans by ${num(tilt, 0)} degrees and slides away. `) : (vi ? `Còn thiếu ${num(d - 1.8, 2)} mét. ` : `It is ${num(d - 1.8, 2)} metres too short. `);
      t += vi ? `Bình phương: ${l} = 3 của thang tốt nhất + ${r} nằm trên mái.` : `Squares: ${l} = 3 for the best ladder + ${r} in the roof.`; }
    say.textContent = t;
  }
  const slider = (name, max, s, act) => { const i = el('input', { type: 'range', name, min: 0, max, step: .1, oninput: () => { act(+i.value); draw(); } }); i.value = 0; return [i, el('label', { class: 'row' }, s, i)]; };
  const [i1, r1] = slider('one', 2.6, vi ? 'Bước theo xà thứ nhất' : 'Steps along the first beam', v => { a = v; }), [i2, r2] = slider('two', 3, vi ? 'Bước theo xà thứ hai' : 'Steps along the second beam', v => { b = v; });
  const go = (x, y) => () => { a = x; b = y; i1.value = x; i2.value = y; draw(); };
  box.append(svg, say, r1, r2, el('div', { class: 'row' }, el('button', { type: 'button', onclick: go(2, 0) }, vi ? 'Thẳng xuống' : 'Straight down'), el('button', { type: 'button', onclick: go(2, 2.5) }, vi ? 'Chỗ của Oliver' : 'The place of Oliver'))); draw();
});
