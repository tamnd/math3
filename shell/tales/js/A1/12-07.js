Tales.start('egg-post', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', ORANGE = '#d9730d', BLUE = '#2a6fbb', INK = '#2b2b2b', GREY = '#8a8a8a', EGG = '#efe3c8', WOOD = '#a5744f';
  // the numbers in front of x², xy and y², the number of the rim, and the line on which the egg is long
  const EGGS = [[5, 6, 5, 8, 6], [3, -2, 3, 8, 2], [5, 4, 2, 6, 5]];
  const WAYS = [[1, 0], [2, 1], [1, 1], [1, 2], [0, 1], [-1, 2], [-1, 1], [-2, 1]];
  let n = 0, asked = new Map(), way = 0, open = false, total = 0, note = '';
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Tờ giấy có 49 điểm để hỏi, quả trứng được giấu kín.' : 'A sheet with 49 points that you can ask about. The egg is hidden.' });
  const task = el('p', { style: 'font-weight:bold' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const q = (x, y) => { const [a, k, c] = EGGS[n]; return a * x * x + k * x * y + c * y * y; };
  const reach = w => { const [x, y] = WAYS[w]; return Math.sqrt(EGGS[n][3] / q(x, y)) * Math.hypot(x, y); };
  const OX = 210, OY = 210, U = 62, X = x => OX + U * x, Y = y => OY - U * y;
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, size = 17, anchor = 'middle') => el('text', { x, y, fill: INK, 'font-size': size, 'text-anchor': anchor }, s);
  const equation = () => { const [a, k, c, r] = EGGS[n]; return `${a}x² ${k < 0 ? '−' : '+'} ${Math.abs(k)}xy + ${c}y² = ${r}`; };
  const name = (x, y) => `(${num(x, 0)}${vi ? ';' : ','} ${num(y, 0)})`;
  function ask(x, y) {
    if (open) return;
    const k = x + ',' + y, v = q(x, y), r = EGGS[n][3];
    if (!x && !y) note = vi ? 'Ở chính giữa giá trị luôn bằng 0. Câu này không tốn tem. ' : 'In the middle the value is always 0. This letter needs no stamp. ';
    else {
      asked.set(k, v);
      note = (vi ? `Tại ${name(x, y)} giá trị là ${num(v, 0)}: ` : `At ${name(x, y)} the value is ${num(v, 0)}: `)
        + (v < r ? (vi ? 'điểm ở trong quả trứng. ' : 'inside the egg. ') : v === r ? (vi ? 'điểm nằm đúng trên vành. ' : 'exactly on the rim. ') : (vi ? 'điểm ở ngoài quả trứng. ' : 'outside the egg. '));
    }
    draw();
  }
  function crate() {
    const [x, y] = WAYS[way], along = reach(way), cross = reach((way + 4) % 8), a = Math.atan2(-y, x) * 180 / Math.PI;
    return el('rect', { x: -U * along - 5, y: -U * cross - 5, width: 2 * U * along + 10, height: 2 * U * cross + 10, fill: '#fff', stroke: WOOD, 'stroke-width': 6, transform: `translate(${OX} ${OY}) rotate(${a.toFixed(2)})` });
  }
  function draw() {
    const kids = [el('rect', { x: 8, y: 8, width: 404, height: 404, rx: 6, fill: '#fbf9f4', stroke: '#cbbf9f', 'stroke-width': 3 })], r = EGGS[n][3];
    if (open) {
      const p = []; for (let i = 0; i < 180; i++) { const t = i * Math.PI / 90, x = Math.cos(t), y = Math.sin(t), d = Math.sqrt(r / q(x, y)); p.push(X(d * x).toFixed(1) + ',' + Y(d * y).toFixed(1)); }
      kids.push(crate(), el('polygon', { points: p.join(' '), fill: EGG, stroke: WOOD, 'stroke-width': 2.5 }));
    }
    const [wx, wy] = WAYS[way], m = 3.15 / Math.max(Math.abs(wx), Math.abs(wy));
    kids.push(line(X(-m * wx), Y(-m * wy), X(m * wx), Y(m * wy), INK, 2.5, { 'stroke-dasharray': '9 8' }));
    kids.push(text(X(3.2), Y(-.28), 'x', 18), text(X(.18), Y(3.05), 'y', 18));
    for (let y = 3; y >= -3; y--) for (let x = -3; x <= 3; x++) {
      const k = x + ',' + y, v = !x && !y ? 0 : asked.get(k), c = v < r ? BLUE : v > r ? ORANGE : INK;
      const g = v === undefined ? [el('circle', { cx: X(x), cy: Y(y), r: 4, fill: GREY })] : [el('circle', { cx: X(x), cy: Y(y), r: 17, fill: '#fff', stroke: c, 'stroke-width': 3 }), text(X(x), Y(y) + 6, num(v, 0))];
      const act = { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': name(x, y) + (v === undefined ? '' : ': ' + num(v, 0)), 'data-at': k, onclick: () => ask(x, y),
        onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ask(x, y); svg.querySelector(`[data-at="${k}"]`)?.focus(); } } };
      kids.push(el('g', open ? {} : act, el('rect', { x: X(x) - 31, y: Y(y) - 31, width: 62, height: 62, fill: 'transparent' }), ...g));
    }
    [[vi ? `nhỏ hơn ${r}: bên trong` : `below ${r}: inside`, BLUE], [vi ? `đúng ${r}: trên vành` : `exactly ${r}: on the rim`, INK], [vi ? `lớn hơn ${r}: bên ngoài` : `above ${r}: outside`, ORANGE]]
      .forEach(([s, c], i) => kids.push(el('circle', { cx: 440, cy: 60 + 36 * i, r: 9, fill: '#fff', stroke: c, 'stroke-width': 3 }), text(458, 66 + 36 * i, s, 17, 'start')));
    kids.push(text(430, 196, (vi ? 'số thư đã gửi: ' : 'letters sent: ') + num(asked.size, 0), 18, 'start'));
    if (open) kids.push(text(430, 246, equation(), 18, 'start'));
    svg.replaceChildren(...kids);
    task.textContent = open && n === 2 ? (vi ? `Xong cả ba quả trứng, hết ${num(total, 0)} lá thư.` : `All three eggs are done, with ${num(total, 0)} letters.`) : vi ? `Quả ${n + 1} trên 3. Quả trứng nằm theo hướng nào?` : `Egg ${n + 1} of 3. Which way does the egg lie?`;
    say.textContent = note + (open ? '' : vi ? `Đường nét đứt đi qua điểm ${name(...WAYS[way])}.` : `The dashed line goes through ${name(...WAYS[way])}.`);
    next.style.display = open ? '' : 'none'; next.textContent = n === 2 ? (vi ? 'Chơi lại' : 'Play again') : vi ? 'Quả tiếp theo' : 'Next egg';
    for (const x of [back, on, put]) x.disabled = open;
  }
  function press() {
    const here = num(reach(way), 2);
    if (way !== EGGS[n][4]) {
      note = vi ? `Theo hướng này, quả trứng chỉ vươn ra ${here} tính từ giữa. Có một hướng khác dài hơn. ` : `In this direction the egg reaches only ${here} from the middle. In another direction it is longer. `;
      draw(); return;
    }
    open = true; total += asked.size;
    const tail = [vi ? 'Trong tám hướng, hướng này có giá trị tăng chậm nhất.' : 'Of the eight directions, this is the one in which the value climbs most slowly.',
      vi ? 'Lần này quả trứng nằm theo hướng kia, vì số đứng trước xy là số âm.' : 'This time the egg lies the other way, because the number in front of xy is negative.',
      vi ? 'Quả này không nằm theo đường chéo, vì số đứng trước x² và số đứng trước y² khác nhau.' : 'This egg does not lie along a diagonal, because the numbers in front of x² and y² are different.'][n];
    note = (vi ? `Đúng rồi. Hộp vừa khít, và quả trứng vươn ra ${here} tính từ giữa. ` : `Right. The box fits, and the egg reaches ${here} from the middle. `) + tail; draw();
  }
  const button = (label, act) => el('button', { type: 'button', onclick: act }, label);
  const turn = d => () => { way = (way + d + 8) % 8; note = ''; draw(); };
  const back = button(vi ? '↻ xoay đường thẳng' : '↻ turn the line', turn(-1)), on = button(vi ? '↺ xoay đường thẳng' : '↺ turn the line', turn(1)), put = button(vi ? 'Đặt hộp vào đây' : 'Lay the box here', press);
  const next = button('', () => { if (n === 2) { n = 0; total = 0; } else n++; asked = new Map(); way = 0; open = false; note = ''; draw(); });
  box.append(task, svg, say, el('div', { class: 'row' }, back, on, put, next));
  draw();
});

