// The board with bent pins: how many rows does it need until its heap is a hill?
Tales.start('bent-pins', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', PALE = '#e9e4d8';
  const PINS = [[0.1, '1/10'], [0.5, '1/2'], [0.25, '1/4'], [0.04, '1/25']], GRAINS = 1000, LIMIT = 0.02, LEAST = 12, MOST = 300;
  let pin = 0, rows = LEAST, heap = null, said = null;
  const curve = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  // the area under the normal curve to the left of z (Abramowitz and Stegun 26.2.17)
  const below = z => {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const tail = curve(z) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return z < 0 ? tail : 1 - tail;
  };
  const middle = () => rows * PINS[pin][0], spread = () => Math.sqrt(rows * PINS[pin][0] * (1 - PINS[pin][0]));
  // the largest error of the hill, from the exact chances of all boxes
  function error() {
    const p = PINS[pin][0];
    let part = Math.pow(1 - p, rows), sum = 0, worst = 0;
    for (let k = 0; k <= rows; k++) {
      sum += part;
      worst = Math.max(worst, Math.abs(sum - below((k + 0.5 - middle()) / spread())));
      part *= (rows - k) / (k + 1) * p / (1 - p);
    }
    return worst;
  }
  function drop() {
    heap = Array(rows + 1).fill(0);
    for (let g = 0; g < GRAINS; g++) {
      let k = 0;
      for (let r = 0; r < rows; r++) if (Math.random() < PINS[pin][0]) k++;
      heap[k]++;
    }
  }
  const svg = el('svg', { viewBox: '0 0 640 320', role: 'img', 'aria-label': vi ? 'Số hạt cát trong từng ô, và ngọn đồi có cùng trung bình, cùng độ lệch chuẩn' : 'The number of grains in each box, and the hill with the same mean and the same spread' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'middle') => el('text', { x, y, 'text-anchor': at, 'font-size': 18, fill: INK }, s);
  function draw() {
    const m = middle(), d = spread(), a = Math.floor(m - 4 * d) - 0.5, b = Math.ceil(m + 4.6 * d) + 0.5, wide = 600 / (b - a);
    const top = Math.max(curve(0) / d * GRAINS, ...(heap || [0])) * 1.08, X = x => 20 + (x - a) * wide, Y = c => 270 - 245 * c / top, kids = [];
    if (a < -0.5) kids.push(el('rect', { x: X(a), y: 25, width: X(-0.5) - X(a), height: 245, fill: PALE }));
    if (heap) heap.forEach((c, k) => { if (c && k < b && k > a) kids.push(el('rect', { x: X(k - 0.5), y: Y(c), width: wide * 0.94, height: 270 - Y(c), fill: BLUE, opacity: 0.75 })); });
    const points = Array.from({ length: 161 }, (_, i) => { const x = a + (b - a) * i / 160; return `${X(x).toFixed(1)},${Y(GRAINS * curve((x - m) / d) / d).toFixed(1)}`; });
    kids.push(el('polyline', { points: points.join(' '), fill: 'none', stroke: ORANGE, 'stroke-width': 3, 'stroke-dasharray': '8 5' }), el('line', { x1: 20, x2: 620, y1: 270, y2: 270, stroke: INK, 'stroke-width': 2 }));
    const step = [1, 2, 5, 10, 20].find(s => s * wide > 34);
    for (let k = 0; k < b; k += step) if (k > a) kids.push(text(X(k), 292, k));
    kids.push(text(320, 314, vi ? 'số của ô' : 'number of the box'));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const name = PINS[pin][1];
    let s = vi ? `${rows} tầng đinh, mỗi chiếc đinh cho hạt cát rẽ phải với xác suất ${name}. Trung bình là ${num(middle(), 1)}, độ lệch chuẩn là ${num(spread(), 2)}. ` : `${rows} rows of pins, and at each pin a grain goes right with the chance ${name}. The mean is ${num(middle(), 1)}, and the spread is ${num(spread(), 2)}. `;
    if (!heap) s += vi ? 'Cát chưa rơi. Bạn đoán đống cát đã đạt chưa?' : 'The sand has not fallen yet. What do you say: does the heap pass?';
    else {
      const worst = error(), pass = worst <= LIMIT;
      s += vi ? `Trong 1000 hạt có ${heap[0]} hạt ở ô 0. Tính từ xác suất đúng của mọi ô, độ chênh lớn nhất là ${num(1000 * worst, 1)} hạt trong 1000, ` : `Of 1000 grains ${heap[0]} lie in box 0. From the exact chances of all boxes, the largest error is ${num(1000 * worst, 1)} grains in 1000, `;
      s += pass ? (vi ? 'không quá 20, nên đống cát đạt. ' : 'and that is at most 20, so the heap passes. ') : (vi ? 'quá 20, nên đống cát chưa đạt. ' : 'and that is more than 20, so the heap does not pass yet. ');
      s += pass === said ? (vi ? 'Bạn đoán đúng. ' : 'You were right. ') : (vi ? 'Lần này bạn đoán chưa trúng. ' : 'This time your guess was wrong. ');
      if (pass && rows > LEAST) s += vi ? 'Bớt đi vài tầng thì còn đạt không?' : 'Does it still pass with fewer rows?';
      if (!pass) s += vi ? 'Hãy đóng thêm vài tầng đinh.' : 'Nail on some more rows.';
    }
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const out = el('span'), slide = el('input', { type: 'range', name: 'rows', min: LEAST, max: MOST, step: 1, value: rows, 'aria-label': vi ? 'Số tầng đinh' : 'Number of rows of pins', oninput: e => set(+e.target.value) });
  const kinds = button('', '', () => { pin = (pin + 1) % PINS.length; set(rows); });
  function set(n) { rows = Math.max(LEAST, Math.min(MOST, n)); heap = null; show(); }
  const guess = yes => () => { said = yes; drop(); show(); };
  function show() {
    slide.value = rows; out.textContent = rows;
    kinds.textContent = (vi ? 'Rẽ phải: ' : 'To the right: ') + PINS[pin][1];
    kinds.setAttribute('aria-label', vi ? `Xác suất rẽ phải là ${PINS[pin][1]}. Bấm để đổi đinh.` : `The chance of going right is ${PINS[pin][1]}. Press to change the pins.`);
    draw(); tell();
  }
  box.append(svg, say,
    el('div', { class: 'row' }, kinds, button('−1', vi ? 'Bớt một tầng' : 'One row less', () => set(rows - 1)), button('+1', vi ? 'Thêm một tầng' : 'One row more', () => set(rows + 1)), el('label', {}, (vi ? 'Số tầng' : 'Rows') + ' ', slide, ' ', out)),
    el('div', { class: 'row' }, button(vi ? 'Tôi đoán: đạt' : 'I say: it passes', vi ? 'Đoán là đạt rồi thả 1000 hạt' : 'Say that it passes and drop 1000 grains', guess(true)), button(vi ? 'Tôi đoán: chưa đạt' : 'I say: not yet', vi ? 'Đoán là chưa đạt rồi thả 1000 hạt' : 'Say that it does not pass yet and drop 1000 grains', guess(false))));
  show();
});
