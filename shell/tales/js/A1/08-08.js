Tales.start('old-gate', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GOLD = '#c79a2b', X = 320, Y = 210, U = 40, STEP = 100;
  let home = [6, 0], here = home, nights = 0, trail = [home], found = false;
  // one night: the ebb runs through the gate
  const gate = ([x, y]) => [(5 * x + 2 * y) / 6, (x + 4 * y) / 6];
  const px = x => X + U * x, py = y => Y - U * y;
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', style: 'touch-action:none;cursor:pointer', 'aria-label': vi ? 'Vịnh biển kẻ ô, cột sắt ở giữa, một con đường chấm chấm đi qua cột, và một chiếc thuyền đỏ.' : 'The bay in squares, with the iron post in the middle, a dotted road through it, and a red boat.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function draw() {
    const kids = [el('rect', { width: 640, height: 420, fill: '#e2eff4' })];
    for (let i = -7; i <= 7; i++) kids.push(el('line', { x1: px(i), x2: px(i), y1: 0, y2: 420, stroke: '#c9dce4' }));
    for (let i = -5; i <= 5; i++) kids.push(el('line', { x1: 0, x2: 640, y1: py(i), y2: py(i), stroke: '#c9dce4' }));
    kids.push(el('line', { x1: px(-7.8), y1: py(-3.9), x2: px(7.8), y2: py(3.9), stroke: GOLD, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '1 9' }));
    kids.push(el('rect', { x: X - 3, y: Y - 22, width: 6, height: 26, fill: '#55524c' }), el('path', { d: `M${X - 7} ${Y - 22} v-7 a7 7 0 0 1 14 0 v7 Z`, fill: 'none', stroke: INK, 'stroke-width': 2 }));
    trail.forEach(([x, y]) => kids.push(el('circle', { cx: px(x), cy: py(y), r: 5, fill: RED, opacity: 0.45 })));
    const [x, y] = here;
    kids.push(el('g', { transform: `translate(${px(x)} ${py(y) - 6}) scale(.8)` },
      el('path', { d: 'M-30 0 L30 0 L20 16 L-20 16 Z', fill: RED }), el('line', { x1: 0, y1: 0, x2: 0, y2: -44, stroke: INK, 'stroke-width': 3 }),
      el('path', { d: 'M3 -42 L3 -7 L25 -7 Z', fill: '#fff', stroke: INK, 'stroke-width': 1.5 })));
    svg.replaceChildren(...kids);
  }
  const side = (v, plus, minus) => `${num(Math.abs(v), 3).replace(/[.,]0+$|(?<=[.,]\d*[1-9])0+$/, '')} ${v < 0 ? minus : plus}`;
  const where = ([x, y]) => vi ? `${side(x, 'ô về phía đông', 'ô về phía tây')}, ${side(y, 'ô về phía bắc', 'ô về phía nam')}` : `${side(x, 'squares east', 'squares west')}, ${side(y, 'north', 'south')}`;
  function tell() {
    const [x, y] = here, steps = Math.round(Math.abs(2 * y - x) / Math.sqrt(5) * STEP), sum = home[0] + home[1];
    let s = nights ? (vi ? `Sau ${nights} đêm: ` : `After ${nights} ${nights === 1 ? 'night' : 'nights'}: `) : (vi ? 'Tối thứ hai: ' : 'Monday evening: ');
    s += where(here) + '. ';
    if (!home[0] && !home[1]) s += vi ? 'Thuyền nằm ngay cạnh cột sắt. Ở đây thì chẳng có gì để dời đi.' : 'The boat lies at the post. Here there is nothing to move.';
    else if (home[0] === 2 * home[1]) s += vi ? 'Thuyền nằm sẵn trên con đường, nên nó đứng yên.' : 'The boat is already on the road, so it does not move.';
    else if (!sum && nights >= 4) { found = true; s += vi ? 'Bạn tìm ra rồi! Thuyền này không đến với hàng thuyền. Nó về giữa vịnh.' : 'You have found one! This boat does not go to the row. It goes to the middle.'; }
    else s += vi ? `Còn cách con đường ${steps} bước.` : `It is ${steps} ${steps === 1 ? 'step' : 'steps'} away from the road.`;
    if (sum < 0 && nights >= 4 && home[0] !== 2 * home[1]) s += vi ? ' Nó cũng đến con đường, nhưng ở phía bên kia cột sắt.' : ' It also gets to the road, but on the other side of the post.';
    if (found && sum && !nights) s += vi ? ' Bạn đã tìm ra một chỗ rồi. Còn những chỗ khác nữa không?' : ' You have found one place already. Are there more?';
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const put = p => { home = [Math.max(-7, Math.min(7, p[0])), Math.max(-4, Math.min(4, p[1]))]; here = home; nights = 0; trail = [home]; show(); };
  const ebb = () => { if (nights < 12) { here = gate(here); nights++; trail.push(here); show(); } };
  let drag = false;
  const move = e => { const r = svg.getBoundingClientRect(), k = 640 / r.width; put([Math.round(((e.clientX - r.left) * k - X) / U) || 0, Math.round((Y - (e.clientY - r.top) * k) / U) || 0]); };
  svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); move(e); });
  svg.addEventListener('pointermove', e => { if (drag) move(e); });
  ['pointerup', 'pointercancel'].forEach(n => svg.addEventListener(n, () => { drag = false; }));
  const button = (s, label, f) => el('button', { type: 'button', 'aria-label': label, onclick: f }, s);
  const go = (dx, dy) => () => put([home[0] + dx, home[1] + dy]);
  box.append(svg, say,
    el('div', { class: 'row' }, button(vi ? 'Thêm một đêm' : 'One more night', vi ? 'Thêm một đêm' : 'One more night', ebb), button(vi ? 'Về thứ hai' : 'Back to Monday', vi ? 'Về lại tối thứ hai' : 'Back to Monday evening', () => put(home))),
    el('div', { class: 'row' }, button('←', vi ? 'Dời thuyền sang tây một ô' : 'Move the boat one square west', go(-1, 0)), button('→', vi ? 'Dời thuyền sang đông một ô' : 'Move the boat one square east', go(1, 0)), button('↑', vi ? 'Dời thuyền lên bắc một ô' : 'Move the boat one square north', go(0, 1)), button('↓', vi ? 'Dời thuyền xuống nam một ô' : 'Move the boat one square south', go(0, -1))));
  show();
});
