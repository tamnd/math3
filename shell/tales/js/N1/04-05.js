Tales.start('hoof-prints', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 268, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', BRICK = '#b5563a', SHOW = 10;
  const walkers = [                                                           // the length of step n in metres; odd steps go forward, even steps go back
    { name: vi ? 'Cừu đực' : 'The ram', size: 1, step: n => 1 / n },
    { name: vi ? 'Cừu mẹ' : 'The ewe', size: 1, step: n => (n + 1) / (2 * n) },
    { name: vi ? 'Cừu non' : 'The lamb', size: .7, step: n => n % 2 ? 2 / (n + 1) : 4 / (n * n) }];
  const bricks = [.5, .1, .01], cm = (x, d = 1) => num(100 * x, d) + ' cm', X = v => 14 + v * 350;
  let who = 0, long = .1, n = 0, at = 0, prints = [], brick = null, over = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Con cừu trên bờ sông, và mười dấu chân cuối cùng, cái nọ dưới cái kia' : 'The walker on the bank, and the last ten prints one below the other' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const t = (x, y, s, size = 15, a = 'middle', fill = INK) => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill }, s);
  const ln = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w });
  const dot = (cx, cy, r, fill, w = 1) => el('circle', { cx, cy, r, fill, stroke: INK, 'stroke-width': w });
  function beast(x, y) {                                                      // the toes of the front hooves are at x
    const s = walkers[who].size, g = [-28, -22, -8, -2].map(d => ln(d, -12, d, 0, INK, 3));
    [[-26, -20, 8], [-17, -26, 9], [-7, -26, 9], [-1, -20, 8], [-14, -17, 9]].forEach(([a, b, r]) => g.push(dot(a, b, r, who ? '#fffdf7' : '#d9cfb8')));
    g.push(el('rect', { x: -27, y: -25, width: 26, height: 12, fill: who ? '#fffdf7' : '#d9cfb8' }), dot(9, -29, 7, INK), dot(11, -31, 1.4, '#fffdf7', 0));
    if (!who) g.push(el('path', { d: 'M5 -34 C-6 -42 -8 -24 2 -23 C8 -23 8 -30 3 -30', fill: 'none', stroke: '#c79a2b', 'stroke-width': 3.6 }));
    return el('g', { transform: `translate(${x} ${y}) scale(${s})` }, ...g);
  }
  function draw() {
    const c = [el('rect', { x: X(1), y: 66, width: W - X(1), height: 30, fill: '#8fb3cf' }), ln(0, 62, X(1), 62, INK, 2.4), ln(X(1), 62, X(1), 96, INK, 2.4)];
    if (brick) c.push(el('rect', { x: X(brick[0]), y: 56, width: Math.max(3, X(brick[1]) - X(brick[0])), height: 6, fill: BRICK }), el('rect', { x: X(brick[0]), y: 98, width: Math.max(3, X(brick[1]) - X(brick[0])), height: 122, fill: BRICK, opacity: .3 }));
    c.push(beast(X(at), over && at > 1 ? 88 : brick ? 56 : 62));
    [0, 50, 100].forEach(v => c.push(t(X(v / 100), 82, String(v), 14, v === 100 ? 'end' : 'middle')));
    prints.slice(-SHOW).forEach(([p, k], i, a) => {
      const y = 104 + i * 12;
      if (i) c.push(ln(X(a[i - 1][0]), y - 12, X(p), y, '#a9a59a', 1.2));
      c.push(dot(X(p), y, 4.6, k % 2 ? BLUE : RED, 0));
    });
    c.push(t(12, 242, n ? (vi ? `Bước ${n}, dài ${cm(walkers[who].step(n), 2)}` : `Step ${n}, ${cm(walkers[who].step(n), 2)} long`) : (vi ? 'Chưa bước nào' : 'No step yet'), 16, 'start'));
    c.push(t(12, 263, (vi ? 'Đứng ở ' : 'Stands at ') + cm(at, 2), 16, 'start'));
    svg.replaceChildren(...c);
  }
  function go(k) {
    if (over) { say.textContent = vi ? 'Chuyến này xong rồi. Hãy cho nó về đầu đường.' : 'This walk is over. Send it back to the start.'; return; }
    for (let i = 0; i < k && !over; i++) {
      n++; at += (n % 2 ? 1 : -1) * walkers[who].step(n); prints.push([at, n]);
      if (prints.length > SHOW) prints.shift();
      if (at > 1 + 1e-9) over = 'wet';
      else if (brick && (at < brick[0] - 1e-9 || at > brick[1] + 1e-9)) over = 'off';
    }
    draw();
    const s = cm(walkers[who].step(n), 2);
    if (over === 'wet') say.textContent = vi ? `Ở bước ${n}, cừu non đã qua mép bờ. Nó ướt rồi.` : `In step ${n} the lamb has gone over the edge. It is wet.`;
    else if (over) say.textContent = vi ? `Bước ${n} dài ${s}, và nó đã ra khỏi viên gạch. Nó giận rồi.` : `Step ${n} was ${s} long, and it went off the brick. Now it has taken offence.`;
    else if (brick) say.textContent = who ? (vi ? 'Nó còn trên gạch. Nhưng bạn có chắc không?' : 'It is still on the brick. But are you sure?') : (vi ? 'Nó còn trên gạch, và sẽ ở đó mãi. Bước sau nào cũng ngắn hơn bước trước.' : 'He is on the brick, and there he stays. Each step is shorter than the one before.');
    else say.textContent = vi ? 'Đã kê được chưa? Hãy nghĩ đến bước sau.' : 'Is it time for the brick? Think of the next step.';
  }
  function put() {
    if (over) return go(0);
    if (brick) { say.textContent = vi ? 'Gạch chỉ được kê một lần. Cho nó bước tiếp đi.' : 'The brick may be put down only once. Let it walk on.'; return; }
    if (!n) { say.textContent = vi ? 'Hãy cho nó bước vài bước đã.' : 'Let it take some steps first.'; return; }
    brick = n % 2 ? [at - long, at] : [at, at + long]; draw();                // the next step goes to the other side
    say.textContent = vi ? 'Gạch đã kê, một đầu ở ngay móng. Cho nó bước tiếp.' : 'The brick lies there, with one end at the toes. Let it walk on.';
  }
  function none() {
    say.textContent = [vi ? 'Có chứ. Viên nào cũng đủ, kể cả viên 1 cm. Chỉ cần đợi.' : 'Yes, there is. Each of them is enough, even the one of 1 cm. You only have to wait.',
      vi ? 'Đúng. Bước nào của nó cũng dài hơn nửa mét, nên viên nào ở đây cũng ngắn quá.' : 'Right. Each of her steps is longer than half a metre, so each brick here is too short.',
      vi ? 'Đúng. Bước lui thì tí xíu, còn các bước tới cộng lại thì vạch nào cũng qua.' : 'Right. The steps back get tiny, but the forward steps together go past every mark.'][who];
  }
  const top = walkers.map((w, i) => button(w.name, () => start(i, long)));
  const mid = bricks.map(b => button((vi ? 'Gạch ' : 'Brick ') + cm(b, 0), () => start(who, b)));
  function start(i, b) {
    who = i; long = b; n = at = 0; prints = []; brick = null; over = false; draw();
    top.forEach((x, j) => x.setAttribute('aria-pressed', j === who)); mid.forEach((x, j) => x.setAttribute('aria-pressed', bricks[j] === long));
    say.textContent = vi ? 'Cho nó bước, rồi kê gạch khi bạn chắc là nó sẽ ở lại trên gạch.' : 'Let it walk, and put down the brick when you are sure that it will stay on it.';
  }
  box.append(svg, say, el('div', { class: 'row' }, ...top), el('div', { class: 'row' }, ...mid),
    el('div', { class: 'row' }, ...[1, 10, 100].map(k => button('+' + k, () => go(k))), button(vi ? 'Kê gạch' : 'Put it down', put)),
    el('div', { class: 'row' }, button(vi ? 'Về đầu đường' : 'Back to the start', () => start(who, long)), button(vi ? 'Không viên nào đủ' : 'No brick is enough', none)));
  start(0, .1);
});
