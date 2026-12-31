Tales.start('hook-chain', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1f6fb2', RED = '#c2410c', PALE = '#eae4d4', GREY = '#9a968c';
  const GOAL = 5, X = x => 60 + 140 * x, Y = y => 310 - 40 * y;
  const way = (s, x) => x + 1 + (s - 1) * Math.exp(x);
  const STEPS = [1, .5, .25];
  let start = 100, step = 1, dropped = false, tries = 0;   // the start is counted in centimetres
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Bồn nước nhìn từ trên xuống. Đường gấp khúc là phép tính, đường cong là đường đi thật của nút bấc. Sợi xích ở mức 5 mét trên tấm lưới.' : 'The basin from above. The broken line is the calculation, and the curve is the true way of the cork. The chain hangs in the grating at 5 metres.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 16, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const curve = (pts, c, w) => el('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L'), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const move = d => el('button', { type: 'button', onclick: () => { start = Math.max(60, Math.min(140, start + d)); dropped = false; draw(); } }, (d > 0 ? '+' : '−') + Math.abs(d) + ' cm');
  const steps = STEPS.map(h => el('button', { type: 'button', onclick: () => { step = h; draw(); } }, (vi ? 'bước ' : 'step ') + num(h, h === 1 ? 0 : h === .5 ? 1 : 2) + ' m'));
  const drop = el('button', { type: 'button', onclick: () => { dropped = true; tries++; draw(); } }, vi ? 'Thả nút bấc' : 'Drop the cork');
  // the pieces of a way that lie in the basin; a cork that meets the south wall stays there
  function inside(pts) { const out = []; for (const p of pts) { if (p[1] < 0 || p[1] > 7) break; out.push(p); } return out; }
  function draw() {
    const s = start / 100, kids = [];
    for (let y = 0; y <= 7; y++) kids.push(line(X(0), Y(y), X(3), Y(y), PALE, 1.2), text(X(0) - 12, Y(y) + 5, num(y, 0), INK, 15, 'end'));
    for (let x = 0; x <= 3; x++) kids.push(text(X(x), 332, num(x, 0), INK, 15));
    for (let i = 1; i < 12; i++) for (let j = 1; j < 14; j++) {
      const x = i / 4, y = j / 2, dx = 140, dy = -40 * (y - x), k = 8 / Math.hypot(dx, dy);
      kids.push(line(X(x) - k * dx, Y(y) - k * dy, X(x) + k * dx, Y(y) + k * dy, GREY, 1.4));
    }
    kids.push(line(X(0), Y(0), X(0), Y(7), INK, 2), line(X(3), Y(0), X(3), Y(7), INK, 2, { 'stroke-dasharray': '3 6' }));
    const calc = [[0, s]];
    for (let k = 0; k < Math.round(3 / step); k++) { const [x, y] = calc[calc.length - 1]; calc.push([x + step, y + step * (y - x)]); }
    const promise = calc[calc.length - 1][1], end = way(s, 3), hit = Math.abs(end - GOAL) <= .1;
    const seen = inside(calc);
    if (seen.length > 1) kids.push(curve(seen.map(p => [X(p[0]), Y(p[1])]), RED, 3));
    for (const p of seen) kids.push(el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5, fill: RED }));
    const real = inside(Array.from({ length: 121 }, (_, k) => [k / 40, way(s, k / 40)])), last = real[real.length - 1];
    if (dropped) kids.push(curve(real.map(p => [X(p[0]), Y(p[1])]), BLUE, 4), el('circle', { cx: X(last[0]), cy: Y(last[1]), r: 8, fill: BLUE, stroke: '#fff', 'stroke-width': 1.5 }));
    kids.push(el('rect', { x: X(3) - 6, y: Y(GOAL) - 10, width: 12, height: 20, fill: INK }), text(X(3) + 18, Y(GOAL) + 6, vi ? 'sợi xích, 5 m' : 'the chain, 5 m', INK, 16, 'start'));
    let words = vi ? `Chỗ xuất phát: ${num(s, 2)} m. ` : `Start: ${num(s, 2)} m. `;
    const n = calc.length - 1;
    if (promise < 0 || seen.length < calc.length) words += vi ? `Theo phép tính với ${n} bước thì nút bấc đâm vào tường. ` : `By the calculation with ${n} steps the cork hits a wall. `;
    else words += vi ? `Theo phép tính với ${n} bước thì nút bấc đến mức ${num(promise, 2)} m. ` : `By the calculation with ${n} steps the cork arrives at ${num(promise, 2)} m. `;
    if (!dropped) words += vi ? 'Bạn đã sẵn sàng thả chưa?' : 'Are you ready to drop it?';
    else if (real.length < 121) words += vi ? 'Nút bấc thật đã đâm vào tường. Hãy kéo về và thử lại.' : 'The real cork has hit a wall. Pull it back and try again.';
    else if (hit) words += vi ? `Nút bấc thật đến mức ${num(end, 2)} m, và lưỡi câu móc trúng sợi xích! Số lần thả: ${tries}.` : `The real cork arrives at ${num(end, 2)} m, and the hook has caught the chain! Drops: ${tries}.`;
    else { const off = Math.abs(end - GOAL), north = end > GOAL; words += vi ? `Nút bấc thật đến mức ${num(end, 2)} m, lệch ${num(off, 2)} m về phía ${north ? 'bắc' : 'nam'}. Dời chỗ xuất phát 1 cm thì chỗ đến dời khoảng 20 cm.` : `The real cork arrives at ${num(end, 2)} m, ${num(off, 2)} m too far to the ${north ? 'north' : 'south'}. If the start moves by 1 cm, the end moves by about 20 cm.`; }
    svg.replaceChildren(...kids); say.textContent = words;
    steps.forEach((b, i) => b.setAttribute('aria-pressed', String(STEPS[i] === step)));
  }
  box.append(svg, say, el('div', { class: 'row' }, move(-5), move(-1), move(1), move(5)), el('div', { class: 'row' }, ...steps), el('div', { class: 'row' }, drop)); draw();
});
