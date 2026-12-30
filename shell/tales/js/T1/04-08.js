// The play of the workshop: a field of beans between two dials, a thread, and a guess before it is stretched.
Tales.start('rope-field', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', LOW = '#2b6cb0', HIGH = '#e08a2e', HIT = '#c8372d', NONE = '#e9e2d0';
  const MARKS = [3, 5, 7, 9, 11, 13, 15], n = [11, 7];
  let guess = null, right = 0, asked = 0;
  const gcd = (a, b) => b ? gcd(b, a % b) : a, even = k => k % 2 === 0;
  const svg = el('svg', { viewBox: '0 0 640 390', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function beans() {
    const out = [];
    for (let x = 1; x <= (n[0] - 1) / 2; x++) for (let y = 1; y <= (n[1] - 1) / 2; y++) out.push({ x, y, side: Math.sign(n[1] * x - n[0] * y) });
    return out;
  }
  function draw() {
    const cols = (n[0] + 1) / 2, rows = (n[1] + 1) / 2, u = Math.min(560 / cols, 320 / rows, 74), X = 320 - u * cols / 2, Y = 340, kids = [];
    const px = x => X + u * x, py = y => Y - u * y;
    for (let x = 1; x < cols; x++) kids.push(el('line', { x1: px(x), x2: px(x), y1: Y, y2: py(rows - .5), stroke: '#c9c2b0', 'stroke-width': 1.5 }), el('text', { x: px(x), y: Y + 26, 'text-anchor': 'middle', 'font-size': 18, fill: INK }, String(x)));
    for (let y = 1; y < rows; y++) kids.push(el('line', { x1: X, x2: px(cols - .5), y1: py(y), y2: py(y), stroke: '#c9c2b0', 'stroke-width': 1.5 }), el('text', { x: X - 16, y: py(y) + 6, 'text-anchor': 'middle', 'font-size': 18, fill: INK }, String(y)));
    kids.push(el('path', { d: `M${X} ${py(rows - .3)}V${Y}H${px(cols - .3)}`, fill: 'none', stroke: INK, 'stroke-width': 2 }));
    for (const b of beans()) {
      const colour = guess === null ? NONE : b.side > 0 ? LOW : b.side < 0 ? HIGH : HIT;
      kids.push(el('ellipse', { cx: px(b.x), cy: py(b.y), rx: Math.min(11, u * .16), ry: Math.min(8, u * .12), fill: colour, stroke: INK, 'stroke-width': 1.5 }));
    }
    if (guess !== null) {
      const t = Math.min((cols - .2) / n[0], (rows - .2) / n[1]);
      kids.push(el('line', { x1: X, y1: Y, x2: px(n[0] * t), y2: py(n[1] * t), stroke: '#8c2f39', 'stroke-width': 3 }));
    }
    kids.push(el('circle', { cx: X, cy: Y, r: 5, fill: '#8c2f39' }));
    svg.setAttribute('aria-label', vi ? `Thửa ruộng ${cols - 1} cột, ${rows - 1} hàng, mỗi chỗ giao nhau có một hạt đậu` : `A field with ${cols - 1} columns and ${rows - 1} ${rows > 2 ? 'rows' : 'row'} and a bean on each crossing`);
    svg.replaceChildren(...kids);
  }
  function tell() {
    const all = beans(), cols = (n[0] - 1) / 2, rows = (n[1] - 1) / 2, count = s => all.filter(b => b.side === s).length;
    const low = count(1), high = count(-1), on = count(0), a = low + on, b = high + on, same = even(a) === even(b);
    let s = vi ? `Mặt ${n[0]} vạch và mặt ${n[1]} vạch: ${cols} cột nhân ${rows} hàng, ${all.length} hạt đậu. ` : `Dials with ${n[0]} and ${n[1]} marks: ${cols} columns by ${rows} ${rows > 1 ? 'rows' : 'row'}, ${all.length} beans. `;
    if (guess === null) s += vi ? 'Đoán đi: hai phần đậu cùng chẵn hoặc cùng lẻ, hay một chẵn một lẻ?' : 'Guess: will the heaps be both even or both odd, or one of each?';
    else {
      s += vi ? `Dưới sợi chỉ ${low}, phía trên ${high}. ` : `Below the thread ${low}, above it ${high}. `;
      if (on) s += vi ? `Nhưng sợi chỉ xuyên giữa ${on} hạt màu đỏ, vì ${n[0]} và ${n[1]} có ước chung là ${gcd(...n)}. Hai quả chuông cùng đòi, nên đếm được ${a} và ${b}, cộng lại ${a + b}, mà chỉ có ${all.length} hạt! ` : `But the thread runs through the middle of ${on} red ${on > 1 ? 'beans' : 'bean'}, since ${n[0]} and ${n[1]} have the common factor ${gcd(...n)}. Both bells claim what is red, so they count ${a} and ${b}, together ${a + b}, and there are only ${all.length} beans! `;
      else s += same ? (even(a) ? (vi ? 'Cả hai cùng chẵn. ' : 'Both are even. ') : (vi ? 'Cả hai cùng lẻ. ' : 'Both are odd. ')) : (vi ? 'Một phần chẵn, một phần lẻ. ' : 'One is even and one is odd. ');
      if (!on) s += guess === same ? (vi ? 'Bạn đoán đúng. ' : 'You guessed right. ') : (vi ? 'Lần này bạn đoán chưa đúng. ' : 'Your guess was wrong this time. ');
      if (asked) s += vi ? `Đoán đúng ${right} trên ${asked} lần.` : `Right guesses: ${right} of ${asked}.`;
    }
    say.textContent = s;
  }
  const show = () => { draw(); tell(); marks.forEach((m, i) => { m.textContent = n[i]; }); ask.forEach(b => { b.disabled = guess !== null; }); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const marks = [el('strong', {}), el('strong', {})];
  // the two numbers stay different: an equal one is passed over
  const step = (i, d) => () => {
    do n[i] = MARKS[(MARKS.indexOf(n[i]) + d + MARKS.length) % MARKS.length]; while (n[0] === n[1]);
    guess = null; show();
  };
  const bet = g => () => {
    if (guess !== null) return;
    guess = g;
    if (gcd(...n) === 1) { const odd = (n[0] - 1) / 2 * ((n[1] - 1) / 2) % 2; asked++; if (g === !odd) right++; }
    show();
  };
  const ask = [button(vi ? 'Cùng chẵn hoặc cùng lẻ' : 'Both even or both odd', vi ? 'Đoán: cùng chẵn hoặc cùng lẻ' : 'Guess: both even or both odd', bet(true)),
    button(vi ? 'Một chẵn một lẻ' : 'One of each', vi ? 'Đoán: một chẵn một lẻ' : 'Guess: one even and one odd', bet(false))];
  const row = (i, words, less, more) => el('div', { class: 'row' }, el('span', {}, words), button('−', less, step(i, -1)), marks[i], button('+', more, step(i, 1)));
  box.append(
    el('p', {}, vi ? 'Đoán trước, rồi sợi chỉ mới căng. Có những thửa ruộng xảy ra chuyện mà cái bảng không có.' : 'Guess first, and then the thread is stretched. In some of the fields something happens that is not in the table.'),
    svg, say, el('div', { class: 'row' }, ...ask),
    row(0, vi ? 'Mặt thứ nhất, số vạch:' : 'Marks on the first dial:', vi ? 'Mặt thứ nhất: bớt vạch' : 'First dial: fewer marks', vi ? 'Mặt thứ nhất: thêm vạch' : 'First dial: more marks'),
    row(1, vi ? 'Mặt thứ hai, số vạch:' : 'Marks on the second dial:', vi ? 'Mặt thứ hai: bớt vạch' : 'Second dial: fewer marks', vi ? 'Mặt thứ hai: thêm vạch' : 'Second dial: more marks'));
  show();
});
