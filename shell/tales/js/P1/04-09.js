Tales.start('finger-rod', (box, lang) => {
  const { el, num } = Tales, T = (e, v) => lang === 'vi' ? v : e;
  const RODS = [[[15, 6]], [[0, 3], [15, 6]], [[3, 2], [15, 6], [30, 4]]], INK = '#3b3a36', BRASS = '#e6cf94', SKIN = '#f0cba8', ORANGE = '#c2410c', BLUE = '#2f6f8f', X = m => 50 + 18 * m;
  let k = 2, a = 2, b = 28, guess = 15;
  const point = () => RODS[k].reduce((s, [x, w]) => s + x * w, 0) / RODS[k].reduce((s, [, w]) => s + w, 0), met = () => b - a < 1;
  const svg = el('svg', { viewBox: '0 0 640 270', role: 'img', 'aria-label': T('A ruler with the marks 0 to 30 under a napkin, on two fingers', 'Một cây thước có các vạch từ 0 đến 30, phủ khăn, nằm trên hai ngón tay') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('output');
  const line = (x1, y1, x2, y2, stroke, width, more = {}) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': width, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, fill = INK, size = 17, anchor = 'middle') => el('text', { x, y, fill, 'font-size': size, 'text-anchor': anchor }, s);
  const slide = el('input', { type: 'range', name: 'guess', min: 0, max: 30, step: 1, value: guess, 'aria-label': T('Your guess for the balance point', 'Vạch bạn đoán là điểm thăng bằng'), oninput: () => { guess = +slide.value; draw(); } });
  const go = el('button', { type: 'button', onclick: () => {
    if (met()) return;
    const m = point();
    // the finger with less load slides until it is nearer than the other one
    if (m - a > b - m) a = m - (b - m) / 1.5; else b = m + (m - a) / 1.5;
    draw();
  } }, T('Let a finger slide', 'Cho ngón tay trượt'));
  const reset = () => { a = 2; b = 28; draw(); };
  const again = el('button', { type: 'button', onclick: reset }, T('Back to the ends', 'Đưa về hai đầu'));
  const picks = RODS.map((_, i) => el('button', { type: 'button', onclick: () => { k = i; reset(); } }, T(`Rod ${i + 1}`, `Thanh ${i + 1}`)));
  function draw() {
    const m = point(), kids = [], done = met(), left = (b - m) / (b - a), pc = p => T(`${num(100 * p, 0)}%`, `${num(100 * p, 0)}%`);
    kids.push(el('rect', { x: X(0) - 10, y: 104, width: 560, height: 18, rx: 3, fill: BRASS, stroke: INK, 'stroke-width': 1.5 }));
    for (let i = 0; i <= 30; i++) kids.push(line(X(i), 104, X(i), i % 5 ? 109 : 114, INK, 1));
    for (let i = 0; i <= 30; i += 5) kids.push(text(X(i), 142, String(i), INK, 15));
    if (done) {
      for (const [x, w] of RODS[k]) {
        if (x === 15) kids.push(text(X(15), 66, T('the ruler: 6 coins', 'cây thước: 6 đồng xu'), INK, 15));
        else for (let i = 0; i < w; i++) kids.push(el('rect', { x: X(x) - 13, y: 96 - 8 * i, width: 26, height: 8, rx: 2, fill: '#c9a24a', stroke: INK, 'stroke-width': 1.2 }));
      }
    } else kids.push(el('path', { d: `M${X(0) - 20} 112V70q140 -16 285 0t285 0V112q-36 12 -71 0t-71 0t-71 0t-71 0t-71 0t-71 0t-71 0t-73 0z`, fill: '#dfe8ee', stroke: INK, 'stroke-width': 1.4 }), text(X(15), 98, '?', INK, 22));
    [[a, left, BLUE, -1], [b, 1 - left, ORANGE, 1]].forEach(([x, p, c, side]) => {
      kids.push(el('path', { d: `M${X(x) - 7} 244V${done ? 131 : 156}q0 -8 7 -8t7 8V244z`, fill: SKIN, stroke: c, 'stroke-width': 2 }));
      if (!done) kids.push(text(X(x) + (b - a > 5 ? 0 : side * 24), 262, pc(p), c, 16));
    });
    if (!done) kids.push(line(X(a), 122, X(a), 148, BLUE, 1.2, { 'stroke-dasharray': '3 3' }), line(X(b), 122, X(b), 148, ORANGE, 1.2, { 'stroke-dasharray': '3 3' }));
    kids.push(el('path', { d: `M${X(guess)} 52l-8 -14h16z`, fill: '#4d7c5a' }), text(Math.max(70, Math.min(570, X(guess))), 28, T('your guess', 'bạn đoán'), '#4d7c5a', 15));
    svg.replaceChildren(...kids);
    out.textContent = String(guess);
    picks.forEach((p, i) => p.setAttribute('aria-pressed', String(i === k)));
    go.disabled = done;
    const off = Math.abs(guess - m), names = [T('Nothing lay on this ruler.', 'Trên thước này không có gì.'), T('Three coins lay on the mark 0.', 'Có ba đồng xu ở vạch 0.'), T('Two coins lay on the mark 3 and four on the mark 30.', 'Có hai đồng xu ở vạch 3 và bốn đồng ở vạch 30.')];
    say.textContent = done
      ? T(`The fingers have met at the mark ${num(m, 0)}. Your guess was ${guess}, ${off ? `${num(off, 0)} away` : 'exactly right'}. ${names[k]}`, `Hai ngón tay gặp nhau ở vạch ${num(m, 0)}. Bạn đoán vạch ${guess}, ${off ? `lệch ${num(off, 0)}` : 'đúng rồi'}. ${names[k]}`)
      : T(`Left finger: mark ${num(a)}, it carries ${pc(left)}. Right finger: mark ${num(b)}, it carries ${pc(1 - left)}.`, `Ngón trái: vạch ${num(a)}, mang ${pc(left)} trọng lượng. Ngón phải: vạch ${num(b)}, mang ${pc(1 - left)}.`);
  }
  box.append(svg, say, el('label', {}, T('Your guess', 'Vạch bạn đoán'), ' ', slide, ' ', out), el('div', { class: 'row' }, go, again), el('div', { class: 'row' }, ...picks));
  draw();
});

Tales.start('wildest-table', (box, lang) => {
  const { el, num } = Tales, T = (e, v) => lang === 'vi' ? v : e;
  const MARKS = [0, 10, 20, 30, 40, 50], START = [0, 3, 2, 3, 0, 0], INK = '#3b3a36', ORANGE = '#c2410c', BLUE = '#2f6f8f', GREY = '#8a857a', X = i => 70 + 100 * i;
  let pile = [...START], best = 0, told = false;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': T('Slips of paper in six piles, on 0, 10, 20, 30, 40 and 50', 'Các mảnh giấy xếp thành sáu chồng, ở 0, 10, 20, 30, 40 và 50') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), hand = () => 8 - pile.reduce((s, n) => s + n, 0);
  const text = (x, y, s, fill = INK, size = 18) => el('text', { x, y, fill, 'font-size': size, 'text-anchor': 'middle' }, s);
  const step = (i, d) => el('button', { type: 'button', 'aria-label': d > 0 ? T(`Put a slip on ${MARKS[i]}`, `Đặt một mảnh vào ${MARKS[i]}`) : T(`Take a slip from ${MARKS[i]}`, `Lấy một mảnh ở ${MARKS[i]}`), onclick: () => { pile[i] += d; draw(); } }, `${d > 0 ? '+' : '−'} ${MARKS[i]}`);
  const plus = MARKS.map((_, i) => step(i, 1)), minus = MARKS.map((_, i) => step(i, -1));
  const more = el('button', { type: 'button', onclick: () => { told = true; draw(); } }, T('Can there be more?', 'Có thể nhiều hơn không?'));
  const again = el('button', { type: 'button', onclick: () => { pile = [...START]; told = false; best = 0; draw(); } }, T('Start again', 'Làm lại từ đầu'));
  function draw() {
    const free = hand(), kids = [el('line', { x1: 20, y1: 270, x2: 620, y2: 270, stroke: INK, 'stroke-width': 2 })];
    MARKS.forEach((m, i) => {
      const far = Math.abs(m - 20) >= 20;
      kids.push(text(X(i), 296, String(m), far ? ORANGE : INK, 20));
      if (far) kids.push(text(X(i), 318, T('far', 'xa'), ORANGE, 15));
      for (let j = 0; j < pile[i]; j++) kids.push(el('rect', { x: X(i) - 32, y: 244 - 27 * j, width: 64, height: 23, rx: 3, fill: far ? ORANGE : BLUE, opacity: .85 }), text(X(i), 261 - 27 * j, String(m), '#fff', 15));
    });
    kids.push(text(320, 26, T(`slips in your hand: ${free}`, `số mảnh còn trên tay: ${free}`), free ? INK : GREY, 17));
    svg.replaceChildren(...kids);
    plus.forEach(b => { b.disabled = !free; }); minus.forEach((b, i) => { b.disabled = !pile[i]; });
    let words;
    if (free) words = T(`Lay down ${free} more. Mean and spread need all eight slips.`, `Còn phải đặt ${free} mảnh nữa. Đủ tám mảnh mới tính được trung bình và độ lệch chuẩn.`);
    else {
      const mean = pile.reduce((s, n, i) => s + n * MARKS[i], 0) / 8, V = pile.reduce((s, n, i) => s + n * (MARKS[i] - mean) ** 2, 0) / 8, far = pile[0] + pile[4] + pile[5];
      const level = mean === 20, calm = V <= 100;
      if (level && calm) best = Math.max(best, far);
      words = T(`Mean ${num(mean, mean % 1 ? 2 : 0)}, spread ${num(Math.sqrt(V), 1)}, far slips ${far}. `, `Trung bình ${num(mean, mean % 1 ? 2 : 0)}, độ lệch chuẩn ${num(Math.sqrt(V), 1)}, số mảnh ở xa: ${far}. `)
        + (!level ? T('The mean must be 20.', 'Trung bình phải là 20.') : !calm ? T('The spread is more than 10.', 'Độ lệch chuẩn lớn hơn 10 rồi.') : T('Both rules hold.', 'Cả hai điều kiện đều được giữ.'));
    }
    say.textContent = words + T(` Best so far: ${best}.`, ` Nhiều nhất từ nãy đến giờ: ${best}.`)
      + (told ? T(' The answer is 2. The eight squared distances may add up to 800, and each far slip uses at least 400 of them.', ' Câu trả lời là 2. Tám bình phương khoảng cách cộng lại được phép tới 800, mà mỗi mảnh ở xa đã tốn ít nhất 400.') : '');
  }
  box.append(svg, say, el('div', { class: 'row' }, ...plus), el('div', { class: 'row' }, ...minus), el('div', { class: 'row' }, more, again));
  draw();
});
