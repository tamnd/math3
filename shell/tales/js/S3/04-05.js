// The turning table: the child says if the rows will be other ones, and then the table clicks one to four times. No egg comes or goes.
Tales.start('turn-the-table', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  const rowsOf = (r, c) => vi ? `${r} hàng, mỗi hàng ${c} quả` : `${r} rows of ${c}`;
  const W = vi ? {
    title: 'Chiếc khay trên bàn xoay', trays: 'Lấy khay', clicks: 'Xoay', times: ['', 'Cạch một lần', 'Cạch hai lần', 'Cạch ba lần', 'Cạch bốn lần'], picks: ['Các hàng sẽ khác đi', 'Các hàng vẫn như cũ'],
    corner: ['ở góc trên bên trái', 'ở góc trên bên phải', 'ở góc dưới bên phải', 'ở góc dưới bên trái'],
    now: (r, c, q) => `Khay có ${rowsOf(r, c)}. Chấm đỏ ${W.corner[q]}. Cho bàn kêu cạch mấy lần?`, ask: (n, r, c) => `${W.times[n]}. Bây giờ là ${rowsOf(r, c)}. Xoay xong thì các hàng sẽ thế nào?`,
    yes: 'Đúng như em nói.', no: 'Lần này khác với em nói.', changed: (r, c) => `Các hàng khác rồi: ${rowsOf(r, c)}.`, same: (r, c) => `Các hàng vẫn như cũ: ${rowsOf(r, c)}.`,
    dot: q => `Chấm đỏ ${W.corner[q]}.`, still: (r, c) => `Số trứng không đổi: ${c} × ${r} = ${r * c}.`, square: 'Khay này có bao nhiêu hàng thì mỗi hàng có bấy nhiêu quả.',
  } : {
    title: 'The tray on the turning table', trays: 'Take a tray', clicks: 'Turn it', times: ['', 'One click', 'Two clicks', 'Three clicks', 'Four clicks'], picks: ['The rows will be other ones', 'The rows will be as before'],
    corner: ['at the top left', 'at the top right', 'at the bottom right', 'at the bottom left'],
    now: (r, c, q) => `The tray has ${rowsOf(r, c)}. The red dot is ${W.corner[q]}. How often shall the table click?`, ask: (n, r, c) => `${W.times[n]}. Now there are ${rowsOf(r, c)}. Will the rows be other ones after that?`,
    yes: 'It is as you said.', no: 'This time it is not as you said.', changed: (r, c) => `The rows are other ones: ${rowsOf(r, c)}.`, same: (r, c) => `The rows are as before: ${rowsOf(r, c)}.`,
    dot: q => `The red dot is ${W.corner[q]}.`, still: (r, c) => `The number of eggs has stayed: ${r} × ${c} = ${r * c}.`, square: 'This tray has as many rows as eggs in a row.',
  };
  const TRAYS = [[4, 6], [2, 9], [5, 5]], NEST = 36, MID = 205, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let size = TRAYS[0], turns = 0, clicks = 0, timer = 0;
  const svg = el('svg', { viewBox: '0 0 410 410', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const now = () => turns % 2 ? [size[1], size[0]] : size;
  const around = ([r, c]) => [c * NEST + 24, r * NEST + 24];

  let board, mark;
  const build = () => {                                       // the table, and a tray that lies on it
    const [r, c] = size, [w, h] = around(size);
    board = el('g');
    board.append(el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, fill: '#e9c890', stroke: '#6b4a2b', 'stroke-width': 2.5 }));
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
      const x = (j - (c - 1) / 2) * NEST, y = (i - (r - 1) / 2) * NEST;
      board.append(el('circle', { cx: x, cy: y, r: 15.5, fill: '#a5713f', stroke: '#6b4a2b', 'stroke-width': 1.5 }), el('ellipse', { cx: x, cy: y, rx: 9, ry: 11.5, fill: '#fdf3de', stroke: '#8a6238', 'stroke-width': 1.3 }));
    }
    board.append(el('circle', { cx: -w / 2 + 10, cy: -h / 2 + 10, r: 7, fill: '#d8342a', stroke: '#fff', 'stroke-width': 1.5 }));
    mark = el('rect', { rx: 17, fill: 'none', stroke: '#c03d0a', 'stroke-width': 4 });
    svg.replaceChildren(el('circle', { cx: MID, cy: MID, r: 200, fill: '#7f5a36', stroke: '#2b2b2b', 'stroke-width': 2.5 }), el('circle', { cx: MID, cy: MID, r: 187, fill: '#b9895a', stroke: '#6b4a2b', 'stroke-width': 1.8 }), board, mark);
    board.style.transform = `translate(${MID}px, ${MID}px) rotate(0deg)`;
  };
  const frame = () => {                                       // the line round the row that lies at the top now
    const [r, c] = now();
    Object.entries({ x: MID - c * NEST / 2 - 1, y: MID - r * NEST / 2 - 1, width: c * NEST + 2, height: NEST + 2 }).forEach(([k, v]) => mark.setAttribute(k, v));
    mark.style.display = '';
  };
  const button = (words, f) => el('button', { type: 'button', onclick: f }, words);
  const row = (words, ...buttons) => el('div', { class: 'row', role: 'group', ...(words ? { 'aria-label': words } : {}) }, ...(words ? [el('span', {}, words)] : []), ...buttons);
  const trays = row(W.trays, ...TRAYS.map(([r, c]) => button(rowsOf(r, c), () => take([r, c]))));
  const moves = row(W.clicks, ...[1, 2, 3, 4].map(n => button(W.times[n], () => ask(n))));
  const picks = row('', ...W.picks.map((words, i) => button(words, () => turn(i === 0))));
  const show = (words, first) => {
    say.textContent = words; svg.setAttribute('aria-label', `${W.title}: ${rowsOf(...now())}. ${W.dot(turns % 4)}`);
    moves.style.display = clicks ? 'none' : ''; picks.style.display = clicks ? '' : 'none';
    if (first) first.focus({ preventScroll: true });
  };
  const take = tray => { clearTimeout(timer); size = tray; turns = 0; clicks = 0; build(); frame(); show(W.now(...now(), 0)); };
  const ask = n => { clicks = n; show(W.ask(n, ...now()), picks.firstChild); };
  const turn = other => {
    const n = clicks, before = now()[0], time = calm ? 0 : .55 * n;
    turns += n; clicks = 0;
    const changed = now()[0] !== before;
    mark.style.display = 'none'; clearTimeout(timer);
    board.style.transition = time ? `transform ${time}s ease-in-out` : 'none';
    board.style.transform = `translate(${MID}px, ${MID}px) rotate(${90 * turns}deg)`;
    timer = setTimeout(frame, time * 1000);
    show([other === changed ? W.yes : W.no, (changed ? W.changed : W.same)(...now()), size[0] === size[1] ? W.square : '', W.dot(turns % 4), W.still(...now())].filter(Boolean).join(' '), moves.querySelectorAll('button')[n - 1]);
  };
  box.append(svg, say, moves, picks, trays);
  take(TRAYS[0]);
});
