Tales.start('three-arms', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', HOT = '#e8772e', OLD = [[1, 1, 0], [1, 0, 1], [0, 1, 1]], COL = ['#7aa0b8', '#b7c4a0', '#c9a13b'];
  const dot = (u, v) => u.reduce((s, t, i) => s + t * v[i], 0), unit = v => v.map(x => x / Math.sqrt(dot(v, v))), less = (u, c, v) => u.map((x, i) => x - c * v[i]);
  let arms, heats, turn = 10, hot = -1, ghost = null, note = '';
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Ba cánh tay sắt trên một quả cầu' : 'Three iron arms on a ball' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), pairs = el('p', { class: 'say' });
  const at = p => { const a = turn * Math.PI / 180, e = 15 * Math.PI / 180; return [320 + 250 * (p[0] * Math.cos(a) + p[1] * Math.sin(a)), 300 - 250 * (-p[0] * Math.sin(a) * Math.sin(e) + p[1] * Math.cos(a) * Math.sin(e) + p[2] * Math.cos(e))]; };
  const seg = (p, q, stroke, w, more = {}) => { const [x1, y1] = at(p), [x2, y2] = at(q); return el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...more }); };
  const O = [0, 0, 0], depth = p => p[0] * Math.sin(turn * Math.PI / 180) - p[1] * Math.cos(turn * Math.PI / 180);
  const angle = (i, j) => Math.acos(Math.max(-1, Math.min(1, dot(unit(arms[i]), unit(arms[j]))))) * 180 / Math.PI, square = (i, j) => Math.abs(dot(unit(arms[i]), unit(arms[j]))) < 1e-9;
  function draw() {
    const g = [];
    if (ghost) g.push(seg(O, unit(ghost), '#a9a39a', 5, { 'stroke-dasharray': '10 8' }));
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) if (square(i, j)) { const u = unit(arms[i]), v = unit(arms[j]), p = [u.map(x => .22 * x), u.map((x, k) => .22 * (x + v[k])), v.map(x => .22 * x)]; g.push(el('polyline', { points: p.map(q => at(q).join()).join(' '), fill: 'none', stroke: INK, 'stroke-width': 3 })); }
    for (const i of [0, 1, 2].sort((a, b) => depth(unit(arms[a])) - depth(unit(arms[b])))) { const u = unit(arms[i]), [x, y] = at(u.map(t => 1.1 * t)); g.push(seg(O, u, INK, 17), seg(O, u, i === hot ? HOT : COL[i], 13), el('text', { x, y: y + 8, 'text-anchor': 'middle', 'font-size': 26, fill: INK }, String(i + 1))); }
    const [cx, cy] = at(O); g.push(el('circle', { cx, cy, r: 19, fill: '#5b6470', stroke: INK, 'stroke-width': 2.5 })); svg.replaceChildren(...g);
    pairs.textContent = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => `${i + 1}, ${j + 1}: ${num(angle(i, j), square(i, j) ? 0 : 1)}°${square(i, j) ? ' ✓' : ''}`).join(' | ');
    const all = square(0, 1) && square(0, 2) && square(1, 2);
    if (all) box.dataset.won = 1;
    say.textContent = note + (all ? (heats <= 3 ? (vi ? ` Cả ba vuông góc với nhau, chỉ sau ${heats} lần nung. Bác thợ rèn chịu bạn rồi.` : ` All three are square, after ${heats} heats. The smith would like to keep you.`) : (vi ? ` Cả ba vuông góc với nhau, sau ${heats} lần nung. Ba lần cũng xong được.` : ` All three are square, after ${heats} heats. It can be done with three.`)) : (vi ? ` Đã nung ${heats} lần.` : ` Heats: ${heats}.`));
  }
  function bend(i, j) {
    const c = dot(arms[i], arms[j]) / dot(arms[j], arms[j]);
    ghost = arms[i]; arms[i] = less(arms[i], c, arms[j]); hot = i; heats++;
    note = Math.abs(c) < 1e-9 ? (vi ? `Cánh tay ${i + 1} không có bóng nào trên cánh tay ${j + 1}. Tốn than thôi.` : `Arm ${i + 1} has no shadow on arm ${j + 1}. That was only coal.`) : (vi ? `Cánh tay ${i + 1} mất bóng trên cánh tay ${j + 1}, và giờ vuông với nó.` : `Arm ${i + 1} has lost its shadow on arm ${j + 1} and is square to it now.`); draw();
  }
  function start() { arms = OLD.map(v => [...v]); heats = 0; hot = -1; ghost = null; note = vi ? 'Mỗi cánh tay đều ngả về hai cánh kia.' : 'Each arm leans on the other two.'; draw(); }
  function breakfast() { arms = [[1, 1, 0], [1, -1, 2], [-2, 1, 1]]; heats = 3; hot = 2; ghost = OLD[2]; note = vi ? 'Cánh tay 3 mất bóng trên cánh tay 1 và trên cánh tay 2 lúc bảy giờ sáng. Giờ nó chẳng vuông với ai.' : 'Arm 3 has lost its shadows on arm 1 and on arm 2 as it was at seven. Now it is square to nobody.'; draw(); }
  const button = (s, act) => el('button', { type: 'button', onclick: act }, s), row = i => el('div', { class: 'row' }, (vi ? `Nung ${i + 1}, bỏ bóng trên: ` : `Heat ${i + 1}, lose the shadow on: `), ...[0, 1, 2].filter(j => j !== i).map(j => button(String(j + 1), () => bend(i, j))));
  const view = el('input', { type: 'range', name: 'turn', min: -80, max: 100, step: 5, oninput: () => { turn = +view.value; draw(); } }); view.value = turn;
  box.append(svg, say, pairs, row(0), row(1), row(2), el('label', { class: 'row' }, vi ? 'Đi vòng quanh' : 'Walk round', view), el('div', { class: 'row' }, button(vi ? 'Cách làm trước bữa sáng của Alice' : 'Before breakfast, by Alice', breakfast), button(vi ? 'Làm lại' : 'Start again', start))); start();
});
