Tales.start('tied-rods', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2b6cb0', ORANGE = '#c2570c', GREEN = '#4d7c5a';
  const PLATES = [[2, 1, 1, 2], [1, 1, 0, 2], [1, 1, -1, 3], [0, -1, 1, 0]], U = 48, CX = 168, CY = 176;
  let plate = 0, deg = 20; const tried = new Set([0]), T = (en, viet) => vi ? viet : en;
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': T('Two rods at a right angle with their answers, and the plate that is read on these rods.', 'Hai thanh vuông góc cùng hai câu trả lời, và tấm biển đọc theo hai thanh ấy.') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, size = 17, bold = false) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': 'middle', 'font-weight': bold ? 700 : 400 }, s);
  const show = m => `${num(m[0], 0)} ${num(m[1], 0)} / ${num(m[2], 0)} ${num(m[3], 0)}`;
  const picks = PLATES.map((m, k) => el('button', { type: 'button', 'aria-label': T('plate ', 'tấm biển ') + show(m), onclick: () => { plate = k; tried.add(k); draw(); } }, show(m)));
  const slide = el('input', { type: 'range', min: 0, max: 180, step: 1, value: deg, 'aria-label': T('Angle of the first rod', 'Góc của thanh thứ nhất'), oninput: () => { deg = +slide.value; draw(); } });
  function draw() {
    const m = PLATES[plate], t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), q1 = [c, s], q2 = [-s, c], kids = [];
    const run = v => [m[0] * v[0] + m[1] * v[1], m[2] * v[0] + m[3] * v[1]], dot = (u, v) => u[0] * v[0] + u[1] * v[1];
    const a1 = run(q1), a2 = run(q2), cells = [dot(q1, a1), dot(q1, a2), dot(q2, a1), dot(q2, a2)], zero = cells.map(x => Math.abs(x) < 1e-9), small = cells.map((x, k) => !zero[k] && Math.abs(x) < 0.005);
    kids.push(el('circle', { cx: CX, cy: CY, r: U, fill: 'none', stroke: '#cfc8b6', 'stroke-width': 1.5 }));
    for (const [q, a, colour] of [[q1, a1, BLUE], [q2, a2, ORANGE]]) {
      kids.push(el('line', { x1: CX - 155 * q[0], y1: CY + 155 * q[1], x2: CX + 155 * q[0], y2: CY - 155 * q[1], stroke: colour, 'stroke-width': 1.4, 'stroke-dasharray': '3 6' }));
      kids.push(arrow(CX, CY, CX + U * a[0], CY - U * a[1], colour, 2.5));
      kids.push(el('line', { x1: CX, y1: CY, x2: CX + U * q[0], y2: CY - U * q[1], stroke: colour, 'stroke-width': 9, 'stroke-linecap': 'round' }));
    }
    kids.push(el('circle', { cx: CX, cy: CY, r: 5, fill: INK }));
    cells.forEach((x, k) => {
      const X = 372 + 128 * (k % 2), Y = 92 + 92 * (k >> 1), corner = k === 1 || k === 2;
      kids.push(el('rect', { x: X, y: Y, width: 120, height: 84, rx: 8, fill: corner ? (zero[k] ? '#cfe3d3' : '#f4ecd9') : '#ffffff', stroke: corner && zero[k] ? GREEN : INK, 'stroke-width': corner && zero[k] ? 4 : 1.5 }));
      kids.push(text(X + 60, Y + 51, num(x, 2), INK, 25, corner && zero[k]));
    });
    kids.push(text(496, 36, T('the plate on these rods', 'tấm biển theo hai thanh này'), INK, 17, true), text(560, 76, T('upper corner', 'ô góc trên'), INK, 15), text(432, 292, T('lower corner', 'ô góc dưới'), INK, 15));
    svg.replaceChildren(...kids);
    picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === plate)));
    const first = T(`First rod at ${deg} degrees. Upper corner ${num(cells[1], 2)}, lower corner ${num(cells[2], 2)}.`, `Thanh thứ nhất ở ${deg} độ. Ô góc trên ${num(cells[1], 2)}, ô góc dưới ${num(cells[2], 2)}.`);
    const sum = num(cells.reduce((r, x) => r + x * x, 0), 2);
    let more = T(' Keep turning.', ' Xoay tiếp đi.');
    if (zero[1] && zero[2]) more = T(' Both are 0, and the tea lies still.', ' Cả hai bằng 0, mặt trà phẳng lặng.');
    else if (zero[2]) more = T(' The first rod lies on a kept line, but the upper corner is not 0.', ' Thanh thứ nhất nằm trên một đường máy giữ nguyên, nhưng ô góc trên vẫn khác 0.');
    else if (zero[1]) more = T(' The second rod lies on a kept line, but the lower corner is not 0.', ' Thanh thứ hai nằm trên một đường máy giữ nguyên, nhưng ô góc dưới vẫn khác 0.');
    else if (small[1] || small[2]) more = T(' One corner is nearly 0, and the last bit is lost in the rounding.', ' Có một ô góc gần bằng 0, phần lẻ bị làm tròn mất.');
    say.textContent = first + more + T(` The squares of all four add up to ${sum}.`, ` Tổng bình phương của cả bốn số là ${sum}.`) + (tried.size < 4 ? '' : T(' Watch the upper corner minus the lower one while you turn.', ' Vừa xoay vừa xem hiệu của ô góc trên và ô góc dưới.'));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, slide)); draw();
});
