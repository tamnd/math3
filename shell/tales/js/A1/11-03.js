Tales.start('willow-marks', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', GOLD = '#c79a2b', WOOD = '#b08a5b';
  const MARKS = [2, 3, 5, 5, 8], SAT = 31 / 7;
  let degree = 1, covered = false;
  // least squares by the normal equations; the numbers are small, so this is exact enough
  function fit(ys, d) {
    const n = d + 1, m = [];
    for (let i = 0; i < n; i++) { m.push([]); for (let j = 0; j < n; j++) m[i].push(ys.reduce((s, y, t) => s + t ** (i + j), 0)); m[i].push(ys.reduce((s, y, t) => s + y * t ** i, 0)); }
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i; r < n; r++) if (Math.abs(m[r][i]) > Math.abs(m[p][i])) p = r;
      [m[i], m[p]] = [m[p], m[i]]; const q = m[i][i]; m[i] = m[i].map(x => x / q);
      for (let r = 0; r < n; r++) if (r !== i) { const f = m[r][i]; m[r] = m[r].map((x, k) => x - f * m[i][k]); }
    }
    return m.map(r => r[n]);
  }
  const at = (c, t) => c.reduce((s, x, i) => s + x * t ** i, 0);
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Năm vạch của cây liễu và một đường đi qua hoặc đi giữa chúng.' : 'The five marks of the willow and a line or curve that goes through them or between them.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), X = t => 54 + 104 * t, Y = y => 292 - 19.5 * y;
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 15, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const dot = (t, y, c) => el('circle', { cx: X(t), cy: Y(y), r: 7, fill: c, stroke: '#fff', 'stroke-width': 1.5 });
  const near = v => Math.abs(v) < 0.005 ? 0 : v;
  const bends = vi ? ['', 'thẳng', 'cong một lần', 'cong hai lần', 'cong ba lần'] : ['', 'straight', 'one bend', 'two bends', 'three bends'];
  const picks = bends.map((s, d) => d ? el('button', { type: 'button', onclick: () => { degree = d; draw(); } }, s) : null);
  const cover = el('button', { type: 'button', onclick: () => { covered = !covered; if (covered && degree > 3) degree = 3; draw(); } });
  function draw() {
    const seen = covered ? MARKS.slice(0, 4) : MARKS, c = fit(seen, degree), exact = degree === seen.length - 1, col = exact ? RED : GREEN, kids = [];
    for (let y = 0; y < 15; y += 2) kids.push(line(X(0), Y(y), X(5.1), Y(y), '#eae4d4', 1.2));
    for (let t = 0; t < 6; t++) kids.push(line(X(t), Y(0), X(t), Y(14.4), '#eae4d4', 1.2), text(X(t), 316, String(t)));
    for (const y of [0, 4, 8, 12]) kids.push(text(X(0) - 10, Y(y) + 5, String(y), INK, 14, 'end'));
    kids.push(line(X(0), Y(0), X(5.1), Y(0), INK, 2), line(X(SAT), Y(0), X(SAT), Y(14.4), GOLD, 3, { 'stroke-dasharray': '6 5' }), el('rect', { x: X(3.7), y: Y(12) - 4, width: X(5.1) - X(3.7), height: 7, fill: WOOD }));
    const end = covered ? 4 : SAT, pts = [];
    for (let i = 0; i <= 90; i++) { const t = end * i / 90; pts.push(`${X(t).toFixed(1)} ${Y(Math.max(-0.3, Math.min(14.6, at(c, t)))).toFixed(1)}`); }
    kids.push(el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' }));
    MARKS.forEach((y, t) => { if (!(covered && t === 4)) kids.push(dot(t, y, INK)); });
    if (covered) kids.push(el('circle', { cx: X(4), cy: Y(8), r: 13, fill: '#f0cba8', stroke: INK, 'stroke-width': 1.6 }), text(X(4), Y(8) + 6, '?', INK, 17));
    const v = near(at(c, end)), floor = near(seen.reduce((s, y, t) => s + (y - at(c, t)) ** 2, 0));
    kids.push(dot(end, v, col), text(X(end) + 13, Y(v) + (covered && v < 1 ? -8 : 6), num(v, 2), col, 17, 'start'));
    svg.replaceChildren(...kids);
    picks.forEach((b, d) => { if (b) { b.setAttribute('aria-pressed', String(d === degree)); b.disabled = covered && d > 3; } });
    cover.textContent = covered ? (vi ? 'Bỏ tay ra' : 'Take the hand away') : (vi ? 'Che vạch cuối' : 'Cover the last mark');
    const tiles = (vi ? 'Trên các vạch nhìn thấy, mặt sàn cần ' : 'On the marks that it sees the floor needs ') + num(floor, 2) + (vi ? ' viên gạch. ' : ' tiles. ');
    say.textContent = tiles + (covered
      ? (vi ? `Nó đoán hôm nay cây cao ${num(v, 2)} bàn tay. Thật ra cây cao 8, vậy nó sai ${num(8 - v, 2)}.` : `For today it says ${num(v, 2)} hands. The tree has 8, so it is wrong by ${num(8 - v, 2)}.`)
      : (vi ? `Nó đoán thứ Bảy cây cao ${num(v, 2)} bàn tay. ${v > 12 ? 'Cao hơn bậu cửa sổ!' : 'Thấp hơn bậu cửa sổ.'}` : `For Saturday it says ${num(v, 2)} hands. ${v > 12 ? 'That is above the window sill!' : 'That is below the window sill.'}`));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks.slice(1)), el('div', { class: 'row' }, cover)); draw();
});
