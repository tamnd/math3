Tales.start('covered-sunday', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', SKIN = '#f0cba8';
  const TREE = [2, 3, 5, 5, 8], SEEN = TREE.slice(0, 4), LAST = 4;
  let degree = 1, lifted = false; const tried = new Set([1]);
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
  const at = (c, t) => c.reduce((s, x, i) => s + x * t ** i, 0), near = v => Math.abs(v) < 0.005 ? 0 : v;
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Chiều cao cây táo trong năm tuần. Một bàn tay che ngày chủ nhật cuối, và một đường chạy tới đó.' : 'The heights of the apple tree in five weeks. A hand covers the last Sunday, and a curve runs up to it.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), X = t => 70 + 118 * t, Y = y => 296 - 28 * y;
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 16, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const dot = (t, y, c) => el('circle', { cx: X(t), cy: Y(y), r: 8, fill: c, stroke: '#fff', 'stroke-width': 1.5 });
  const names = vi ? ['nằm ngang', 'thẳng', 'cong một lần', 'cong hai lần'] : ['flat', 'straight', 'one bend', 'two bends'];
  const picks = names.map((s, d) => el('button', { type: 'button', onclick: () => { degree = d; tried.add(d); draw(); } }, s));
  const hand = el('button', { type: 'button', onclick: () => { lifted = !lifted; draw(); } });
  function draw() {
    const c = fit(SEEN, degree), v = near(at(c, LAST)), left = near(SEEN.reduce((s, y, t) => s + (y - at(c, t)) ** 2, 0)), kids = [];
    for (let y = 0; y <= 9; y++) kids.push(line(X(0), Y(y), X(4.35), Y(y), '#eae4d4', 1.2), ...(y % 2 ? [] : [text(X(0) - 14, Y(y) + 5, String(y), INK, 15, 'end')]));
    for (let t = 0; t <= LAST; t++) kids.push(line(X(t), Y(0), X(t), Y(9), '#eae4d4', 1.2), text(X(t), 320, String(t)));
    kids.push(line(X(0), Y(0), X(4.35), Y(0), INK, 2), text(X(2), 343, vi ? 'tuần' : 'week'), text(24, 24, vi ? 'chiều cao (cm)' : 'height (cm)', INK, 16, 'start'));
    const pts = [];
    for (let i = 0; i <= 90; i++) { const t = LAST * i / 90; pts.push(`${X(t).toFixed(1)} ${Y(at(c, t)).toFixed(1)}`); }
    kids.push(el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: GREEN, 'stroke-width': 4, 'stroke-linecap': 'round' }));
    SEEN.forEach((y, t) => kids.push(dot(t, y, INK)));
    if (lifted) {
      kids.push(line(X(LAST), Y(TREE[LAST]), X(LAST), Y(v), RED, 5, { 'stroke-dasharray': '2 9' }), dot(LAST, TREE[LAST], INK), text(X(LAST) + 20, Y(TREE[LAST]) + 6, '8', INK, 18, 'start'));
    } else {
      // the hand covers the whole column, so its place gives no hint
      kids.push(el('rect', { x: X(LAST) - 15, y: Y(9) - 4, width: 30, height: Y(0) - Y(9) + 2, rx: 14, fill: SKIN, stroke: INK, 'stroke-width': 1.6 }), text(X(LAST), Y(1.8) + 7, '?', INK, 22));
    }
    kids.push(dot(LAST, v, GREEN), text(X(LAST) + 20, Y(v) + (v < 0.5 ? -8 : 6), num(v, 2), GREEN, 18, 'start'));
    svg.replaceChildren(...kids);
    picks.forEach((b, d) => b.setAttribute('aria-pressed', String(d === degree)));
    hand.textContent = lifted ? (vi ? 'Che lại' : 'Cover it again') : (vi ? 'Nhấc bàn tay' : 'Lift the hand');
    const first = vi ? `Trên bốn chủ nhật đầu, tổng bình phương còn lại là ${num(left, 2)}. Đường này đoán tuần 4 cây cao ${num(v, 2)} cm.` : `On the first four Sundays its squares add up to ${num(left, 2)}. For week 4 it says ${num(v, 2)} cm.`;
    const miss = vi ? ` Cây cao 8 cm, vậy đường này lệch ${num(8 - v, 2)} cm.` : ` The tree has 8 cm, so it misses by ${num(8 - v, 2)} cm.`;
    const more = tried.size < 4 ? '' : (vi ? ' Bốn đường đều đã thử: đường khớp nhất với bốn chủ nhật đầu lại đoán kém nhất.' : ' All four have been tried: the one that fits the four Sundays best has the worst forecast.');
    say.textContent = first + (lifted ? miss + more : (vi ? ' Bạn có tin không?' : ' Do you believe it?'));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, hand)); draw();
});
