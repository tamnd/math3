Tales.start('two-pluses', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2f6db5', ORANGE = '#c2600c', GREY = '#8a857a';
  const FLOORS = [[1, 4, 1], [1, 1, 1], [1, 2, 1]], NAMES = ['x² + 4xy + y²', 'x² + xy + y²', 'x² + 2xy + y²'];
  const RODS = [[1, 0], [2, 1], [1, 1], [1, 2], [0, 1], [-1, 2], [-1, 1], [-2, 1]];
  let floor = 0, rod = -1; const tried = FLOORS.map(() => new Set());
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const height = (f, v) => f[0] * v[0] ** 2 + f[1] * v[0] * v[1] + f[2] * v[1] ** 2;
  // the second rod has whole numbers and reads 0 with the first one
  function partner(f, v) {
    const x = -(f[1] * v[0] + 2 * f[2] * v[1]), y = 2 * f[0] * v[0] + f[1] * v[1];
    if (!x && !y) return [1, 0];
    const k = gcd(x, y) * (y > 0 || (!y && x > 0) ? 1 : -1);
    return [x / k, y / k];
  }
  const svg = el('svg', { viewBox: '0 0 640 360', role: 'img', 'aria-label': vi ? 'Hai cây thước trên một cái nền, kèm số chỉ của từng cây.' : 'Two rods on a floor, each with its reading.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), X = x => 320 + 56 * x, Y = y => 312 - 54 * y;
  const minus = v => String(v).replace('-', '−'), name = v => `(${minus(v[0])}${vi ? ';' : ','} ${minus(v[1])})`;
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w });
  const text = (x, y, s, c = INK, size = 16, weight = 400) => el('text', { x, y, fill: c, 'font-size': size, 'font-weight': weight, 'text-anchor': 'middle' }, s);
  const sign = v => v > 0 ? '+' : v < 0 ? '−' : '0', hue = v => v > 0 ? ORANGE : v < 0 ? BLUE : GREY;
  const floors = NAMES.map((s, k) => el('button', { type: 'button', onclick: () => { floor = k; rod = -1; draw(); } }, s));
  const rods = RODS.map((v, k) => el('button', { type: 'button', onclick: () => { rod = k; draw(); } }, name(v)));
  function draw() {
    const f = FLOORS[floor], kids = [];
    if (rod >= 0) tried[floor].add(rod);
    for (let x = -5; x <= 5; x++) kids.push(line(X(x), Y(0), X(x), Y(5), '#e6e0d0', 1.2), text(X(x), Y(0) + 24, minus(x), GREY, 15));
    for (let y = 0; y <= 5; y++) kids.push(line(X(-5), Y(y), X(5), Y(y), y ? '#e6e0d0' : GREY, y ? 1.2 : 2));
    // the signs of all rods that were tried on this floor stay on the paper
    tried[floor].forEach(k => [RODS[k], partner(f, RODS[k])].forEach(u => {
      const h = height(f, u);
      kids.push(el('circle', { cx: X(u[0]), cy: Y(u[1]), r: 11, fill: '#fff', stroke: hue(h), 'stroke-width': 1.5 }), text(X(u[0]), Y(u[1]) + 6, sign(h), hue(h), 18, 700));
    }));
    kids.push(el('circle', { cx: X(0), cy: Y(0), r: 5, fill: INK }));
    floors.forEach((e, k) => e.setAttribute('aria-pressed', String(k === floor)));
    rods.forEach((e, k) => e.setAttribute('aria-pressed', String(k === rod)));
    // no rod is laid down before the reader has made a guess for this floor
    if (rod < 0) {
      svg.replaceChildren(...kids);
      say.textContent = vi ? `Bạn đoán nền ${NAMES[floor]} có ra được hai dấu cộng không? Đoán xong hãy chọn cây thước thứ nhất.` : `Do you expect two pluses on the floor ${NAMES[floor]}? Make your guess, then choose a first rod.`;
      return;
    }
    const v = RODS[rod], w = partner(f, v), a = height(f, v), b = height(f, w);
    [[v, a], [w, b]].forEach(([u, h]) => {
      const q = 1 - 13 / Math.hypot(56 * u[0], 54 * u[1]);
      kids.push(arrow(X(0), Y(0), X(u[0] * q), Y(u[1] * q), hue(h), 4));
    });
    svg.replaceChildren(...kids);
    const flat = f[1] * v[0] + 2 * f[2] * v[1] === 0 && 2 * f[0] * v[0] + f[1] * v[1] === 0;
    const one = vi ? `Cây thứ nhất ${name(v)} đo với chính nó được ${minus(a)}. ` : `The first rod ${name(v)} reads ${minus(a)}. `;
    const two = flat
      ? (vi ? `Nó đo với mũi tên nào cũng được 0, nên ta lấy ${name(w)} làm cây thứ hai, cây này đo với chính nó được ${minus(b)}. ` : `It reads 0 with every arrow, so we take ${name(w)} as the second one, which reads ${minus(b)}. `)
      : (vi ? `Cây thứ hai ${name(w)} đo với cây thứ nhất được 0, đo với chính nó được ${minus(b)}. ` : `The second rod ${name(w)} reads 0 with the first one and ${minus(b)} with itself. `);
    const good = a > 0 && b > 0, n = tried[floor].size;
    const end = good ? (vi ? 'Hai dấu cộng!' : 'Two pluses!') : (vi ? 'Chưa được hai dấu cộng.' : 'These are not two pluses.');
    const count = vi ? ` Trên nền này bạn đã thử ${n} trong số 8 cây thứ nhất.` : ` On this floor you have tried ${n} of the 8 first rods.`;
    say.textContent = one + two + end + count;
  }
  const label = s => el('p', {}, s);
  box.append(svg, say, label(vi ? 'Cái nền' : 'The floor'), el('div', { class: 'row' }, ...floors), label(vi ? 'Cây thước thứ nhất' : 'The first rod'), el('div', { class: 'row' }, ...rods)); draw();
});
