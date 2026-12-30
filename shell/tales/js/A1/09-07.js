// Two plays: the coins of the three squares, and a lamp with two numbers.
Tales.start('three-squares', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', TINT = ['#8fb3d9', '#e3a45c', '#8db28f'];
  const NAME = vi ? ['Đồng Hồ', 'Đài Phun Nước', 'Sách'] : ['Clock', 'Fountain', 'Book'];
  const COINS = [0, 0.25, 0.5, 0.75], SAY = ['0', '¼', '½', '¾'];
  let start = 0, stay = [2, 2, 2], x = [1, 0, 0], red = 0, rounds = 0;
  // one round: a part of each heap stays, and the rest goes to the next square
  const step = v => v.map((_, i) => COINS[stay[i]] * v[i] + (1 - COINS[stay[(i + 2) % 3]]) * v[(i + 2) % 3]);
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Ba chiếc hộp nối thành vòng, mỗi hộp là một quảng trường. Hạt đậu đỏ nằm ở một trong ba hộp.' : 'Three boxes in a ring, one for each square. The red bean is in one of them.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function draw() {
    const kids = [];
    x.forEach((v, i) => {
      const X = 60 + 200 * i;
      kids.push(
        el('text', { x: X + 60, y: 26, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: INK }, NAME[i]),
        el('rect', { x: X, y: 42, width: 120, height: 200, fill: '#fff' }),
        el('rect', { x: X, y: 242 - 200 * v, width: 120, height: 200 * v, fill: TINT[i] }));
      if (i === 1) kids.push(el('line', { x1: X - 10, x2: X + 130, y1: 142, y2: 142, stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '7 5' }), el('text', { x: X + 136, y: 148, 'font-size': 19, fill: RED }, '½'));
      kids.push(
        el('rect', { x: X, y: 42, width: 120, height: 200, rx: 5, fill: 'none', stroke: INK, 'stroke-width': 2 }),
        el('text', { x: X + 60, y: 272, 'text-anchor': 'middle', 'font-size': 22, fill: INK }, num(100 * v, 1) + ' %'));
      if (i < 2) kids.push(Tales.arrow(X + 130, 200, X + 190, 200, INK, 3));
      if (red === i) kids.push(el('ellipse', { cx: X + 98, cy: 226, rx: 13, ry: 9, fill: '#c8372d', stroke: '#fff', 'stroke-width': 2 }));
    });
    kids.push(el('path', { d: 'M520 282 C520 326 120 326 120 292', fill: 'none', stroke: INK, 'stroke-width': 3 }), Tales.arrow(120, 304, 120, 280, INK, 3));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const next = step(x), rest = next.every((v, i) => Math.abs(v - x[i]) < 0.0005), half = Math.abs(x[1] - 0.5) < 0.001;
    const parts = x.map((v, i) => `${NAME[i]} ${num(100 * v, 1)}`).join(vi ? '; ' : ', ');
    let s = vi ? `Lượt ${rounds}. Phần trăm số đậu: ${parts}. Hạt đỏ ở ${NAME[red]}. ` : `Round ${rounds}. Per cent of the beans: ${parts}. The red bean is in ${NAME[red]}. `;
    if (stay.every(k => !k)) s += vi ? 'Hạt nào cũng luôn đi tiếp, nên cả đống chạy vòng mãi, không bao giờ yên.' : 'Every bean always goes on, so the heap runs round for ever and never rests.';
    else if (rest && half) s += vi ? 'Đúng một nửa! Bắt đầu chỗ khác cũng ra như thế, bạn thử xem. Và còn một cách khác nữa.' : 'That is one half! Another start gives the same, so try one. And there is a second way.';
    else if (rest) s += vi ? 'Các phần đã yên, nhưng ô giữa chưa đúng một nửa. Hãy đổi một đồng xu.' : 'The shares are at rest, but the middle box is not at one half. Change a coin.';
    else s += vi ? 'Các phần còn đang đổi.' : 'The shares are still moving.';
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const coins = NAME.map((_, i) => button('', '', () => { stay[i] = (stay[i] + 1) % 4; again(); }));
  function show() {
    coins.forEach((c, i) => {
      c.textContent = `${NAME[i]}: ${SAY[stay[i]]}`;
      c.setAttribute('aria-label', vi ? `${NAME[i]}: ở lại với xác suất ${SAY[stay[i]]}. Bấm để đổi đồng xu.` : `${NAME[i]}: stays with the chance ${SAY[stay[i]]}. Press to change the coin.`);
    });
    draw(); tell();
  }
  const again = () => { x = [0, 0, 0]; x[start] = 1; red = start; rounds = 0; show(); };
  const go = k => () => { for (let j = 0; j < k; j++) { x = step(x); if (Math.random() >= COINS[stay[red]]) red = (red + 1) % 3; rounds++; } show(); };
  box.append(svg, say,
    el('div', { class: 'row' },
      button(vi ? 'Một lượt' : 'One round', vi ? 'Làm một lượt' : 'Play one round', go(1)),
      button(vi ? '30 lượt' : '30 rounds', vi ? 'Làm ba mươi lượt' : 'Play thirty rounds', go(30)),
      button(vi ? 'Bắt đầu chỗ khác' : 'Start elsewhere', vi ? 'Bỏ tất cả đậu vào quảng trường kế tiếp rồi bắt đầu lại' : 'Put all beans in the next square and begin again', () => { start = (start + 1) % 3; again(); })),
    el('p', {}, vi ? 'Xác suất ở lại của đồng xu ở mỗi quảng trường (bấm để đổi, đậu sẽ về chỗ xuất phát):' : 'The chance that the coin of each square says "stay" (press to change it; the beans go back to the start):'),
    el('div', { class: 'row' }, ...coins));
  show();
});

