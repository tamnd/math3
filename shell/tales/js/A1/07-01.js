Tales.start('field', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', k = 25, W = 16.6 * k, H = 8.9 * k, X = x => (x + 8.3) * k, Y = y => H - (y + .45) * k;
  const minus = n => String(n).replace('-', '−'), det = () => s[0] * s[3] - s[2] * s[1];
  const long = i => Math.hypot(s[i], s[i + 1]);
  const jobs = [
    { name: vi ? 'Ruộng cũ' : 'The old field', from: [3, 1, 1, 2], ok: () => det() === 5, ask: vi ? 'Đây là ruộng của ông Gregory và bà Queenie. Nó nuôi được mấy con ngỗng? Hãy đoán rồi hỏi tấm biển đồng.' : 'This is the field of Gregory and Queenie. How many geese does it feed? Guess, and then ask the brass plate.' },
    { name: vi ? 'Bảy con ngỗng' : 'Seven geese', from: [3, 1, 1, 2], ok: () => det() === 7, ask: vi ? 'Hãy làm một thửa ruộng nuôi được đúng bảy con ngỗng, với số 7 trên biển.' : 'Make a field for exactly seven geese, with a 7 on the plate.' },
    { name: vi ? 'Âm sáu' : 'Minus six', from: [3, 1, 1, 2], ok: () => det() === -6, ask: vi ? 'Hãy làm một thửa ruộng có số −6 trên biển.' : 'Make a field with a −6 on the plate.' },
    { name: vi ? 'Không có cỏ' : 'No grass', from: [3, 1, 1, 2], ok: () => det() === 0 && long(0) > 0 && long(2) > 0, ask: vi ? 'Hãy làm một thửa ruộng có hai cạnh đàng hoàng mà không có lấy một ngọn cỏ.' : 'Make a field that has two proper sides and not one blade of grass.' },
    { name: vi ? 'Một con ngỗng, hàng rào dài' : 'One goose, long fences', from: [1, 0, 0, 1], ok: () => Math.abs(det()) === 1 && long(0) > 3 && long(2) > 3, ask: vi ? 'Hãy làm một thửa ruộng cho đúng một con ngỗng, mà cạnh nào cũng dài hơn ba ô.' : 'Make a field for just one goose, and let both sides be longer than three squares.' }];
  let j = 0, s = [3, 1, 1, 2];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Thửa ruộng nghiêng trên lưới ô vuông, với hai cạnh là hai mũi tên' : 'The leaning field on a grid of squares, with two arrows as its sides' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const side = i => `(${minus(s[i])}, ${minus(s[i + 1])})`;
  function draw(plate) {
    const kids = [el('rect', { width: W, height: H, fill: '#b9cf97' })];
    for (let x = -8; x <= 8; x++) kids.push(el('line', { x1: X(x), x2: X(x), y1: Y(0), y2: Y(8), stroke: x ? '#a3ba82' : '#7d9560', 'stroke-width': x ? 1 : 2 }));
    for (let y = 0; y <= 8; y++) kids.push(el('line', { x1: X(-8), x2: X(8), y1: Y(y), y2: Y(y), stroke: y ? '#a3ba82' : '#7d9560', 'stroke-width': y ? 1 : 2 }));
    const c = [[0, 0], [s[0], s[1]], [s[0] + s[2], s[1] + s[3]], [s[2], s[3]]];
    kids.push(el('polygon', { points: c.map(p => `${X(p[0])},${Y(p[1])}`).join(' '), fill: '#e4efcf', stroke: '#1f2430', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
    if (long(0)) kids.push(Tales.arrow(X(0), Y(0), X(s[0]), Y(s[1]), '#1d4ed8', 4));
    if (long(2)) kids.push(Tales.arrow(X(0), Y(0), X(s[2]), Y(s[3]), '#c2410c', 4));
    kids.push(el('circle', { cx: X(0), cy: Y(0), r: 5, fill: '#1f2430' }), el('rect', { x: 14, y: 12, width: 58, height: 28, rx: 4, fill: '#c9a13b', stroke: '#1f2430' }), el('text', { x: 43, y: 32, 'font-size': 18, 'text-anchor': 'middle', fill: '#1f2430' }, plate));
    svg.replaceChildren(...kids);
  }
  function sliders() {
    const names = vi ? ['Cạnh xanh, sang đông', 'Cạnh xanh, lên bắc', 'Cạnh đỏ, sang đông', 'Cạnh đỏ, lên bắc'] : ['Blue side, east', 'Blue side, north', 'Red side, east', 'Red side, north'];
    rows.replaceChildren(...names.map((n, i) => {
      const count = el('span', {}, minus(s[i])), label = el('span', {}, n);
      label.style.minWidth = '11em'; count.style.minWidth = '1.6em';
      return el('div', { class: 'row' }, label, el('input', { type: 'range', min: i % 2 ? 0 : -4, max: 4, step: 1, value: s[i], 'aria-label': n, oninput: e => { s[i] = +e.target.value; count.textContent = minus(s[i]); draw('?'); say.textContent = vi ? `Hai cạnh: ${side(0)} và ${side(2)}.` : `The two sides: ${side(0)} and ${side(2)}.`; } }), count);
    }));
  }
  function ask() {
    const d = det(), sum = `${minus(s[0])} · ${minus(s[3])} − ${s[2] < 0 ? `(${minus(s[2])})` : s[2]} · ${minus(s[1])} = ${minus(d)}`;
    draw(minus(d));
    const what = d === 0 ? (vi ? 'Ruộng chỉ còn là một đoạn thẳng.' : 'The field is only a line.') : vi ? `Diện tích là ${Math.abs(d)} ô, cạnh đỏ nằm bên tay ${d > 0 ? 'trái' : 'phải'} khi nhìn dọc theo cạnh xanh.` : `The area is ${Math.abs(d)} ${Math.abs(d) === 1 ? 'square' : 'squares'}, and the red side lies on the ${d > 0 ? 'left' : 'right'} when you look along the blue one.`;
    const len = vi ? `Hai cạnh dài ${num(long(0), 2)} và ${num(long(2), 2)}.` : `The sides are ${num(long(0), 2)} and ${num(long(2), 2)} long.`;
    say.textContent = `${sum}. ${what} ${len} ${jobs[j].ok() ? (vi ? 'Đúng rồi!' : 'That is it!') : (vi ? 'Đây chưa phải thửa ruộng cô Gwen cần.' : 'That is not yet the field that Gwen asks for.')}`;
  }
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  function reset() { s = [...jobs[j].from]; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); sliders(); draw('?'); say.textContent = jobs[j].ask; }
  const swap = el('button', { type: 'button', onclick: () => { s = [s[2], s[3], s[0], s[1]]; sliders(); draw('?'); say.textContent = vi ? 'Hai cạnh đã đổi tên cho nhau. Ruộng vẫn là thửa ruộng ấy.' : 'The two sides have changed names. It is still the same field.'; } }, vi ? 'Đổi hai cạnh cho nhau' : 'Change the two sides over');
  box.append(svg, say, rows, el('div', { class: 'row' }, el('button', { type: 'button', onclick: ask }, vi ? 'Hỏi tấm biển đồng' : 'Ask the brass plate'), swap), el('div', { class: 'row' }, ...modes)); reset();
});
