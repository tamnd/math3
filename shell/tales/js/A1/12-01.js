Tales.start('lost-roads', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', BLUE = '#1d4ed8', RED = '#c2410c', GREEN = '#4d7c5a', INK = '#3b3a36', GOLD = '#c79a2b';
  let m = [1, 2, 1, 1], lock = false, job = 0, note = '';
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img', 'aria-label': vi ? 'Bên trái: những mũi tên ra khỏi cỗ máy và những con đường của nó. Bên phải: bốn con số.' : 'Left: the arrows that come out of the machine, and its roads. Right: the four numbers.' });
  const task = el('p', { style: 'font-weight:bold' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const under = () => (m[0] - m[3]) ** 2 + 4 * m[1] * m[2];
  function roads() {  // the directions that stay, or 'all'
    const [a, b, c, d] = m, D = under();
    if (D < 0) return [];
    if (!b && !c) return a === d ? 'all' : [[1, 0], [0, 1]];
    const r = D ? [1, -1] : [0];
    return r.map(s => { const x = (a + d + s * Math.sqrt(D)) / 2; return b ? [b, x - a] : [x - d, c]; });
  }
  const angle = r => { const [u, v] = r, c = Math.abs(u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v); return Math.acos(Math.min(1, c)) * 180 / Math.PI; };
  const deg = r => { const t = Math.round(angle(r) * 10) / 10; return num(t, Number.isInteger(t) ? 0 : 1); };
  const JOBS = vi ? ['Việc 1. Làm cho cả hai con đường biến mất.', 'Việc 2. Khóa hai góc cho bằng nhau, rồi lại làm cho hai con đường biến mất.', 'Việc 3. Mở khóa, và làm hai con đường cắt nhau đúng 45 độ.', 'Xong cả ba việc. Bạn cứ vặn tiếp tùy thích.']
    : ['Job 1. Make both roads disappear.', 'Job 2. Lock the two corners so that they are equal, and make the roads disappear again.', 'Job 3. Open the lock, and make two roads that cross at exactly 45 degrees.', 'All three jobs are done. Go on turning as long as you like.'];
  const text = (x, y, s, c = INK, size = 18) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': 'middle' }, s);
  function draw() {
    const r = roads(), kids = [el('rect', { x: 14, y: 14, width: 272, height: 272, fill: '#fff', stroke: '#d8d2c2' })], out = [];
    for (let i = 0; i < 24; i++) { const t = i * Math.PI / 12, x = Math.cos(t), y = Math.sin(t); out.push([m[0] * x + m[1] * y, m[2] * x + m[3] * y]); }
    const k = 122 / Math.max(1, ...out.map(v => Math.hypot(...v)));
    if (r !== 'all') r.forEach((v, i) => { const L = 132 / Math.max(Math.abs(v[0]), Math.abs(v[1])); kids.push(el('line', { x1: 150 - L * v[0], y1: 150 + L * v[1], x2: 150 + L * v[0], y2: 150 - L * v[1], stroke: i ? RED : BLUE, 'stroke-width': 4 })); });
    out.forEach(v => { if (Math.hypot(...v) > 0.02) kids.push(arrow(150, 150, 150 + k * v[0], 150 - k * v[1], '#8a8780', 1.4)); });
    m.forEach((v, i) => { const corner = i === 1 || i === 2, x = 372 + 104 * (i % 2), y = 34 + 88 * (i > 1); kids.push(el('rect', { x, y, width: 72, height: 62, rx: 8, fill: '#fff', stroke: corner ? GOLD : INK, 'stroke-width': 2.5 }), text(x + 36, y + 41, num(v, 0), corner ? '#8a6a14' : INK, 30)); });
    if (lock) kids.push(el('path', { d: 'M453 105 v-7 a7 7 0 0 1 14 0 v7', fill: 'none', stroke: INK, 'stroke-width': 2.5 }), el('rect', { x: 448, y: 104, width: 24, height: 18, rx: 4, fill: GOLD, stroke: INK, 'stroke-width': 1.6 }));
    const p = x => x < 0 ? '(' + num(x, 0) + ')' : num(x, 0), D = under();
    kids.push(text(460, 228, vi ? 'dưới dấu căn' : 'under the root', INK, 16), text(460, 258, `${p(m[0] - m[3])} · ${p(m[0] - m[3])} + 4 · ${p(m[1])} · ${p(m[2])} = ${num(D, 0)}`, D < 0 ? RED : INK, 21));
    svg.replaceChildren(...kids);
    task.textContent = JOBS[job];
    const state = r === 'all' ? (vi ? 'Mũi tên nào cũng giữ con đường của mình.' : 'Every arrow keeps its road.') : !r.length ? (vi ? 'Không mũi tên nào giữ được đường. Con số của cỗ máy là số ảo.' : 'No arrow keeps its road. The numbers of the machine are not real.')
      : r.length < 2 ? (vi ? 'Chỉ còn một con đường.' : 'There is only one road.') : (vi ? `Hai con đường cắt nhau ${deg(r)} độ.` : `Two roads cross at ${deg(r)} degrees.`);
    say.textContent = note + state;
  }
  function look() {
    const r = roads(); note = '';
    if (job === 0 && !r.length) { job = 1; note = vi ? 'Xong việc 1: hai góc trái dấu nhau, và số dưới dấu căn đã xuống dưới không. ' : 'Job 1 is done: the corners have opposite signs, and the number under the root is below zero. '; }
    else if (job === 2 && !lock && r.length === 2 && r !== 'all' && Math.abs(angle(r) - 45) < 0.01) { job = 3; note = vi ? 'Xong việc 3. Khi khóa còn đóng, bạn chỉ có thể gặp góc 90 độ. ' : 'Job 3 is done. As long as the lock was on, you could only get 90 degrees. '; }
    draw();
  }
  const never = () => {
    if (job === 1) { job = 2; note = vi ? 'Đúng! Hai góc bằng nhau thì nhân lại thành một bình phương. Một bình phương cộng bốn lần một bình phương không bao giờ xuống dưới không. ' : 'Right! Equal corners multiply to a square. A square plus four times a square never goes below zero. '; }
    else note = job === 0 ? (vi ? 'Làm được đấy. Hãy thử hai góc trái dấu nhau. ' : 'It can be done. Try corners with opposite signs. ') : job === 2 ? (vi ? 'Làm được đấy. Hãy cho một góc bằng 0. ' : 'It can be done. Try a corner that is 0. ') : '';
    draw();
  };
  const set = (i, by) => () => { const v = Math.max(-5, Math.min(5, m[i] + by)); m[i] = v; if (lock && (i === 1 || i === 2)) m[3 - i] = v; look(); };
  const button = (label, name, act, more = {}) => el('button', { type: 'button', 'aria-label': name, onclick: act, ...more }, label);
  const NAMES = vi ? ['trên trái', 'góc trên phải', 'góc dưới trái', 'dưới phải'] : ['top left', 'top right corner', 'bottom left corner', 'bottom right'];
  const pair = i => el('span', { style: 'display:inline-flex;gap:.3em;align-items:center;margin-right:1em' }, button('−', vi ? `Bớt 1 ở ${NAMES[i]}` : `One less, ${NAMES[i]}`, set(i, -1)), el('span', { style: 'min-width:8.5em;text-align:center' }, NAMES[i]), button('+', vi ? `Thêm 1 ở ${NAMES[i]}` : `One more, ${NAMES[i]}`, set(i, 1)));
  const key = button('', vi ? 'Khóa hai góc cho bằng nhau' : 'Keep the two corners equal', () => { lock = !lock; if (lock) m[2] = m[1]; label(); look(); });
  const label = () => { key.textContent = lock ? (vi ? 'Mở khóa hai góc' : 'Unlock the corners') : (vi ? 'Khóa hai góc bằng nhau' : 'Lock the corners equal'); key.setAttribute('aria-pressed', lock); };
  const no = vi ? 'Không làm được!' : 'It cannot be done!', again = vi ? 'Làm lại' : 'Start again';
  label();
  box.append(task, svg, say, el('div', { class: 'row' }, pair(0), pair(1)), el('div', { class: 'row' }, pair(2), pair(3)), el('div', { class: 'row' }, key, button(no, no, never), button(again, again, () => { m = [1, 2, 1, 1]; lock = false; job = 0; note = ''; label(); draw(); })));
  draw();
});
