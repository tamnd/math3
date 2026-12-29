Tales.start('three-racks', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, rad = Math.PI / 180;
  const gates = [
    { m: [3, 4, 0, 5], k: 15, name: T('The last gate', 'Cánh cổng cuối cùng'), why: T('The first machine lays the spoke (1, 3) to the right, and there the middle one can haul it.', 'Máy đầu đặt căm (1, 3) nằm sang phải, và ở đó máy giữa mới kéo được nó.') },
    { m: [1, 1, 0, 1], k: 50, name: T('The leaning gate', 'Cổng xô nghiêng'), why: T('Nobody has pushed anything to the side, and still it stands there pushed.', 'Chẳng ai xô cái gì sang bên cả, thế mà nó vẫn bị xô nghiêng.') },
    { m: [0, -2, 2, 0], k: 46, name: T('A quarter turn, twice as large', 'Xoay một góc vuông, to gấp đôi'), why: T('Here many answers are right. When both wheels in the middle are the same, it only matters how much the turners turn together.', 'Ở đây có rất nhiều cách đúng. Khi hai bánh ở giữa bằng nhau thì chỉ cần tổng góc của hai máy xoay là đủ.') },
    { m: [1, 0, 0, 0], k: 70, name: T('The flat gate', 'Cổng dẹt'), why: T('One wheel stands at nought. The whole cat has gone into a line.', 'Một bánh đứng ở số không. Cả con mèo chui hết vào một vạch.') }];
  let g = 0;
  const w = { first: 0, wide: 1, high: 1, last: 0 };
  const made = () => {
    const c = Math.cos(w.first * rad), s = Math.sin(w.first * rad), C = Math.cos(w.last * rad), S = Math.sin(w.last * rad), a = w.wide, b = w.high;
    return [C * a * c + S * b * s, C * a * s - S * b * c, S * a * c - C * b * s, S * a * s + C * b * c];
  };
  const go = (m, p) => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]];
  const ring = Array.from({ length: 72 }, (_, i) => [Math.cos(i * 5 * rad), Math.sin(i * 5 * rad)]);
  const svg = el('svg', { viewBox: '0 0 440 260', role: 'img', 'aria-label': T('The egg of the gate as a dashed line with an arrow to the head of its cat, and in it your plate with the cat', 'Quả trứng của cổng vẽ bằng nét đứt, có mũi tên chỉ về đầu con mèo, và trong đó là cái đĩa của bạn') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function shape(points, m, k, o) { return el('polygon', { points: points.map(p => { const q = go(m, p); return `${(220 + k * q[0]).toFixed(1)},${(130 - k * q[1]).toFixed(1)}`; }).join(' '), ...o }); }
  function draw() {
    const { m, k } = gates[g], M = made(), out = [el('rect', { width: 440, height: 260, fill: '#fffdf7' }), el('rect', { x: 60, y: 6, width: 320, height: 248, rx: 6, fill: '#f4f0e4', stroke: '#d8d2c2' })];
    const disc = (x, y, r, n = 24) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i * 2 * Math.PI / n), y + r * Math.sin(i * 2 * Math.PI / n)]);
    const grey = { fill: '#6f7d8c' }, white = { fill: '#fff' };
    out.push(shape(ring, M, k, { fill: '#e9d3b4', stroke: '#3b3a36', 'stroke-width': 1.6 }), shape([[-.36, -.62], [-.38, -.3], [-.2, 0], [0, .03], [.2, 0], [.38, -.3], [.36, -.62]], M, k, grey), shape(disc(0, .28, .3), M, k, grey),
      shape([[-.29, .36], [-.27, .76], [-.05, .54]], M, k, grey), shape([[.05, .54], [.27, .76], [.29, .36]], M, k, grey), shape(disc(-.11, .32, .05, 10), M, k, white), shape(disc(.11, .32, .05, 10), M, k, white));
    out.push(shape(ring, m, k, { fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2.6, 'stroke-dasharray': '8 6' }));
    for (const [p, col, wd] of [[[0, 1], '#1d4ed8', 4], [[1, 0], '#c2410c', 2.6]]) { const q = go(m, p); if (Math.hypot(...q) > .05) out.push(arrow(220, 130, 220 + k * q[0], 130 - k * q[1], col, wd)); }
    out.push(el('circle', { cx: 220, cy: 130, r: 4, fill: '#c79a2b', stroke: '#3b3a36' }));
    svg.replaceChildren(...out);
  }
  const outer = m => [m[0] * m[0] + m[1] * m[1], m[0] * m[2] + m[1] * m[3], m[2] * m[2] + m[3] * m[3]];
  const off = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
  function test() {
    const { m, why } = gates[g], M = made(), size = Math.max(...m.map(Math.abs)), cat = off(M, m) < .045 * size + .02, rim = off(outer(M), outer(m)) < .09 * size * size + .03, head = off(M.map(x => -x), m) < .045 * size + .02;
    const wheels = [w.wide, w.high].sort((a, b) => b - a), E = outer(m), t = E[0] + E[2], r = Math.sqrt(Math.max(0, (E[0] - E[2]) ** 2 + 4 * E[1] ** 2)), right = [Math.sqrt((t + r) / 2), Math.sqrt(Math.max(0, (t - r) / 2))];
    say.textContent = cat ? `${T('The cat lies right.', 'Con mèo nằm đúng rồi.')} ${why} ${w.first >= 180 && w.last >= 180 && w.wide > w.high ? T('And you have found the second answer: half a turn more on both sides.', 'Mà bạn còn tìm ra lời giải thứ hai: mỗi bên xoay thêm nửa vòng.') : ''}`
      : head ? T('The cat lies on the right line, but it stands on its head. One of the turners has turned half a turn too much.', 'Con mèo nằm đúng đường, nhưng lại lộn đầu xuống. Một trong hai máy xoay đã xoay thừa nửa vòng.')
        : rim ? T('The rim fits! The cat does not. Which wheel leaves the rim alone?', 'Viền đĩa thì khớp! Con mèo thì chưa. Bánh nào xoay mà không động đến viền?')
          : off(wheels, right) < .06 * size + .03 ? T('The egg has the right shape, but it lies askew. That is the business of the last machine.', 'Quả trứng đúng hình rồi nhưng nằm lệch. Đó là việc của máy cuối.')
            : T('The egg has another shape. Only the two wheels in the middle can change that.', 'Quả trứng còn khác hình. Chỉ có hai bánh ở giữa sửa được chuyện ấy.');
  }
  const rows = {}, unit = { first: T('° to the right', '° sang phải'), last: T('° to the left', '° sang trái') };
  const label = { first: T('First machine, turns', 'Máy đầu, xoay'), wide: T('Middle, left and right', 'Máy giữa, ngang'), high: T('Middle, up and down', 'Máy giữa, dọc'), last: T('Last machine, turns', 'Máy cuối, xoay') };
  const show = key => { rows[key].out.textContent = `${label[key]}: ${unit[key] ? `${num(w[key], 0)}${unit[key]}` : num(w[key], 1)}`; };
  const set = (key, v) => { w[key] = v; rows[key].input.value = v; show(key); };
  const controls = ['first', 'wide', 'high', 'last'].map(key => {
    const deg = key in unit, out = el('span'), max = deg ? 359 : 9, step = deg ? 1 : .1;
    const input = el('input', { type: 'range', name: key, min: 0, max, step, value: w[key], 'aria-label': label[key], oninput: () => { w[key] = +input.value; show(key); draw(); say.textContent = T('Press the button when the cat lies on the dashed egg with its head at the blue arrow.', 'Khi con mèo nằm khớp vào quả trứng nét đứt và đầu nó ở mũi tên xanh thì bấm nút.'); } });
    const nudge = d => () => { set(key, Math.max(0, Math.min(max, Math.round((w[key] + d) * 10) / 10))); draw(); };
    rows[key] = { input, out };
    return el('div', { class: 'row' }, out, el('button', { type: 'button', onclick: nudge(-step), 'aria-label': `${label[key]} −` }, '−'), input, el('button', { type: 'button', onclick: nudge(step), 'aria-label': `${label[key]} +` }, '+'));
  });
  function begin() { set('first', 0); set('wide', 1); set('high', 1); set('last', 0); draw(); say.textContent = `${gates[g].name}. ${T('The head of the cat belongs at the blue arrow, and its right side at the red one.', 'Đầu con mèo phải ở phía mũi tên xanh, còn sườn bên phải thì ở phía mũi tên đỏ.')}`; }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  box.append(svg, say, ...controls, el('div', { class: 'row' }, button(T('Does the cat lie right?', 'Mèo nằm đúng chưa?'), test), button(T('As Oliver did it', 'Đặt như Oliver'), () => { g = 0; begin(); set('wide', 6.7); set('high', 2.2); set('last', 45); draw(); test(); }), button(T('Next gate', 'Cổng khác'), () => { g = (g + 1) % gates.length; begin(); })));
  begin();
});
