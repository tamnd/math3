Tales.start('rolling-wheel', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1d4ed8', ORANGE = '#c2410c', SAND = '#f1e7d0';
  const names = vi ? ['một bước chân', 'ngón tay cái', 'mảnh hơn sợi tóc'] : ['a step', 'a thumb', 'thinner than a hair'];
  let guess = null, n = 0, top = 2n, low = 1n; // the car stands at top/low, its partner at 2 low/top
  const svg = el('svg', { viewBox: '0 0 500 200', role: 'img', 'aria-label': vi ? 'Đoạn ray giữa xe và số đi cặp, luôn vẽ rộng bằng cả hình' : 'The stretch between the car and its partner, always drawn as wide as the picture' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), ask = el('div', { class: 'row' }), row = el('div', { class: 'row' });
  const button = (label, name, act, on) => el('button', { type: 'button', 'aria-label': name, 'aria-pressed': String(!!on), onclick: act }, label);
  const word = (x, y, words, colour, size = 17) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 600, fill: colour }, String(words));
  function fraction(x, y, a, b, colour) {
    if (b === 1n) return [word(x, y + 6, a, colour, 20)];
    const w = 6 + 4.6 * String(a).length;
    return [word(x, y - 6, a, colour), el('line', { x1: x - w, y1: y, x2: x + w, y2: y, stroke: colour, 'stroke-width': 2 }), word(x, y + 18, b, colour)];
  }
  function long() { // 5 metres times (top/low - 2 low/top), which is 5 (top² - 2 low²) / (top low)
    const m = 5 * Number(top * top - 2n * low * low) / (Number(top) * Number(low));
    const put = (v, unit) => `${String(+v.toPrecision(2)).replace('.', vi ? ',' : '.')} ${unit}`;
    if (m >= 1) return put(m, 'm');
    if (m >= .01) return put(m * 100, 'cm');
    if (m >= 1e-5) return put(m * 1000, 'mm');
    return vi ? `${put(m * 1e12, '')}phần nghìn tỉ của một mét` : `${put(m * 1e12, '')}millionths of a millionth of a metre`;
  }
  function draw() {
    const L = 70, R = 430, a = top % 2n === 0n ? low : 2n * low, b = top % 2n === 0n ? top / 2n : top;
    const kids = [el('rect', { width: 500, height: 200, fill: '#fff' }), el('line', { x1: 10, y1: 110, x2: 490, y2: 110, stroke: INK, 'stroke-width': 5 })];
    kids.push(el('rect', { x: R - 36, y: 74, width: 72, height: 14, rx: 3, fill: '#b08a5b', stroke: INK, 'stroke-width': 2 }), ...[-20, 20].map(d => el('circle', { cx: R + d, cy: 98, r: 10, fill: SAND, stroke: INK, 'stroke-width': 2 })));
    kids.push(el('polygon', { points: `${L},106 ${L - 7},92 ${L + 7},92`, fill: ORANGE }), word(L, 82, vi ? 'số đi cặp' : 'partner', ORANGE, 16), word(R, 62, vi ? 'xe' : 'the car', BLUE, 16));
    kids.push(...fraction(L, 146, a, b, ORANGE), ...fraction(R, 146, top, low, BLUE), el('line', { x1: L, y1: 30, x2: R, y2: 30, stroke: INK, 'stroke-width': 1.6 }), ...[L, R].map(x => el('line', { x1: x, y1: 23, x2: x, y2: 37, stroke: INK, 'stroke-width': 1.6 })), word(250, 21, long(), INK, 16));
    svg.replaceChildren(...kids);
    ask.replaceChildren(el('span', {}, vi ? 'Sau ba lần lăn, bạn đoán đoạn ray dài bằng:' : 'After three rolls in all, your guess is:'), ...names.map((name, k) => button(name, name, () => { guess = k; draw(); }, guess === k)));
    row.replaceChildren(...(guess === null ? [] : [
      ...(n < 5 ? [button(vi ? 'lăn' : 'roll', vi ? 'lăn xe tới điểm chính giữa' : 'roll the car to the middle', () => { [top, low] = n ? [top * top + 2n * low * low, 2n * top * low] : [3n, 2n]; n++; draw(); })] : []),
      ...(n ? [button(vi ? 'về số 2' : 'back to 2', vi ? 'đưa xe về số 2' : 'bring the car back to 2', () => { n = 0; top = 2n; low = 1n; draw(); })] : [])]));
    if (guess === null) { say.textContent = vi ? 'Đoán trước đã. Xe đang đứng ở 2.' : 'Guess first. The car stands at 2.'; return; }
    const over = top * top - 2n * low * low;
    say.textContent = (vi ? `Số lần lăn: ${n}. Đoạn ray dài ${long()}. ` : `Rolls: ${n}. The stretch is ${long()} long. `)
      + (n ? (vi ? `Bình phương của tử số hơn hai lần bình phương của mẫu số ${over} đơn vị. Xe còn ở bên phải chỗ kêu.` : `The square of the upper number is twice the square of the lower number, and ${over} more. The car is still behind the click.`) : '')
      + (n === 3 ? (vi ? (guess === 2 ? ' Bạn đoán đúng.' : ` Bạn đã đoán: ${names[guess]}. Đoạn này còn mảnh hơn sợi tóc.`) : guess === 2 ? ' Your guess was right.' : ` Your guess was: ${names[guess]}. It is thinner than a hair.`) : '');
  }
  box.append(svg, say, ask, row);
  draw();
});
