Tales.start('promise-days', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#b4432f', GREEN = '#3f8f5b', BLUE = '#1f4fd8';
  // a sign is broken on a day with (rain, water) as follows
  const signs = [
    [(r, w) => r && !w, 'If it rains, the left road is flooded.', 'Nếu trời mưa thì con đường bên trái ngập nước.'],
    [(r, w) => w && !r, 'If the left road is flooded, it rains.', 'Nếu con đường bên trái ngập nước thì trời mưa.'],
    [(r, w) => r !== w, 'The left road is flooded if and only if it rains.', 'Con đường bên trái ngập nước khi và chỉ khi trời mưa.'],
    [(r, w) => w && !r, 'The left road is flooded only if it rains.', 'Con đường bên trái chỉ ngập nước nếu trời mưa.']];
  let sign = 0, days = [], mark = [], done = false;
  const cloud = () => el('g', { fill: '#8b95a3' }, el('circle', { cx: 30, cy: 34, r: 8 }), el('circle', { cx: 41, cy: 29, r: 11 }), el('circle', { cx: 53, cy: 34, r: 8 }), el('rect', { x: 25, y: 33, width: 33, height: 9, rx: 4 }), el('path', { d: 'M33 47 l-4 9 M43 47 l-4 9 M53 47 l-4 9', stroke: BLUE, 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
  const sun = () => el('g', {}, el('circle', { cx: 41, cy: 38, r: 10, fill: '#ffd34d', stroke: '#e0a21c' }), ...Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return el('line', { x1: 41 + 14 * c, y1: 38 + 14 * s, x2: 41 + 18 * c, y2: 38 + 18 * s, stroke: '#f0b429', 'stroke-width': 2.4 }); }));
  const road = (w) => el('g', {}, el('path', { d: 'M12 112 C28 98 36 94 37 72 H45 C46 94 56 98 70 112 Z', fill: '#d2c096', stroke: '#8a7650' }), ...(w ? [el('path', { d: 'M7 98 q9 -5 17 0 t17 0 t17 0 t17 0 V114 H7 Z', fill: '#8fb4bf', stroke: '#6f98a6' }), el('path', { d: 'M20 107 q5 -3 10 0 t10 0 M48 108 q5 -3 10 0 t10 0', fill: 'none', stroke: '#e4f0f2', 'stroke-width': 1.8 })] : []));
  const board = el('p', { class: 'say' }), grid = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  board.style.cssText = 'font-weight:bold;background:#e8dcc0;color:#3b3a36;border:2px solid #3b3a36;border-radius:4px;padding:.5em .7em;text-align:center';
  const check = el('button', { type: 'button', onclick: () => { done = true; draw(); } }, vi ? 'Hỏi bác Dovenn' : 'Ask Dovenn');
  const again = el('button', { type: 'button', onclick: week }, vi ? 'Tuần khác' : 'Another week');
  const other = el('button', { type: 'button', onclick: () => { sign = (sign + 1) % signs.length; done = false; mark = mark.map(() => false); draw(); } }, vi ? 'Đổi biển, giữ tuần' : 'Another sign, same week');
  function week() { days = Array.from({ length: 7 }, () => [Math.random() < .5, Math.random() < .5]); mark = days.map(() => false); done = false; draw(); }
  function draw() {
    board.textContent = signs[sign][vi ? 2 : 1];
    const bad = days.map(([r, w]) => !!signs[sign][0](r, w)), wrong = bad.filter((b, i) => b !== mark[i]).length, n = bad.filter(Boolean).length;
    grid.replaceChildren(...days.map(([r, w], i) => {
      const frame = el('rect', { x: 2, y: 2, width: 78, height: 134, rx: 7, fill: '#fffdf7', stroke: mark[i] ? RED : INK, 'stroke-width': mark[i] ? 4 : 1.2 });
      const s = el('svg', { viewBox: '0 0 82 138' }, frame, el('text', { x: 9, y: 18, 'font-size': 13, fill: INK }, i + 1), r ? cloud() : sun(), road(w));
      if (mark[i]) s.append(el('path', { d: 'M60 8 l12 12 M72 8 l-12 12', stroke: RED, 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
      if (done) s.append(el('path', { d: bad[i] === mark[i] ? 'M32 125 l6 6 l12 -12' : 'M34 119 l12 12 M46 119 l-12 12', fill: 'none', stroke: bad[i] === mark[i] ? GREEN : RED, 'stroke-width': 3.6, 'stroke-linecap': 'round' }));
      s.style.width = '100%'; s.style.display = 'block';
      const label = vi ? `Ngày ${i + 1}: ${r ? 'mưa' : 'nắng'}, ${w ? 'đường ngập' : 'đường khô'}` : `Day ${i + 1}: ${r ? 'rain' : 'sun'}, ${w ? 'water on the road' : 'dry road'}`;
      const b = el('button', { type: 'button', 'aria-label': label, 'aria-pressed': mark[i], onclick: () => { mark[i] = !mark[i]; done = false; draw(); grid.children[i].focus(); } }, s);
      b.style.cssText = 'padding:2px;flex:1 1 74px;min-width:0;max-width:96px;background:none'; return b;
    }));
    if (!done) say.textContent = vi ? 'Hãy đánh dấu những ngày mà tấm biển đã thất hứa. Có thể chẳng có ngày nào.' : 'Mark the days on which the sign has broken its word. There may be none.';
    else if (wrong) say.textContent = vi ? `Có ${wrong} ngày chưa đúng. Với từng ngày, hãy hỏi: biển có nói gì về một ngày như thế không?` : `${wrong === 1 ? 'One day is' : `${wrong} days are`} not right yet. Ask for each day: does the sign say anything about a day like this one?`;
    else say.textContent = (vi ? (n ? `Đúng cả. Biển đã thất hứa ${n} lần. ` : 'Đúng cả. Tuần này biển giữ lời suốt bảy ngày. ') : (n ? `All right. The sign has broken its word ${n === 1 ? 'once' : `${n} times`}. ` : 'All right. This week the sign has kept its word for seven days. ')) + (vi ? 'Cũng tuần ấy, một tấm biển khác thì sao?' : 'And what would another sign say about the same week?');
  }
  box.append(board, grid, say, el('div', { class: 'row' }, check, other, again)); week();
});
