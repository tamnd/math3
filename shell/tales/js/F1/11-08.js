Tales.start('remainder-walk', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1d4ed8', RED = '#c2410c', SAND = '#f1e7d0', ROOF = '#e2a27c';
  const names = vi ? ['3 chữ số', '6 chữ số', '20 chữ số', 'không bao giờ'] : ['3 digits', '6 digits', '20 digits', 'never'];
  let guess = null, q = 7, path = [1], digits = '';
  const svg = el('svg', { viewBox: '0 0 500 330', role: 'img', 'aria-label': vi ? 'Mỗi số dư một ngôi nhà, và đường đi của phép chia' : 'One house for each remainder, and the walk of the division' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), ask = el('div', { class: 'row' }), row = el('div', { class: 'row' });
  const button = (label, name, act, on) => el('button', { type: 'button', 'aria-label': name, 'aria-pressed': String(!!on), onclick: act }, label);
  const at = k => { const t = 2 * Math.PI * k / q - Math.PI / 2; return [250 + 128 * Math.cos(t), 168 + 128 * Math.sin(t)]; };
  function arrow(a, b, colour) {
    if (a === b) { const [x, y] = at(a), dx = (x - 250) / 128, dy = (y - 168) / 128; return [el('circle', { cx: x - 30 * dx, cy: y - 30 * dy, r: 13, fill: 'none', stroke: colour, 'stroke-width': 3 })]; }
    const [x1, y1] = at(a), [x2, y2] = at(b), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const tx = x2 - 25 * ux, ty = y2 - 25 * uy, bx = tx - 12 * ux, by = ty - 12 * uy;
    return [el('line', { x1: x1 + 22 * ux, y1: y1 + 22 * uy, x2: bx, y2: by, stroke: colour, 'stroke-width': 3 }), el('polygon', { points: `${tx},${ty} ${bx - 6 * uy},${by + 6 * ux} ${bx + 6 * uy},${by - 6 * ux}`, fill: colour })];
  }
  function draw() {
    const now = path[path.length - 1], first = path.indexOf(now), back = first < path.length - 1, over = back || now === 0, kids = [el('rect', { width: 500, height: 330, fill: '#fff' })];
    for (let i = 1; i < path.length; i++) kids.push(...arrow(path[i - 1], path[i], over && back && i > first ? RED : BLUE));
    for (let k = 0; k < q; k++) {
      const [x, y] = at(k), on = k === now;
      kids.push(el('rect', { x: x - 14, y: y - 8, width: 28, height: 22, fill: on ? '#cfdcf5' : SAND, stroke: INK, 'stroke-width': 2 }), el('polygon', { points: `${x - 18},${y - 8} ${x},${y - 23} ${x + 18},${y - 8}`, fill: ROOF, stroke: INK, 'stroke-width': 2 }), el('text', { x, y: y + 9, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: INK }, String(k)));
    }
    kids.push(el('text', { x: 250, y: 174, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 600, fill: INK }, digits ? `0${vi ? ',' : '.'}${digits}` : `1 : ${q}`));
    svg.replaceChildren(...kids);
    ask.replaceChildren(el('span', {}, vi ? 'Với 1 chia 7, bạn đoán:' : 'For 1 divided by 7, your guess:'), ...names.map((name, k) => button(name, name, () => { guess = k; draw(); }, guess === k)));
    row.replaceChildren(...(guess === null ? [] : [
      ...(over ? [] : [button(vi ? 'đi một bước' : 'one step', vi ? 'làm thêm một bước chia' : 'make one step of the division', () => { digits += Math.floor(10 * now / q); path.push(10 * now % q); draw(); })]),
      ...(over || q !== 7 ? [7, 8, 12, 13].map(n => button(`1 : ${n}`, vi ? `bắt đầu chia 1 cho ${n}` : `start to divide 1 by ${n}`, () => { q = n; path = [1]; digits = ''; draw(); }, n === q)) : [])]));
    if (guess === null) { say.textContent = vi ? 'Đoán trước đã. Sau bao nhiêu chữ số thì tới một nhà đã từng qua?' : 'Guess first. After how many digits do you come to a house where you have been?'; return; }
    if (path.length === 1) { say.textContent = vi ? `Bạn đang ở nhà số 1. Còn dư 1, tức là 10 phần mười. Có ${q} ngôi nhà.` : `You stand in house 1. The remainder is 1, and that is ten tenths. There are ${q} houses.`; return; }
    const from = path[path.length - 2], d = digits[digits.length - 1];
    say.textContent = (vi ? `10 · ${from} = ${d} · ${q} + ${now}. Viết ${d}, sang nhà số ${now}. ` : `10 · ${from} = ${d} · ${q} + ${now}. Write ${d}, go to house ${now}. `)
      + (now === 0 ? (vi ? `Không còn dư nữa, sau ${digits.length} chữ số thì phép chia dừng.` : `Nothing is left over, and after ${digits.length} digits the division stops.`)
        : back ? (vi ? `Nhà này bạn đã qua rồi, sau ${digits.length} chữ số. Từ đây mọi thứ lặp lại.` : `You have been in this house before. That took ${digits.length} digits, and from here on all repeats.`) : '')
      + (over && q === 7 ? (vi ? (guess === 1 ? ' Bạn đoán đúng.' : ` Bạn đã đoán: ${names[guess]}.`) : guess === 1 ? ' Your guess was right.' : ` Your guess was: ${names[guess]}.`) : '');
  }
  box.append(svg, say, ask, row);
  draw();
});
