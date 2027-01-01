Tales.start('walking-square', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6ebb', ORANGE = '#d9730d', SAND = '#f4eee2', GREY = '#8d8a82', ICE = '#dcebf5';
  const U = 70, TOP = 1.8, H = 0.1, X0 = 30, Y0 = 486, XI = 404, W = 640;
  let u = 1, v = 1, dots = [], held = '';
  const paper = (a, b) => [X0 + U * a, Y0 - U * b], ice = (a, b) => [XI + U * (a * a - b * b), Y0 - U * 2 * a * b];
  const list = points => points.map(p => p.map(c => c.toFixed(1)).join(',')).join(' ');
  const text = (a, b, s, more = {}) => el('text', { x: a, y: b, fill: INK, 'font-size': 18, 'text-anchor': 'middle', ...more }, s);
  // the edge of the square with the middle (a, b), in fine steps, carried to the paper or to the ice
  const edge = (a, b, to) => {
    const p = [], n = 8;
    for (const [i, j, k, l] of [[-1, -1, 1, 0], [1, -1, 0, 1], [1, 1, -1, 0], [-1, 1, 0, -1]]) for (let m = 0; m < n; m++) p.push(to(a + H * (i + 2 * k * m / n), b + H * (j + 2 * l * m / n)));
    return list(p);
  };
  const net = [];
  for (let k = 0; k <= 9; k++) {
    const c = k / 5, one = [], two = [];
    for (let m = 0; m <= 36; m++) { one.push(ice(c, m / 20)); two.push(ice(m / 20, c)); }
    for (const p of [one, two]) net.push(el('polyline', { points: list(p), fill: 'none', stroke: GREY, 'stroke-width': k % 5 ? 0.7 : 1.6 }));
    const [a, b] = paper(c, 0), [d, e] = paper(0, c);
    net.push(el('line', { x1: a, y1: b, x2: a, y2: b - U * TOP, stroke: GREY, 'stroke-width': k % 5 ? 0.7 : 1.6 }), el('line', { x1: d, y1: e, x2: d + U * TOP, y2: e, stroke: GREY, 'stroke-width': k % 5 ? 0.7 : 1.6 }));
  }
  const svg = el('svg', { viewBox: '0 0 640 530', role: 'img', 'aria-label': vi ? 'Ô vuông nhỏ trên giấy và mắt lưới của nó trên băng' : 'The small square on the paper and its mesh on the ice' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const inside = c => Math.round(Math.min(Math.max(c, H), TOP - H) * 100) / 100;
  const slider = name => {
    const s = el('input', { type: 'range', min: H, max: TOP - H, step: 0.01, value: 1, 'aria-label': name, oninput: () => { u = +one.value; v = +two.value; draw(); } });
    return [s, el('label', {}, name + ' ', s)];
  };
  const [one, oneRow] = slider('u'), [two, twoRow] = slider('v');
  const back = el('button', { type: 'button', onclick: () => { u = v = 1; dots = []; one.value = two.value = 1; draw(); } }, vi ? 'Về lúc đầu' : 'Back to the start');
  function spot(e) {
    const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * W / r.width;
    if (e.type === 'pointerdown') held = x < X0 + U * TOP + 14 && y > Y0 - U * TOP - 20 ? 'paper' : 'ice';
    if (held === 'paper') { u = (x - X0) / U; v = (Y0 - y) / U; } else {
      const a = (x - XI) / U, b = Math.max((Y0 - y) / U, 0), far = Math.hypot(a, b);
      u = Math.sqrt((far + a) / 2); v = Math.sqrt(Math.max(far - a, 0) / 2);
    }
    u = inside(u); v = inside(v); one.value = u; two.value = v; draw();
  }
  svg.style.touchAction = 'none';
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); spot(e); });
  svg.addEventListener('pointermove', e => { if (held) spot(e); });
  for (const name of ['pointerup', 'pointercancel']) svg.addEventListener(name, () => { held = ''; });
  function draw() {
    // the real size of the mesh over the size of the square, not the factor in the middle
    const size = 4 * (u * u + v * v) + 8 / 3 * H * H, ten = Math.abs(size - 10) < 0.1, kids = [];
    if (ten && !dots.some(d => Math.hypot(d[0] - u, d[1] - v) < 0.03)) dots.push([u, v]);
    kids.push(el('rect', { x: X0, y: Y0 - U * TOP, width: U * TOP, height: U * TOP, fill: SAND }));
    const rim = []; for (let m = 0; m <= 36; m++) rim.push(ice(TOP, m / 20)); for (let m = 36; m >= 0; m--) rim.push(ice(m / 20, TOP));
    kids.push(el('polygon', { points: list(rim), fill: ICE }), ...net);
    for (const d of dots) for (const to of [paper, ice]) { const [cx, cy] = to(...d); kids.push(el('circle', { cx, cy, r: 4, fill: BLUE })); }
    for (const to of [paper, ice]) kids.push(el('polygon', { points: edge(u, v, to), fill: ORANGE, 'fill-opacity': 0.75, stroke: INK, 'stroke-width': 1.8 }));
    kids.push(text(X0 + U * TOP / 2, Y0 - U * TOP - 14, vi ? 'tờ giấy' : 'paper', { 'font-weight': 600 }), text(150, 60, vi ? 'mặt băng' : 'ice', { 'font-weight': 600 }));
    kids.push(text(X0 + U, Y0 + 22, '1'), text(X0 - 14, Y0 - U + 6, '1'), text(X0 + U * TOP, Y0 + 22, 'u'), text(X0 - 14, Y0 - U * TOP + 8, 'v'));
    for (const k of [-3, -2, -1, 0, 1, 2, 3]) kids.push(text(XI + U * k, Y0 + 22, String(k).replace('-', '−')));
    kids.push(text(XI + U * 1.9, 60, vi ? `diện tích gấp ${num(size, 2)}` : `${num(size, 2)} times`, { 'font-size': vi ? 20 : 26, 'font-weight': 600, fill: ten ? BLUE : INK }));
    svg.replaceChildren(...kids);
    const state = vi ? `Ô vuông ở u = ${num(u, 2)} và v = ${num(v, 2)}. Diện tích mắt lưới gấp ${num(size, 2)} lần ô vuông. ` : `The square is at u = ${num(u, 2)} and v = ${num(v, 2)}. Its mesh is ${num(size, 2)} times as large. `;
    let more;
    if (!dots.length) more = u === 1 && v === 1 ? (vi ? 'Hãy đoán đã, rồi dời ô vuông.' : 'Guess first, then move the square.') : (vi ? 'Nhiệm vụ: diện tích gấp mười lần.' : 'Your task: ten times as large.');
    else if (dots.length < 6) more = vi ? `Số chỗ gấp mười đã tìm được: ${dots.length}. Hãy tìm thêm ở xa chỗ này.` : `Places with ten so far: ${dots.length}. Look for more, far away from this one.`;
    else more = vi ? `Đã có ${dots.length} chỗ. Các dấu chấm nằm trên đường nào, trên giấy và trên băng?` : `You have ${dots.length} places. On which line do the dots lie, on the paper and on the ice?`;
    say.textContent = state + more;
  }
  box.append(svg, say, el('div', { class: 'row' }, oneRow, twoRow), el('div', { class: 'row' }, back)); draw();
});
