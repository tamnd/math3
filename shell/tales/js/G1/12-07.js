Tales.start('machine-row', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2566b8', ORANGE = '#d97008', GLASS = '#cfe6f2', PALE = '#eae4d4', STRIP = 0.1, TOP = 40;
  // Each row: a name, the machine n, the end of its road, the limit, and the largest miss (null if no miss is the largest).
  const ROWS = [
    { name: 'x/n', f: (n, x) => x / n, end: 1, most: n => 1 / n },
    { name: 'xⁿ', f: (n, x) => x ** n, end: 1, most: () => null },
    { name: vi ? 'xⁿ đến 0,9' : 'xⁿ up to 0.9', f: (n, x) => x ** n, end: .9, most: n => .9 ** n },
    { name: vi ? 'ngọn núi' : 'mountain', f: (n, x) => Math.max(0, 1 - Math.abs(n * x - 1)), end: 1, most: () => 1 }];
  let row = 0, n = 1, at = 50; const seen = new Set();
  const limit = (r, x) => r === 1 && x === 1 ? 1 : 0;
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Đồ thị của một cỗ máy, và dải kính đặt quanh giới hạn của dãy máy' : 'The graph of one machine, and the glass strip round the limit of its row' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), X = x => 70 + 500 * x, Y = y => 280 - 240 * y;
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  const text = (x, y, s, c = INK, size = 16, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const picks = ROWS.map((r, i) => el('button', { type: 'button', onclick: () => { row = i; at = Math.min(at, 100 * ROWS[i].end); draw(); } }, r.name));
  const range = (min, max, value, name, set) => el('input', { type: 'range', min, max, step: 1, value, 'aria-label': name, oninput: e => { set(+e.target.value); draw(); } });
  const nSlide = range(1, TOP, n, vi ? 'số hiệu n của cỗ máy' : 'number n of the machine', v => { n = v; });
  const xSlide = range(0, 20, at / 5, vi ? 'số đưa vào x' : 'input x', v => { at = Math.min(5 * v, 100 * ROWS[row].end); });
  function draw() {
    const r = ROWS[row], x = at / 100, y = r.f(n, x), miss = Math.abs(y - limit(row, x)), most = r.most(n), fits = most !== null && most <= STRIP + 1e-9, kids = [];
    if (n >= 22) seen.add(row);
    for (let i = 0; i <= 10; i++) kids.push(line(X(i / 10), Y(0), X(i / 10), Y(1), PALE, 1), line(X(0), Y(i / 10), X(1), Y(i / 10), PALE, 1));
    // The glass reaches 0.1 above and below the limit. The limit of the powers has its value 1 at the input 1.
    kids.push(el('rect', { x: X(0), y: Y(STRIP), width: X(r.end) - X(0), height: Y(-STRIP) - Y(STRIP), fill: GLASS, stroke: '#6fa5c2', opacity: .8 }));
    kids.push(line(X(0), Y(0), X(1.04), Y(0), INK, 1.6), line(X(0), Y(-STRIP), X(0), Y(1.06), INK, 1.6), line(X(0), Y(0), X(r.end), Y(0), INK, 4));
    if (row === 1) kids.push(el('rect', { x: X(1) - 6, y: Y(1 + STRIP), width: 12, height: Y(1 - STRIP) - Y(1 + STRIP), fill: GLASS, stroke: '#6fa5c2' }),
      el('circle', { cx: X(1), cy: Y(0), r: 6, fill: '#fff', stroke: INK, 'stroke-width': 2.4 }));
    const xs = [...new Set([...Array.from({ length: 201 }, (_, i) => r.end * i / 200), ...(row === 3 ? [1 / n, Math.min(1, 2 / n)] : [])])].sort((a, b) => a - b);
    kids.push(el('path', { d: 'M' + xs.map(u => `${X(u).toFixed(1)} ${Y(r.f(n, u)).toFixed(1)}`).join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }));
    if (row === 1) kids.push(el('circle', { cx: X(1), cy: Y(1), r: 5, fill: INK }));
    kids.push(line(X(x), Y(limit(row, x)), X(x), Y(y), ORANGE, 3), el('circle', { cx: X(x), cy: Y(y), r: 8, fill: ORANGE, stroke: '#fff', 'stroke-width': 1.5 }));
    for (const u of [0, .5, 1]) kids.push(text(X(u), 330, num(u, u % 1 ? 1 : 0)), text(X(0) - 12, Y(u) + 5, num(u, u % 1 ? 1 : 0), INK, 15, 'end'));
    kids.push(text(X(.25), 330, vi ? 'số đưa vào' : 'input'), text(X(0) + 8, 14, vi ? 'câu trả lời' : 'answer', INK, 16, 'start'));
    svg.replaceChildren(...kids);
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(i === row)));
    nOut.textContent = `n = ${n}`; xOut.textContent = `x = ${num(x, 2)}`;
    xSlide.max = 20 * r.end; xSlide.value = at / 5;
    const small = v => v < 1e-15 ? '0' : v < .0005 ? (vi ? 'chưa đến 0,001' : 'less than 0.001') : num(v, 3);
    const one = vi ? `Tại số ${num(x, 2)}, máy ${n} sai ${small(miss)}.` : `At the input ${num(x, 2)} machine ${n} misses by ${small(miss)}.`;
    const all = most === null ? (vi ? ' Trên tất cả các số, muốn có sai số gần 1 đến đâu cũng có.' : ' Over all inputs the misses come as near to 1 as you like.')
      : (vi ? ` Trên tất cả các số, sai số lớn nhất là ${num(most, 3)}.` : ` Over all inputs the largest miss is ${num(most, 3)}.`);
    const end = fits ? (vi ? ' Máy này nằm gọn dưới kính.' : ' It fits under the glass.') : (vi ? ' Máy này còn thò ra ngoài kính.' : ' It still looks out from under the glass.');
    const last = seen.size < 4 ? '' : (vi ? ' Bạn đã thử cả bốn dãy: các lũy thừa được cứu khi bỏ đi một phần mười cuối của con đường, còn ngọn núi thì không bao giờ thấp xuống.' : ' You have tried all four rows: the powers are saved by leaving out the last tenth of the road, and the mountain never gets lower.');
    say.textContent = one + all + end + last;
  }
  const nOut = el('span'), xOut = el('span');
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, nSlide, nOut), el('div', { class: 'row' }, xSlide, xOut)); draw();
});
