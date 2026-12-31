// Two plays: lamps whose arms reach further than the next step, and the floor with one square missing.
Tales.start('lamp-arms', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', ORANGE = '#d9730d', GREY = '#8a8a8a', LIGHT = '#f2c14e', N = 20;
  let reach = 3, match = new Set([0, 4, 8]);
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Hai mươi ngọn đèn trên cầu thang, mỗi ngọn một cánh tay.' : 'Twenty lamps on a staircase, each with an arm.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = i => 25 + 31 * i, Y = i => 262 - 8 * i;
  const burns = i => match.has(i) || (i >= reach && burns(i - reach));
  function draw() {
    let d = 'M9 292';
    for (let i = 0; i < N; i++) d += `L${9 + 31 * i} ${Y(i)}h31`;
    const kids = [el('path', { d: d + 'V292z', fill: '#f5f1e8', stroke: INK, 'stroke-width': 1.6 })];
    for (let i = 0; i + reach < N; i++) {
      const a = X(i) + 5, c = X(i + reach) - 3, top = Y(i + reach) - 44;
      kids.push(el('path', { d: `M${a} ${Y(i) - 38}Q${(a + c) / 2} ${top - 24} ${c} ${top}`, fill: 'none', stroke: burns(i) ? ORANGE : GREY, 'stroke-width': 1.6 }));
    }
    for (let i = 0; i < N; i++) {
      const x = X(i), y = Y(i), on = burns(i), kit = [];
      if (on) kit.push(el('circle', { cx: x, cy: y - 29, r: 14, fill: LIGHT, opacity: 0.45 }));
      kit.push(
        el('line', { x1: x, x2: x, y1: y, y2: y - 21, stroke: INK, 'stroke-width': 2.4 }),
        el('rect', { x: x - 6, y: y - 37, width: 12, height: 16, rx: 2, fill: on ? LIGHT : '#d5d5d5', stroke: INK, 'stroke-width': 1.5 }),
        el('polygon', { points: `${x - 8},${y - 37} ${x + 8},${y - 37} ${x},${y - 45}`, fill: INK }),
        el('text', { x, y: y + 17, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': match.has(i) ? 700 : 400, fill: INK }, String(i)));
      if (match.has(i)) kit.push(Tales.arrow(x, y - 78, x, y - 50, ORANGE, 3));
      kit.push(el('rect', { x: x - 15, y: y - 60, width: 30, height: 80, fill: '#fff', opacity: 0 }));
      kids.push(el('g', { onclick: () => flip(i), style: 'cursor:pointer' }, ...kit));
    }
    svg.replaceChildren(...kids);
  }
  function tell() {
    const list = [...match].sort((a, b) => a - b), dark = [];
    // the first match on each trail; a trail without a match stays dark for ever
    const first = Array.from({ length: reach }, (_, r) => list.find(m => m % reach === r)), never = first.filter(m => m === undefined).length;
    const from = Math.max(0, ...first.map(m => (m === undefined ? 0 : m - reach + 1)));
    for (let i = 0; i < from; i++) if (!burns(i)) dark.push(i);
    let s = vi ? `Cánh tay vươn xa ${reach} bậc. Số que diêm: ${list.length}. ` : `The arms reach ${reach} ${reach === 1 ? 'step' : 'steps'}. Matches: ${list.length}. `;
    if (!list.length) s += vi ? 'Mọi ngọn đèn đều tối.' : 'All lamps are dark.';
    else if (never) s += vi ? 'Có những ngọn đèn mãi mãi tối, dù cầu thang cao đến đâu.' : 'Some lamps stay dark for ever, however high the staircase is.';
    else if (dark.length) s += vi ? `Các đèn còn tối: ${dark.join(', ')}. Từ đèn số ${from} trở đi, đèn nào cũng cháy.` : `Still dark: ${dark.join(', ')}. From lamp ${from} on all lamps burn.`;
    else s += vi ? 'Đèn nào cũng cháy, dù cầu thang cao đến đâu. ' + (list.length > reach ? 'Bớt que diêm đi có được không?' : 'Có cách nào ít diêm hơn không?') : 'All lamps burn, however high the staircase is. ' + (list.length > reach ? 'Can you save a match?' : 'Is there a way with fewer?');
    say.textContent = s;
  }
  const lamps = Array.from({ length: 10 }, (_, i) => el('button', { type: 'button', 'aria-label': vi ? `Thắp hoặc bỏ que diêm ở đèn số ${i}` : `Put a match at lamp ${i} or take it away`, onclick: () => flip(i) }, String(i)));
  const show = () => { lamps.forEach((b, i) => b.setAttribute('aria-pressed', match.has(i))); draw(); tell(); };
  const flip = i => { if (!match.delete(i)) match.add(i); show(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const arms = k => () => { reach = Math.max(1, Math.min(5, reach + k)); show(); };
  box.append(svg, say,
    el('p', {}, vi ? 'Đặt hoặc bỏ một que diêm: bấm vào ngọn đèn, hoặc bấm số của đèn.' : 'Put a match or take it away: press the lamp or its number.'),
    el('div', { class: 'row' }, ...lamps),
    el('div', { class: 'row' },
      button(vi ? 'Cánh tay ngắn hơn' : 'Shorter arms', vi ? 'Cánh tay ngắn đi một bậc' : 'Arms shorter by one step', arms(-1)),
      button(vi ? 'Cánh tay dài hơn' : 'Longer arms', vi ? 'Cánh tay dài thêm một bậc' : 'Arms longer by one step', arms(1)),
      button(vi ? 'Bỏ hết diêm' : 'No matches', vi ? 'Bỏ hết que diêm' : 'Take all matches away', () => { match.clear(); show(); })));
  show();
});

Tales.start('missing-tile', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', U = 36, X0 = 176, Y0 = 21;
  const NAME = vi ? ['trên trái', 'trên phải', 'dưới trái', 'dưới phải'] : ['upper left', 'upper right', 'lower left', 'lower right'];
  let hole = [5, 2], left = -1, stage = 0;               // left: the quarter which the first tile leaves out
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Cái sàn tám nhân tám ô có một cột đèn.' : 'A floor of eight by eight squares with a lamp post.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const home = () => (hole[0] > 3 ? 1 : 0) + (hole[1] > 3 ? 2 : 0);
  // the tiles for a floor of 2h by 2h squares with its corner at (x, y): [depth, three squares]
  function lay(h, x, y, free, depth) {
    const mid = [], rest = [];
    for (let q = 0; q < 4; q++) {
      const dx = q % 2, dy = q >> 1, a = x + dx * h, b = y + dy * h, inside = free[0] >= a && free[0] < a + h && free[1] >= b && free[1] < b + h;
      const near = [x + h - 1 + dx, y + h - 1 + dy];
      if (!inside) mid.push(near);
      if (h > 1) rest.push(...lay(h / 2, a, b, inside ? free : near, depth + 1));
    }
    return [[depth, mid], ...rest];
  }
  const outline = p => {                                  // the six corners of an L-tile
    const a = Math.min(...p.map(q => q[0])), b = Math.min(...p.map(q => q[1])), has = (i, j) => p.some(q => q[0] === a + i && q[1] === b + j), g = 0.05;
    const i = [0, 1].find(k => !(has(k, 0) && has(k, 1))), j = has(i, 0) ? 1 : 0, far = i ? 2 - g : g, low = j ? 2 - g : g, off = i ? g : 2 - g, top = j ? g : 2 - g, mx = i ? 1 - g : 1 + g, my = j ? 1 - g : 1 + g;
    return [[off, top], [far, top], [far, my], [mx, my], [mx, low], [off, low]].map(([x, y]) => `${X0 + (a + x) * U},${Y0 + (b + y) * U}`).join(' ');
  };
  const cut = (x1, y1, x2, y2) => el('line', { x1, y1, x2, y2, stroke: INK, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' });
  function draw() {
    const kids = [];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) kids.push(el('rect', { x: X0 + i * U, y: Y0 + j * U, width: U, height: U, fill: '#f5f1e8', stroke: '#c9bd98', 'stroke-width': 1, onclick: () => move(i, j) }));
    if (left < 0) {
      for (const i of [3, 4]) for (const j of [3, 4]) if (i !== hole[0] || j !== hole[1]) kids.push(el('text', { x: X0 + (i + 0.5) * U, y: Y0 + (j + 0.5) * U + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: ORANGE, 'pointer-events': 'none' }, '?'));
    } else {
      const first = [0, 1, 2, 3].filter(q => q !== left).map(q => [3 + q % 2, 3 + (q >> 1)]);
      const tiles = left === home() ? lay(4, 0, 0, hole, 1).filter(t => t[0] <= stage) : [[1, first]];
      for (const [depth, p] of tiles) kids.push(el('polygon', { points: outline(p), fill: [ORANGE, BLUE, '#bfd3e6'][depth - 1], stroke: INK, 'stroke-width': 1.3 }));
    }
    kids.push(
      el('circle', { cx: X0 + (hole[0] + 0.5) * U, cy: Y0 + (hole[1] + 0.5) * U, r: 13, fill: '#f2c14e' }),
      el('circle', { cx: X0 + (hole[0] + 0.5) * U, cy: Y0 + (hole[1] + 0.5) * U, r: 6, fill: INK }),
      cut(X0 + 4 * U, Y0 - 10, X0 + 4 * U, Y0 + 8 * U + 10), cut(X0 - 10, Y0 + 4 * U, X0 + 8 * U + 10, Y0 + 4 * U),
      el('rect', { x: X0, y: Y0, width: 8 * U, height: 8 * U, fill: 'none', stroke: INK, 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const post = vi ? `Cột đèn ở cột ${hole[0] + 1}, hàng ${hole[1] + 1}. ` : `The post stands in column ${hole[0] + 1}, row ${hole[1] + 1}. `;
    if (left < 0) say.textContent = post + (vi ? 'Viên gạch đầu tiên phải chừa phần nào?' : 'Which quarter must the first tile leave out?');
    else if (left !== home()) say.textContent = post + (vi ? `Chưa được. Phần ${NAME[left]} còn nguyên 16 ô, phần có cột đèn chỉ còn 14 ô. Hãy chia chúng cho 3.` : `This does not work. The quarter ${NAME[left]} keeps all its 16 squares, and the quarter with the post has only 14. Divide them by 3.`);
    else say.textContent = post + (vi ? ['Một viên đã nằm. Phần nào cũng còn 15 ô phải phủ.', 'Thêm bốn viên, mỗi phần một viên. Tất cả là 5 viên.', 'Thêm mười sáu viên cuối. Tất cả là 21 viên, và sàn đã kín.'][stage - 1] : ['One tile lies. In each quarter 15 squares are left to cover.', 'Four more, one in each quarter. That makes 5 tiles.', 'And the last sixteen. That makes 21 tiles, and the floor is covered.'][stage - 1]);
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const next = button(vi ? 'Lát tiếp' : 'Next tiles', vi ? 'Đặt những viên gạch tiếp theo' : 'Lay the next tiles', () => { if (stage < 3) stage++; show(); });
  const show = () => { next.disabled = left < 0 || left !== home() || stage === 3; draw(); tell(); };
  const move = (i, j) => { hole = [Math.max(0, Math.min(7, i)), Math.max(0, Math.min(7, j))]; left = -1; stage = 0; show(); };
  const by = (dx, dy) => () => move(hole[0] + dx, hole[1] + dy);
  box.append(svg, say,
    el('p', {}, vi ? 'Viên gạch đầu tiên chừa phần:' : 'The first tile leaves out the quarter:'),
    el('div', { class: 'row' }, ...NAME.map((name, q) => button(name, vi ? `Chừa phần ${name}` : `Leave out the quarter ${name}`, () => { left = q; stage = 1; show(); })), next),
    el('p', {}, vi ? 'Dời cột đèn (hoặc bấm vào một ô):' : 'Move the post (or press a square):'),
    el('div', { class: 'row' },
      button('←', vi ? 'Dời cột đèn sang trái' : 'Move the post to the left', by(-1, 0)),
      button('→', vi ? 'Dời cột đèn sang phải' : 'Move the post to the right', by(1, 0)),
      button('↑', vi ? 'Dời cột đèn lên' : 'Move the post up', by(0, -1)),
      button('↓', vi ? 'Dời cột đèn xuống' : 'Move the post down', by(0, 1))));
  show();
});
