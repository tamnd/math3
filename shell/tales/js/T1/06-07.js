// Two plays: the walk of the windmills from the cross, and the cart with the bent wheel.
Tales.start('cross-walk', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#8fb3d9', ORANGE = '#f0c79b', GREEN = '#b5d6c6';
  const LOADS = [29, 13, 17, 37, 41, 21, 33, 65], FULL = { 21: 3, 33: 3, 65: 5 };
  let at = 0, other = false, m = [1, 1, 7], flip = false, dances = 0, news = '';
  const turn = ([x, y, z]) => [x, z, y];
  const outline = ([x, y, z]) => x < y - z ? [x + 2 * z, z, y - x - z] : x < 2 * y ? [2 * y - x, y, x - y + z] : [x - 2 * y, x - y + z, y];
  const same = (a, b) => a.every((v, i) => v === b[i]), name = v => `(${v.join(', ')})`;
  // the five blocks of a mill: left, bottom, width, height, colour, with the middle of the mill at 0
  const blocks = ([x, y, z]) => { const c = x / 2; return [[-c, -c, x, x, BLUE], [-c, c, y, z, ORANGE], [c, c - y, z, y, GREEN], [c - y, -c - z, y, z, ORANGE], [-c - z, -c, z, y, GREEN]]; };
  const cells = (mill, mirror) => {
    const out = new Set();
    for (const [a, b, w, h] of blocks(mill)) for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) out.add(`${(mirror ? -1 : 1) * (a + i + 0.5)},${b + j + 0.5}`);
    return out;
  };
  const equal = (p, q) => p.size === q.size && [...p].every(c => q.has(c));
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Cối xay gió có một sàn giữa và bốn cánh, nhìn từ trên xuống.' : 'A windmill with a middle and four sails, seen from above.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function draw() {
    const n = LOADS[at], k = Math.min(30, 310 / ((n + 1) / 2)), kids = [], X = v => 320 + v * k, Y = v => 170 - v * k;
    for (const [a0, b, w, h, fill] of blocks(m)) {
      const a = flip ? -a0 - w : a0;
      kids.push(el('rect', { x: X(a), y: Y(b + h), width: w * k, height: h * k, fill }));
      for (let i = 1; i < w; i++) kids.push(el('line', { x1: X(a + i), x2: X(a + i), y1: Y(b), y2: Y(b + h), stroke: '#fff', 'stroke-width': 1.5 }));
      for (let j = 1; j < h; j++) kids.push(el('line', { x1: X(a), x2: X(a + w), y1: Y(b + j), y2: Y(b + j), stroke: '#fff', 'stroke-width': 1.5 }));
      kids.push(el('rect', { x: X(a), y: Y(b + h), width: w * k, height: h * k, fill: 'none', stroke: INK, 'stroke-width': 2 }));
    }
    svg.replaceChildren(...kids);
  }
  function tell() {
    const [x, y, z] = m, n = LOADS[at], cross = x === y, ready = y === z;
    let s = vi ? `Xe ${n} viên, cối xay ${name(m)}: sàn giữa ${x * x} viên, mỗi cánh ${y} × ${z}. Số lần nhảy: ${dances}. ` : `Load ${n}, mill ${name(m)}: ${x * x} in the middle, each sail ${y} × ${z}. Dances: ${dances}. `;
    if (ready) s += vi ? `Cánh đã vuông! ${n} = ${x * x} + ${4 * y * y}. ` : `The sails are square! ${n} = ${x * x} + ${4 * y * y}. `;
    else if (cross && dances) s += vi ? 'Lại là một chữ thập, và đường đi hết ở đây. ' : 'This is a cross again, and here the road ends. ';
    else if (cross) s += vi ? 'Đây là một chữ thập. ' : 'This is a cross. ';
    say.textContent = s + news;
  }
  function show() {
    second.disabled = !FULL[LOADS[at]];
    draw(); tell();
  }
  function begin() {
    const n = LOADS[at], x = other ? FULL[n] : 1;
    m = [x, x, (n / x - x) / 4]; flip = false; dances = 0; news = '';
    show();
  }
  const dance = f => () => {
    const next = f(m);
    if (same(next, m)) news = f === turn ? (vi ? 'Xoay cánh thì vẫn thế: cối xay này đứng một mình trong điệu thứ nhất.' : 'Turning changes nothing: this mill is alone in the first dance.') : (vi ? 'Đường viền này chỉ có một sàn giữa: cối xay này đứng một mình trong điệu thứ hai.' : 'This outline has only one middle: this mill is alone in the second dance.');
    else {
      const mirror = f === outline && !equal(cells(m, flip), cells(next, flip));
      if (mirror) flip = !flip;
      m = next; dances++; news = !mirror ? '' : vi ? 'Đường viền vẫn thế, nhưng bây giờ các cánh xoay theo chiều ngược lại.' : 'The outline is the same, but now the sails go round the other way.';
    }
    show();
  };
  const button = (label, title, f) => el('button', { type: 'button', 'aria-label': title, onclick: f }, label);
  const second = button(vi ? 'Chữ thập kia' : 'The other cross', vi ? 'Bắt đầu lại từ chữ thập kia' : 'Begin again at the other cross', () => { other = !other; begin(); });
  box.append(svg, say,
    el('div', { class: 'row' },
      button(vi ? '1. Xoay cánh' : '1. Turn the sails', vi ? 'Điệu thứ nhất: xoay các cánh' : 'First dance: turn the sails', dance(turn)),
      button(vi ? '2. Giữ đường viền' : '2. Keep the outline', vi ? 'Điệu thứ hai: giữ đường viền, đổi sàn giữa' : 'Second dance: keep the outline and change the middle', dance(outline))),
    el('div', { class: 'row' },
      button(vi ? 'Làm lại' : 'Start again', vi ? 'Trở về chữ thập' : 'Back to the cross', begin),
      second,
      button(vi ? 'Xe tiếp theo' : 'Next load', vi ? 'Chuyển sang xe tiếp theo' : 'Go to the next load', () => { at = (at + 1) % LOADS.length; other = false; begin(); })));
  begin();
});

