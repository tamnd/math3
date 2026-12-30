Tales.start('cake-receipts', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREEN = '#4c8a5a', GRID = '#e6e3db';
  const second = [[2, 2, 20], [2, 2, 21], [1, 2, 13]], truth = ['endless', 'none', 'one'];
  let j = 0, x = 1, guess = '', found = second.map(() => new Set());
  const show = v => num(v, Number.isInteger(v) ? 0 : 1), X = v => 44 + 19 * v, Y = v => 262 - 19 * v;
  const svg = el('svg', { viewBox: '0 0 560 316', role: 'img', 'aria-label': vi ? 'Hai đường thẳng trên giấy ô vuông, một điểm chạy dọc đường màu xanh, và hai tờ hóa đơn' : 'Two lines on squared paper, a point that moves along the blue one, and two receipts' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), label = el('span', { style: 'min-width:13em' });
  const slider = el('input', { type: 'range', min: -2, max: 12, step: 0.5, value: x, 'aria-label': vi ? 'Giá một chiếc bánh táo' : 'Price of an apple cake', oninput: () => { x = +slider.value; guess = ''; draw(); } });
  const press = (word, act) => el('button', { type: 'button', onclick: act }, word);
  const tabs = second.map(([a, p, c], i) => press(vi ? `${a} táo, ${p} lê: ${c} đồng` : `${a} apple, ${p} pear: ${c} coins`, () => { j = i; guess = ''; draw(); }));
  const guesses = [['none', vi ? 'Không có' : 'None'], ['one', vi ? 'Đúng một' : 'Exactly one'], ['endless', vi ? 'Vô số' : 'Infinitely many']].map(([key, word]) => ({ key, button: press(word, () => { guess = key; draw(); }) }));
  const line = (x1, y1, x2, y2, c, w, more) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, ...more });
  const text = (a, b, s, c = INK, size = 16, anchor = 'middle') => el('text', { x: a, y: b, fill: c, 'font-size': size, 'text-anchor': anchor }, s);
  const cake = (a, b, c, s) => el('g', {}, el('circle', { cx: a, cy: b, r: 13, fill: c, 'fill-opacity': .25, stroke: c, 'stroke-width': 2 }), text(a, b + 5.5, s, INK, 15));
  // A receipt a x + p y = c as a line inside the window from -2 to 12.
  function road([a, p, c], colour, w, more) {
    const ends = [];
    for (const u of [-2, 12]) { const v = (c - a * u) / p; if (v >= -2 && v <= 12) ends.push([u, v]); }
    for (const v of [-2, 12]) { const u = (c - p * v) / a; if (u > -2 && u < 12) ends.push([u, v]); }
    return line(X(ends[0][0]), Y(ends[0][1]), X(ends[1][0]), Y(ends[1][1]), colour, w, more);
  }
  function paper(top, name, [a, p, c], colour, sum) {
    const ok = sum === c, kids = [el('rect', { x: 330, y: top, width: 220, height: 116, rx: 6, fill: '#fffdf6', stroke: colour, 'stroke-width': 2.5 }), text(440, top + 22, name, INK, 15)];
    [[a, '#c0504a', vi ? 'T' : 'A'], [p, '#7d9440', vi ? 'L' : 'P']].forEach(([n, tint, s], row) => { for (let i = 0; i < n; i++) kids.push(cake(354 + i * 32, top + 48 + row * 34, tint, s)); });
    kids.push(text(480, top + 54, vi ? `ghi ${c}` : `says ${c}`, INK, 17), text(480, top + 90, `${ok ? '=' : '≠'} ${show(sum)}`, ok ? GREEN : ORANGE, 22));
    return kids;
  }
  function reply() {
    const why = vi ? ['Hộp thứ hai là hộp thứ nhất gói hai lần, và 20 cũng gấp đôi 10. Tờ thứ hai không nói gì mới.', 'Hộp thứ hai là hộp thứ nhất gói hai lần, nên phải là 20 đồng. Hóa đơn lại ghi 21.', 'Lấy tờ thứ hai trừ tờ thứ nhất: còn một bánh lê giá 3 đồng. Vậy bánh táo giá 7 đồng.']
      : ['The second box is the first box twice, and 20 is twice 10. The second receipt says nothing new.', 'The second box is the first box twice, so it should cost 20. The receipt says 21.', 'Take the first receipt away from the second: one pear cake is left, and it costs 3 coins. So the apple cake costs 7.'];
    const hint = vi ? ['Khi đã tìm được một bảng giá khớp, hãy đi thêm nửa đồng nữa.', 'Hãy đi dọc cả đường màu xanh và nhìn con số ở tờ thứ hai.', 'Hãy đi đến chỗ hai đường cắt nhau, rồi đi qua khỏi chỗ ấy.']
      : ['When you have found a list that fits, go half a coin further.', 'Walk along the whole blue line and watch the number on the second receipt.', 'Go to the place where the two lines cross, and then go past it.'];
    return guess === truth[j] ? `${vi ? 'Đúng.' : 'Right.'} ${why[j]}` : `${vi ? 'Chưa đúng.' : 'Not right yet.'} ${hint[j]}`;
  }
  function draw() {
    const y = 10 - x, r = second[j], sum = r[0] * x + r[1] * y, ok = sum === r[2], set = found[j], kids = [];
    if (ok) set.add(x);
    for (let i = -2; i <= 12; i++) kids.push(line(X(i), Y(-2), X(i), Y(12), GRID, 1), line(X(-2), Y(i), X(12), Y(i), GRID, 1));
    kids.push(line(X(-2), Y(0), X(12), Y(0), INK, 1.8), line(X(0), Y(-2), X(0), Y(12), INK, 1.8));
    [5, 10].forEach(i => kids.push(text(X(i), Y(0) + 17, i, INK, 14), text(X(0) - 7, Y(i) + 5, i, INK, 14, 'end')));
    kids.push(text(X(0), Y(12) - 9, vi ? 'giá bánh lê' : 'price of a pear cake', INK, 14, 'start'), text(X(12), Y(0) + 32, vi ? 'giá bánh táo' : 'price of an apple cake', INK, 14, 'end'));
    kids.push(road(r, ORANGE, j ? 3.5 : 11, { opacity: j ? 1 : .5 }), road([1, 1, 10], BLUE, 3.5));
    set.forEach(v => kids.push(el('circle', { cx: X(v), cy: Y(10 - v), r: 4.5, fill: GREEN })));
    kids.push(el('circle', { cx: X(x), cy: Y(y), r: 8.5, fill: ok ? GREEN : '#fff', stroke: INK, 'stroke-width': 2 }));
    kids.push(...paper(16, vi ? 'Hóa đơn thứ nhất' : 'First receipt', [1, 1, 10], BLUE, 10), ...paper(148, vi ? 'Hóa đơn thứ hai' : 'Second receipt', r, ORANGE, sum));
    svg.replaceChildren(...kids);
    slider.setAttribute('aria-valuetext', show(x)); tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); guesses.forEach(g => g.button.setAttribute('aria-pressed', g.key === guess));
    label.textContent = vi ? `Bánh táo ${show(x)}, bánh lê ${show(y)}` : `Apple cake ${show(x)}, pear cake ${show(y)}`;
    const s = [ok ? (vi ? 'Khớp với cả hai tờ.' : 'This fits both receipts.') : (vi ? `Tờ thứ hai ghi ${r[2]}, còn theo giá này thì là ${show(sum)}.` : `The second receipt says ${r[2]}, and at these prices it would be ${show(sum)}.`)];
    if (x < 0 || y < 0) s.push(vi ? 'Có một giá âm: bà bán bánh phải trả thêm tiền cho bạn.' : 'One price is below nought: the baker would have to pay you.');
    s.push(vi ? `Số bảng giá đã gom được: ${set.size}.` : `Price lists collected: ${set.size}.`);
    if (guess) s.push(reply());
    say.textContent = s.join(' ');
  }
  box.append(svg, say, el('label', { class: 'row' }, label, slider), el('div', { class: 'row' }, el('span', {}, vi ? 'Hóa đơn thứ hai:' : 'Second receipt:'), ...tabs), el('div', { class: 'row' }, el('span', {}, vi ? 'Có mấy bảng giá khớp?' : 'How many lists fit?'), ...guesses.map(g => g.button))); draw();
});
