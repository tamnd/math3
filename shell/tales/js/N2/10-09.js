// Four bills: a net slider, the boxes below and above the snow x^2 + y^2, and the bills that no longer lie between the two sums.
Tales.start('four-bills', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2b6cb0', ORANGE = '#c2570c', GREY = '#8a877e';
  const BILLS = [0.5, 0.6, 0.67, 0.72];
  const names = vi ? ['cô đầu bếp', 'Oliver', 'Alice', 'ông thợ nề'] : ['the cook', 'Oliver', 'Alice', 'the mason'];
  let n = 1, mine = -1;
  const svg = el('svg', { viewBox: '0 0 640 440', role: 'img', 'aria-label': vi ? 'Những cái hộp trong tuyết và trên tuyết, và bốn tờ hóa đơn trên một trục số.' : 'Boxes in the snow and lids over it, and four bills on a line of numbers.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const at = (x, y, z) => `${(135 + (x + y) * 210).toFixed(1)},${(232 + (x - y) * 112 - z * 95).toFixed(1)}`;
  const poly = (points, fill, stroke, more = {}) => el('polygon', { points: points.join(' '), fill, stroke, 'stroke-width': n > 12 ? 0.4 : 1, ...more });
  const text = (x, y, s, c = INK, size = 17, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const sums = () => { let lo = 0, hi = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { lo += i * i + j * j; hi += (i + 1) ** 2 + (j + 1) ** 2; } return [lo / n ** 4, hi / n ** 4]; };
  const slider = el('input', { type: 'range', min: 1, max: 24, step: 1, value: 1, 'aria-label': vi ? 'Số dải theo mỗi hướng' : 'Strips in each direction', oninput: e => { n = +e.target.value; show(); } });
  const picks = BILLS.map((b, i) => el('button', { type: 'button', onclick: () => { mine = i; show(); } }, `${names[i]}: ${num(b, 2)}`));
  function show() {
    const [lo, hi] = sums(), kids = [], lids = [], X = v => 50 + 540 * v, Y = 392;
    for (let i = 0; i < n; i++) for (let j = n - 1; j >= 0; j--) {
      const a = i / n, b = j / n, c = (i + 1) / n, d = (j + 1) / n, z = a * a + b * b, h = c * c + d * d;
      kids.push(poly([at(a, b, 0), at(c, b, 0), at(c, b, z), at(a, b, z)], '#9cc0e4', INK), poly([at(c, b, 0), at(c, d, 0), at(c, d, z), at(c, b, z)], '#7fa9d3', INK), poly([at(a, b, z), at(c, b, z), at(c, d, z), at(a, d, z)], '#cfe2f4', INK));
      lids.push(poly([at(a, b, h), at(c, b, h), at(c, d, h), at(a, d, h)], ORANGE, ORANGE, { 'fill-opacity': n > 12 ? 0.12 : 0.25 }));
    }
    kids.push(...lids, el('rect', { x: X(lo), y: Y - 14, width: X(hi) - X(lo), height: 28, fill: '#b9d0e8' }));
    kids.push(el('line', { x1: X(0), y1: Y, x2: X(1.09), y2: Y, stroke: INK, 'stroke-width': 2 }), text(X(0), Y + 32, '0', GREY), text(X(1), Y + 32, '1', GREY));
    BILLS.forEach((b, i) => {
      const gone = b < lo || b > hi;
      kids.push(el('line', { x1: X(b), y1: Y - 20, x2: X(b), y2: Y + 16, stroke: gone ? GREY : ORANGE, 'stroke-width': 4, 'stroke-dasharray': gone ? '4 4' : '' }), text(X(b) + [-7, -9, 0, 12][i], Y - 26, num(b, 2), gone ? GREY : ORANGE, 15));
      if (gone) kids.push(text(X(b), Y + 34, '×', GREY, 22));
      picks[i].setAttribute('aria-pressed', String(i === mine));
    });
    svg.replaceChildren(...kids);
    const out = BILLS.map((b, i) => b < lo || b > hi ? i : -1).filter(i => i >= 0), list = out.map(i => `${names[i]} (${num(BILLS[i], 2)})`).join(', ');
    let s = vi ? `${n} dải: tổng dưới ${num(lo, 3)}, tổng trên ${num(hi, 3)}. ` : `${n} ${n === 1 ? 'strip' : 'strips'}: lower sum ${num(lo, 3)}, upper sum ${num(hi, 3)}. `;
    s += out.length ? (vi ? `Đã bị loại: ${list}. ` : `Thrown out: ${list}. `) : (vi ? 'Chưa tờ nào bị loại. ' : 'No bill is thrown out yet. ');
    if (mine >= 0) s += out.includes(mine) ? (vi ? 'Trong đó có tờ bạn chọn.' : 'Yours is among them.') : (vi ? `Tờ bạn chọn, ${num(BILLS[mine], 2)}, vẫn còn.` : `Your bill, ${num(BILLS[mine], 2)}, is still in the game.`);
    else s += vi ? 'Trước hết, hãy chọn tờ mà bạn tin.' : 'First choose the bill that you believe.';
    if (n === 24) s += vi ? ' Tờ còn lại có đúng không, hay chỉ là chưa bị bắt quả tang?' : ' Is the bill that is left right, or has it only not been caught?';
    say.textContent = s;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, el('label', {}, vi ? 'số dải ' : 'strips ', slider))); show();
});

// Quarter round: grain on a square with a quarter disc. Four times the share is a value for pi.
Tales.start('quarter-round', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', ORANGE = '#c2570c';
  let all = 0, inside = 0, last = null, wet = '', dry = '';
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Hạt thóc rơi trên một hình vuông có một phần tư hình tròn.' : 'Grains on a square with a quarter of a disc.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), S = 300, L = 170, B = 320;
  const dots = (c, w) => el('path', { d: 'M0 0', fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  const a = dots(ORANGE, 5), b = dots(INK, 3);
  svg.append(el('rect', { x: L, y: B - S, width: S, height: S, fill: '#f3eee2', stroke: INK, 'stroke-width': 2 }), el('path', { d: `M${L} ${B} L${L + S} ${B} A${S} ${S} 0 0 0 ${L} ${B - S} Z`, fill: '#cfe2f4', stroke: '#2b6cb0', 'stroke-width': 2 }), b, a);
  function toss(k) {
    for (let i = 0; i < k; i++) {
      const x = Math.random(), y = Math.random(), hit = x * x + y * y <= 1, p = `M${(L + S * x).toFixed(1)} ${(B - S * y).toFixed(1)}h0`;
      all++; if (hit) inside++;
      if (all <= 4000) { if (hit) wet += p; else dry += p; }
    }
    show();
  }
  function show() {
    a.setAttribute('d', wet || 'M-9 -9'); b.setAttribute('d', dry || 'M-9 -9');
    if (!all) { say.textContent = vi ? 'Chưa có hạt nào. Hãy nói một con số rồi ném.' : 'No grain yet. Say a number, and then throw.'; return; }
    const v = 4 * inside / all, miss = Math.abs(v - Math.PI), count = String(all);
    let s = vi ? `${count} hạt, ${inside} hạt trong một phần tư hình tròn: 4 · ${inside} : ${count} = ${num(v, 3)}. Sai ${num(miss, 3)}, còn sai số thường gặp là ${num(1.642 / Math.sqrt(all), 3)}.` : `${count} grains, ${inside} in the quarter disc: 4 · ${inside} : ${count} = ${num(v, 3)}. It misses by ${num(miss, 3)}, and the usual mistake is ${num(1.642 / Math.sqrt(all), 3)}.`;
    if (last !== null && miss > last) s += vi ? ' Thêm hạt mà lại sai hơn lúc nãy. Chuyện ấy vẫn có.' : ' More grain, and a larger miss than before. That happens.';
    if (all > 4000) s += vi ? ' (Hình chỉ vẽ 4000 hạt đầu.)' : ' (The picture shows the first 4000.)';
    last = miss; say.textContent = s;
  }
  const press = k => el('button', { type: 'button', onclick: () => toss(k) }, vi ? `ném ${k}` : `throw ${k}`);
  box.append(svg, say, el('div', { class: 'row' }, ...[10, 100, 1000, 10000].map(press), el('button', { type: 'button', onclick: () => { all = inside = 0; last = null; wet = dry = ''; show(); } }, vi ? 'quét sạch' : 'sweep up'))); show();
});
