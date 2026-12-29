Tales.start('pipes-in-fog', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c';
  const NAME = vi ? ['Đảo Cối Xay', 'Đảo Dê', 'Đảo Pháo Đài', 'Đảo Bưu Điện'] : ['Mill Island', 'Goat Island', 'Fort Island', 'Post Island'];
  const SHORT = vi ? ['Cối Xay', 'Dê', 'Pháo Đài', 'Bưu Điện'] : ['Mill', 'Goat', 'Fort', 'Post'];
  const AT = [[320, 352], [130, 238], [510, 238], [320, 132]], PIPES = [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3]];
  const PAINT = ['#e8c44c', '#7fb77a', '#a78bd0', '#e09a7a'];
  let whole = [], u = [], paint = [], hours = 0, waits = 0, poured = false, open = false, last = '';
  const pieces = (n, links) => {
    const who = [0, 1, 2, 3];
    for (let k = 0; k < 4; k++) links.forEach(([i, j]) => { who[i] = who[j] = Math.min(who[i], who[j]); });
    return who;
  };
  const same = (a, b) => PIPES.concat([[1, 2]]).every(([i, j]) => (a[i] === a[j]) === (b[i] === b[j]));
  function fresh() {
    let key;
    do { whole = PIPES.filter(() => Math.random() < 0.45); key = pieces(4, whole).join(''); } while (key === last || key === '0000');
    last = key; u = [20, 20, 20, 20]; paint = [0, 1, 2, 3]; hours = waits = 0; poured = open = false;
  }
  function hour() {
    const d = [0, 0, 0, 0];
    whole.forEach(([i, j]) => { const f = (u[i] - u[j]) / 10; d[i] -= f; d[j] += f; });
    u = u.map((x, i) => x + d[i]); hours++;
  }
  const calm = () => whole.every(([i, j]) => Math.abs(u[i] - u[j]) < 0.02);
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Bốn hòn đảo có bể nước và cờ, sương mù che các cây cầu ở giữa.' : 'Four islands with water tanks and flags. Fog hides the bridges between them.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function show(note) {
    const kids = [el('rect', { width: 640, height: 420, fill: '#8fb6c6' })];
    PIPES.forEach(p => {
      const [[x1, y1], [x2, y2]] = p.map(i => AT[i]), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      if (!open) kids.push(el('ellipse', { cx: mx, cy: my, rx: 88, ry: 42, fill: '#eef1f0', opacity: 0.85 }));
      else if (whole.includes(p)) kids.push(el('line', { x1, y1, x2, y2, stroke: '#8a6a45', 'stroke-width': 11 }));
      else kids.push(el('line', { x1, y1, x2, y2, stroke: '#6f8d99', 'stroke-width': 4, 'stroke-dasharray': '3 12' }));
    });
    AT.forEach(([x, y], i) => {
      const k = 0.6, g = y - 14, f = g - u[i] * k;
      kids.push(el('ellipse', { cx: x, cy: y, rx: 70, ry: 21, fill: PAINT[paint[i]], stroke: INK, 'stroke-width': 2 }),
        el('rect', { x: x - 19, y: g - 120 * k, width: 38, height: 120 * k, rx: 4, fill: '#f4f1e8', stroke: INK, 'stroke-width': 2 }), el('rect', { x: x - 17, y: f, width: 34, height: Math.max(u[i] * k - 2, 0), fill: '#7fb0cf' }),
        el('path', { d: `M${x} ${f} v-26`, stroke: INK, 'stroke-width': 2.4 }), el('path', { d: `M${x} ${f - 27} l22 7 l-22 7 Z`, fill: RED }),
        el('text', { x: x - 25, y: Math.min(f + 6, g), 'text-anchor': 'end', 'font-size': 19, fill: INK, stroke: '#eef1f0', 'stroke-width': 4, 'paint-order': 'stroke' }, num(u[i], 1)),
        el('text', { x, y: y + 8, 'text-anchor': 'middle', 'font-size': 16, fill: INK }, SHORT[i]));
    });
    svg.replaceChildren(...kids);
    const flags = SHORT.map((n, i) => `${n} ${num(u[i], 1)}`).join('; ');
    say.textContent = (note ? note + ' ' : '') + (vi ? `Sau ${hours} giờ: ${flags}.` : `After ${hours} ${hours === 1 ? 'hour' : 'hours'}: ${flags}.`);
  }
  const button = (s, label, f) => el('button', { type: 'button', 'aria-label': label, onclick: f }, s);
  const pour = i => button(`${SHORT[i]} +10`, vi ? `Đổ thêm mười vạch nước vào bể của ${NAME[i]}` : `Pour ten marks of water into the tank of ${NAME[i]}`, () => {
    if (open) return show(vi ? 'Sương đã tan. Hãy bấm "Sương mới".' : 'The fog has lifted. Press "New fog".');
    if (u[i] > 110) return show(vi ? 'Bể này sắp tràn rồi.' : 'This tank is nearly full.');
    u[i] += 10; poured = true; show();
  });
  const dye = i => button(vi ? `Màu: ${SHORT[i]}` : `Colour: ${SHORT[i]}`, vi ? `Đổi màu ${NAME[i]}. Các đảo dính nhau thì cùng một màu.` : `Change the colour of ${NAME[i]}. Islands that hang together have the same colour.`, () => {
    if (!open) paint[i] = (paint[i] + 1) % 4;
    show();
  });
  const wait = full => () => {
    if (open) return show(vi ? 'Sương đã tan. Hãy bấm "Sương mới".' : 'The fog has lifted. Press "New fog".');
    if (!poured) return show(vi ? 'Cờ nào cũng ở vạch 20, nên chẳng có gì chảy cả. Chờ bao lâu cũng thế thôi.' : 'All flags stand at 20, so nothing runs. You can wait as long as you like.');
    if (full && calm()) return show(vi ? 'Nước đã yên rồi.' : 'The water is at rest already.');
    if (full) { waits++; let k = 0; do { hour(); } while (!calm() && ++k < 400); const g = pieces(4, whole); u = u.map((_, i) => { const m = u.filter((_, j) => g[j] === g[i]); return m.reduce((p, q) => p + q, 0) / m.length; }); return show(vi ? 'Nước đã yên.' : 'The water is at rest.'); }
    waits += 0.1; hour(); show();
  };
  const check = button(vi ? 'Kiểm tra' : 'Check', vi ? 'Kiểm tra các nhóm đảo cùng màu' : 'Check the groups of islands with the same colour', () => {
    const truth = pieces(4, whole);
    if (open) return show(vi ? 'Sương đã tan. Hãy bấm "Sương mới".' : 'The fog has lifted. Press "New fog".');
    if (!same(truth, paint)) return show(vi ? 'Chưa đúng. Có hai đảo dính nhau mà khác màu, hoặc cùng màu mà không dính nhau.' : 'Not yet. Two islands hang together and have different colours, or they have the same colour and do not hang together.');
    open = true;
    if (!poured) return show(vi ? 'Đúng rồi, nhưng đó là đoán mò. Sương tan.' : 'That is right, but you have guessed. The fog lifts.');
    show(waits <= 1.01 ? (vi ? 'Đúng rồi, mà chỉ chờ có một lần. Sương tan. Không thể ít hơn được nữa.' : 'That is right, with a single waiting. The fog lifts. It can\'t be done with less.') : (vi ? 'Đúng rồi. Sương tan. Lần sau thử chờ chỉ một lần thôi xem: hãy đổ mỗi bể một lượng khác nhau.' : 'That is right. The fog lifts. Next time, try it with a single waiting: pour a different amount into each tank.'));
  });
  fresh();
  box.append(svg, say,
    el('div', { class: 'row' }, ...[0, 1, 2, 3].map(pour)),
    el('div', { class: 'row' }, button(vi ? 'Một giờ' : 'One hour', vi ? 'Chờ một giờ' : 'Wait for one hour', wait(false)), button(vi ? 'Chờ đến khi yên' : 'Wait for rest', vi ? 'Chờ đến khi nước đứng yên' : 'Wait until the water is at rest', wait(true)), check, button(vi ? 'Sương mới' : 'New fog', vi ? 'Bắt đầu lại với những cây cầu khác' : 'Begin again with other bridges', () => { fresh(); show(); })),
    el('div', { class: 'row' }, ...[0, 1, 2, 3].map(dye)));
  show();
});
