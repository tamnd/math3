Tales.start('two-pictures', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', BLUE = '#1d4ed8', RED = '#c2410c', GOLD = '#c79a2b', GREEN = '#4d7c5a', INK = '#3b3a36';
  const jobs = [
    { name: vi ? 'Trà và quế' : 'Tea and cinnamon', a: [1, 2], b: [1, 1], goal: [10, 16], sort: vi ? ['Trà', 'Quế'] : ['Tea', 'Cinnamon'] },
    { name: vi ? 'Gạo và đậu' : 'Rice and beans', a: [2, 1], b: [1, 3], goal: [14, 17], sort: vi ? ['Gạo', 'Đậu'] : ['Rice', 'Beans'] },
    { name: vi ? 'Tiêu và gừng' : 'Pepper and ginger', a: [2, 1], b: [1, 2], goal: [9, 12], sort: vi ? ['Tiêu', 'Gừng'] : ['Pepper', 'Ginger'], hidden: true }];
  let j = 0, w = [5, 5];
  const svg = el('svg', { viewBox: '0 0 560 270', role: 'img', 'aria-label': vi ? 'Bên trái: hai con đường và một điểm. Bên phải: hai mũi tên và cái đích.' : 'Left: two streets and a point. Right: two arrows and the goal.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const buttons = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; w = i ? [3, 3] : [5, 5]; sliders(); draw(); } }, q.name));
  const K = 19, X = x => 26 + K * x, Y = y => 246 - K * y, U = 12.4, P = x => 312 + U * x, Q = y => 246 - U * y;
  const line = (x1, y1, x2, y2, c, sw) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': sw, 'stroke-linecap': 'round' });
  const text = (x, y, s, c, anchor = 'middle') => el('text', { x, y, fill: c, 'font-size': 15, 'text-anchor': anchor }, s);
  // The part of the street p x + q y = r that lies in the square from 0 to 12.
  function street(p, q, r, c) {
    const ends = [[0, r / q], [12, (r - 12 * p) / q], [r / p, 0], [(r - 12 * q) / p, 12]].filter(([x, y]) => x >= -1e-9 && x <= 12 + 1e-9 && y >= -1e-9 && y <= 12 + 1e-9).sort((m, n) => m[0] - n[0]);
    const [s, t] = [ends[0], ends[ends.length - 1]];
    return line(X(s[0]), Y(s[1]), X(t[0]), Y(t[1]), c, 3.5);
  }
  function draw() {
    const q = jobs[j], [x, y] = w, sum = [0, 1].map(i => x * q.a[i] + y * q.b[i]), ok = sum.map((s, i) => Math.abs(s - q.goal[i]) < 1e-9), done = ok[0] && ok[1], kids = [];
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    for (let i = 0; i <= 12; i++) kids.push(line(X(i), Y(0), X(i), Y(12), '#eee6d4', 1), line(X(0), Y(i), X(12), Y(i), '#eee6d4', 1));
    for (let i = 0; i <= 18; i += 2) kids.push(line(P(i), Q(0), P(i), Q(18), '#eee6d4', 1), line(P(0), Q(i), P(18), Q(i), '#eee6d4', 1));
    kids.push(line(X(0), Y(0), X(12), Y(0), INK, 2), line(X(0), Y(0), X(0), Y(12), INK, 2), line(P(0), Q(0), P(18), Q(0), INK, 2), line(P(0), Q(0), P(0), Q(18), INK, 2));
    if (q.hidden && !done) kids.push(el('path', { d: `M${X(1)} ${Y(0.4)} C${X(-0.4)} ${Y(6)} ${X(2)} ${Y(9)} ${X(4.6)} ${Y(9.6)} L${X(3.8)} ${Y(11.4)} H${X(8.2)} L${X(7.4)} ${Y(9.6)} C${X(10)} ${Y(9)} ${X(12.4)} ${Y(6)} ${X(11)} ${Y(0.4)} Z`, fill: '#cdb48a', stroke: INK, 'stroke-width': 2 }));
    else kids.push(street(q.a[0], q.b[0], q.goal[0], BLUE), street(q.a[1], q.b[1], q.goal[1], RED), el('circle', { cx: X(x), cy: Y(y), r: 8, fill: done ? GREEN : GOLD, stroke: '#fff', 'stroke-width': 2 }));
    kids.push(el('circle', { cx: P(q.goal[0]), cy: Q(q.goal[1]), r: 10, fill: 'none', stroke: GREEN, 'stroke-width': 3 }));
    const mid = [P(x * q.a[0]), Q(x * q.a[1])], tip = [P(sum[0]), Q(sum[1])];
    if (x) kids.push(arrow(P(0), Q(0), ...mid, '#7a4a2b', 3.5));
    if (y) kids.push(arrow(...mid, ...tip, GOLD, 3.5));
    kids.push(text(X(6), 12, vi ? 'Tranh của Oliver' : 'Oliver\'s drawing', INK), text(P(9), 12, vi ? 'Tranh của Alice' : 'Alice\'s drawing', INK));
    svg.replaceChildren(...kids);
    const n = v => num(v, Number.isInteger(v) ? 0 : 1);
    const word = (i, name) => vi ? `${name}: ${n(sum[i])}, cần ${q.goal[i]}${ok[i] ? ', đúng' : ''}.` : `${name}: ${n(sum[i])}, wanted ${q.goal[i]}${ok[i] ? ', right' : ''}.`;
    const end = done ? (vi ? ' Điểm ở đúng góc đường, và mũi tên tới đích.' : ' The point is at the corner, and the walk arrives.') : ok[0] || ok[1] ? (vi ? ` Bạn đang ở trên con đường màu ${ok[0] ? 'xanh' : 'đỏ'}.` : ` You are in the ${ok[0] ? 'blue' : 'red'} street.`) : '';
    say.textContent = (vi ? [word(0, 'Phiếu thứ nhất'), word(1, 'Phiếu thứ hai')] : [word(0, 'First note'), word(1, 'Second note')]).join(' ') + end;
  }
  function sliders() {
    rows.replaceChildren(...jobs[j].sort.map((s, i) => {
      const out = el('span', { style: 'min-width:4em' }, `${num(w[i], 1)} kg`);
      const input = el('input', { type: 'range', min: 0, max: 9, step: 0.5, value: w[i], name: `w${i}`, 'aria-label': vi ? `Một bao ${s.toLowerCase()} nặng` : `Weight of a sack of ${s.toLowerCase()}`, oninput: e => { w[i] = +e.target.value; out.textContent = `${num(w[i], 1)} kg`; draw(); } });
      return el('div', { class: 'row' }, el('span', { style: 'min-width:5.5em' }, s), input, out);
    }));
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, ...buttons)); sliders(); draw();
});
