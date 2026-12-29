Tales.start('two-hands', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c23f0e', ONE = [0.8, -0.6];
  const RIM = [[0, 0], [1, 0], [1, .55], [.96, .78], [.76, 1], [.66, 1.3], [.52, 1.48], [.24, 1.54], [.03, 1.46], [0, 1.3]];
  const STRINGS = [[.44, 1.42], [.54, 1.36], [.63, 1.22], [.72, .98], [.82, .86], [.92, .74]].map(([x, y]) => [[x, .24], [x, y]]).concat([0, 1, 2, 3, 4].map(k => [[.06 + .07 * k, .24], [.42 + .07 * k, .96]]));
  let two, met = 0;
  const svg = el('svg', { viewBox: '0 0 640 430', role: 'img', 'aria-label': vi ? 'Cây đàn trên sàn nan gỗ, nhìn từ trên xuống, cùng hai kim đồng' : 'The piano on the floor of slats from above, and the two brass hands' });
  const sum = el('p', { class: 'say' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const at = ([x, y]) => { const s = x - .5, t = y - .75; return [350 + 145 * (ONE[0] * s + two[0] * t), 215 - 145 * (ONE[1] * s + two[1] * t)]; };
  const shape = (pts, fill, w) => el('polygon', { points: pts.map(p => at(p).map(v => v.toFixed(1)).join()).join(' '), fill, stroke: INK, 'stroke-width': w, 'stroke-linejoin': 'round' });
  const seg = (p, q, stroke, w, more = {}) => { const [x1, y1] = at(p), [x2, y2] = at(q); return el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, ...more }); };
  const growth = ([p, q]) => { const x = q[0] - p[0], y = q[1] - p[1]; return Math.hypot(ONE[0] * x + two[0] * y, ONE[1] * x + two[1] * y) / Math.hypot(x, y); };
  function hand([x, y], c, ox, oy) {
    const n = Math.hypot(x, y), g = [];
    if (n > .05) { const X = ox + 85 * x, Y = oy - 85 * y, a = 9 * x / n, b = -9 * y / n; g.push(el('line', { x1: ox, y1: oy, x2: X, y2: Y, stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round' }), el('line', { x1: ox, y1: oy, x2: X, y2: Y, stroke: c, 'stroke-width': 6, 'stroke-linecap': 'round' }), el('polygon', { points: `${X + 1.6 * a},${Y + 1.6 * b} ${X - b},${Y + a} ${X + b},${Y - a}`, fill: c, stroke: INK, 'stroke-width': 2 })); }
    return g;
  }
  function draw() {
    const g = [], n = 12, h = 1.78 / n;
    for (let k = 0; k < n; k++) g.push(shape([[-.12, -.12 + k * h], [1.12, -.12 + k * h], [1.12, -.12 + k * h + h], [-.12, -.12 + k * h + h]], k % 2 ? '#d9bd8a' : '#e6d0a4', 1));
    g.push(shape(RIM, '#2f2e33', 2.5), shape([[.04, .03], [.96, .03], [.96, .17], [.04, .17]], '#fbf8ef', 1.5));
    let held = 0, slack = 0;
    STRINGS.forEach((s, i) => { const f = growth(s); if (f > 1.01) g.push(seg(...s, RED, 3.5, { 'stroke-dasharray': '16 12' })); else if (f < .99) { slack++; g.push(seg(...s, '#8fb3cf', 2, { 'stroke-dasharray': '3 5' })); } else { held++; g.push(seg(...s, i > 5 ? '#d9a92e' : '#e8e4d8', i > 5 ? 4 : 2)); } });
    g.push(...hand(ONE, '#d9a92e', 95, 325), ...hand(two, RED, 95, 325), el('circle', { cx: 95, cy: 325, r: 9, fill: '#d9a92e', stroke: INK, 'stroke-width': 2.5 }));
    svg.replaceChildren(...g);
    const det = Math.round(100 * (ONE[0] * two[1] - two[0] * ONE[1])) / 100, broken = 11 - held - slack;
    sum.textContent = vi ? `Kim thứ hai: (${num(two[0], 1)}; ${num(two[1], 1)}). Con số: ${num(det, 2)}. Dây còn nguyên: ${held}, đứt: ${broken}, chùng: ${slack}.` : `Second hand: (${num(two[0], 1)}, ${num(two[1], 1)}). The number: ${num(det, 2)}. Strings that hold: ${held}, broken: ${broken}, slack: ${slack}.`;
    let note;
    if (held === 11) {
      met |= det > 0 ? 1 : 2; box.dataset.won = 1;
      note = det > 0 ? (vi ? 'Không dây nào suy suyển. Hai kim đều dài đúng một và vuông góc với nhau.' : 'Not a single string has noticed. Both hands are one long, and they are square to each other.') : (vi ? 'Dây nào cũng nguyên, nhưng dây trầm nằm bên phải rồi. Đây là cây đàn trong gương.' : 'All the strings hold, but the deep ones are on the right now. This is the piano from the mirror.');
      note += met === 3 ? (vi ? ' Bạn đã tìm ra cả hai chỗ. Không còn chỗ nào khác.' : ' You have found both places. There is no other.') : (vi ? ' Còn một chỗ nữa.' : ' There is one more place.');
    } else if (det === 1) note = vi ? 'Con số là 1: mặt sàn vẫn rộng như cũ. Nhưng thử hỏi dây đàn xem.' : 'The number is 1, so the floor is as large as before. But ask the strings.';
    else if (det === 0) note = vi ? 'Cả cây đàn bẹp thành một đường. Cô Verity đã bỏ ra ngoài.' : 'The whole piano is as flat as a line. Verity has left the room.';
    else note = vi ? 'Mặt sàn đã rộng ra hoặc hẹp lại, và dây đàn cũng biết điều đó.' : 'The floor has another size now, and the strings know it too.';
    say.textContent = note;
  }
  const slider = (i, label) => { const s = el('input', { type: 'range', name: i ? 'back' : 'side', min: -1, max: 1, step: .1, oninput: () => { two[i] = Math.round(10 * s.value) / 10; draw(); } }); return [s, el('label', { class: 'row' }, label, s)]; };
  const [sx, rowX] = slider(0, vi ? 'Kim thứ hai, sang phải' : 'Second hand, to the right'), [sy, rowY] = slider(1, vi ? 'Kim thứ hai, ra sau' : 'Second hand, to the back');
  function set(a, b) { two = [a, b]; sx.value = a; sy.value = b; draw(); }
  box.append(svg, sum, say, rowX, rowY, el('div', { class: 'row' }, el('button', { type: 'button', onclick: () => set(1, .5) }, vi ? 'Như lúc mới mở thùng' : 'As it came from the crate'))); set(1, .5);
});
