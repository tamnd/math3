Tales.start('tame-scribble', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', BLUE = '#1d4ed8', RED = '#c2410c', INK = '#3b3a36', GOLD = '#c79a2b', WOOD = '#b08a5a', R3 = Math.sqrt(3);
  const END = 60, STEP = 0.05;
  let a = 3, b = 1, t = -1, timer = 0, job = 0, first = '', note = '';
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Bên trái: khay đất sét với cái que. Bên phải: hai tấm ván, nhịp chậm và nhịp nhanh.' : 'Left: the tray of clay with the stick. Right: the two boards, the slow swing and the quick swing.' });
  const task = el('p', { style: 'font-weight:bold' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const parts = () => [(a + b) / 2, (a - b) / 2], half = v => num(Math.abs(v), Number.isInteger(v) ? 0 : 1);
  const at = u => { const [s, q] = parts(), x = s * Math.cos(u), y = q * Math.cos(R3 * u); return [x + y, x - y]; };
  const JOBS = vi ? ['Việc 1. Chọn chỗ bắt đầu sao cho cái que chỉ vẽ một đường thẳng.', 'Việc 2. Tìm một đường thẳng nữa, vuông góc với đường vừa rồi.', 'Việc 3. Làm một cái khung dài gấp ba lần bề rộng.', 'Xong cả ba việc. Đất sét vẫn còn, bạn cứ vẽ tiếp.']
    : ['Job 1. Find a start for which the stick writes only one straight line.', 'Job 2. Find a second straight line, square to the first one.', 'Job 3. Make a frame that is three times as long as it is wide.', 'All three jobs are done. There is enough clay, so go on if you like.'];
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 16, anchor = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': anchor }, s);
  const OX = 160, OY = 165, U = 34, X = x => OX + U * x, Y = y => OY - U * y;
  function draw() {
    const kids = [el('rect', { x: 10, y: 15, width: 300, height: 300, rx: 5, fill: '#d9c6b3', stroke: '#8d6b43', 'stroke-width': 5 }), line(X(-4), OY, X(4), OY, '#c6af98', 1.5), line(OX, Y(-4), OX, Y(4), '#c6af98', 1.5)];
    const [s, q] = parts(), going = t >= 0, now = going ? at(t) : [a, b];
    if (going) {
      const p = []; for (let u = 0; u <= t; u += STEP) { const [x, y] = at(u); p.push(X(x).toFixed(1) + ',' + Y(y).toFixed(1)); }
      kids.push(el('polyline', { points: p.join(' '), fill: 'none', stroke: '#86654d', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }));
      if (t >= END) { const C = [[s, q], [s, -q], [-s, -q], [-s, q]].map(([m, n]) => [X(m + n), Y(m - n)]); C.forEach((c, i) => { const d = C[(i + 1) % 4]; if (Math.hypot(c[0] - d[0], c[1] - d[1]) > 1) kids.push(line(...c, ...d, i % 2 ? BLUE : RED, 4)); }); }
    }
    kids.push(el('circle', { cx: X(now[0]), cy: Y(now[1]), r: 8, fill: GOLD, stroke: INK, 'stroke-width': 2 }));
    now.forEach((v, i) => { const y = 52 + 56 * i; kids.push(line(346, y, 626, y, '#d8d2c2', 2), line(486, y - 20, 486, y + 20, '#d8d2c2', 2), el('rect', { x: 486 + 25 * v - 36, y: y - 14, width: 72, height: 28, rx: 4, fill: WOOD, stroke: INK, 'stroke-width': 2 })); });
    const pure = [[vi ? 'cùng nhau, chậm' : 'together, slow', s, 1, BLUE], [vi ? 'ngược nhau, nhanh' : 'against, quick', q, R3, RED]];
    pure.forEach(([name, size, beat, c], i) => {
      const y = 196 + 76 * i, v = going ? size * Math.cos(beat * t) : size;
      kids.push(text(486, y - 18, going ? `${name}: ${half(size)}` : name, c, 16), line(486 - 25 * 4, y, 486 + 25 * 4, y, '#e4ddcb', 7));
      if (going && Math.abs(size) > 0) kids.push(line(486 - 25 * Math.abs(size), y, 486 + 25 * Math.abs(size), y, c, 7, { opacity: .35 }));
      if (going) kids.push(el('circle', { cx: 486 + 25 * v, cy: y, r: 9, fill: c })); });
    svg.replaceChildren(...kids);
    task.textContent = JOBS[job];
    const start = vi ? `Tấm thứ nhất ở ${num(a, 0)}, tấm thứ hai ở ${num(b, 0)}. ` : `The first board is at ${num(a, 0)}, the second at ${num(b, 0)}. `;
    say.textContent = note + (going && t < END ? (vi ? 'Cái que đang vẽ.' : 'The stick is writing.') : going ? '' : start);
  }
  function done() {
    t = END; clearInterval(timer); timer = 0;
    const [s, q] = parts().map(Math.abs), way = !s && !q ? '' : !q ? 'slow' : !s ? 'quick' : 'both', big = Math.max(s, q), small = Math.min(s, q);
    const told = !way ? (vi ? 'Hai tấm ván đứng yên, nên cái que cũng đứng yên. ' : 'The boards stand still, and so does the stick. ')
      : way === 'slow' ? (vi ? 'Một đường thẳng! Chỉ có nhịp chậm. ' : 'A straight line! There is only the slow swing in it. ')
        : way === 'quick' ? (vi ? 'Một đường thẳng! Chỉ có nhịp nhanh. ' : 'A straight line! There is only the quick swing in it. ')
          : s === q ? (vi ? `Nhịp chậm đi ${half(s)}, nhịp nhanh cũng đi ${half(q)}. Khung là hình vuông. ` : `The slow swing goes ${half(s)}, and the quick one goes ${half(q)} too. The frame is a square. `)
            : (vi ? `Nhịp chậm đi ${half(s)}, nhịp nhanh đi ${half(q)}. Khung dài gấp ${num(Math.round(big / small * 10) / 10, Number.isInteger(big / small) ? 0 : 1)} lần bề rộng. ` : `The slow swing goes ${half(s)}, and the quick one goes ${half(q)}. The frame is ${num(Math.round(big / small * 10) / 10, Number.isInteger(big / small) ? 0 : 1)} times as long as it is wide. `);
    let ok = '';
    if (job === 0 && (way === 'slow' || way === 'quick')) { first = way; job = 1; ok = vi ? 'Xong việc 1.' : 'Job 1 is done.'; }
    else if (job === 1 && (way === 'slow' || way === 'quick')) { if (way !== first) { job = 2; ok = vi ? 'Xong việc 2. Hai đường này là hai con đường của cỗ máy.' : 'Job 2 is done. These two lines are the two roads of the machine.'; } else ok = vi ? 'Nhưng vẫn là đường cũ.' : 'But it is the same line as before.'; }
    else if (job === 2 && small && Math.abs(big - 3 * small) < 1e-9) { job = 3; ok = vi ? 'Xong việc 3: nhịp này đi gấp ba nhịp kia.' : 'Job 3 is done: one swing goes three times as far as the other.'; }
    note = told + ok; draw();
  }
  const stop = () => { clearInterval(timer); timer = 0; t = -1; note = ''; };
  const go = () => { stop(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { done(); return; } t = 0; draw(); timer = setInterval(() => { t += .25; if (t >= END) done(); else draw(); }, 33); };
  const move = (second, d) => () => { stop(); if (second) b = Math.max(-4, Math.min(4, b + d)); else a = Math.max(-4, Math.min(4, a + d)); draw(); };
  const button = (label, name, act) => el('button', { type: 'button', 'aria-label': name, onclick: act }, label);
  const row = (second, name) => el('span', { style: 'display:inline-flex;gap:.3em;align-items:center;margin-right:1em' }, button('←', vi ? `Tấm ${name} sang trái một đốt` : `${name} board one finger to the left`, move(second, -1)), el('span', { style: 'min-width:6.5em;text-align:center' }, vi ? `tấm ${name}` : `${name.toLowerCase()} board`), button('→', vi ? `Tấm ${name} sang phải một đốt` : `${name} board one finger to the right`, move(second, 1)));
  const L = vi ? ['Buông tay', 'Làm lại từ đầu'] : ['Let go', 'Start again'];
  box.append(task, svg, say, el('div', { class: 'row' }, row(0, vi ? 'thứ nhất' : 'First'), row(1, vi ? 'thứ hai' : 'Second')), el('div', { class: 'row' }, button(L[0], L[0], go), button(L[1], L[1], () => { stop(); a = 3; b = 1; job = 0; first = ''; draw(); })));
  draw();
});
