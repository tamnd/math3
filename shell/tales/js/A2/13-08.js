// Two plays: the loudest push for three ways to measure, and three ways to shuffle three cards.
Tales.start('worst-push', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a';
  const NAME = vi ? ['Tổng', 'Độ dài', 'Số lớn nhất'] : ['Sum', 'Length', 'Largest entry'];
  const SIZE = [v => Math.abs(v[0]) + Math.abs(v[1]), v => Math.hypot(...v), v => Math.max(Math.abs(v[0]), Math.abs(v[1]))];
  const TOP = [5, Math.sqrt(20), 6], best = [0, 0, 0], tried = [[], [], []];
  // the play begins with the push (0.6, 0.8) of the table
  let ruler = 1, angle = Math.atan2(4, 3) * 180 / Math.PI;
  const at = d => { const a = d * Math.PI / 180, v = [Math.cos(a), Math.sin(a)], k = SIZE[ruler](v); return [v[0] / k, v[1] / k]; };
  const act = ([x, y]) => [2 * x - 4 * y, 2 * x + y];
  const pair = v => `(${num(v[0], 2)}${vi ? ';' : ','} ${num(v[1], 2)})`;
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Bên trái: cú đẩy trên hình gồm mọi cú đẩy cỡ 1. Bên phải: câu trả lời của tấm biển.' : 'On the left the push on the shape of all pushes of size 1. On the right the answer of the plate.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, stroke = '#dddddd') => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': 1.2 });
  const text = (x, y, s, size = 16, fill = INK) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill }, s);
  const L = [130, 142, 92], R = [452, 142, 27], put = (c, v) => [c[0] + c[2] * v[0], c[1] - c[2] * v[1]];
  function show() {
    const push = at(angle), answer = act(push), size = SIZE[ruler](answer), kids = [];
    if (size > best[ruler]) best[ruler] = size;
    tried[ruler].push(put(R, answer));
    if (tried[ruler].length > 720) tried[ruler].shift();
    for (let k = -6; k <= 6; k++) kids.push(line(...put(R, [k, -4]), ...put(R, [k, 4]), k ? '#dddddd' : GREY));
    for (let k = -4; k <= 4; k++) kids.push(line(...put(R, [-6, k]), ...put(R, [6, k]), k ? '#dddddd' : GREY));
    for (const k of [-6, -4, -2, 2, 4, 6]) kids.push(text(put(R, [k, 0])[0], R[1] + 16, num(k, 0), 13, GREY));
    for (const k of [-4, -2, 2, 4]) kids.push(text(R[0] - 12, put(R, [0, k])[1] + 5, num(k, 0), 13, GREY));
    kids.push(line(...put(L, [-1.25, 0]), ...put(L, [1.25, 0]), GREY), line(...put(L, [0, -1.25]), ...put(L, [0, 1.25]), GREY));
    const round = []; for (let d = 0; d < 360; d++) round.push(put(L, at(d)).map(z => z.toFixed(1)).join(','));
    kids.push(el('polygon', { points: round.join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 2.5 }));
    for (const [cx, cy] of tried[ruler]) kids.push(el('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: 1.8, fill: BLUE }));
    kids.push(arrow(L[0], L[1], ...put(L, push), ORANGE, 4), arrow(R[0], R[1], ...put(R, answer), ORANGE, 4),
      text(L[0], 288, (vi ? 'cú đẩy ' : 'push ') + pair(push)), text(R[0], 288, (vi ? 'câu trả lời ' : 'answer ') + pair(answer)));
    svg.replaceChildren(...kids);
    let s = vi ? `Đo bằng: ${NAME[ruler].toLowerCase()}. Cú đẩy ${pair(push)} có cỡ 1, câu trả lời ${pair(answer)} có cỡ ${num(size, 2)}. Lớn nhất cho đến giờ: ${num(best[ruler], 2)}. `
      : `Measured by: ${NAME[ruler].toLowerCase()}. The push ${pair(push)} has size 1, the answer ${pair(answer)} has size ${num(size, 2)}. Largest so far: ${num(best[ruler], 2)}. `;
    if (num(size, 2) === num(TOP[ruler], 2)) s += vi ? 'Đây là một cú đẩy tệ nhất, tính đến hai chữ số sau dấu phẩy. Theo cách đo này không có câu trả lời nào to hơn.' : 'This is a worst push, as far as two decimal places can tell. Measured in this way, no answer is louder.';
    else if (num(best[ruler], 2) === num(TOP[ruler], 2)) s += vi ? 'Bạn đã tìm ra cú to nhất theo cách đo này.' : 'You have found the loudest answer for this way to measure.';
    else s += vi ? 'Vẫn còn cú to hơn.' : 'There is a louder one.';
    say.textContent = s;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === ruler)));
  }
  const buttons = NAME.map((n, i) => el('button', { type: 'button', 'aria-label': (vi ? 'Đo bằng: ' : 'Measure by: ') + n, onclick: () => { ruler = i; show(); } }, n));
  const label = vi ? 'Xoay cú đẩy' : 'Turn the push';
  const slider = el('input', { type: 'range', name: 'push', min: 0, max: 359, step: 1, value: 53, 'aria-label': label, oninput: e => { angle = +e.target.value; show(); } });
  box.append(el('p', {}, vi ? 'Hãy tìm câu trả lời to nhất theo từng cách đo.' : 'Find the loudest answer for each of the three ways to measure.'), svg, say, el('div', { class: 'row' }, ...buttons), el('div', { class: 'row' }, el('label', {}, label + ' ', slider)));
  show();
});

