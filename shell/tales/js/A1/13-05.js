Tales.start('empty-hook', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, K = 26, R = 11;
  // The gate makes (x + 2y, 2x + 4y) out of (x, y). best is the rod that the way back gives for the letter b.
  const letters = [
    { b: [5, 10], best: [1, 2], why: T('Rod (1, 2), length 2.24. It stands square on the line of all the rods that come out here.', 'Thanh (1, 2), dài 2,24. Nó vuông góc với đường của tất cả những thanh ra ở chỗ này.') },
    { b: [15, 5], best: [1, 2], why: T('(1, 2) again. The gate cannot reach (15, 5). The nearest place is (5, 10), and the gap there is square to the grey line.', 'Lại là (1, 2). Cánh cổng không đến được (15, 5). Chỗ gần nhất là (5, 10), và khoảng hở ở đó vuông góc với đường xám.') },
    { b: [10, -5], best: [0, 0], why: T('No rod at all. This letter is square to the grey line, so the nearest place is the nail itself.', 'Không cần thanh nào cả. Lá thư này vuông góc với đường xám, nên chỗ gần nhất chính là cái đinh.') },
    { b: [-10, 5 * 3], best: [.8, 1.6], why: T('(0.8, 1.6). It is again a piece of the line through (1, 2). Each answer of the way back lies on that line.', '(0,8; 1,6). Lại là một đoạn của đường đi qua (1, 2). Câu trả lời nào của đường về cũng nằm trên đường ấy.') }];
  let g = 0, p = [3, 1];
  const svg = el('svg', { viewBox: '0 0 460 226', role: 'img', 'aria-label': T('On the left the red rod that goes in, on the right where it comes out, and the blue rod of the letter', 'Bên trái là thanh đỏ đi vào, bên phải là chỗ nó đi ra và thanh xanh của lá thư') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('span'), gapOut = el('span');
  const pair = q => T(`(${num(q[0], 1)}, ${num(q[1], 1)})`, `(${num(q[0], 1)}; ${num(q[1], 1)})`);
  const sent = q => [q[0] + 2 * q[1], 2 * q[0] + 4 * q[1]], gap = q => { const s = sent(q), b = letters[g].b; return Math.hypot(b[0] - s[0], b[1] - s[1]); };
  const inputs = [0, 1].map(i => el('input', { type: 'range', name: i ? 'up' : 'right', min: -4, max: 4, step: .2, value: p[i], 'aria-label': i ? T('How far up', 'Lên trên bao nhiêu') : T('How far to the right', 'Sang phải bao nhiêu'), oninput: e => { p[i] = Math.round(e.target.value * 5) / 5; draw(); } }));
  function grid(x0, w, cx, cy, k) {
    const r = [el('rect', { x: x0, y: 8, width: w, height: 210, rx: 6, fill: '#f4f0e4', stroke: '#d8d2c2' })];
    for (let i = -30; i <= 30; i++) {
      const o = { stroke: i ? '#e0d9c6' : '#b9b19c', 'stroke-width': 1 };
      if (cx + k * i > x0 && cx + k * i < x0 + w) r.push(el('path', { d: `M${cx + k * i} 8 V218`, ...o }));
      if (cy - k * i > 8 && cy - k * i < 218) r.push(el('path', { d: `M${x0} ${cy - k * i} H${x0 + w}`, ...o }));
    }
    return r;
  }
  function draw() {
    const { b } = letters[g], s = sent(p), X = 340, Y = 160, at = q => [X + R * q[0] * .62, Y - R * q[1] * .62], [sx, sy] = at(s), [bx, by] = at(b), d = gap(p);
    const cut = el('clipPath', { id: 'empty-hook-cut' }, el('rect', { x: 232, y: 8, width: 220, height: 210 }));
    const parts = [cut, el('rect', { width: 460, height: 226, fill: '#fffdf7' }), ...grid(8, 216, 116, 113, K), ...grid(232, 220, X, Y, R * .62)];
    const [ax, ay] = at([-4.5, -9]), [cx, cy] = at([11.5, 23]);
    const inner = [el('path', { d: `M${ax} ${ay} L${cx} ${cy}`, stroke: '#c9bf9f', 'stroke-width': 7 }), arrow(X, Y, bx, by, '#1d4ed8', 6)];
    if (Math.hypot(...s) > .5) inner.push(arrow(X, Y, sx, sy, '#c2410c', 4));
    if (d > .3) inner.push(el('path', { d: `M${sx} ${sy} L${bx} ${by}`, stroke: '#3b3a36', 'stroke-width': 1.8, 'stroke-dasharray': '5 5' }));
    parts.push(el('g', { 'clip-path': 'url(#empty-hook-cut)' }, ...inner));
    if (Math.hypot(...p) > .1) parts.push(arrow(116, 113, 116 + K * p[0], 113 - K * p[1], '#c2410c', 5));
    for (const [x, y] of [[116, 113], [X, Y]]) parts.push(el('circle', { cx: x, cy: y, r: 4, fill: '#c79a2b', stroke: '#3b3a36' }));
    svg.replaceChildren(...parts);
    inputs.forEach((n, i) => { n.value = p[i]; });
    out.textContent = T(`Rod ${pair(p)}, length ${num(Math.hypot(...p), 2)}. It comes out at ${pair(s)}.`, `Thanh ${pair(p)}, dài ${num(Math.hypot(...p), 2)}. Nó ra ở ${pair(s)}.`);
    gapOut.textContent = T(`Gap to the blue rod: ${num(d, 2)}.`, `Còn cách thanh xanh: ${num(d, 2)}.`);
  }
  function answer() {
    const { b, best, why } = letters[g], s = sent(p), t = sent(best);
    if (Math.abs(p[0] - best[0]) < .05 && Math.abs(p[1] - best[1]) < .05) say.textContent = `${T('The frame hums.', 'Cái khung ngân lên.')} ${why}`;
    else if (Math.hypot(s[0] - t[0], s[1] - t[1]) < .05) say.textContent = T('This is as near as one can get. But there is a shorter rod that comes out at the same place. Try 0.4 to the right and 0.2 down, or the other way, so the gate notices nothing.', 'Gần đến thế là hết mức rồi. Nhưng còn một thanh ngắn hơn cũng ra đúng chỗ ấy. Hãy thử đi 0,4 sang phải và 0,2 xuống dưới, hoặc ngược lại, thì cánh cổng không để ý gì.');
    else say.textContent = T(`One can get nearer to ${pair(b)}. Look at the gap while you move a slider.`, `Còn đến gần ${pair(b)} hơn được. Hãy nhìn khoảng hở trong khi kéo thanh trượt.`);
  }
  const button = (t, f, o = {}) => el('button', { type: 'button', onclick: f, ...o }, t);
  const step = (i, d) => () => { p[i] = Math.max(-4, Math.min(4, Math.round((p[i] + d) * 5) / 5)); draw(); };
  const row = i => el('div', { class: 'row' }, button('−', step(i, -.2), { 'aria-label': i ? T('Down', 'Xuống') : T('To the left', 'Sang trái') }), inputs[i], button('+', step(i, .2), { 'aria-label': i ? T('Up', 'Lên') : T('To the right', 'Sang phải') }));
  function begin() {
    p = [3, 1]; draw();
    say.textContent = T(`Letter ${g + 1}: please send home the rod ${pair(letters[g].b)}.`, `Lá thư ${g + 1}: xin gửi thanh ${pair(letters[g].b)} về nhà.`);
  }
  box.append(svg, el('div', { class: 'row' }, out), el('div', { class: 'row' }, gapOut), row(0), row(1), say,
    el('div', { class: 'row' }, button(T('Send this rod home', 'Gửi thanh này về'), answer), button(T('Next letter', 'Lá thư khác'), () => { g = (g + 1) % letters.length; begin(); })));
  begin();
});
