// Two plays: a field of twelve tiles whose common hedges fall out, and a wind with four dials.
Tales.start('common-hedges', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', GRASS = '#dfe9cf', MOWN = '#f2c98a', GREY = '#a9a9a0', A = 92, X0 = 20, Y0 = 290;
  const CURLS = [[3, -5, 2, 1], [-2, 5, -3, 4], [4, -1, 2, -5]]; // columns to the east, row 0 in the south
  let field = new Set(['0,0', '0,1', '1,1']);
  const has = (i, j) => field.has(`${i},${j}`), all = CURLS.flatMap((row, j) => row.map((v, i) => [i, j, v]));
  const svg = el('svg', { viewBox: '0 0 640 310', role: 'group', 'aria-label': vi ? 'Mười hai ô ruộng, bốn cột ba hàng. Bấm vào một ô để thêm vào hoặc bỏ ra.' : 'Twelve tiles of a field, four columns and three rows. Press a tile to add it or to take it away.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  // the sides of a tile, walked with the tile on the left, and the tile on the other side of each
  const sides = (i, j) => [[i, j, i + 1, j, i, j - 1], [i + 1, j, i + 1, j + 1, i + 1, j], [i + 1, j + 1, i, j + 1, i, j + 1], [i, j + 1, i, j, i - 1, j]];
  const count = () => {
    let round = 0, fence = 0;
    for (const [i, j, v] of all) if (has(i, j)) { round += v; for (const s of sides(i, j)) if (!has(s[4], s[5])) fence++; }
    return [round, fence];
  };
  const pieces = () => {
    const left = new Set(field); let n = 0;
    while (left.size) {
      const todo = [[...left][0]]; n++;
      while (todo.length) {
        const c = todo.pop(); if (!left.delete(c)) continue;
        const [i, j] = c.split(',').map(Number);
        for (const s of sides(i, j)) todo.push(`${s[4]},${s[5]}`);
      }
    }
    return n;
  };
  const text = (x, y, s, size = 20, bold = 400, at = 'middle', fill = INK) => el('text', { x, y, 'text-anchor': at, 'font-size': size, 'font-weight': bold, fill, 'pointer-events': 'none' }, s);
  function flip(i, j) { const c = `${i},${j}`; if (!field.delete(c)) field.add(c); show(); svg.querySelector(`[data-tile="${c}"]`).focus(); }
  function show() {
    const kids = [], fences = [], [round, fence] = count(), n = pieces();
    for (const [i, j, v] of all) {
      const name = vi ? `Cột ${i + 1}, hàng ${j + 1} từ phía nam, số ${num(v, 0)}` : `Column ${i + 1}, row ${j + 1} from the south, number ${num(v, 0)}`;
      kids.push(el('rect', { x: X0 + A * i, y: Y0 - A * (j + 1), width: A, height: A, fill: has(i, j) ? MOWN : GRASS, stroke: GREY, 'stroke-width': 1.5, 'stroke-dasharray': '4 4', style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-pressed': has(i, j), 'aria-label': name, 'data-tile': `${i},${j}`, onclick: () => flip(i, j), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i, j); } } }),
        text(X0 + A * (i + .5), Y0 - A * (j + .5) + 8, num(v, 0), 24, 700));
      if (has(i, j)) for (const s of sides(i, j)) if (!has(s[4], s[5])) {
        const [a, b, c, d] = [X0 + A * s[0], Y0 - A * s[1], X0 + A * s[2], Y0 - A * s[3]];
        const line = el('g', { 'pointer-events': 'none' }, el('line', { x1: a, y1: b, x2: c, y2: d, stroke: BLUE, 'stroke-width': 4.5, 'stroke-linecap': 'round' }), Tales.arrow(a + .3 * (c - a), b + .3 * (d - b), a + .66 * (c - a), b + .66 * (d - b), BLUE, 4));
        fences.push(line);
      }
    }
    const side = [[vi ? 'số của vòng' : 'round', round], [vi ? 'độ dài hàng rào' : 'length of the fence', fence]];
    side.forEach(([w, v], k) => kids.push(text(520, 90 + 110 * k, w, 19), text(520, 128 + 110 * k, num(v, 0), 34, 700)));
    svg.replaceChildren(...kids, ...fences);
    let s;
    if (!n) s = vi ? 'Chưa có ô nào.' : 'No tile yet.';
    else if (n > 1) s = vi ? `Ruộng đang gồm ${n} mảnh rời nhau. Các mảnh phải chung nhau ít nhất một cạnh ô.` : `The field is in ${n} pieces. The pieces must share at least one whole side of a tile.`;
    else if (round === 8 && fence === 8) s = vi ? 'Số của vòng là 8, hàng rào dài 8. Yêu cầu thứ nhất đã xong!' : 'The round is 8 and the fence is 8. That is the first wish!';
    else if (round === 16) s = vi ? 'Số của vòng là 16. Không thửa liền mảnh nào được số lớn hơn. Yêu cầu thứ hai đã xong!' : 'The round is 16. No field in one piece has more. That is the second wish!';
    else s = vi ? `Ruộng liền một mảnh. Số của vòng: ${num(round, 0)}. Hàng rào: ${fence}.` : `The field is in one piece. Round: ${num(round, 0)}. Fence: ${fence}.`;
    say.textContent = s;
  }
  box.append(svg, say, el('div', { class: 'row' },
    el('button', { type: 'button', onclick: () => { field = new Set(); show(); } }, vi ? 'Bỏ hết' : 'Clear'),
    el('button', { type: 'button', onclick: () => { field = new Set(all.map(([i, j]) => `${i},${j}`)); show(); } }, vi ? 'Lấy cả mười hai ô' : 'Take all twelve')));
  show();
});

Tales.start('two-dials', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GRASS = '#dfe9cf', A = 250, X0 = 40, Y0 = 285;
  const dial = { a: 0, b: 1, c: 0, d: 0 };
  const svg = el('svg', { viewBox: '0 0 640 320', role: 'img', 'aria-label': vi ? 'Một ô vuông với các mũi tên gió và một chữ thập rơm ở giữa' : 'A square with the arrows of a wind and a straw cross in the middle' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const part = (p, q) => [[p, 'x'], [q, 'y']].filter(([k]) => k).map(([k, v], n) => (k < 0 ? (n ? ' − ' : '−') : n ? ' + ' : '') + v).join('') || '0';
  const text = (x, y, s, size = 19, bold = 400) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': bold, fill: INK }, s);
  function show() {
    const { a, b, c, d } = dial, turn = c - b, out = a + d, still = !a && !b && !c && !d, kids = [el('rect', { x: X0, y: Y0 - A, width: A, height: A, fill: GRASS })];
    // the wind is drawn round the middle of the square, where the cross stands
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i || j) {
      const x = X0 + A / 2 + 52 * i, y = Y0 - A / 2 - 52 * j, u = a * i + b * j, v = c * i + d * j, k = 11;
      kids.push(arrow(x - k * u / 2, y + k * v / 2, x + k * u / 2, y - k * v / 2, ORANGE, 2));
    }
    const mx = X0 + A / 2, my = Y0 - A / 2;
    for (const t of [.3, .3 + Math.PI / 2]) kids.push(el('line', { x1: mx - 22 * Math.cos(t), y1: my - 22 * Math.sin(t), x2: mx + 22 * Math.cos(t), y2: my + 22 * Math.sin(t), stroke: '#b8860b', 'stroke-width': 5 }));
    if (turn) {
      const w = Math.sign(turn), at = t => [mx + 33 * Math.cos(t), my - 33 * Math.sin(t)], s = Math.PI / 2 - .3 * w, [x1, y1] = at(s), [x2, y2] = at(s + 4.6 * w), [x3, y3] = at(s + 5 * w);
      kids.push(el('path', { d: `M${x1} ${y1} A33 33 0 1 ${w > 0 ? 0 : 1} ${x2} ${y2}`, fill: 'none', stroke: BLUE, 'stroke-width': 3 }), arrow(x2, y2, x3, y3, BLUE, 3));
    }
    kids.push(text(465, 80, vi ? 'gió' : 'the wind'), text(465, 112, `(${part(a, b)}${vi ? ';' : ','} ${part(c, d)})`, 25, 700), text(465, 165, vi ? 'dọc theo hàng rào' : 'along the fence'), text(465, 197, num(turn, 0), 28, 700), text(465, 240, vi ? 'băng qua hàng rào' : 'across the fence'), text(465, 272, num(out, 0), 28, 700));
    svg.replaceChildren(...kids);
    const does = [turn ? (turn > 0 ? (vi ? 'quay chữ thập ngược chiều kim đồng hồ' : 'turns the cross counterclockwise') : (vi ? 'quay chữ thập theo chiều kim đồng hồ' : 'turns the cross clockwise')) : (vi ? 'không quay chữ thập' : 'does not turn the cross'),
      out ? (out > 0 ? (vi ? 'đưa ra nhiều hơn đưa vào' : 'carries more out than in') : (vi ? 'đưa vào nhiều hơn đưa ra' : 'carries more in than out')) : (vi ? 'vào bao nhiêu ra bấy nhiêu' : 'carries in as much as out')];
    say.textContent = still ? (vi ? 'Lặng gió. Như thế thì không tính.' : 'There is no wind. That does not count.') : (vi ? `Gió này ${does[0]}, ${does[1]}.` : `This wind ${does[0]} and ${does[1]}.`) + (turn || out ? '' : vi ? ' Tìm được một ngọn rồi! Tất cả có tám ngọn như thế.' : ' You have found one! There are eight of them.');
    buttons.forEach(([k, e]) => { e.textContent = `${k} = ${num(dial[k], 0)}`; });
  }
  const buttons = Object.keys(dial).map(k => [k, el('button', { type: 'button', onclick: () => { dial[k] = dial[k] === 1 ? -1 : dial[k] + 1; show(); } })]);
  box.append(svg, say, el('div', { class: 'row' }, ...buttons.map(([, e]) => e)));
  show();
});
