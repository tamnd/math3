Tales.start('fill-kiln', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', RED = '#c2410c', BLUE = '#1d4ed8', GREEN = '#4d7c5a', INK = '#3b3a36', GOLD = '#c79a2b', CLAY = '#c9825b', IRON = '#4a4a50';
  // the kiln and its left half; for each evening the hairs that are missing and the fewest hundreds
  const K = [[4, 2, 2], [2, 5, 3], [2, 3, 6]], L = [[2, 0, 0], [1, 2, 0], [1, 1, 2]], GOALS = [[30, 31, 31], [22, 37, 28], [18, 25, 41]], BEST = [10, 9, 8];
  const FLOOR = vi ? ['tầng dưới', 'tầng giữa', 'tầng trên'] : ['lowest floor', 'middle floor', 'top floor'];
  let n = 0, x = [0, 0, 0], carried = 0, step = 0, done = false, note = '';
  const svg = el('svg', { viewBox: '0 0 640 400', role: 'img', 'aria-label': vi ? 'Lò nung bổ đôi, có ba tầng và ba vạch vàng.' : 'A kiln, cut open, with three floors and three golden marks.' });
  const task = el('p', { style: 'font-weight:bold' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (u, v, s, c = INK, size = 18, anchor = 'start') => el('text', { x: u, y: v, fill: c, 'font-size': size, 'text-anchor': anchor }, s);
  const sink = () => K.map(r => r[0] * x[0] + r[1] * x[1] + r[2] * x[2]);
  const landing = () => { const t = GOALS[n], y = []; L.forEach((r, i) => y.push((t[i] - r.slice(0, i).reduce((s, a, k) => s + a * y[k], 0)) / r[i])); return y; };
  const answer = () => { const y = landing(), z = [0, 0, 0]; for (let i = 2; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < 3; k++) s -= L[k][i] * z[k]; z[i] = s / L[i][i]; } return z; };
  const pot = (u, v) => el('path', { d: `M${u - 5} ${v} L${u - 8} ${v - 13} H${u + 8} L${u + 5} ${v} Z M${u - 10} ${v - 13} h20 v-5 h-20 Z`, fill: CLAY, stroke: INK, 'stroke-width': 1.2 });
  // the six sentences of the stairs, three down and three up
  function stair(k) {
    const y = landing(), z = answer(), t = GOALS[n], say = [
      () => `2 × ${num(y[0], 0)} = ${t[0]}`, () => `${num(y[0], 0)} + 2 × ${num(y[1], 0)} = ${t[1]}`, () => `${num(y[0], 0)} + ${num(y[1], 0)} + 2 × ${num(y[2], 0)} = ${t[2]}`,
      () => `2 × ${num(z[2], 0)} = ${num(y[2], 0)}`, () => `2 × ${num(z[1], 0)} + ${num(z[2], 0)} = ${num(y[1], 0)}`, () => `2 × ${num(z[0], 0)} + ${num(z[1], 0)} + ${num(z[2], 0)} = ${num(y[0], 0)}`];
    return say[k]();
  }
  function draw() {
    const s = sink(), t = GOALS[n], kids = [el('rect', { x: 10, y: 8, width: 330, height: 384, rx: 16, fill: '#b5674a', stroke: INK, 'stroke-width': 2.5 }), el('rect', { x: 28, y: 26, width: 294, height: 348, fill: done ? '#e9a04a' : '#5a4038' })];
    for (let i = 0; i < 3; i++) {
      const mark = 340 - 114 * i, off = Math.max(-16, Math.min(34, t[i] - s[i])), y = mark - off * 1.3, ok = s[i] === t[i];
      kids.push(line(306, mark + 3, 346, mark + 3, GOLD, 6), el('rect', { x: 28, y, width: 282, height: 7, fill: ok ? GREEN : IRON, stroke: '#d8d2c2', 'stroke-width': 1.2 }));
      for (let j = 0; j < Math.min(x[i], 11); j++) for (let l = 0; l < 3; l++) kids.push(pot(44 + 24 * j, y - 6 * l));
      kids.push(text(356, mark - 18, FLOOR[i]), text(356, mark + 9, vi ? `xuống ${s[i]} trong ${t[i]}` : `down ${s[i]} of ${t[i]}`, ok ? GREEN : s[i] > t[i] ? RED : INK, 19));
    }
    const y = landing(), z = answer(), col = [0, 1, 2, 2, 1, 0];
    for (let k = 0; k < step; k++) {
      const up = k > 2, i = col[k], cx = up ? 610 : 540, cy = 60 + 114 * i;
      kids.push(el('circle', { cx, cy, r: 21, fill: '#fff', stroke: up ? RED : BLUE, 'stroke-width': 3 }), text(cx, cy + 7, num((up ? z : y)[i], 0), up ? RED : BLUE, 21, 'middle'));
      if (k && k !== 3) kids.push(arrow(cx, up ? cy + 90 : cy - 90, cx, up ? cy + 26 : cy - 26, up ? RED : BLUE, 3));
      if (k === 3) kids.push(arrow(563, cy, 585, cy, RED, 3));
    }
    svg.replaceChildren(...kids);
    task.textContent = vi ? `Lò ${n + 1} trên 3. Đưa cả ba tầng xuống đúng vạch vàng. Số lượt khuân: ${carried}.` : `Kiln ${n + 1} of 3. Bring all three floors to the golden marks. Hundreds carried: ${carried}.`;
    say.textContent = note || (vi ? 'Lò còn trống. Mỗi lần khuân một trăm chậu.' : 'The kiln is empty. You carry a hundred pots at a time.');
    next.style.display = done ? '' : 'none'; next.textContent = n === 2 ? (vi ? 'Chơi lại' : 'Play again') : vi ? 'Lò tiếp theo' : 'Next kiln';
    plus.forEach(b => { b.disabled = done; }); minus.forEach((b, i) => { b.disabled = done || x[i] === 0; }); stairs.disabled = done || step === 6;
  }
  const carry = (i, d) => () => {
    x[i] += d; carried++;
    const s = sink(), t = GOALS[n], low = s.filter((v, k) => v > t[k]).length;
    if (s.every((v, k) => v === t[k])) {
      done = true;
      note = (vi ? `Ba lỗ khói đều mở, nhóm lò được rồi. Dùng ${x[0]}, ${x[1]} và ${x[2]} trăm chậu, khuân ${carried} lượt. ` : `All three holes are open, and the fire can be lit. It took ${x[0]}, ${x[1]} and ${x[2]} hundred pots, and you carried ${carried} times. `)
        + (carried === BEST[n] ? (vi ? 'Không ai khuân ít hơn được.' : 'Nobody can do it with less.') : vi ? `Ít nhất là ${BEST[n]} lượt.` : `The fewest is ${BEST[n]}.`);
    } else {
      const c = K.map(r => r[i]).join(', ');
      note = vi ? `${d > 0 ? 'Thêm' : 'Bớt'} một trăm chậu ở ${FLOOR[i]}: ba tầng ${d > 0 ? 'xuống' : 'lên'} ${c} sợi tóc, kể từ dưới. ` : `A hundred pots ${d > 0 ? 'more' : 'less'} on the ${FLOOR[i]}: the three floors go ${d > 0 ? 'down' : 'up'} by ${c} hairs, from the lowest one on. `;
      if (low) note += vi ? 'Có tầng xuống quá vạch rồi, phải khuân bớt ra.' : 'A floor is below its mark now. Something has to come out again.';
    }
    draw();
  };
  const button = (label, act) => el('button', { type: 'button', onclick: act }, label);
  const plus = FLOOR.map((f, i) => button('+ ' + f, carry(i, 1))), minus = FLOOR.map((f, i) => button('− ' + f, carry(i, -1)));
  const stairs = button(vi ? 'Bước một bậc thang' : 'One step on the stairs', () => {
    note = (step < 3 ? (vi ? 'Đi xuống: ' : 'Down: ') : vi ? 'Đi lên: ' : 'Up: ') + stair(step) + '. ';
    step++;
    if (step === 3) note += vi ? 'Đây là chiếu nghỉ ở giữa. Bây giờ quay lên bằng cầu thang trong gương.' : 'This is the landing in the middle. Now turn round and go up the stairs in the mirror.';
    if (step === 6) note += vi ? 'Ba số màu đỏ là số trăm chậu, tầng dưới đứng trên cùng.' : 'The three red numbers are the hundreds of pots, with the lowest floor at the top.';
    draw();
  });
  const next = button('', () => { n = (n + 1) % 3; x = [0, 0, 0]; carried = 0; step = 0; done = false; note = ''; draw(); });
  box.append(task, svg, say, el('div', { class: 'row' }, ...plus), el('div', { class: 'row' }, ...minus), el('div', { class: 'row' }, stairs, next));
  draw();
});