Tales.start('marble-test', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', ORANGE = '#d9730d', BLUE = '#2a6fbb', INK = '#2b2b2b', GREY = '#8a8a8a', CLAY = '#d9a27c', SHELL = '#efe3c8';
  // a, b, c of the height ax² + 2bxy + cy²
  const BOWLS = [[3, 1, 3], [1, 2, 1], [1, 1, 1], [4, 6, 8]];
  let n = 0, d = 0, seen = new Map(), done = false, right = 0, at = .56, moving = 0, note = '';
  const svg = el('svg', { viewBox: '0 -18 640 418', role: 'img', 'aria-label': vi ? 'Chiếc bát nhìn từ trên xuống, có viên bi trên đường nét đứt.' : 'A bowl from above, with a marble on the dashed line.' });
  const task = el('p', { style: 'font-weight:bold' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const q = k => { const [a, b, c] = BOWLS[n], t = k * Math.PI / 12, x = Math.cos(t), y = Math.sin(t); return Math.round((a * x * x + 2 * b * x * y + c * y * y) * 1e6) / 1e6; };
  const OX = 200, OY = 200, R = 160, P = (r, k) => [OX + R * r * Math.cos(k * Math.PI / 12), OY - R * r * Math.sin(k * Math.PI / 12)];
  const line = (a, b, c, w, more = {}) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, size = 18, anchor = 'start', more = {}) => el('text', { x, y, fill: INK, 'font-size': size, 'text-anchor': anchor, ...more }, s);
  const height = () => { const [a, b, c] = BOWLS[n], k = m => m === 1 ? '' : m; return `${k(a)}x² + ${2 * b}xy + ${k(c)}y²`; };
  const deg = k => num(15 * k, 0) + '°';
  function draw() {
    const kids = [el('circle', { cx: OX, cy: OY, r: 186, fill: CLAY, stroke: '#8f5a35', 'stroke-width': 3 }), el('circle', { cx: OX, cy: OY, r: 170, fill: SHELL })];
    for (let k = 0; k < 12; k++) kids.push(line(P(1, k), P(-1, k), '#d8cba9', 1.4));
    kids.push(line(P(1.02, d), P(-1.02, d), INK, 2.5, { 'stroke-dasharray': '9 8' }));
    for (const [k, v] of seen) for (const s of [1, -1]) {
      const c = v > 0 ? BLUE : v < 0 ? ORANGE : GREY;
      if (v === 0) kids.push(line(P(.62 * s, k), P(.96 * s, k), c, 4, { 'stroke-dasharray': '2 8' }));
      else kids.push(arrow(...P((v > 0 ? .96 : .64) * s, k), ...P((v > 0 ? .64 : .96) * s, k), c, 4));
    }
    kids.push(text(OX + 196, OY + 6, 'x', 22, 'start', { 'font-style': 'italic' }), text(OX, 2, 'y', 22, 'middle', { 'font-style': 'italic' }));
    const [mx, my] = P(at, d);
    kids.push(el('circle', { cx: mx, cy: my, r: 12, fill: '#3f8285', stroke: INK, 'stroke-width': 1.8 }), el('circle', { cx: mx - 4, cy: my - 4, r: 3, fill: '#fff' }));
    [[vi ? 'lăn về giữa' : 'comes back', BLUE], [vi ? 'nằm yên' : 'stays there', GREY], [vi ? 'lăn đi mất' : 'runs away', ORANGE]].forEach(([s, c], i) => {
      const y = 58 + 32 * i;
      kids.push(i === 1 ? line([436, y], [462, y], c, 4, { 'stroke-dasharray': '2 8' }) : arrow(434, y, 464, y, c, 4), text(476, y + 6, s));
    });
    kids.push(text(436, 176, (vi ? 'số đường đã thử: ' : 'lines tested: ') + num(seen.size, 0) + (vi ? '/12' : ' of 12')));
    if (done) {
      const [a, b, c] = BOWLS[n];
      kids.push(text(436, 226, height()), text(436, 260, `a = ${num(a, 0)}`), text(436, 294, `ac − b² = ${num(a * c - b * b, 0)}`));
    }
    svg.replaceChildren(...kids);
    task.textContent = done && n === 3 ? (vi ? `Xong cả bốn chiếc bát, đoán đúng ${num(right, 0)}.` : `All four bowls are done. Right answers: ${num(right, 0)}.`) : vi ? `Bát ${num(n + 1, 0)} trên 4. Đường nào viên bi cũng lăn về giữa chứ?` : `Bowl ${num(n + 1, 0)} of 4. Does the marble come back from every line?`;
    say.textContent = note || (vi ? `Đường nét đứt đang ở góc ${deg(d)}.` : `The dashed line stands at ${deg(d)}.`);
    next.style.display = done ? '' : 'none'; next.textContent = n === 3 ? (vi ? 'Chơi lại' : 'Play again') : vi ? 'Bát tiếp theo' : 'Next bowl';
    for (const x of [back, on, go, keep, tub]) x.disabled = done;
  }
  function roll(k, after) {
    const v = q(k), end = v > 0 ? 0 : v < 0 ? .9 : .56, me = ++moving, stop = () => { at = end; after(); };
    d = k; at = .56;
    if (v === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { stop(); return; }
    const t0 = performance.now();
    const step = now => {
      if (me !== moving) return;
      const t = (now - t0) / 1000;
      if (t > 1.5) { stop(); return; }
      at = v > 0 ? .56 * Math.cos(6 * t) * Math.exp(-2.6 * t) : Math.min(.9, .56 + .5 * t * t);
      draw(); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const words = k => {
    const v = q(k), h = num(v, 1);
    return v > 0 ? (vi ? `Ở góc ${deg(k)}, viên bi lăn về giữa. Cách tâm một đơn vị, mặt bát có độ cao ${h}.` : `At ${deg(k)} the marble comes back. At distance 1 from the middle the height is ${h}.`)
      : v < 0 ? (vi ? `Ở góc ${deg(k)}, viên bi lăn đi mất. Cách tâm một đơn vị, mặt bát có độ cao ${h}.` : `At ${deg(k)} the marble runs away. At distance 1 from the middle the height is ${h}.`)
        : vi ? `Ở góc ${deg(k)}, viên bi nằm yên tại chỗ được đặt. Dọc đường này độ cao luôn bằng 0.` : `At ${deg(k)} the marble stays where you put it. Along this line the height is always 0.`;
  };
  function test() {
    const k = d; note = '';
    roll(k, () => { seen.set(k, q(k)); note = words(k); draw(); });
  }
  function judge(good) {
    const [a, b, c] = BOWLS[n], t = a * c - b * b, truth = t > 0;
    moving++; done = true; if (good === truth) right++;
    const sums = vi ? ` Hai định thức con chính góc trái là ${num(a, 0)} và ${num(t, 0)}.` : ` The two corner determinants are ${num(a, 0)} and ${num(t, 0)}.`;
    if (truth) {
      note = (good ? (vi ? 'Đúng, đây là một chiếc bát tốt.' : 'Right, this is a good bowl.') : vi ? 'Tiếc quá, chiếc bát này tốt mà. Đi theo đường nào cũng là lên dốc.' : 'What a pity, this bowl was good. It goes up on every line.') + sums;
      at = 0; draw(); return;
    }
    let bad = [...seen.keys()].find(k => q(k) <= 0);
    const met = bad !== undefined;
    if (!met) for (let k = 0; k < 12; k++) if (bad === undefined || q(k) < q(bad)) bad = k;
    roll(bad, () => {
      seen.set(bad, q(bad));
      note = (good ? (vi ? 'Chiếc này không tốt. ' : 'This is not a good bowl. ') + words(bad)
        : met ? (vi ? 'Đúng, cho vào bể ngâm.' : 'Right, into the tub with it.') : (vi ? 'Đúng, dù bạn chưa thử trúng đường hỏng nào. ' : 'Right, but you had not found the bad line yet. ') + words(bad)) + sums;
      draw();
    });
  }
  const button = (label, act) => el('button', { type: 'button', onclick: act }, label);
  const turn = s => () => { moving++; d = (d + s + 12) % 12; at = .56; note = ''; draw(); };
  const back = button(vi ? '↻ xoay đường thẳng' : '↻ turn the line', turn(-1)), on = button(vi ? '↺ xoay đường thẳng' : '↺ turn the line', turn(1)), go = button(vi ? 'Thả viên bi' : 'Let the marble go', test);
  const keep = button(vi ? 'Bát tốt, giữ lại' : 'Good, keep it', () => judge(true)), tub = button(vi ? 'Cho vào bể ngâm' : 'Into the tub', () => judge(false));
  const next = button('', () => { moving++; if (n === 3) { n = 0; right = 0; } else n++; d = 0; seen = new Map(); done = false; at = .56; note = ''; draw(); });
  box.append(task, svg, say, el('div', { class: 'row' }, back, on, go, keep, tub, next));
  draw();
});
