Tales.start('widest-shadow', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e;
  const right = [[1, 2], [3, 4], [4, 5], [5, 8], [7, 6]], wrong = right.map((q, i) => i === 2 ? [14, 5] : q);
  const W = 360, H = 540, cx = 180, cy = 170, u = 17.5, GREEN = '#4f8a4c', ORANGE = '#d9730d', INK = '#2b2b2b', GREY = '#8a8a8a', PALE = '#e6e6e6';
  let deg = 0, slip = false, seen = {}, chosen = false;
  const measure = t => {
    const rows = slip ? wrong : right, m = [0, 1].map(j => rows.reduce((s, q) => s + q[j], 0) / 5), z = rows.map(q => [q[0] - m[0], q[1] - m[1]]);
    const w = [Math.cos(t * Math.PI / 180), Math.sin(t * Math.PI / 180)], score = z.map(q => q[0] * w[0] + q[1] * w[1]);
    return { z, w, score, V: score.reduce((s, a) => s + a * a, 0) / 4 };
  };
  const winner = () => { let b = 0; for (let t = 1; t < 180; t++) if (measure(t).V > measure(b).V) b = t; return b; };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T('Five leaves as points, a line that turns, the shadows of the leaves on the line, and below it the variance for each angle that you have tried', 'Năm chiếc lá là năm điểm, một đường thẳng xoay được, bóng của các lá trên đường thẳng, và bên dưới là phương sai ở từng góc đã thử') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slide = el('input', { type: 'range', min: 0, max: 180, step: 1, value: 0, 'aria-label': T('Angle of the line', 'Góc của đường thẳng'), oninput: () => { deg = +slide.value; chosen = false; draw(); } });
  const button = (label, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, label);
  const turn = d => button(`${d < 0 ? '−' : '+'}${Math.abs(d)}°`, () => { deg = Math.min(180, Math.max(0, deg + d)); chosen = false; });
  const pen = button('', () => { slip = !slip; seen = {}; chosen = false; });
  function draw() {
    const { z, w, score, V } = measure(deg), P = (x, y) => [cx + u * x, cy - u * y], kids = [el('rect', { width: W, height: H, fill: '#fff', rx: 8 })];
    const line = (a, b, stroke, width, dash) => kids.push(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke, 'stroke-width': width, 'stroke-linecap': 'round', ...(dash ? { 'stroke-dasharray': dash } : {}) }));
    const text = (x, y, words, fill = INK, anchor = 'middle', size = 14) => kids.push(el('text', { x, y, fill, 'text-anchor': anchor, 'font-size': size }, words));
    const dot = (p, r, fill) => kids.push(el('circle', { cx: p[0], cy: p[1], r, fill }));
    line(P(-9.6, 0), P(9.6, 0), PALE, 1.5); line(P(0, -7), P(0, 8), PALE, 1.5);
    text(W - 6, cy + 18, T('width', 'rộng'), GREY, 'end'); text(cx + 8, 28, T('length', 'dài'), GREY, 'start');
    line(P(-9.2 * w[0], -9.2 * w[1]), P(9.2 * w[0], 9.2 * w[1]), INK, 2.5);
    z.forEach((q, i) => line(P(...q), P(score[i] * w[0], score[i] * w[1]), GREY, 1.4, '3 4'));
    z.forEach(q => dot(P(...q), 10, GREEN));
    z.forEach((q, i) => text(P(...q)[0], P(...q)[1] + 5, String(i + 1), '#fff'));
    score.forEach(a => dot(P(a * w[0], a * w[1]), 5.5, ORANGE));
    const top = slip ? 26 : 10, X = t => 46 + t * 290 / 180, Y = v => 500 - v * 130 / top;
    for (const v of slip ? [0, 10, 20] : [0, 5, 10]) { line([46, Y(v)], [336, Y(v)], PALE, 1); text(38, Y(v) + 5, String(v), GREY, 'end'); }
    for (const t of [0, 45, 90, 135, 180]) text(X(t), 522, `${t}°`, GREY);
    text(46, 358, T('variance', 'phương sai'), INK, 'start');
    if (chosen) kids.push(el('polyline', { points: Array.from({ length: 181 }, (_, t) => `${X(t)},${Y(measure(t).V)}`).join(' '), fill: 'none', stroke: '#2a6fbb', 'stroke-width': 2 }));
    seen[deg] = V;
    for (const t in seen) dot([X(+t), Y(seen[t])], 2.8, '#2a6fbb');
    dot([X(deg), Y(V)], 7, ORANGE);
    svg.replaceChildren(...kids);
    slide.value = deg; slide.setAttribute('aria-valuetext', T(`${deg} degrees`, `${deg} độ`));
    pen.setAttribute('aria-pressed', slip); pen.textContent = slip ? T('Write 4 again', 'Ghi lại số 4') : T('Let the pen slip', 'Thử lỡ bút');
    const list = score.map(a => num(a, 1)).join(vi ? '; ' : ', '), b = winner(), off = Math.min(Math.abs(deg - b), 180 - Math.abs(deg - b)), top1 = num(measure(b).V, 2);
    const state = T(`Line at ${deg}°. Scores of the leaves: ${list}. Variance: ${num(V, 2)}. `, `Đường thẳng ở góc ${deg}°. Tọa độ của các lá: ${list}. Phương sai: ${num(V, 2)}. `);
    const best = num(Math.max(...Object.values(seen)), 2);
    say.textContent = state + (!chosen ? T(`Best so far: ${best}.`, `Lớn nhất từ nãy đến giờ: ${best}.`)
      : off === 0 ? T('This is the best line. No other whole degree gives more.', 'Đây là đường tốt nhất. Không góc nào tròn độ cho phương sai lớn hơn.')
      : T(`The best line is at ${b}° and has ${top1}. You are ${off}° away from it.`, `Đường tốt nhất ở góc ${b}°, có phương sai ${top1}. Bạn còn lệch ${off}°.`));
  }
  box.append(svg, slide, say, el('div', { class: 'row' }, turn(-10), turn(-1), turn(1), turn(10)),
    el('div', { class: 'row' }, button(T('This is my line', 'Tôi chọn đường này'), () => { chosen = true; }), pen, button(T('Clear the dots', 'Xóa các chấm'), () => { seen = {}; chosen = false; })));
  draw();
});
