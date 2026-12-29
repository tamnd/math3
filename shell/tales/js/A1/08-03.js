Tales.start('three-ropes', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', whole = x => num(x, 0), rad = Math.PI / 180;
  const who = ['Alice', 'Oliver', 'Nell'], colours = ['#1d4ed8', '#c2410c', '#4d7c5a'], INK = '#3b3a36';
  const wall = [[4, -4, 0], [4, 0, -4], [0, 4, -4], [-4, 4, 0], [-4, 0, 4], [0, -4, 4]];
  let p = [1, 0, 0], angle = 35, beads = new Map(), won = false;
  const svg = el('svg', { viewBox: '0 0 640 320', role: 'img', 'aria-label': vi ? 'Bên trái: tay kéo và góc buồm. Bên phải: các hạt cườm trong phòng.' : 'Left: the hands and the corners of the sail. Right: the beads in the room.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const turn = el('input', { type: 'range', name: 'room', min: 0, max: 180, step: 1, value: angle, 'aria-label': vi ? 'Xoay căn phòng' : 'Turn the room', oninput: () => { angle = +turn.value; draw(); } });
  const sum = q => q[0] + q[1] + q[2], equal = q => q[0] === q[1] && q[1] === q[2], none = q => q.every(x => x === 0);
  const keep = q => { if (!none(q) && (sum(q) === 0 || equal(q))) beads.set(q.join(), q); };
  const asleep = () => [...beads.values()].filter(q => sum(q) === 0);
  // Two beads on the wall that are not on one line show the whole wall.
  const wide = () => { const w = asleep(); return w.some(a => w.some(b => a[0] * b[1] !== a[1] * b[0])); };
  function draw() {
    const s = sum(p), kids = [], a = angle * rad, e = 20 * rad, u = 21;
    p.forEach((x, i) => {
      const X = 40 + 78 * i, Y = 150, h = 9.5, bar = (dx, v, o) => el('rect', { x: X + dx, y: Y - h * Math.max(v, 0), width: 22, height: h * Math.abs(v), fill: colours[i], opacity: o });
      kids.push(bar(0, x, 0.4), bar(26, x + s, 1), el('line', { x1: X - 6, y1: Y, x2: X + 54, y2: Y, stroke: INK, 'stroke-width': 1.5 }),
        el('text', { x: X + 24, y: 288, 'font-size': 15, 'text-anchor': 'middle', fill: colours[i] }, who[i]),
        el('text', { x: X + 24, y: 308, 'font-size': 15, 'text-anchor': 'middle', fill: INK }, whole(x) + ' → ' + whole(x + s)));
    });
    const P = ([x, y, z]) => [462 + u * (-x * Math.sin(a) + y * Math.cos(a)), 156 - u * (z * Math.cos(e) - (x * Math.cos(a) + y * Math.sin(a)) * Math.sin(e))];
    const seg = (q, r, c, w, more = {}) => { const [x1, y1] = P(q), [x2, y2] = P(r); return el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, ...more }); };
    const dot = (q, c, r) => { const [cx, cy] = P(q); return el('circle', { cx, cy, r, fill: c, stroke: '#fff', 'stroke-width': 1.5 }); };
    if (wide()) kids.push(el('polygon', { points: wall.map(q => P(q).map(v => v.toFixed(1)).join()).join(' '), fill: '#f0d9b5', 'fill-opacity': 0.5, stroke: '#d9b98a' }));
    for (const q of [[5, 0, 0], [0, 5, 0], [0, 0, 5]]) kids.push(seg(q.map(v => -v), q, '#cfc8b6', 1.6));
    who.forEach((n, i) => { const [x, y] = P([0, 1, 2].map(j => j === i ? 5.5 : 0)); kids.push(el('text', { x, y: y + 4, 'font-size': 12, 'text-anchor': 'middle', fill: colours[i] }, n)); });
    if ([...beads.values()].some(equal)) kids.push(seg([-3, -3, -3], [3, 3, 3], '#4d7c5a', 2, { 'stroke-dasharray': '7 6' }));
    for (const q of beads.values()) kids.push(dot(q, equal(q) ? '#4d7c5a' : '#c2410c', 6));
    kids.push(dot([0, 0, 0], INK, 5)); const [cx, cy] = P(p); kids.push(el('circle', { cx, cy, r: 10, fill: 'none', stroke: INK, 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
    const n = asleep().length, line = Math.abs(angle - 150) <= 2, out = '(' + p.map(x => whole(x + s)).join('; ') + ')', into = '(' + p.map(whole).join('; ') + ')';
    const first = none(p) ? (vi ? 'Không ai kéo. ' : 'Nobody pulls. ')
      : s === 0 ? (vi ? `${into} → ${out}. Cái trục ngủ yên: góc buồm đi đúng như tay kéo. ` : `${into} → ${out}. The drum sleeps, and each corner moves as its hand moved. `)
      : equal(p) ? (vi ? `${into} → ${out}. Trục quay, nhưng góc nào cũng đi gấp bốn. ` : `${into} → ${out}. The drum turns, but each corner moves four times as far. `)
      : (vi ? `${into} → ${out}. Trục cho thêm mỗi người ${whole(s)}, và cánh buồm bị lệch. ` : `${into} → ${out}. The drum gives ${whole(s)} to each corner, and the sail hangs crooked. `);
    if (n >= 4 && wide() && line) won = true;
    const second = n < 4 ? (vi ? `Số hạt khi trục ngủ: ${n} trên 4.` : `Beads with a sleeping drum: ${n} of 4.`)
      : !wide() ? (vi ? `${n} hạt, nhưng tất cả nằm trên một đường. Hãy đổi người đứng yên.` : `${n} beads, but all on one line. Let somebody else stand still.`)
      : line ? (vi ? `Từ chỗ này, cả ${n} hạt nằm trên một đường thẳng. Bạn đang nhìn dọc theo bức tường.` : `From here all ${n} beads stand in one line. You are looking along the wall.`)
      : won ? (vi ? `${n} hạt nằm trên bức tường.` : `${n} beads are on the wall.`) : (vi ? `${n} hạt. Bây giờ hãy xoay căn phòng.` : `${n} beads. Now turn the room.`);
    say.textContent = first + second;
  }
  const button = (label, text, act) => el('button', { type: 'button', 'aria-label': label, onclick: () => { act(); keep(p); draw(); } }, text);
  const row = i => el('div', { class: 'row' }, button(vi ? `${who[i]} thả một bước` : `${who[i]} lets go one foot`, '−1', () => { p[i] = Math.max(-3, p[i] - 1); }),
    el('span', { style: `min-width:4em;text-align:center;color:${colours[i]}` }, who[i]), button(vi ? `${who[i]} kéo một bước` : `${who[i]} pulls one foot`, '+1', () => { p[i] = Math.min(3, p[i] + 1); }));
  const all = button(vi ? 'Treo mọi hạt' : 'Hang all the beads', vi ? 'Treo mọi hạt' : 'Hang all the beads', () => { for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) if (Math.abs(x + y) <= 3) keep([x, y, -x - y]); });
  const clear = button(vi ? 'Làm lại' : 'Start again', vi ? 'Làm lại' : 'Start again', () => { p = [1, 0, 0]; beads = new Map(); won = false; });
  box.append(svg, say, row(0), row(1), row(2), el('label', { class: 'row' }, vi ? 'Xoay căn phòng' : 'Turn the room', turn), el('div', { class: 'row' }, all, clear)); draw();
});
