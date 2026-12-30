// Two plays of the workshop of Chapter 7. The first builds a field with a number that is given.
Tales.start('field-maker', (box, lang) => {
  const { el, num } = Tales, T = (e, v) => lang === 'vi' ? v : e, k = 26, W = 16.6 * k, H = 8.9 * k, X = x => (x + 8.3) * k, Y = y => H - (y + .45) * k;
  const BLUE = '#1d4ed8', ORANGE = '#c2410c', minus = n => String(n).replace('-', '−');
  let j = 0, s = [3, 1, 1, 2];
  const det = () => s[0] * s[3] - s[2] * s[1], long = i => Math.hypot(s[i], s[i + 1]), side = i => `(${minus(s[i])}, ${minus(s[i + 1])})`;
  const jobs = [
    { name: T('The garden', 'Mảnh vườn'), from: [3, 1, 1, 2], ok: () => det() === 5, ask: T('This is the garden of tale 7.1. How many squares is it large? Guess, and then look at the number.', 'Đây là mảnh vườn của truyện 7.1. Nó rộng mấy ô? Bạn đoán đi, rồi xem con số.') },
    { name: T('Seven', 'Số bảy'), from: [3, 1, 1, 2], ok: () => det() === 7, ask: T('Order: a field with the number 7.', 'Đơn đặt hàng: một thửa ruộng có con số 7.') },
    { name: T('Minus six', 'Âm sáu'), from: [3, 1, 1, 2], ok: () => det() === -6, ask: T('Order: a field with the number −6.', 'Đơn đặt hàng: một thửa ruộng có con số −6.') },
    { name: T('No grass', 'Không có cỏ'), from: [3, 1, 1, 2], ok: () => det() === 0 && long(0) > 0 && long(2) > 0, ask: T('Order: a field with two real sides and without any grass.', 'Đơn đặt hàng: một thửa ruộng có hai cạnh hẳn hoi mà không có ngọn cỏ nào.') },
    { name: T('One square, long sides', 'Một ô, cạnh dài'), from: [1, 0, 0, 1], ok: () => Math.abs(det()) === 1 && long(0) > 3 && long(2) > 3, ask: T('Order: a field as large as one square, with both sides longer than 3.', 'Đơn đặt hàng: một thửa ruộng rộng đúng một ô, mà cạnh nào cũng dài hơn 3.') }];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T('A leaning field on squared paper. Two arrows are its sides', 'Một thửa ruộng nghiêng trên giấy kẻ ô. Hai mũi tên là hai cạnh') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  function draw(post) {
    const kids = [el('rect', { width: W, height: H, fill: '#eef4e0' })];
    for (let x = -8; x <= 8; x++) kids.push(el('line', { x1: X(x), x2: X(x), y1: Y(0), y2: Y(8), stroke: x ? '#c4d3ad' : '#7d9560', 'stroke-width': x ? 1 : 2 }));
    for (let y = 0; y <= 8; y++) kids.push(el('line', { x1: X(-8), x2: X(8), y1: Y(y), y2: Y(y), stroke: y ? '#c4d3ad' : '#7d9560', 'stroke-width': y ? 1 : 2 }));
    const c = [[0, 0], [s[0], s[1]], [s[0] + s[2], s[1] + s[3]], [s[2], s[3]]];
    kids.push(el('polygon', { points: c.map(p => `${X(p[0])},${Y(p[1])}`).join(' '), fill: '#7fa65a', 'fill-opacity': .45, stroke: '#1f2430', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
    if (long(0)) kids.push(Tales.arrow(X(0), Y(0), X(s[0]), Y(s[1]), BLUE, 4));
    if (long(2)) kids.push(Tales.arrow(X(0), Y(0), X(s[2]), Y(s[3]), ORANGE, 4));
    kids.push(el('circle', { cx: X(0), cy: Y(0), r: 5, fill: '#1f2430' }), el('rect', { x: 14, y: 12, width: 58, height: 28, rx: 4, fill: '#e3bd62', stroke: '#1f2430' }), el('text', { x: 43, y: 32, 'font-size': 18, 'text-anchor': 'middle', fill: '#1f2430' }, post));
    svg.replaceChildren(...kids);
  }
  function sliders() {
    const names = [T('Blue side, to the right', 'Cạnh xanh, sang phải'), T('Blue side, up', 'Cạnh xanh, lên trên'), T('Orange side, to the right', 'Cạnh cam, sang phải'), T('Orange side, up', 'Cạnh cam, lên trên')];
    rows.replaceChildren(...names.map((n, i) => {
      const count = el('span', {}, minus(s[i])), label = el('span', {}, n);
      label.style.minWidth = '11em'; count.style.minWidth = '1.6em';
      return el('div', { class: 'row' }, label, el('input', { type: 'range', min: i % 2 ? 0 : -4, max: 4, step: 1, value: s[i], 'aria-label': n, oninput: e => { s[i] = +e.target.value; count.textContent = minus(s[i]); draw('?'); say.textContent = T(`The two sides are ${side(0)} and ${side(2)}.`, `Hai cạnh là ${side(0)} và ${side(2)}.`); } }), count);
    }));
  }
  function ask() {
    const d = det(), par = n => n < 0 ? `(${minus(n)})` : n, size = Math.abs(d), sum = `${par(s[0])} × ${par(s[3])} − ${par(s[2])} × ${par(s[1])} = ${minus(d)}`;
    draw(minus(d));
    const what = d === 0 ? T('The field has no room for grass.', 'Thửa ruộng không còn chỗ cho cỏ.') : T(`The field is ${size} ${size === 1 ? 'square' : 'squares'} large. Seen along the blue side, the orange side is on the ${d > 0 ? 'left' : 'right'}.`, `Thửa ruộng rộng ${size} ô. Nhìn dọc theo cạnh xanh, cạnh cam ở bên ${d > 0 ? 'trái' : 'phải'}.`);
    const len = T(`The sides are ${num(long(0), 2)} and ${num(long(2), 2)} long.`, `Hai cạnh dài ${num(long(0), 2)} và ${num(long(2), 2)}.`);
    say.textContent = `${sum}. ${what} ${len} ${jobs[j].ok() ? T('This is what was ordered.', 'Đúng thứ người ta đặt.') : T('This is not yet what was ordered.', 'Chưa đúng thứ người ta đặt.')}`;
  }
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  function reset() { s = [...jobs[j].from]; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); sliders(); draw('?'); say.textContent = jobs[j].ask; }
  const swap = el('button', { type: 'button', onclick: () => { s = [s[2], s[3], s[0], s[1]]; sliders(); draw('?'); say.textContent = T('The two sides have exchanged their colours. What does the number do now?', 'Hai cạnh đã đổi màu cho nhau. Bây giờ con số sẽ ra sao?'); } }, T('Exchange the sides', 'Đổi chỗ hai cạnh'));
  box.append(svg, say, rows, el('div', { class: 'row' }, el('button', { type: 'button', onclick: ask }, T('Show the number', 'Xem con số')), swap), el('div', { class: 'row' }, ...modes));
  reset();
});

// The second sends a round pond through five gates.
Tales.start('pond-gate', (box, lang) => {
  const { el } = Tales, T = (e, v) => lang === 'vi' ? v : e, minus = n => String(n).replace('-', '−');
  const R = Math.sqrt(0.2 / Math.PI), CX = 0.7, CY = 0.3, sizes = [10, 20, 40];
  // the four numbers are the images of the two edges of the board: (m0, m1) and (m2, m3)
  const gates = [
    { m: [3, 1, 1, 2], why: T('The number of the gate is 5, and it is good for a round pond too.', 'Con số của cổng là 5, và với ao tròn nó vẫn đúng.') },
    { m: [2, 0, 0, 2], why: T('Twice as long and twice as wide makes four times the water surface.', 'Dài gấp đôi và rộng gấp đôi thì mặt nước gấp bốn.') },
    { m: [1, 0, 2, 1], why: T('This gate only slides the board. The pond becomes long and keeps its size.', 'Cổng này chỉ đẩy nghiêng tấm ván. Ao dài ra mà diện tích vẫn thế.') },
    { m: [1, 2, 3, 1], why: T('The number is −5. The board has been turned over, and the size is still 5 times 80.', 'Con số là −5. Tấm ván đã bị lật, còn diện tích vẫn là 5 lần 80.') },
    { m: [2, 1, 2, 1], why: T('Both edges lie on one line. The pond has become a line too, and there is no water on a line.', 'Hai cạnh nằm trên một đường thẳng. Cái ao cũng thành một vạch, mà vạch thì không có nước.') }];
  let r = 0, n = 0, open = false;
  const number = () => gates[r].m[0] * gates[r].m[3] - gates[r].m[2] * gates[r].m[1], size = () => 80 * Math.abs(number());
  const svg = el('svg', { viewBox: '0 0 440 250', role: 'img', 'aria-label': T('A round pond on a board, and what the gate makes of it', 'Cái ao tròn trên tấm ván, và cái ao sau khi qua cổng') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function cells(k) {
    const out = [];
    for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
      const q = [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]].map(p => [p[0] / k, p[1] / k]);
      const near = Math.hypot(Math.max(a / k - CX, 0, CX - (a + 1) / k), Math.max(b / k - CY, 0, CY - (b + 1) / k));
      if (near < R) out.push({ q, whole: q.every(p => Math.hypot(p[0] - CX, p[1] - CY) <= R) });
    }
    return out;
  }
  function draw() {
    const [a, b, c, d] = gates[r].m, w = a + c, h = b + d, k = Math.min(218 / w, 214 / h), x0 = 208 + (222 - k * w) / 2, y0 = 125 + k * h / 2;
    const P = p => [16 + p[0] * 140, 195 - p[1] * 140], Q = p => [x0 + (a * p[0] + c * p[1]) * k, y0 - (b * p[0] + d * p[1]) * k];
    const poly = (f, pts, o) => el('polygon', { points: pts.map(p => f(p).map(v => v.toFixed(1)).join(',')).join(' '), ...o });
    const board = [[0, 0], [1, 0], [1, 1], [0, 1]], ring = Array.from({ length: 72 }, (_, i) => [CX + R * Math.cos(i * Math.PI / 36), CY + R * Math.sin(i * Math.PI / 36)]);
    const g = [el('rect', { width: 440, height: 250, fill: '#fbf5e4' })], small = cells(sizes[n]);
    for (const f of [P, Q]) {
      if (f === Q && !open) { g.push(el('text', { x: 318, y: 142, 'font-size': 48, 'text-anchor': 'middle', fill: '#5d7a3f' }, '?')); break; }
      g.push(poly(f, board, { fill: '#eef4e0', stroke: '#1f2430' }));
      if (open) small.forEach(s => g.push(poly(f, s.q, { fill: s.whole ? '#8fb8d8' : '#dcebf2', stroke: '#fff', 'stroke-width': n === 2 ? 0.4 : 0.8 })));
      g.push(poly(f, ring, { fill: open ? 'none' : '#8fb8d8', stroke: '#123a6b', 'stroke-width': 2.4 }));
      const o = f([0, 0]);
      g.push(Tales.arrow(...o, ...f([1, 0]), '#1d4ed8', 5), Tales.arrow(...o, ...f([0, 1]), '#c2410c', 3));
    }
    g.push(el('rect', { x: 164, y: 14, width: 40, height: 26, rx: 4, fill: '#e3bd62', stroke: '#1f2430' }), el('text', { x: 184, y: 33, 'font-size': 17, 'text-anchor': 'middle', fill: '#1f2430' }, open ? minus(number()) : '?'));
    svg.replaceChildren(...g);
    guess.forEach(b => { b.disabled = open; }); finer.disabled = !open || n === 2; coarser.disabled = !open || n === 0;
  }
  function count() {
    const small = cells(sizes[n]), one = 400 / sizes[n] ** 2, low = small.filter(s => s.whole).length * one, high = small.length * one, f = Math.abs(number());
    return T(`With ${sizes[n]} squares along each edge, the round pond has between ${low} and ${high} square hands, and the pond behind the gate has between ${low * f} and ${high * f}.`,
      `Khi mỗi cạnh ván chia thành ${sizes[n]} ô, ao tròn rộng từ ${low} đến ${high} gang vuông, còn ao đã qua cổng rộng từ ${low * f} đến ${high * f}.`);
  }
  function answer(v) {
    open = true; draw();
    say.textContent = `${v === size() ? T('Right.', 'Đúng rồi.') : T(`No, it is ${size()}.`, `Chưa đúng, là ${size()}.`)} ${gates[r].why} ${count()}`;
  }
  function start() {
    open = false; n = 0; draw();
    const [a, b, c, d] = gates[r].m;
    say.textContent = T(`Gate ${r + 1} of ${gates.length}. It sends the blue edge to (${a}, ${b}) and the orange edge to (${c}, ${d}). The round pond has 80 square hands. How many has the pond behind the gate?`, `Cổng ${r + 1} trong ${gates.length} cổng. Nó đưa cạnh xanh đến (${a}, ${b}) và cạnh cam đến (${c}, ${d}). Ao tròn rộng 80 gang vuông. Qua cổng rồi, ao rộng bao nhiêu?`);
  }
  const guess = [0, 80, 160, 320, 400].map(v => el('button', { type: 'button', onclick: () => answer(v) }, String(v)));
  const step = d => () => { n += d; draw(); say.textContent = count(); };
  const finer = el('button', { type: 'button', onclick: step(1) }, T('Smaller squares', 'Ô nhỏ hơn')), coarser = el('button', { type: 'button', onclick: step(-1) }, T('Larger squares', 'Ô to hơn'));
  box.append(svg, say, el('div', { class: 'row' }, ...guess), el('div', { class: 'row' }, finer, coarser, el('button', { type: 'button', onclick: () => { r = (r + 1) % gates.length; start(); } }, T('Next gate', 'Cổng tiếp theo'))));
  start();
});
