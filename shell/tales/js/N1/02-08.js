Tales.start('kitchen-bet', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2f6da8', RED = '#c2410c', BAND = '#f3d9b8';
  // gap(n) is the distance of lamp n from the place; best is the earliest day that wins, 0 if there is none
  const ROWS = [
    { name: '20 + 20/n', place: 20, at: n => 20 + 20 / n, gap: n => 20 / n, best: [3, 21, 201] },
    { name: '14 + 12·(−1)ⁿ/n', place: 14, at: n => 14 + (n % 2 ? -12 : 12) / n, gap: n => 12 / n, best: [2, 13, 121] },
    { name: '12, 28, 12, 28, ...', place: 20, at: n => n % 2 ? 12 : 28, gap: () => 8, best: [1, 0, 0] }];
  const NEAR = [10, 1, 0.1], MOST = 9999, SHOW = 16;
  let row = 0, near = 1, day = 10, open = false, plates = 0;
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Một dải quanh mốc, và mười sáu ngọn đèn kể từ ngày bạn chọn.' : 'A band around the place, and sixteen lamps from your day on.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w });
  const text = (x, y, s, c = INK, size = 16, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, s);
  const rows = ROWS.map((r, k) => button(r.name, () => { row = k; open = false; }));
  const nears = NEAR.map((e, k) => button((vi ? 'gần hơn ' : 'nearer than ') + num(e, e < 1 ? 1 : 0) + ' m', () => { near = k; open = false; }));
  const days = [-100, -10, -1, 1, 10, 100].map(d => button((d < 0 ? '−' : '+') + Math.abs(d), () => { day = Math.min(MOST, Math.max(1, day + d)); open = false; }));
  const bet = button(vi ? 'Cược' : 'Bet', () => { if (!open && !wins()) plates++; open = true; });
  const wins = () => ROWS[row].best[near] > 0 && day >= ROWS[row].best[near];
  function draw() {
    const r = ROWS[row], e = NEAR[near], X = k => 118 + 32 * k, Y = v => 160 - 58 * v / e, kids = [], d = e < 1 ? 1 : 0;
    kids.push(el('rect', { x: 96, y: Y(e), width: 524, height: Y(-e) - Y(e), fill: BAND }), line(96, Y(0), 620, Y(0), RED, 2.5));
    [[1, r.place + e], [0, r.place], [-1, r.place - e]].forEach(([k, v]) => kids.push(text(86, Y(k * e) + 6, num(v, d), INK, 16, 'end')));
    kids.push(text(86, 28, vi ? 'mét' : 'metres', INK, 16, 'end'), line(96, 300, 620, 300, INK, 1.5));
    for (let k = 0; k < SHOW; k++) {
      const n = day + k, v = r.at(n) - r.place, bad = r.gap(n) >= e - 1e-9;
      if (k % 5 === 0) kids.push(text(X(k), 322, String(n)));
      if (!open) { if (k % 3 === 1) kids.push(text(X(k), 168, '?', INK, 24)); continue; }
      if (Math.abs(v) > 2 * e) {                                      // too far for the picture: an arrow at the edge
        const s = v > 0 ? -1 : 1, y = 160 + s * 122;
        kids.push(el('polygon', { points: `${X(k)},${y + 12 * s} ${X(k) - 8},${y - 4 * s} ${X(k) + 8},${y - 4 * s}`, fill: RED }));
      } else kids.push(el('circle', { cx: X(k), cy: Y(v), r: 8, fill: bad ? RED : BLUE, stroke: '#fff', 'stroke-width': 1.5 }));
    }
    kids.push(text(358, 344, vi ? 'ngày' : 'day'));
    svg.replaceChildren(...kids);
    rows.forEach((b, k) => b.setAttribute('aria-pressed', String(k === row)));
    nears.forEach((b, k) => b.setAttribute('aria-pressed', String(k === near)));
    const want = num(e, d), far = num(r.gap(day), r.gap(day) < 1 ? 4 : 2), best = r.best[near], washed = vi ? ` Số đĩa phải rửa: ${plates}.` : ` Plates to wash: ${plates}.`;
    if (!open) {
      say.textContent = vi ? `Ngày của bạn: ${day}. Từ ngày ấy trở đi, có phải đèn nào cũng cách mốc ${r.place} chưa tới ${want} m không?` : `Your day is ${day}. Is each lamp from that day on nearer to ${r.place} than ${want} m?`;
    } else if (wins()) {
      const reason = row === 2 ? (vi ? ' Đèn nào cũng cách mốc 8 m. Hãy thử một khoảng cách khác.' : ' Each lamp is 8 m away. Now try another distance.') : day === best ? (vi ? ' Đó là ngày sớm nhất thắng được.' : ' It is the earliest day that wins.') : (vi ? ' Có ngày sớm hơn cũng thắng.' : ' An earlier day wins too.');
      say.textContent = (vi ? `Bạn thắng. Đèn ${day} cách mốc ${far} m, và về sau không đèn nào xa hơn.` : `You win. Lamp ${day} is ${far} m away, and no later lamp is farther.`) + reason + washed;
    } else {
      const never = best ? '' : (vi ? ' Với dãy đèn này và khoảng cách này thì ngày nào cũng thua.' : ' For this row and this distance each day loses.');
      say.textContent = (vi ? `Trang sách thắng. Đèn ${day} cách mốc ${far} m, chưa gần hơn ${want} m.` : `The page wins. Lamp ${day} is ${far} m away, and that is not nearer than ${want} m.`) + never + washed;
    }
  }
  box.append(svg, say, el('div', { class: 'row' }, ...rows), el('div', { class: 'row' }, ...nears), el('div', { class: 'row' }, el('span', {}, vi ? 'ngày' : 'day'), ...days), el('div', { class: 'row' }, bet)); draw();
});
