Tales.start('stair-game', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', ORANGE = '#c2410c', MINE = '#5a7d9a', N = 10, STAIR = 4;
  const TEXT = vi ? {
    label: 'Hàng bài của bạn và Juno. Cột càng cao thì số trên quân bài càng lớn.', you: 'bạn', juno: 'Juno', card: n => `Đặt quân ${n}`, mine: 'Ván mới, bạn đi trước', hers: 'Ván mới, Juno đi trước', empty: 'Hàng còn trống.',
    row: r => `Hàng bài: ${r}.`, laid: n => `Juno vừa đặt quân ${n}.`, long: (u, d) => `Cầu thang dài nhất: cao dần ${u} quân, thấp dần ${d} quân.`, turn: 'Đến lượt bạn.',
    lost: (s, up) => `Bạn vừa làm xong cầu thang ${s}, ${up ? 'cao dần' : 'thấp dần'}. Juno thắng và được một mẩu bánh.`, won: (s, up) => `Juno vừa làm xong cầu thang ${s}, ${up ? 'cao dần' : 'thấp dần'}. Bạn thắng!`,
  } : {
    label: 'The row of cards of you and Juno. The taller a column, the larger the number on the card.', you: 'you', juno: 'Juno', card: n => `Lay card ${n}`, mine: 'New game, you begin', hers: 'New game, Juno begins', empty: 'The row is empty.',
    row: r => `The row: ${r}.`, laid: n => `Juno laid the ${n}.`, long: (u, d) => `Longest stair: ${u} rising, ${d} falling.`, turn: 'It is your turn.',
    lost: (s, up) => `You have completed the stair ${s}, which ${up ? 'rises' : 'falls'}. Juno wins and gets a crumb.`, won: (s, up) => `Juno has completed the stair ${s}, which ${up ? 'rises' : 'falls'}. You win!`,
  };
  // free[k] is the pair (Up, Down) that the card k + 1 would get now, or null if it lies in the row
  let free, row, over, games = 0;
  const known = new Map();
  const lay = (state, k) => state.map((c, j) => !c || j === k ? null : j > k ? [Math.max(c[0], state[k][0] + 1), c[1]] : [c[0], Math.max(c[1], state[k][1] + 1)]);
  const safe = state => state.flatMap((c, k) => c && Math.max(...c) < STAIR ? [k] : []);
  function wins(state) {
    const key = state.map(c => c ? c.join('') : '-').join();
    if (!known.has(key)) known.set(key, safe(state).some(k => !wins(lay(state, k))));
    return known.get(key);
  }
  function choose() {
    const s = safe(free), good = s.filter(k => !wins(lay(free, k))), all = free.flatMap((c, k) => c ? [k] : []);
    // in a lost place she leaves as few winning answers as she can
    const answers = k => { const next = lay(free, k); return safe(next).filter(j => !wins(lay(next, j))).length; };
    if (good.length) return good[(games + row.length) % good.length];
    return s.length ? s.reduce((a, b) => answers(b) < answers(a) ? b : a) : all[0];
  }
  function put(k, who) {
    const [up, down] = free[k];
    row.push({ n: k + 1, up, down, who });
    free = lay(free, k);
    if (Math.max(up, down) >= STAIR) over = { who, rises: up >= STAIR, stair: back(row.length - 1, up >= STAIR) };
  }
  function back(i, rises) {
    const key = rises ? 'up' : 'down', out = [i];
    while (row[i][key] > 1) { let j = i - 1; while (row[j][key] !== row[i][key] - 1 || (row[j].n < row[i].n) !== rises) j--; out.unshift(i = j); }
    return out;
  }
  const svg = el('svg', { viewBox: '0 0 640 280', role: 'img', 'aria-label': TEXT.label }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, size = 16, w = 'normal') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': 'middle', 'font-weight': w }, String(s));
  const cards = Array.from({ length: N }, (_, k) => el('button', { type: 'button', 'aria-label': TEXT.card(k + 1), onclick: () => {
    if (over || !free[k]) return;
    put(k, 'you'); if (!over) put(choose(), 'juno');
    draw(); if (!over) cards.find((b, j) => j >= k && free[j])?.focus() ?? cards.find((b, j) => free[j])?.focus(); else mine.focus();
  } }, String(k + 1)));
  const mine = el('button', { type: 'button', onclick: () => begin(false) }, TEXT.mine), hers = el('button', { type: 'button', onclick: () => begin(true) }, TEXT.hers);
  function begin(juno) { free = Array.from({ length: N }, () => [1, 1]); row = []; over = null; games++; if (juno) put(choose(), 'juno'); draw(); }
  function draw() {
    const kids = [], X = k => 50 + 60 * k, top = n => 236 - 18 * n, base = 246;
    for (let k = 0; k < N; k++) kids.push(el('rect', { x: X(k) - 22, y: base - 4, width: 44, height: 4, fill: '#d8d0bc' }));
    row.forEach((c, k) => {
      const hot = over && over.stair.includes(k), me = c.who === 'you';
      kids.push(el('rect', { x: X(k) - 20, y: top(c.n), width: 40, height: base - top(c.n), rx: 4, fill: me ? MINE : '#fff', stroke: hot ? ORANGE : INK, 'stroke-width': hot ? 4 : 1.5 }),
        text(X(k), top(c.n) + 20, c.n, me ? '#fff' : INK, 18, 'bold'), text(X(k), 268, me ? TEXT.you : TEXT.juno, INK, 15));
    });
    if (over) kids.push(el('polyline', { points: over.stair.map(k => `${X(k)},${top(row[k].n) - 8}`).join(' '), fill: 'none', stroke: ORANGE, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    svg.replaceChildren(...kids);
    cards.forEach((b, k) => { b.disabled = !!over || !free[k]; b.style.opacity = free[k] ? 1 : .3; });
    const names = row.map(c => c.n).join(', '), last = row.at(-1), stair = over && over.stair.map(k => row[k].n).join(', ');
    say.textContent = !row.length ? `${TEXT.empty} ${TEXT.turn}` : over ? `${TEXT.row(names)} ${(over.who === 'you' ? TEXT.lost : TEXT.won)(stair, over.rises)}`
      : `${last.who === 'juno' ? TEXT.laid(last.n) + ' ' : ''}${TEXT.row(names)} ${TEXT.long(Math.max(...row.map(c => c.up)), Math.max(...row.map(c => c.down)))} ${TEXT.turn}`;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...cards), el('div', { class: 'row' }, mine, hers)); begin(false);
});

Tales.start('sleepy-lamp', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', ORANGE = '#c2410c', GOLD = '#c99a1e', CX = 320, CY = 192, R = 120;
  let step = 51, best = 0;
  const at = (r, d) => [CX + r * Math.sin(d * Math.PI / 180), CY - r * Math.cos(d * Math.PI / 180)];
  const svg = el('svg', { viewBox: '0 0 640 354', role: 'img', 'aria-label': vi ? 'Ngọn đèn ở giữa vòng tròn, cửa sổ phòng ngủ ở phía trên, và chín lần lóe.' : 'The lamp in the middle of a circle, the bedroom window at the top, and nine flashes.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (a, b, c, w, more = {}) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 16, a = 'middle', w = 'normal') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a, 'font-weight': w }, String(s));
  const name = vi ? 'Mỗi bước quay (độ)' : 'Step of the lamp (degrees)';
  const slider = el('input', { type: 'range', min: 0, max: 359, step: 1, value: step, 'aria-label': name, oninput: () => set(+slider.value) });
  const more = [-10, -1, 1, 10].map(d => el('button', { type: 'button', 'aria-label': vi ? `${d > 0 ? 'Thêm' : 'Bớt'} ${Math.abs(d)} độ` : `${Math.abs(d)} degrees ${d > 0 ? 'more' : 'less'}`, onclick: () => set((step + d + 360) % 360) }, `${d > 0 ? '+' : '−'}${Math.abs(d)}`));
  const deg = d => `${d} degree${d === 1 ? '' : 's'}`;
  function set(d) { step = d; slider.value = d; draw(); }
  function draw() {
    const flash = Array.from({ length: 9 }, (_, k) => (k + 1) * step % 360), far = flash.map(d => Math.min(d, 360 - d)), near = Math.min(...far), kids = [];
    best = Math.max(best, near);
    kids.push(el('circle', { cx: CX, cy: CY, r: R, fill: '#dfe9ee', stroke: INK, 'stroke-width': 1.5 }));
    // the part of the circle that must stay dark for 40 degrees
    const [ax, ay] = at(R, -40), [bx, by] = at(R, 40);
    kids.push(el('path', { d: `M${CX} ${CY}L${ax} ${ay}A${R} ${R} 0 0 1 ${bx} ${by}Z`, fill: '#8a8f9c', 'fill-opacity': .3, stroke: '#8a8f9c', 'stroke-dasharray': '5 4' }));
    flash.forEach((d, k) => { const hot = far[k] === near; kids.push(line([CX, CY], at(R - 6, d), hot ? ORANGE : GOLD, hot ? 5 : 3)); });
    // neighbours less than 7 degrees apart share one label; the round begins after a wider gap
    const order = flash.map((d, k) => [d, k + 1]).sort((p, q) => p[0] - q[0]), gap = i => i ? order[i][0] - order[i - 1][0] : order[0][0] + 360 - order[8][0], from = Math.max(0, order.findIndex((_, i) => gap(i) >= 7)), places = [];
    for (let i = 0; i < 9; i++) { const j = (from + i) % 9, g = gap(j), last = places.at(-1); if (last && g < 7) { last.who.push(order[j][1]); last.width += g; } else places.push({ d: order[j][0], width: 0, who: [order[j][1]] }); }
    for (const p of places) {
      const d = (p.d + p.width / 2) % 360, [x, y] = at(R + 17, d), a = d > 15 && d < 165 ? 'start' : d > 195 && d < 345 ? 'end' : 'middle';
      kids.push(text(x + (a === 'start' ? -6 : a === 'end' ? 6 : 0), y + 6, p.who.sort((i, j) => i - j).join(', '), INK, 16, a, 'bold'));
    }
    kids.push(el('circle', { cx: CX, cy: CY, r: 12, fill: '#f6d873', stroke: INK, 'stroke-width': 1.5 }), el('rect', { x: CX - 14, y: 8, width: 28, height: 28, rx: 2, fill: '#f6d873', stroke: INK, 'stroke-width': 1.5 }), line([CX, 8], [CX, 36], INK, 1.2), line([CX - 14, 22], [CX + 14, 22], INK, 1.2),
      text(CX + 24, 26, vi ? 'cửa sổ' : 'window', INK, 16, 'start'), text(20, 344, vi ? 'vùng xám: gần cửa sổ dưới 40 độ' : 'grey: less than 40 degrees from the window', INK, 15, 'start'));
    svg.replaceChildren(...kids);
    const who = far.flatMap((d, k) => d === near ? [k + 1] : []).join(', ');
    say.textContent = vi ? `Mỗi bước ${step} độ. Gần cửa sổ nhất: lần lóe ${who}, cách ${near} độ. Xa nhất bạn giữ được đến giờ: ${best} độ.`
      : `Step: ${deg(step)}. Nearest to the window: flash ${who}, ${deg(near)} away. The best you have found so far: ${deg(best)}.`;
  }
  box.append(svg, say, el('div', { class: 'row' }, el('label', {}, `${name} `, slider)), el('div', { class: 'row' }, ...more)); draw();
});
