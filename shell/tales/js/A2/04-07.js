// Two plays: a pencil that turns over five plates, and the order of four rods.
Tales.start('turning-line', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', PALE = '#dddddd';
  const PLATES = { A: [[2, 1], [1, 2]], B: [[3, 1], [-1, 1]], C: [[1, -1], [1, 1]], D: [[2, 0], [0, 2]], E: [[1, 2], [1, 0]] };
  const MARKS = [[1, 0], [3, 1], [2, 1], [3, 2], [1, 1], [2, 3], [1, 2], [1, 3], [0, 1], [-1, 3], [-1, 2], [-2, 3], [-1, 1], [-3, 2], [-2, 1], [-3, 1]];
  const COUNT = { A: 2, B: 1, C: 0, D: 3, E: 2 };                       // 3 stands for "all lines"
  const WORDS = vi ? ['không có', 'một', 'hai', 'tất cả'] : ['none', 'one', 'two', 'all'];
  const X = 320, Y = 165, UNIT = 48, sep = vi ? '; ' : ', ';
  let plate = 'A', k = 2, guess = -1;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Một cây bút chì đi qua ngọn đèn, một vết phấn trên bút và kết quả của vết phấn.' : 'A pencil through the lamp, a mark on it, and the answer to the mark.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), verdict = el('p', { class: 'say', 'aria-live': 'polite' });
  const name = v => `(${v.map(x => num(x, 0)).join(sep)})`;
  const button = (label, words, f) => el('button', { type: 'button', 'aria-label': words, onclick: f }, label);
  const line = (x1, y1, x2, y2, stroke, width, more = {}) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': width, ...more });
  const text = (x, y, s, fill, at) => el('text', { x, y, fill, 'text-anchor': at, 'font-size': 19, 'font-weight': 700 }, s);
  function show() {
    const [x, y] = MARKS[k], M = PLATES[plate], p = M[0][0] * x + M[0][1] * y, q = M[1][0] * x + M[1][1] * y;
    const long = Math.hypot(x, y), c = x / long, s = y / long, off = x * q - y * p;
    const ax = X + UNIT * p / long, ay = Y - UNIT * q / long;
    svg.replaceChildren(
      line(30, Y, 610, Y, PALE, 2), line(X, 8, X, 322, PALE, 2),
      line(X - 170 * c, Y + 170 * s, X + 170 * c, Y - 170 * s, '#d9a441', 14, { opacity: 0.35 }),
      Tales.arrow(X, Y, ax, ay, ORANGE, 4), Tales.arrow(X, Y, X + UNIT * c, Y - UNIT * s, BLUE, 5),
      el('circle', { cx: X, cy: Y, r: 5, fill: INK }),
      text(16, 30, `${plate}: ${M.map(r => r.map(v => num(v, 0)).join(' ')).join(' / ')}`, INK, 'start'),
      text(16, 292, (vi ? 'vết phấn ' : 'mark ') + name([x, y]), BLUE, 'start'), text(16, 318, (vi ? 'kết quả ' : 'answer ') + name([p, q]), ORANGE, 'start'));
    const where = off > 0 ? (vi ? 'Kết quả nằm bên trái cây bút.' : 'The answer lies to the left of the pencil.')
      : off < 0 ? (vi ? 'Kết quả nằm bên phải cây bút.' : 'The answer lies to the right of the pencil.')
        : (vi ? 'Kết quả nằm trên cây bút: đường thẳng này được giữ.' : 'The answer lies on the pencil: this line is kept.');
    say.textContent = vi ? `Tấm biển ${plate}, vết phấn ${name([x, y])}, kết quả ${name([p, q])}. Độ lệch ${num(off, 0)}. ${where}` : `Plate ${plate}, mark ${name([x, y])}, answer ${name([p, q])}. Reading ${num(off, 0)}. ${where}`;
    verdict.textContent = guess < 0 ? (vi ? 'Tấm biển này giữ bao nhiêu đường thẳng?' : 'How many lines does this plate keep?')
      : guess === COUNT[plate] ? (vi ? `"${WORDS[guess]}" là đúng với tấm biển ${plate}.` : `"${WORDS[guess]}" is right for plate ${plate}.`)
        : (vi ? `"${WORDS[guess]}" chưa đúng với tấm biển ${plate}. Hãy xoay bút thêm.` : `"${WORDS[guess]}" is not right for plate ${plate}. Turn the pencil on.`);
  }
  box.append(svg, say,
    el('div', { class: 'row' }, el('label', {}, vi ? 'xoay bút ' : 'turn the pencil ',
      el('input', { type: 'range', name: 'pencil', min: 0, max: 15, step: 1, value: k, 'aria-label': vi ? 'Vị trí của cây bút, mười sáu vị trí trong nửa vòng' : 'The position of the pencil, sixteen positions in half a turn', oninput: e => { k = +e.target.value; show(); } }))),
    el('div', { class: 'row' }, ...Object.keys(PLATES).map(w => button(w, vi ? `Lấy tấm biển ${w}` : `Take plate ${w}`, () => { plate = w; guess = -1; show(); }))),
    verdict,
    el('div', { class: 'row' }, ...WORDS.map((w, i) => button(w, vi ? `Tôi đoán: ${w}` : `I guess: ${w}`, () => { guess = i; show(); }))));
  show();
});

