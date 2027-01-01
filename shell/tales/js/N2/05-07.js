Tales.start('two-handles', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6ebb', GREEN = '#398d76', ORANGE = '#d9730d', SAND = '#f4eee2', GREY = '#8d8a82';
  let x = 1, y = 2;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Hai tay quay, hai bánh răng và hai mặt số của chiếc máy' : 'The two handles, two wheels and two dials of the machine' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (a, b, s, size = 17, more = {}) => el('text', { x: a, y: b, fill: INK, 'font-size': size, 'text-anchor': 'middle', ...more }, s);
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  const ball = (cx, cy, r, fill, stroke, w) => el('circle', { cx, cy, r, fill, stroke, 'stroke-width': w });
  // one dial: numbers from 0 to top along an arc
  function face(cx, cy, value, top, step, name, mark) {
    const r = 66, at = v => Math.PI * (1.2 - 1.4 * Math.min(Math.max(v / top, 0), 1)), kids = [ball(cx, cy, r, '#fff', INK, 2.5)];
    for (let v = 0; v <= top; v += step) {
      const a = at(v); kids.push(line(cx + r * .8 * Math.cos(a), cy - r * .8 * Math.sin(a), cx + r * .92 * Math.cos(a), cy - r * .92 * Math.sin(a), v === mark ? ORANGE : INK, v === mark ? 5 : 2));
    }
    kids.push(Tales.arrow(cx, cy, cx + r * .72 * Math.cos(at(value)), cy - r * .72 * Math.sin(at(value)), ORANGE, 3.5), ball(cx, cy, 5, INK, INK, 1));
    kids.push(text(cx, cy + 48, num(value, 2), 20, { 'font-weight': 600 }), text(cx, cy - r - 9, name, 16)); return kids;
  }
  function wheel(cx, cy, value, colour, angle) {
    const p = []; for (let k = 0; k < 64; k++) { const a = angle + 2 * Math.PI * k / 64, r = k % 4 < 2 ? 46 : 39; p.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`); }
    return [el('polygon', { points: p.join(' '), fill: colour, stroke: INK, 'stroke-width': 1.5 }), ball(cx, cy, 28, '#fff', INK, 1.5), text(cx, cy + 6, num(value, 2), 18, { 'font-weight': 600 })];
  }
  function crank(cx, cy, value, start) {
    const a = -Math.PI / 2 + 2 * (value - start), px = cx + 42 * Math.cos(a), py = cy + 42 * Math.sin(a);
    return [line(cx, cy, px, py, INK, 9), ball(px, py, 11, ORANGE, INK, 1.5), ball(cx, cy, 9, INK, INK, 1), text(cx, cy + 66, num(value, 2), 20, { 'font-weight': 600 })];
  }
  const slider = (name, max, get, set) => {
    const s = el('input', { type: 'range', min: 0.5, max, step: 0.01, value: get(), 'aria-label': name, oninput: e => { set(+e.target.value); draw(); } });
    return [s, el('label', {}, name + ' ', s)];
  };
  const [one, oneRow] = slider(vi ? 'Tay quay 1' : 'Handle 1', 2, () => x, v => { x = v; });
  const [two, twoRow] = slider(vi ? 'Tay quay 2' : 'Handle 2', 2.5, () => y, v => { y = v; });
  const back = el('button', { type: 'button', onclick: () => { x = 1; y = 2; one.value = 1; two.value = 2; draw(); } }, vi ? 'Về lúc đầu' : 'Back to the start');
  function draw() {
    const u = x + y * y, v = x * y, p = u * v, q = u + v, kids = [];
    for (const a of [88, 242]) for (const b of [88, 242]) kids.push(line(92, a, 300, b, GREY, 2.5), line(300, a, 520, b, GREY, 2.5));
    kids.push(...crank(92, 88, x, 1), ...crank(92, 242, y, 2), ...wheel(300, 88, u, BLUE, x + y), ...wheel(300, 242, v, GREEN, x * y));
    kids.push(...face(520, 88, p, 14, 1, vi ? 'mặt số 1' : 'dial 1', 10), ...face(520, 248, q, 14, 1, vi ? 'mặt số 2' : 'dial 2', 7));
    svg.replaceChildren(el('rect', { x: 180, y: 6, width: 440, height: 318, rx: 12, fill: SAND }), ...kids);
    const state = vi ? `Tay quay 1 ở ${num(x, 2)}, tay quay 2 ở ${num(y, 2)}. Mặt số 1 chỉ ${num(p, 2)}, mặt số 2 chỉ ${num(q, 2)}. ` : `Handle 1 is at ${num(x, 2)}, handle 2 at ${num(y, 2)}. Dial 1 shows ${num(p, 2)}, dial 2 shows ${num(q, 2)}. `;
    const ten = Math.abs(p - 10) < 0.05, moved = Math.abs(x - 1.5) < 0.005;
    let more;
    if (x === 1 && y === 2) more = vi ? 'Hãy đoán đã, rồi xoay tay quay 1 đến 1,5.' : 'Guess first, then turn handle 1 to 1.5.';
    else if (!moved) more = vi ? 'Nhiệm vụ: tay quay 1 ở 1,5 và mặt số 1 chỉ 10.' : 'Your task: handle 1 at 1.5, and dial 1 at 10.';
    else if (ten) more = vi ? `Được rồi. Tay quay 2 đã lùi ${num(2 - y, 2)} chứ không phải 0,46. Còn mặt số 2 thì sao?` : `Done. Handle 2 went back by ${num(2 - y, 2)}, not by 0.46. And what about dial 2?`;
    else more = p > 10 ? (vi ? 'Mặt số 1 chỉ quá 10.' : 'Dial 1 is above 10.') : (vi ? 'Mặt số 1 chỉ dưới 10.' : 'Dial 1 is below 10.');
    say.textContent = state + more;
  }
  box.append(svg, say, el('div', { class: 'row' }, oneRow, twoRow), el('div', { class: 'row' }, back)); draw();
});