Tales.start('three-shuffles', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a';
  const ORDERS = ['ABC', 'BAC', 'BCA', 'CBA', 'CAB', 'ACB'], NAME = vi ? ['Đồng xu', 'Đồng xu có nghỉ', 'Kiểu Oliver'] : ['The coin', 'The coin with a rest', "Oliver's way"];
  const swap = o => o[1] + o[0] + o[2], low = o => o[0] + o[2] + o[1], under = o => o[1] + o[2] + o[0];
  const RULE = [o => [[swap(o), 1 / 2], [low(o), 1 / 2]], o => [[o, 1 / 2], [swap(o), 1 / 4], [low(o), 1 / 4]], o => [[o, 1 / 3], [swap(o), 1 / 3], [under(o), 1 / 3]]];
  let rule = 0, x = [1, 0, 0, 0, 0, 0], count = 0, first = 0;
  const astray = () => x.reduce((s, p) => s + Math.abs(p - 1 / 6), 0) / 2;
  const step = () => {
    const y = [0, 0, 0, 0, 0, 0];
    x.forEach((p, i) => RULE[rule](ORDERS[i]).forEach(([o, q]) => { y[ORDERS.indexOf(o)] += p * q; }));
    x = y; count++;
    if (!first && astray() < 0.01) first = count;
  };
  const svg = el('svg', { viewBox: '0 0 640 290', role: 'img', 'aria-label': vi ? 'Sáu cột cho xác suất của sáu thứ tự, với đường kẻ ở mức một phần sáu.' : 'Six bars for the chances of the six orders, with a line at one sixth.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = 60, Y = 240, W = 92, H = 200;
  const text = (a, b, s, at = 'middle', size = 17, fill = INK) => el('text', { x: a, y: b, 'text-anchor': at, 'font-size': size, fill }, s);
  function show() {
    const kids = [el('line', { x1: X, x2: X + 6 * W, y1: Y, y2: Y, stroke: GREY, 'stroke-width': 1.5 }), text(X - 8, Y + 5, '0', 'end', 15, GREY), text(X - 8, Y - H / 6 + 5, '1/6', 'end', 15, ORANGE), text(X - 8, Y - H + 5, '1', 'end', 15, GREY)];
    x.forEach((p, i) => kids.push(el('rect', { x: X + i * W + 16, y: Y - H * p, width: W - 32, height: H * p, fill: BLUE }), text(X + (i + 0.5) * W, Y - H * p - 8, num(p, 3), 'middle', 15), text(X + (i + 0.5) * W, Y + 26, ORDERS[i])));
    kids.push(el('line', { x1: X, x2: X + 6 * W, y1: Y - H / 6, y2: Y - H / 6, stroke: ORANGE, 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }));
    svg.replaceChildren(...kids);
    let s = vi ? `${NAME[rule]}, sau ${count} lần xáo. Phần lạc chỗ: ${num(astray(), 4)}. ` : `${NAME[rule]}, after ${count} ${count === 1 ? 'shuffle' : 'shuffles'}. Share astray: ${num(astray(), 4)}. `;
    if (first) s += vi ? `Xuống dưới một phần trăm từ lần xáo thứ ${first}. Hãy so với các cách khác.` : `It went below one hundredth at shuffle ${first}. Compare this with the other ways.`;
    else if (!rule && count >= 10) s += vi ? 'Lúc nào cũng có ba cột trống. Chờ thêm có ích gì không?' : 'Three of the six bars are always empty. Does it help to wait longer?';
    else s += vi ? 'Chưa xuống dưới một phần trăm.' : 'It is not below one hundredth yet.';
    say.textContent = s;
    rules.forEach((b, i) => b.setAttribute('aria-pressed', String(i === rule)));
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const again = () => { x = [1, 0, 0, 0, 0, 0]; count = 0; first = 0; show(); };
  const rules = NAME.map((n, i) => button(n, (vi ? 'Cách xáo: ' : 'Shuffle: ') + n, () => { rule = i; again(); }));
  const go = k => () => { for (let j = 0; j < k; j++) step(); show(); };
  box.append(el('p', {}, vi ? 'Cách nào đưa phần lạc chỗ xuống dưới một phần trăm sớm nhất?' : 'Which way gets the share astray below one hundredth first?'), svg, say, el('div', { class: 'row' }, ...rules),
    el('div', { class: 'row' }, button(vi ? 'Xáo một lần' : 'One shuffle', vi ? 'Xáo một lần' : 'Shuffle once', go(1)), button(vi ? 'Xáo năm lần' : 'Five shuffles', vi ? 'Xáo năm lần' : 'Shuffle five times', go(5)), button(vi ? 'Làm lại từ đầu' : 'Begin again', vi ? 'Trở về ABC' : 'Go back to ABC', again)));
  show();
});
