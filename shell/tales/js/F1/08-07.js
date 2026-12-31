Tales.start('two-jugs', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1d6fb8', ORANGE = '#d9730d', WATER = '#9cc3e6', WOOD = '#8a6b45', FULL = 60, GOAL = 1;
  const PAIRS = [[4, 7], [6, 10], [9, 14]];
  let pair = 0, litres = 0, steps = 0, seen = new Set([0]), note = '';
  const made = new Map();   // pair -> the fewest steps with which it made one litre
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Hai chiếc bình, ở giữa là một cái chậu. Bên dưới là trục số từ 0 đến 60, có chấm ở những lượng nước đã gặp.' : 'Two jugs with a tub between them. Below is a line from 0 to 60 with a dot at each amount that has been in the tub.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  const text = (x, y, s, size = 18, c = INK, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const X = n => 32 + n * 9.6, FLOOR = 262;
  const jug = (x, n) => {   // the same shape as in 8.5: belly, neck, lip and handle
    const h = 40 + n * 7, w = 70, at = (u, v) => `${x + (u - .5) * w} ${FLOOR - v * h}`;
    const handle = `M${at(.8, .92)}C${at(1.3, 1)} ${at(1.35, .5)} ${at(.95, .36)}`;
    const body = `M${at(.2, 0)}C${at(-.12, .2)} ${at(-.08, .6)} ${at(.26, .74)}L${at(.24, .92)}L${at(.06, 1.04)}L${at(.8, 1.04)}L${at(.76, .74)}C${at(1.08, .6)} ${at(1.12, .2)} ${at(.8, 0)}Z`;
    return [el('path', { d: handle, fill: 'none', stroke: INK, 'stroke-width': 5 }), el('path', { d: body, fill: '#e9dcc6', stroke: INK, 'stroke-width': 3 }), text(x, FLOOR - h * .3 + 8, String(n), 26)];
  };
  function reset(p = pair) { pair = p; litres = 0; steps = 0; seen = new Set([0]); note = ''; draw(); }
  function move(change) {
    const next = litres + change;
    if (next < 0 || next > FULL) note = next < 0 ? (vi ? 'Chậu không đủ nước để múc đầy bình ấy. ' : 'There is not enough water in the tub to fill that jug. ') : (vi ? 'Đổ nữa thì chậu tràn. ' : 'The tub would run over. ');
    else {
      litres = next; steps++; seen.add(litres); note = '';
      if (litres === GOAL && !(made.get(pair) <= steps)) made.set(pair, steps);
    }
    draw();
  }
  const picks = PAIRS.map((p, i) => el('button', { type: 'button', onclick: () => reset(i) }, vi ? `Bình ${p[0]} và ${p[1]}` : `Jugs ${p[0]} and ${p[1]}`));
  const moves = [[0, 1], [0, -1], [1, 1], [1, -1]].map(([k, sign]) => el('button', { type: 'button', onclick: () => move(sign * PAIRS[pair][k]) }));
  const empty = el('button', { type: 'button', onclick: () => reset() }, vi ? 'Đổ hết, làm lại' : 'Empty the tub');
  function draw() {
    const [a, b] = PAIRS[pair], kids = [], h = litres * 3.4;
    kids.push(line(20, FLOOR + 3, 620, FLOOR + 3, '#8d8a86', 2), ...jug(90, a), ...jug(540, b));
    kids.push(el('rect', { x: 208, y: FLOOR - h, width: 224, height: h, fill: WATER }), el('path', { d: `M205 ${FLOOR - 212}V${FLOOR}H435V${FLOOR - 212}`, fill: 'none', stroke: WOOD, 'stroke-width': 7 }));
    kids.push(text(320, 130, String(litres), 54, litres === GOAL ? ORANGE : INK), text(320, 162, vi ? 'lít' : litres === 1 ? 'litre' : 'litres', 20));
    kids.push(line(X(0), 300, X(FULL), 300, INK, 2));
    for (let n = 0; n <= FULL; n++) kids.push(line(X(n), 300, X(n), n % 10 ? 305 : 311, INK, n % 10 ? 1 : 2));
    for (let n = 0; n <= FULL; n += 10) kids.push(text(X(n), 334, String(n), 17));
    for (const n of seen) kids.push(el('circle', { cx: X(n), cy: 300, r: n === litres ? 7 : 4.5, fill: n === GOAL ? ORANGE : BLUE }));
    svg.replaceChildren(...kids);
    picks.forEach((e, i) => e.setAttribute('aria-pressed', String(i === pair)));
    moves.forEach((e, i) => { const n = i < 2 ? a : b; e.textContent = i % 2 ? (vi ? `Múc ra ${n}` : `Take out ${n}`) : (vi ? `Đổ vào ${n}` : `Pour in ${n}`); });
    const list = [...seen].sort((x, y) => x - y).join(', ');
    let words = note + (vi ? `Trong chậu có ${litres} lít, sau ${steps} bước. ` : `There ${litres === 1 ? 'is 1 litre' : `are ${litres} litres`} in the tub after ${steps} step${steps === 1 ? '' : 's'}. `);
    if (litres === GOAL) words += vi ? `Đúng một lít! Ít bước nhất của bạn với cặp này là ${made.get(pair)}. ` : `Exactly one litre! Your fewest steps with this pair: ${made.get(pair)}. `;
    else if (steps >= 3) words += vi ? `Đã gặp các lượng: ${list}. ` : `Amounts so far: ${list}. `;
    if (litres !== GOAL && !made.has(pair) && steps >= 12) words += vi ? 'Chưa có một lít nào. Bạn cần thêm kiên nhẫn, hay cần một lý do?' : 'No single litre yet. Do you need more patience, or a reason?';
    say.textContent = words;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, ...moves), el('div', { class: 'row' }, empty)); draw();
});
