// Pack up to 30 loose eggs in boxes of 6, 5, 4 or 3. The child says first how many will stay on the plate, and then fills box after box.
Tales.start('plate-guess', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', CREAM = '#fffdf7', BLACK = '#26241f', CARD = '#b9bab8', MOST = 30;
  let n = 17, size = 6, full = 0, guess = null, done = false;
  const svg = el('svg', { viewBox: '0 0 640 346', role: 'img', 'aria-label': vi ? 'Trứng rời nằm trên bàn, bên phải là chiếc đĩa, bên dưới là các hộp trứng.' : 'Loose eggs on the table, a plate at the right, and egg boxes below.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const egg = (x, y, k = 1) => el('path', { d: 'M0 -17 C9 -17 13 -3 13 4 A13 13 0 0 1 -13 4 C-13 -3 -9 -17 0 -17 Z', transform: `translate(${x} ${y}) scale(${k})`, fill: '#fbeed8', stroke: '#8f6a3a', 'stroke-width': 2 });
  const euclid = (x, y, k) => el('g', { transform: `translate(${x} ${y}) scale(${k})`, fill: BLACK },
    el('path', { d: 'M-14 0 C-20 -22 -8 -34 0 -36 C10 -34 18 -18 14 0 Z' }), el('circle', { cx: 2, cy: -43, r: 11 }),
    el('path', { d: 'M-7 -49 L-6 -62 L2 -53 Z M4 -53 L11 -61 L11 -48 Z' }), el('circle', { cx: 6, cy: -44, r: 1.8, fill: CREAM }),
    el('path', { d: 'M-12 -3 C-34 -2 -34 -20 -26 -26', fill: 'none', stroke: BLACK, 'stroke-width': 5, 'stroke-linecap': 'round' }));
  const rest = () => n - full * size;
  // the nests of one box: two rows, and only one row for three eggs
  const nests = () => { const wide = size === 4 ? 2 : 3; return [...Array(size).keys()].map(i => [(i % wide - (wide - 1) / 2) * 33, size === 3 ? 0 : (Math.floor(i / wide) - .5) * 38]); };
  function carton(x, y, eggs) {
    const w = size === 4 ? 78 : 111, h = size === 3 ? 50 : 88;
    return el('g', { transform: `translate(${x} ${y})` }, el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 9, fill: CARD, stroke: INK, 'stroke-width': 2.2 }),
      ...nests().map(([a, b]) => el('circle', { cx: a, cy: b, r: 15, fill: '#7d8280' })), ...(eggs ? nests().map(([a, b]) => egg(a, b, .9)) : []));
  }
  function draw() {
    const kids = [el('rect', { x: 0, y: 0, width: 640, height: 346, rx: 8, fill: '#cfe2e3' })], left = rest();
    if (!done) for (let i = 0; i < left; i++) kids.push(egg(30 + 41 * (i % 10), 28 + 44 * Math.floor(i / 10), 1.05));
    kids.push(el('circle', { cx: 548, cy: 76, r: 70, fill: '#fff', stroke: INK, 'stroke-width': 2.2 }), el('circle', { cx: 548, cy: 76, r: 61, fill: 'none', stroke: '#3f78b5', 'stroke-width': 5 }));
    if (!done) kids.push(el('text', { x: 548, y: 97, 'text-anchor': 'middle', 'font-size': 60, 'font-weight': 700, fill: '#b5452c' }, '?'));
    else if (left === 0) kids.push(euclid(550, 108, 1.5));
    else for (let i = 0; i < left; i++) {
      const a = Math.PI * (2 * i / left - .5), r = left === 1 ? 0 : left < 4 ? 24 : 33;
      kids.push(egg(548 + r * Math.cos(a), 78 + r * Math.sin(a), left < 4 ? 1.1 : .95));
    }
    const shown = Math.max(1, full + (done ? 0 : 1)), at = i => [66 + 127 * (i % 5), 195 + 98 * Math.floor(i / 5)];
    for (let i = 0; i < Math.min(shown, 10); i++) kids.push(carton(...at(i), i < full));
    svg.replaceChildren(...kids);
    guesses.forEach((b, i) => b.setAttribute('aria-pressed', guess === i));
    pack.textContent = vi ? 'Xếp một hộp' : 'Pack a box';
  }
  function tell(extra = '') {
    const left = rest();
    let s;
    if (done) {
      s = left ? (vi ? `${n} : ${size} = ${full} (dư ${left}). ` : `${n} ÷ ${size} = ${full} r ${left}. `) : vi ? `${n} : ${size} = ${full}, không dư quả nào. ` : `${n} ÷ ${size} = ${full}, and nothing is left over. `;
      s += vi ? `Em đoán ${guess}. ` : `You said ${guess}. `;
      if (guess >= size) s += vi ? `Nếu còn ${guess} quả thì xếp thêm được một hộp nữa. ` : `With ${guess} eggs left, you could fill one more box. `;
      if (left === 0) s += vi ? 'Đĩa trống trơn. Euclid liền ngồi vào đó. ' : 'The plate is empty, and Euclid has sat down on it. ';
      if (n < MOST) s += vi ? 'Nếu thêm một quả nữa thì trên đĩa sẽ thế nào?' : 'What will lie on the plate if there is one egg more?';
    } else if (guess === null) s = vi ? `Có ${n} quả trứng, mỗi hộp đựng ${size} quả. Xếp xong, trên đĩa sẽ còn mấy quả? Em chọn một số.` : `There are ${n} eggs, and a box holds ${size}. How many will stay on the plate at the end? Choose a number.`;
    else if (!full) s = vi ? `Em đoán ${guess}. Có ${n} quả trứng rời. Có đủ cho một hộp không?` : `You say ${guess}. There are ${n} loose eggs. Is that enough for a box?`;
    else s = vi ? `Em đoán ${guess}. Số hộp đầy: ${full}. Số trứng rời: ${left}. Có đủ cho một hộp nữa không?` : `You say ${guess}. Full boxes: ${full}. Loose eggs: ${left}. Is there enough for one more box?`;
    say.textContent = extra + s;
  }
  const show = extra => { draw(); tell(extra); };
  const fresh = extra => { full = 0; guess = null; done = false; show(extra); };
  function choose(i) {
    if (done || full) return show(done ? '' : vi ? 'Đã xếp rồi thì không đổi số được nữa. ' : 'The packing has begun, so your number stays. ');
    guess = i; show();
  }
  function fill() {
    if (done || guess === null) return show();
    if (rest() >= size) { full++; done = rest() === 0; return show(); }
    const left = rest();
    done = true;
    show(vi ? `Còn ${left} quả, không đủ một hộp, nên đặt lên đĩa. ` : `Eggs left: ${left}. That does not fill a box, so on to the plate. `);
  }
  const more = by => () => {
    if (n + by > MOST) return show(vi ? `Bàn này chỉ để được ${MOST} quả thôi. ` : `No more than ${MOST} eggs fit on this table. `);
    if (n + by < 2) return show(vi ? 'Phải có ít nhất hai quả trứng. ' : 'There have to be two eggs at least. ');
    n += by; fresh();
  };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const guesses = [0, 1, 2, 3, 4, 5, 6].map(i => button(String(i), vi ? `Em đoán trên đĩa còn ${i} quả` : `I say that ${i} will stay on the plate`, () => choose(i)));
  const pack = button('', vi ? 'Xếp đầy một hộp, hoặc đặt trứng còn lại lên đĩa' : 'Fill one box, or put what is left on the plate', fill);
  const other = button('', '', () => { size = size === 3 ? 6 : size - 1; label(); fresh(); });
  const label = () => { const to = size === 3 ? 6 : size - 1; other.textContent = vi ? `Đổi sang hộp ${to} quả` : `Boxes of ${to}`; other.setAttribute('aria-label', vi ? `Bắt đầu lại với hộp đựng ${to} quả` : `Begin again with boxes that hold ${to}`); };
  box.append(svg, say, el('div', { class: 'row' }, ...guesses), el('div', { class: 'row' }, pack),
    el('div', { class: 'row' }, button(vi ? 'Thêm một quả' : 'One egg more', vi ? 'Bắt đầu lại với thêm một quả trứng' : 'Begin again with one egg more', more(1)),
      button(vi ? 'Bớt một quả' : 'One egg fewer', vi ? 'Bắt đầu lại với bớt một quả trứng' : 'Begin again with one egg fewer', more(-1)), other));
  label(); show();
});
