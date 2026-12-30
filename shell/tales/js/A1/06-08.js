Tales.start('gate-maker', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 268, INK = '#3b3a36', GREY = '#8d877a', BLUE = '#1d4ed8', GOLD = '#c79a2b', ORANGE = '#c2410c';
  const n0 = x => num(x, 0), pair = p => `(${n0(p[0])}, ${n0(p[1])})`, gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const m = [2, 1, 1, 2];  // the rows (a, b) and (c, d)
  let task = 0, tested = false, solved = false;
  const short = v => { const g = gcd(v[0], v[1]), s = (v[0] || v[1]) < 0 ? -1 : 1; return v.map(x => s * x / g + 0); };
  function gate() {
    const [a, b, c, d] = m;
    if (a * d !== b * c) return { lost: 0 };
    if (m.every(x => x === 0)) return { lost: 2 };
    const row = a || b ? [a, b] : [c, d], col = a || c ? [a, c] : [b, d];
    return { lost: 1, k: short([row[1], -row[0]]), i: short(col) };
  }
  const same = (u, v) => u[0] === v[0] && u[1] === v[1];
  const tasks = [
    { ask: vi ? 'Làm một cánh cổng quên đúng một hướng, mà không số nào trong bốn số bằng 0.' : 'Make a gate that forgets exactly one direction, although none of its four numbers is 0.', ok: g => g.lost === 1 && m.every(x => x !== 0),
      won: g => vi ? `Hai cột của cổng nằm trên cùng một đường thẳng, nên mọi thứ ra trên đường thẳng ấy. Hướng ${pair(g.k)} biến mất.` : `The two columns lie on one line, so everything comes out on that line. The direction ${pair(g.k)} vanishes.` },
    { ask: vi ? 'Làm một cánh cổng quên hướng (2, 1), nhưng không quên hướng nào khác.' : 'Make a gate that forgets the direction (2, 1), but no other direction.', ok: g => g.lost === 1 && same(g.k, [2, 1]),
      won: () => vi ? 'Cột thứ hai bằng cột thứ nhất nhân với −2. Vì vậy hai bước đi theo cột thứ nhất và một bước đi theo cột thứ hai triệt tiêu nhau.' : 'The second column is −2 times the first one. So two steps along the first and one along the second cancel each other.' },
    { ask: vi ? 'Làm một cánh cổng quên đúng cái hướng mà mọi thứ đi ra.' : 'Make a gate that forgets exactly the direction in which everything comes out.', ok: g => g.lost === 1 && same(g.k, g.i),
      won: g => vi ? `Mọi thứ đi ra theo hướng ${pair(g.i)}, và đó chính là hướng mà cổng quên. Điều bất ngờ: qua cổng này hai lần thì mũi tên nào cũng thành vector 0.` : `Everything comes out in the direction ${pair(g.i)}, and that is the one that the gate forgets. Now the surprise: after going through this gate twice, every arrow is zero.` },
    { ask: vi ? 'Làm một cánh cổng quên tất cả.' : 'Make a gate that forgets everything.', ok: g => g.lost === 2,
      won: () => vi ? 'Chỉ có đúng một cánh cổng như thế: cổng có bốn số 0. Chỉ cần một số khác 0 là đã có ít nhất một hướng đi qua được.' : 'There is only one such gate, the one with four zeros. A single number that is not 0 lets at least one direction through.' }
  ];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bên trái là những điểm đi vào cổng, bên phải là những điểm đi ra' : 'On the left the points that go into the gate, on the right the points that come out' });
  const goal = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const places = vi ? ['hàng 1, cột 1', 'hàng 1, cột 2', 'hàng 2, cột 1', 'hàng 2, cột 2'] : ['row 1, column 1', 'row 1, column 2', 'row 2, column 1', 'row 2, column 2'];
  const sliders = places.map((name, i) => el('input', { type: 'range', name: 'abcd'[i], min: -5, max: 5, step: 1, value: m[i], 'aria-label': name, oninput: e => { m[i] = +e.target.value; tested = solved = false; draw(); tell(); } }));
  const shown = sliders.map(() => el('b', {}));
  const cell = i => { sliders[i].style.width = '100%'; sliders[i].style.minWidth = '0'; const l = el('label', {}, places[i] + ': ', shown[i], sliders[i]); l.style.flex = '1 1 9em'; l.style.minWidth = '0'; return l; };
  const guess = (vi ? ['không quên gì', 'quên một hướng', 'quên tất cả'] : ['nothing', 'one direction', 'everything']).map((name, i) => el('button', { type: 'button', onclick: () => test(i) }, name));
  const next = el('button', { type: 'button', onclick: () => { task = (task + 1) % tasks.length; tested = solved = false; draw(); tell(); } });
  function tell() { say.textContent = vi ? `Cổng này đưa (1, 0) tới ${pair([m[0], m[2]])} và (0, 1) tới ${pair([m[1], m[3]])}. Theo bạn, cổng quên mấy hướng?` : `This gate sends (1, 0) to ${pair([m[0], m[2]])} and (0, 1) to ${pair([m[1], m[3]])}. How much does it forget, do you think?`; }
  function test(i) {
    const g = gate(), t = tasks[task]; tested = true; solved = t.ok(g);
    const truth = vi ? ['Cổng này không quên gì: chỉ vector 0 mới ra thành vector 0.', g.k ? `Cổng này quên một hướng, là hướng ${pair(g.k)}.` : '', 'Cổng này quên tất cả.'] : ['This gate forgets nothing: only zero comes out as zero.', g.k ? `This gate forgets one direction, namely ${pair(g.k)}.` : '', 'This gate forgets everything.'];
    const first = (i === g.lost ? (vi ? 'Bạn đoán đúng. ' : 'You guessed right. ') : (vi ? 'Bạn đoán chưa đúng. ' : 'Not quite. ')) + truth[g.lost] + ' ';
    draw(); say.textContent = first + (solved ? (vi ? 'Nhiệm vụ đã xong. ' : 'The task is done. ') + t.won(g) : (vi ? 'Nhiệm vụ thì chưa xong. Hãy chỉnh các con số.' : 'The task is still open. Change the numbers.'));
  }
  function board(cx, unit, title) {
    const Y = 146, R = 98, kids = [el('rect', { x: cx - R, y: Y - R, width: 2 * R, height: 2 * R, fill: '#f4f0e4' }), el('line', { x1: cx - R, x2: cx + R, y1: Y, y2: Y, stroke: GREY }), el('line', { x1: cx, x2: cx, y1: Y - R, y2: Y + R, stroke: GREY }), el('text', { x: cx, y: 36, 'text-anchor': 'middle', 'font-size': 16, fill: INK }, title)];
    return { kids, at: p => [cx + unit * p[0], Y - unit * p[1]], line(k, c) { const s = R / Math.max(Math.abs(k[0]), Math.abs(k[1])); kids.push(el('line', { x1: cx - s * k[0], y1: Y + s * k[1], x2: cx + s * k[0], y2: Y - s * k[1], stroke: c, 'stroke-width': 11, 'stroke-linecap': 'butt', opacity: .5 })); }, all(c) { kids.push(el('rect', { x: cx - R, y: Y - R, width: 2 * R, height: 2 * R, fill: c, opacity: .45 })); } };
  }
  function draw() {
    const g = gate(), f = p => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]], pts = [];
    for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) pts.push([x, y]);
    const far = Math.max(4, ...pts.flatMap(p => f(p).map(Math.abs))), L = board(112, 38, vi ? 'đi vào' : 'goes in'), R = board(348, 90 / far, vi ? 'đi ra' : 'comes out');
    if (tested) { if (g.lost === 1) { L.line(g.k, GOLD); R.line(g.i, '#9db4e8'); } if (g.lost === 2) L.all(GOLD); }
    for (const p of pts) { const a = L.at(p), out = f(p), zero = tested && !out[0] && !out[1]; L.kids.push(el('circle', { cx: a[0], cy: a[1], r: 5, fill: zero ? GOLD : '#fff', stroke: INK, 'stroke-width': 1.4 })); if (tested) { const b = R.at(out); R.kids.push(el('circle', { cx: b[0], cy: b[1], r: 4.5, fill: '#fff', stroke: INK, 'stroke-width': 1.4 })); } }
    for (const [p, c] of [[[1, 0], BLUE], [[0, 1], ORANGE]]) { L.kids.push(Tales.arrow(...L.at([0, 0]), ...L.at(p), c, 3)); R.kids.push(Tales.arrow(...R.at([0, 0]), ...R.at(f(p)), c, 3)); }
    svg.replaceChildren(el('rect', { width: W, height: H, fill: '#fffdf7' }), ...L.kids, ...R.kids, el('text', { x: 230, y: 152, 'text-anchor': 'middle', 'font-size': 24, fill: INK }, '→'));
    m.forEach((x, i) => { shown[i].textContent = n0(x); });
    goal.textContent = (vi ? `Nhiệm vụ ${task + 1} trong ${tasks.length}. ` : `Task ${task + 1} of ${tasks.length}. `) + tasks[task].ask;
    next.textContent = solved ? (task === tasks.length - 1 ? (vi ? 'Làm lại từ đầu' : 'Start again') : (vi ? 'Nhiệm vụ tiếp theo' : 'Next task')) : (vi ? 'Bỏ qua nhiệm vụ này' : 'Skip this task');
  }
  box.append(goal, svg, el('div', { class: 'row' }, cell(0), cell(1)), el('div', { class: 'row' }, cell(2), cell(3)), say, el('div', { class: 'row' }, el('span', {}, vi ? 'Cổng này' : 'It forgets'), ...guess), el('div', { class: 'row' }, next)); draw(); tell();
});
