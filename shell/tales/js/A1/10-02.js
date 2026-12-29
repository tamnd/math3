Tales.start('loose-strip', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1d4ed8', RED = '#c2410c', GREEN = '#15803d', BRASS = '#d9a92e', FAST = Math.atan2(4, 3);
  const X = 300, Y = 270, U = 38, steps = [[3, 4], [4, 3], [3, -4], [1, 4]];
  let turn = -53, k = 0, found = {};
  const svg = el('svg', { viewBox: '0 0 640 480', role: 'img', 'aria-label': vi ? 'Sân khấu nhìn từ trên xuống, với hai thanh đồng, dấu phấn và sợi dây điện' : 'The stage from above, with two strips of brass, the chalk cross and the cable' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), at = p => [X + U * p[0], Y - U * p[1]];
  const seg = (p, q, stroke, w, more = {}) => { const [x1, y1] = at(p), [x2, y2] = at(q); return el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...more }); };
  const label = (p, s, fill = INK, dx = 0, dy = 0) => { const [x, y] = at(p); return el('text', { x: x + dx, y: y + dy, 'text-anchor': 'middle', 'font-size': 21, fill }, s); };
  const times = (s, d) => [s * d[0], s * d[1]], dot = (u, v) => u[0] * v[0] + u[1] * v[1];
  function strip(d) {
    const out = [seg([0, 0], times(5, d), INK, 13), seg([0, 0], times(5, d), BRASS, 10)];
    for (let i = 1; i < 5; i++) { const [x, y] = at(times(i, d)); out.push(el('line', { x1: x + 6 * d[1], y1: y + 6 * d[0], x2: x - 6 * d[1], y2: y - 6 * d[0], stroke: INK, 'stroke-width': 2 })); }
    return out;
  }
  function draw() {
    const a = FAST + turn * Math.PI / 180, q = [Math.cos(a), Math.sin(a)], f = [.6, .8], [m, n] = steps[k], long = Math.hypot(m, n);
    const corner = times(m, q), z = [corner[0] + n * f[0], corner[1] + n * f[1]], far = Math.hypot(...z), square = Math.abs(turn) === 90;
    const s = dot(z, q), t = dot(z, f), e = far > 1e-9 ? times(Math.min(1, long / far), z) : [0, 0], S = times(s, q), T = times(t, f), [cx, cy] = at(z);
    svg.replaceChildren(el('rect', { width: 640, height: 480, fill: '#ead6b2' }), ...Array.from({ length: 10 }, (_, i) => el('line', { x1: 0, x2: 640, y1: 48 * i + 24, y2: 48 * i + 24, stroke: '#d3b98c' })),
      el('circle', { cx: X, cy: Y, r: long * U, fill: 'none', stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '3 8' }), ...strip(f), ...strip(q),
      seg(corner, z, INK, 2.5, { 'stroke-dasharray': '3 7' }), seg(z, S, GREEN, 2), seg(z, T, GREEN, 2), seg([0, 0], e, BLUE, 5),
      ...[S, T].map(p => { const [x, y] = at(p); return el('circle', { cx: x, cy: y, r: 6, fill: GREEN, stroke: '#fff', 'stroke-width': 1.5 }); }),
      el('path', { d: `M${cx - 9} ${cy - 9} l18 18 m0 -18 l-18 18`, stroke: RED, 'stroke-width': 5, 'stroke-linecap': 'round' }), el('circle', { cx: X, cy: Y, r: 8, fill: BRASS, stroke: INK, 'stroke-width': 2.5 }),
      label(times(m / 2, q), num(m, 0), INK, 22 * Math.sin(a), 22 * Math.cos(a) + 7), label([corner[0] + n * f[0] / 2, corner[1] + n * f[1] / 2], num(n, 0), INK, 18, 16));
    const gap = far - long, d2 = x => num(x, 2);
    let w = vi ? `Đi ${num(m, 0)} theo thanh lỏng, ${num(n, 0)} theo thanh chặt. Dấu phấn cách đinh ${d2(far)} mét, dây dài ${d2(long)} mét. Hai cái bóng: ${d2(s)} và ${d2(t)}. ` : `You go ${num(m, 0)} along the loose strip and ${num(n, 0)} along the fast one. The cross is ${d2(far)} metres from the nail, and the cable has ${d2(long)}. The two shadows: ${d2(s)} and ${d2(t)}. `;
    if (square) { found[turn] = true;
      w += found[90] && found[-90] ? (vi ? 'Vừa khít! Cả hai chỗ bạn đều đã tìm ra. Sợi dây không phân biệt được hai chỗ ấy, chỉ có tám cái lỗ đinh mới biết.' : 'It fits! You have found both places. The cable cannot tell them apart. Only the eight old holes can.')
        : (vi ? 'Vừa khít! Hai thanh vuông góc, và hai cái bóng đúng bằng số bước. Còn một chỗ nữa như thế đấy.' : 'It fits! The strips are square, and the shadows are the steps. There is one more place like this.');
      box.dataset.won = Object.keys(found).length; }
    else if (Math.abs(gap) < .12) w += vi ? 'Sát lắm rồi. Nhích thêm chút nữa.' : 'Nearly. One hair more.';
    else w += gap > 0 ? (vi ? 'Dây ngắn quá.' : 'The cable is too short.') : (vi ? 'Dây thừa ra.' : 'There is cable left over.');
    say.textContent = w;
  }
  const slide = el('input', { type: 'range', name: 'turn', min: -170, max: 170, step: 1, 'aria-label': vi ? 'Góc giữa hai thanh, tính bằng độ' : 'Angle between the strips in degrees', oninput: () => { turn = +slide.value; draw(); } });
  slide.value = turn;
  const other = el('button', { type: 'button', onclick: () => { k = (k + 1) % steps.length; draw(); } }, vi ? 'Số bước khác' : 'Other steps');
  box.append(svg, say, el('div', { class: 'row' }, slide), el('div', { class: 'row' }, other)); draw();
});
