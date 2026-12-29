Tales.start('hidden-dish', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', RED = '#c2410c', BLUE = '#1d4ed8', INK = '#3b3a36', GOLD = '#c79a2b', SOUP = '#3f8285', CLAY = '#d2a57c', CLAY2 = '#b98a5e';
  // a, the number in front of xy, c, the number of the rim, and the line on which the dish is long
  const DISH = [[5, 6, 5, 8, 6], [3, -2, 3, 8, 2], [5, 4, 2, 6, 5]];
  const WAYS = [[1, 0], [2, 1], [1, 1], [1, 2], [0, 1], [-1, 2], [-1, 1], [-2, 1]];
  let n = 0, asked = new Map(), way = 0, open = false, tried = 0, total = 0;
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Tấm vải phủ một cái đĩa, trên vải có 49 chỗ để hỏi.' : 'A cloth over a dish, with 49 places that you can ask.' });
  const task = el('p', { style: 'font-weight:bold' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const q = (x, y) => { const [a, k, c] = DISH[n]; return a * x * x + k * x * y + c * y * y; };
  const reach = w => { const [x, y] = WAYS[w]; return Math.sqrt(DISH[n][3] / q(x, y)) * Math.hypot(x, y); };
  const OX = 210, OY = 210, U = 62, X = x => OX + U * x, Y = y => OY - U * y;
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 17, anchor = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': anchor }, s);
  const equation = () => { const [a, k, c, r] = DISH[n]; return `${a}x² ${k < 0 ? '−' : '+'} ${Math.abs(k)}xy + ${c}y² = ${r}`; };
  const name = (x, y) => `(${num(x, 0)}; ${num(y, 0)})`.replace(';', vi ? ';' : ',');
  let note = '';
  function ask(x, y) {
    if (open) return;
    const k = x + ',' + y, v = q(x, y), r = DISH[n][3];
    if (!asked.has(k) && (x || y)) asked.set(k, v);
    note = !x && !y ? (vi ? 'Ở chính giữa số luôn là 0. Câu này không tính. ' : 'In the middle it is always 0. This question is free. ')
      : (vi ? `Chỗ ${name(x, y)} có số ${num(v, 0)}: ` : `The place ${name(x, y)} has the number ${num(v, 0)}: `) + (v < r ? (vi ? 'chỗ có súp. ' : 'soup. ') : v === r ? (vi ? 'đúng mép đĩa! ' : 'exactly the rim! ') : (vi ? 'ngoài đĩa. ' : 'outside. '));
    draw();
  }
  function handles(kids) {
    const [x, y] = WAYS[way], L = Math.hypot(x, y), r = reach(way), a = Math.atan2(-y, x) * 180 / Math.PI;
    [0, 180].forEach(t => { const s = t ? -1 : 1; kids.push(el('g', { transform: `translate(${X(s * r * x / L).toFixed(1)} ${Y(s * r * y / L).toFixed(1)}) rotate(${(a + t).toFixed(1)})` },
      el('path', { d: 'M0 -15 C27 -18 27 18 0 15', fill: 'none', stroke: INK, 'stroke-width': 12, 'stroke-linecap': 'round' }), el('path', { d: 'M0 -15 C27 -18 27 18 0 15', fill: 'none', stroke: CLAY2, 'stroke-width': 8, 'stroke-linecap': 'round' }))); });
  }
  function draw() {
    const kids = [el('rect', { x: 8, y: 8, width: 404, height: 404, rx: 6, fill: open ? '#e3cfa9' : '#efe7d6', stroke: '#c9bfa8', 'stroke-width': 3 })], r = DISH[n][3];
    if (!open) for (let y = 28; y < 408; y += 22) kids.push(line(18, y, 402, y, '#e3d9c3', 5));
    if (open) {
      const p = []; for (let i = 0; i < 180; i++) { const t = i * Math.PI / 90, x = Math.cos(t), y = Math.sin(t), d = Math.sqrt(r / q(x, y)); p.push(X(d * x).toFixed(1) + ',' + Y(d * y).toFixed(1)); }
      handles(kids);
      kids.push(el('polygon', { points: p.join(' '), fill: CLAY, stroke: INK, 'stroke-width': 2.5 }));
    }
    const [wx, wy] = WAYS[way], m = 3 / Math.max(Math.abs(wx), Math.abs(wy));
    kids.push(line(X(-m * wx), Y(-m * wy), X(m * wx), Y(m * wy), GOLD, 3.5, { 'stroke-dasharray': '9 8' }));
    for (let y = 3; y >= -3; y--) for (let x = -3; x <= 3; x++) {
      const k = x + ',' + y, v = !x && !y ? 0 : asked.get(k), c = v < r ? SOUP : v > r ? RED : INK;
      const g = v === undefined ? [el('circle', { cx: X(x), cy: Y(y), r: 4, fill: '#8d8473' })] : [el('circle', { cx: X(x), cy: Y(y), r: 17, fill: '#fff', stroke: c, 'stroke-width': 3 }), text(X(x), Y(y) + 6, num(v, 0), c)];
      kids.push(el('g', { ...(open ? {} : { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': name(x, y) + (v === undefined ? '' : ': ' + num(v, 0)), 'data-at': k, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ask(x, y); svg.querySelector(`[data-at="${k}"]`)?.focus(); } } }), onclick: () => ask(x, y) }, el('rect', { x: X(x) - 31, y: Y(y) - 31, width: 62, height: 62, fill: 'transparent' }), ...g));
    }
    [[vi ? `dưới ${r}: có súp` : `less than ${r}: soup`, SOUP], [vi ? `đúng ${r}: mép đĩa` : `exactly ${r}: the rim`, INK], [vi ? `trên ${r}: ngoài đĩa` : `more than ${r}: floor`, RED]].forEach(([s, c], i) => kids.push(el('circle', { cx: 440, cy: 60 + 36 * i, r: 9, fill: '#fff', stroke: c, 'stroke-width': 3 }), text(458, 66 + 36 * i, s, c, 17, 'start')));
    kids.push(text(430, 196, (vi ? 'số câu đã hỏi: ' : 'questions: ') + num(asked.size, 0), INK, 18, 'start'));
    if (open) kids.push(text(430, 246, equation(), INK, 18, 'start'));
    svg.replaceChildren(...kids);
    task.textContent = open && n === 2 ? (vi ? `Xong cả ba cái đĩa, hết ${num(total, 0)} câu hỏi.` : `All three dishes are done, with ${num(total, 0)} questions.`) : (vi ? `Đĩa ${n + 1} trên 3. Cái đĩa dài theo đường nào?` : `Dish ${n + 1} of 3. On which line is the dish long?`);
    say.textContent = note + (open ? '' : vi ? `Đường vàng đi qua chỗ ${name(...WAYS[way])}.` : `The golden line goes through the place ${name(...WAYS[way])}.`);
    next.style.display = open ? '' : 'none'; next.textContent = n === 2 ? (vi ? 'Chơi lại' : 'Play again') : (vi ? 'Đĩa tiếp theo' : 'Next dish');
    for (const x of [back, on, put]) x.disabled = open;
  }
  function press() {
    const good = DISH[n][4], a = reach(way), b = reach(good); tried++;
    if (way !== good) {
      note = vi ? `Gắn vào đây thì tay cầm chỉ cách tâm ${num(a, 2)}. Có một đường dài hơn. Hỏi thêm vài chỗ nữa xem. ` : `Here the handles would be only ${num(a, 2)} from the middle. There is a longer line. Ask some more places. `;
      draw(); return;
    }
    open = true; total += asked.size;
    const tail = n === 0 ? (vi ? 'Đường này có con số nhỏ nhất.' : 'This is the line with the smallest number.')
      : n === 1 ? (vi ? 'Lần này đĩa nằm theo hướng kia, vì số đứng trước xy là số âm.' : 'This time it lies the other way, because the number in front of xy is negative.')
        : (vi ? 'Mẹo: chỉ cần ba câu, (1; 0), (0; 1) và (1; 1), là biết cả phương trình.' : 'A trick: three questions, (1, 0), (0, 1) and (1, 1), give you the whole equation.');
    note = (vi ? `Đúng rồi. Mép đĩa ở đây cách tâm ${num(b, 2)}, xa nhất. ` : `Right. Here the rim is ${num(b, 2)} from the middle, and nowhere is it farther. `) + tail; draw();
  }
  const button = (label, act) => el('button', { type: 'button', onclick: act }, label);
  const turn = d => () => { way = (way + d + 8) % 8; note = ''; draw(); };
  const back = button(vi ? '↻ xoay đường vàng' : '↻ turn the line', turn(-1)), on = button(vi ? '↺ xoay đường vàng' : '↺ turn the line', turn(1)), put = button(vi ? 'Gắn tay cầm ở đây' : 'Put the handles here', press);
  const next = button('', () => { if (n === 2) { n = 0; total = 0; } else n++; asked = new Map(); way = 0; open = false; tried = 0; note = ''; draw(); });
  box.append(task, svg, say, el('div', { class: 'row' }, back, on, put, next));
  draw();
});