Tales.start('pushed-lamp', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a';
  let a = -0.15, b = 1.5;
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Bên trái: vị trí ngọn đèn trong hai mươi giây. Bên phải: đường đi trong mặt phẳng.' : 'On the left the place of the lamp in twenty seconds. On the right its path in the plane.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X0 = 40, Y0 = 145, W = 15.5, H = 100, CX = 512, clip = 'lamp-' + lang;
  const text = (x, y, s, at = 'middle', fill = INK) => el('text', { x, y, 'text-anchor': at, 'font-size': 16, fill }, s);
  const line = (x1, y1, x2, y2, stroke = GREY) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': 1.5 });
  function draw() {
    const left = [], right = [], N = 800, far = 1e3, cut = v => Math.max(-far, Math.min(far, v));
    for (let k = 0; k <= N; k++) {
      const t = 20 * k / N, r = Math.exp(a * t), c = r * Math.cos(b * t), s = r * Math.sin(b * t);
      left.push(`${(X0 + W * t).toFixed(1)},${cut(Y0 - H * c).toFixed(1)}`);
      right.push(`${cut(CX + H * c).toFixed(1)},${cut(Y0 - H * s).toFixed(1)}`);
    }
    svg.replaceChildren(
      el('defs', {}, el('clipPath', { id: clip + 'l' }, el('rect', { x: X0, y: 25, width: 20 * W, height: 240 })), el('clipPath', { id: clip + 'r' }, el('rect', { x: CX - 120, y: 25, width: 240, height: 240 }))),
      el('rect', { x: X0 + 10 * W, y: Y0 - H / 20, width: 10 * W, height: H / 10, fill: GREY, opacity: 0.45 }),
      line(X0, Y0, X0 + 20 * W, Y0), line(X0, 25, X0, 265), line(X0 + 10 * W, 25, X0 + 10 * W, 265, '#dddddd'),
      line(CX - 120, Y0, CX + 120, Y0), line(CX, 25, CX, 265),
      text(X0 - 8, Y0 - H + 5, '1', 'end'), text(X0 - 8, Y0 + H + 5, num(-1, 0), 'end'), text(X0 + 10 * W, 286, '10'), text(X0 + 20 * W, 286, '20'),
      text(X0 + 5 * W, 286, vi ? 'giây' : 'seconds'), text(X0 + 6, 18, vi ? 'vị trí' : 'place', 'start'), text(CX, 18, vi ? 'đường đi trong mặt phẳng' : 'path in the plane'),
      el('polyline', { points: left.join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 3, 'clip-path': `url(#${clip}l)` }),
      el('polyline', { points: right.join(' '), fill: 'none', stroke: ORANGE, 'stroke-width': 2.5, 'clip-path': `url(#${clip}r)` }),
      el('circle', { cx: CX + H, cy: Y0, r: 5, fill: ORANGE }));
  }
  function tell() {
    const swings = 10 * b / (2 * Math.PI), part = Math.exp(10 * a), often = swings >= 3, small = part <= 0.05;
    const many = 100 * part;
    let s = b ? `λ = ${num(a, 2)} ± ${num(b, 1)}i. ` : `λ = ${num(a, 2)}. `;
    s += vi ? `Trong mười giây: ${num(swings, 1)} lượt đung đưa. Hết mười giây còn ${num(many, many < 10 ? 1 : 0)} phần trăm độ lắc. ` : `In ten seconds: ${num(swings, 1)} swings. After ten seconds ${num(many, many < 10 ? 1 : 0)} per cent of the swing is left. `;
    if (often && small) s += vi ? 'Đạt cả hai điều.' : 'Both parts of the wish are fulfilled.';
    else if (a > 0) s += vi ? 'Vì a lớn hơn 0 nên độ lắc cứ lớn lên, b bằng bao nhiêu cũng thế.' : 'With a greater than 0 the swing grows, whatever b is.';
    else if (a === 0) s += vi ? 'Vì a bằng 0 nên độ lắc không bao giờ giảm.' : 'With a equal to 0 the swing never gets smaller.';
    else if (often) s += vi ? 'Đủ ba lượt rồi, nhưng độ lắc còn quá lớn.' : 'It swings often enough, but too much of the swing is left.';
    else if (small) s += vi ? 'Độ lắc đã đủ nhỏ, nhưng chưa được ba lượt.' : 'The swing is small enough, but it does not swing three times.';
    else s += vi ? 'Chưa đủ ba lượt, và độ lắc còn quá lớn.' : 'It does not swing three times, and too much of the swing is left.';
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const slider = (label, name, min, max, step, value, set) => {
    const out = el('span', {}, num(value, step < 0.1 ? 2 : 1));
    const input = el('input', { type: 'range', name: label, min, max, step, value, 'aria-label': name, oninput: e => { const v = Math.round(+e.target.value / step) * step; set(v || 0); out.textContent = num(v, step < 0.1 ? 2 : 1); show(); } });
    return el('label', {}, label + ' ', input, ' ', out);
  };
  box.append(svg, say, el('div', { class: 'row' },
    slider('a', vi ? 'Số a, độ lắc tắt nhanh hay chậm' : 'The number a, how the swing dies', -0.6, 0.3, 0.05, a, v => { a = v; }),
    slider('b', vi ? 'Số b, đung đưa nhanh hay chậm' : 'The number b, how fast it swings', 0, 4, 0.1, b, v => { b = v; })));
  show();
});