Tales.start('bent-cart', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#c9c9c9', GREEN = '#2f7a65', BLUE = '#2a6fbb', U = 44, X = x => 210 + U * x, Y = y => 250 - U * y;
  const HOUSES = [[3, 4, vi ? 'lò bánh' : 'bakery'], [1, 3, vi ? 'trường học' : 'school'], [5, 0, vi ? 'trưởng làng' : 'mayor'], [3, 1, vi ? 'con ngỗng' : 'goose']];
  const STEP = [[2, 1], [-1, 2], [-2, -1], [1, -2]];
  let way, facing, done = new Set(), news;
  const svg = el('svg', { viewBox: '0 0 640 450', role: 'img', 'aria-label': vi ? 'Giấy kẻ ô vuông với cái giếng, bốn nơi nhận hàng và chiếc xe.' : 'Squared paper with the well, four houses and the cart.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const inside = (x, y) => x >= -4 && x <= 9 && y >= -4 && y <= 5;
  const address = (x, y) => {
    const up = y && (Math.abs(y) === 1 ? '' : Math.abs(y)) + 'i';
    return !y ? String(x).replace('-', '−') : !x ? (y < 0 ? '−' : '') + up : `${x} ${y < 0 ? '−' : '+'} ${up}`.replace('-', '−');
  };
  function draw() {
    const kids = [], [x, y] = way[way.length - 1], [a, b] = STEP[facing];
    for (let v = -4; v <= 9; v++) kids.push(el('line', { x1: X(v), x2: X(v), y1: Y(-4), y2: Y(5), stroke: GREY, 'stroke-width': 1 }));
    for (let v = -4; v <= 5; v++) kids.push(el('line', { x1: X(-4), x2: X(9), y1: Y(v), y2: Y(v), stroke: GREY, 'stroke-width': 1 }));
    const mark = (px, py, v) => kids.push(el('text', { x: px, y: py, 'text-anchor': 'middle', 'font-size': 14, fill: INK }, String(v).replace('-', '−')));
    for (let v = -4; v <= 9; v++) mark(X(v), Y(-4) + 18, v);
    for (let v = -4; v <= 5; v++) mark(X(-4) - 18, Y(v) + 5, v);
    kids.push(el('circle', { cx: X(0), cy: Y(0), r: 9, fill: '#fff', stroke: INK, 'stroke-width': 3 }));
    HOUSES.forEach(([p, q], i) => kids.push(
      el('path', { d: `M${X(p) - 13} ${Y(q) + 11}v-15l13 -12l13 12v15z`, fill: done.has(i) ? '#b5d6c6' : '#fff', stroke: GREEN, 'stroke-width': 2.5 })));
    kids.push(el('polyline', { points: way.map(([p, q]) => `${X(p)},${Y(q)}`).join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }));
    for (const [p, q] of way) kids.push(el('circle', { cx: X(p), cy: Y(q), r: 4.5, fill: BLUE }));
    for (const [p, q, word] of HOUSES) kids.push(el('text', { x: X(p), y: Y(q) + 30, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: GREEN, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' }, word));
    kids.push(arrow(X(x), Y(y), X(x + a * 0.45), Y(y + b * 0.45), '#d9730d', 4), el('circle', { cx: X(x), cy: Y(y), r: 8, fill: '#d9730d', stroke: '#fff', 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
  }
  function show() {
    const [x, y] = way[way.length - 1], turns = way.length - 1;
    draw();
    say.textContent = (vi ? `Xe đứng ở ${address(x, y)}, sau ${turns} vòng bánh. Đã giao ${done.size} trong 4 gói hàng. ` : `The cart stands at ${address(x, y)}, after ${turns} ${turns === 1 ? 'turn' : 'turns'} of the wheel. Parcels delivered: ${done.size} of 4. `) + news;
  }
  const drive = () => {
    const [x, y] = way[way.length - 1], [a, b] = STEP[facing], p = x + a, q = y + b;
    if (!inside(p, q)) { news = vi ? 'Đi nữa thì ra khỏi tờ giấy. Hãy quay xe.' : 'One more turn would leave the paper. Pull the cart round.'; show(); return; }
    way.push([p, q]);
    const i = HOUSES.findIndex(h => h[0] === p && h[1] === q), fresh = i >= 0 && !done.has(i);
    if (i >= 0) done.add(i);
    news = fresh ? (vi ? `Đã giao hàng: ${HOUSES[i][2]}. ` : `A parcel for the ${HOUSES[i][2]}. `) : '';
    if (done.size === 3) news += vi ? 'Còn một gói. Có đến được đó không?' : 'One parcel is left. Can you get there?';
    show();
  };
  const pull = d => () => { facing = (facing + d) % 4; news = vi ? 'Xe đã quay một phần tư vòng.' : 'The cart has made a quarter turn.'; show(); };
  const home = () => { way = [[0, 0]]; facing = 0; news = ''; show(); };
  const button = (label, title, f) => el('button', { type: 'button', 'aria-label': title, onclick: f }, label);
  box.append(svg, say, el('div', { class: 'row' },
    button(vi ? 'Một vòng bánh' : 'One turn of the wheel', vi ? 'Cho xe đi một vòng bánh' : 'Drive one turn of the wheel', drive),
    button(vi ? 'Quay trái' : 'Pull left', vi ? 'Quay xe một phần tư vòng sang trái' : 'Pull the cart a quarter turn to the left', pull(1)),
    button(vi ? 'Quay phải' : 'Pull right', vi ? 'Quay xe một phần tư vòng sang phải' : 'Pull the cart a quarter turn to the right', pull(3)),
    button(vi ? 'Về giếng' : 'To the well', vi ? 'Đưa xe về cái giếng' : 'Take the cart back to the well', home)));
  home();
});