Tales.start('four-rods', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', TINT = ['#2a6fbb', '#d9730d', '#3f7f5f', '#7a5195'];
  const PLATES = { K: [[3, 0, 4, 0], [0, 2, 7, 6], [0, 0, 1, 0], [1, 0, 0, 5]], L: [[1, 3, 0, -1], [0, 4, 1, 0], [0, 0, 6, 0], [1, 0, 0, 1]] };
  let plate = 'K', order = [0, 1, 2, 3], moves = 0;
  const svg = el('svg', { viewBox: '0 0 640 310', role: 'img', 'aria-label': vi ? 'Một tấm biển bốn hàng bốn cột với tên các thanh. Sáu ô dưới đường chéo chính có khung.' : 'A plate with four rows and four columns and the names of the rods. The six cells below the main diagonal are framed.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (label, words, f) => el('button', { type: 'button', 'aria-label': words, onclick: f }, label);
  const text = (x, y, s, fill, weight = 700) => el('text', { x, y, fill, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': weight }, s);
  function show() {
    const M = PLATES[plate], kids = [text(60, 40, plate, INK)], X = 190, Y = 52, W = 68, H = 60;
    let below = 0;
    order.forEach((a, i) => {
      kids.push(text(X - 30, Y + i * H + 36, `e${a + 1}`, TINT[a]), text(X + (i + .5) * W - 2, Y - 14, `e${a + 1}`, TINT[a]));
      order.forEach((b, j) => {
        const v = M[a][b], low = i > j;
        if (low && v) below++;
        kids.push(el('rect', { x: X + j * W, y: Y + i * H, width: W - 5, height: H - 5, rx: 5, fill: v ? TINT[b] : '#f3efe6', 'fill-opacity': v ? .25 : 1, stroke: low ? INK : 'none', 'stroke-width': 2.5 }),
          text(X + (j + .5) * W - 2, Y + i * H + 35, num(v, 0), INK, v ? 700 : 400));
      });
    });
    svg.replaceChildren(...kids);
    const list = order.map(a => `e${a + 1}`).join(', ');
    say.textContent = (vi ? `Tấm biển ${plate}, thứ tự ${list}. Số lần đổi chỗ: ${moves}. Dưới đường chéo chính có ${below} số khác 0.` : `Plate ${plate}, order ${list}. Exchanges: ${moves}. Numbers below the main diagonal that are not 0: ${below}.`)
      + (below ? '' : vi ? ' Các chiếc tủ đã lồng được vào nhau.' : ' The cupboards fit one inside the other.');
  }
  const begin = w => () => { plate = w; order = [0, 1, 2, 3]; moves = 0; show(); };
  const swap = i => () => { [order[i], order[i + 1]] = [order[i + 1], order[i]]; moves++; show(); };
  box.append(svg, say,
    el('p', {}, vi ? 'Đổi chỗ hai thanh cạnh nhau, ở các vị trí:' : 'Exchange two neighbours, at the places:'),
    el('div', { class: 'row' }, ...[0, 1, 2].map(i => button(vi ? `${i + 1} và ${i + 2}` : `${i + 1} and ${i + 2}`, vi ? `Đổi chỗ thanh ở vị trí ${i + 1} và ${i + 2}` : `Exchange the rods at the places ${i + 1} and ${i + 2}`, swap(i)))),
    el('div', { class: 'row' }, ...['K', 'L'].map(w => button(vi ? `Tấm biển ${w}` : `Plate ${w}`, vi ? `Lấy tấm biển ${w} theo thứ tự ban đầu` : `Take plate ${w} in its first order`, begin(w)))));
  show();
});
