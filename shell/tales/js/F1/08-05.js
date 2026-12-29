Tales.start('exact-litres', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', CLAY = '#b98a5e', WATER = '#7fb2d6';
  const GAMES = [[3, 5, 4], [4, 9, 6], [6, 15, 4], [6, 10, 8], [9, 12, 7]];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  let at = 0, have, count, inn, out, solved = false, over = false, note = '', wrong = 0;
  const svg = el('svg', { viewBox: '0 0 420 270', role: 'img', tabindex: '0' }), tools = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (name, f, more = {}) => el('button', { type: 'button', onclick: f, ...more }, name);
  const txt = (x, y, s, size, fill = INK, anchor = 'middle') => { const e = el('text', { x, y, 'text-anchor': anchor, 'font-size': size, fill }); e.textContent = s; return e; };
  // the least number of steps, or -1 if no way leads there
  function fewest([a, b, c]) {
    const d = { '0,0': 0 }, todo = [[0, 0]];
    while (todo.length) {
      const p = todo.shift(), k = d[p];
      if (p.includes(c)) return k;
      const [x, y] = p, s = Math.min(x, b - y), t = Math.min(y, a - x);
      for (const n of [[a, y], [x, b], [0, y], [x, 0], [x - s, y + s], [x + t, y - t]]) if (!(n in d)) { d[n] = k + 1; todo.push(n); }
    }
    return -1;
  }
  function start() { have = [0, 0]; count = 0; inn = [0, 0]; out = [0, 0]; solved = false; note = ''; draw(); }
  function jug(x, size, full, u) {
    const h = size * u, t = full * u, y = 214, w = 84;
    return [el('path', { d: `M${x + w / 2} ${y - h * .85} q34 0 28 ${h * .34} t-28 ${h * .28}`, fill: 'none', stroke: CLAY, 'stroke-width': 7 }),
      el('rect', { x: x - w / 2, y: y - h, width: w, height: h, fill: '#f7f1e6' }), el('rect', { x: x - w / 2, y: y - t, width: w, height: t, fill: WATER }),
      el('path', { d: `M${x - w / 2 - 6} ${y - h - 4} L${x - w / 2} ${y - h + 4} V${y} H${x + w / 2} V${y - h}`, fill: 'none', stroke: CLAY, 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }),
      txt(x, y - h - 12, size, 18), txt(x, y + 28, full, 24, BLUE)];
  }
  function draw() {
    const [a, b, c] = GAMES[at], u = 160 / Math.max(a, b);
    svg.replaceChildren(...jug(100, a, have[0], u), ...jug(262, b, have[1], u), txt(378, 56, solved ? c : `${c}?`, 34, RED));
    const line = T(`Order ${at + 1} of ${GAMES.length}: exactly ${c} litres. The jug for ${a} has ${have[0]} in it, the jug for ${b} has ${have[1]}. Steps: ${count}.`, `Đơn ${at + 1} trên ${GAMES.length}: đúng ${c} lít. Bình ${a} lít đang có ${have[0]}, bình ${b} lít đang có ${have[1]}. Số bước: ${count}.`);
    svg.setAttribute('aria-label', line); say.textContent = note ? `${note} ${line}` : line;
    if (over) tools.replaceChildren(btn(T('Begin again', 'Chơi lại'), () => { at = 0; wrong = 0; over = false; start(); }));
    else if (solved) tools.replaceChildren(btn(T('Next order', 'Đơn sau'), () => { at++; start(); }));
    else tools.replaceChildren(
      btn(T(`Fill ${a}`, `Đổ đầy ${a}`), () => fill(0)), btn(T(`Fill ${b}`, `Đổ đầy ${b}`), () => fill(1)),
      btn(`${a} → ${b}`, () => pour(0), { 'aria-label': T(`Pour from ${a} into ${b}`, `Rót từ bình ${a} sang bình ${b}`) }), btn(`${b} → ${a}`, () => pour(1), { 'aria-label': T(`Pour from ${b} into ${a}`, `Rót từ bình ${b} sang bình ${a}`) }),
      btn(T(`Empty ${a}`, `Hắt bỏ ${a}`), () => empty(0)), btn(T(`Empty ${b}`, `Hắt bỏ ${b}`), () => empty(1)),
      btn(T('It cannot be done', 'Không thể làm được'), never), btn(T('From the start', 'Làm lại từ đầu'), start));
  }
  function fill(i) { const s = GAMES[at][i]; if (solved || have[i] === s) return; inn[i] += s - have[i]; have[i] = s; step(); }
  function empty(i) { if (solved || !have[i]) return; out[i] += have[i]; have[i] = 0; step(); }
  function pour(i) { if (solved) return; const j = 1 - i, m = Math.min(have[i], GAMES[at][j] - have[j]); if (!m) return; have[i] -= m; have[j] += m; step(); }
  function step() {
    count++; note = '';
    const [, , c] = GAMES[at];
    if (have.includes(c)) {
      const few = fewest(GAMES[at]), all = inn[0] + inn[1], gone = out[0] + out[1], left = have[0] + have[1];
      solved = true;
      note = T(`There they are, ${c} litres. From the spring came ${all}, into the grass went ${gone}, and ${left} are here.`, `Đủ ${c} lít rồi. Từ suối lấy ${all}, hắt xuống cỏ ${gone}, còn ở đây ${left}.`);
      note += count > few ? T(` It can also be done in ${few} steps.`, ` Có cách chỉ cần ${few} bước.`) : T(' It cannot be done in fewer steps.', ' Không cách nào ít bước hơn.');
    } else if (fewest(GAMES[at]) < 0 && count === 12) note = T('Your feet are getting wet. Which litres have you had so far, and what do they have in common?', 'Chân bạn ướt rồi. Từ nãy đến giờ bạn đã có những số lít nào, và chúng giống nhau ở chỗ nào?');
    draw();
  }
  function never() {
    if (solved) return;
    const [a, b, c] = GAMES[at], g = gcd(a, b);
    if (c % g) {
      solved = true;
      note = T(`Right. The rod of ${g} goes into ${a} and into ${b}, so it goes into everything that is ever in these jugs. Into ${c} it does not go.`, `Đúng. Cây thước ${g} chia vừa ${a} và chia vừa ${b}, nên nó chia vừa mọi thứ từng có trong hai bình này. Còn ${c} thì nó không chia vừa.`);
      if (!count) note += T(' And you did not need one drop for it.', ' Mà bạn chẳng tốn một giọt nước nào.');
      if (at === GAMES.length - 1) { over = true; note += wrong ? T(' All five orders are done, and the brown jugs are allowed to go back into the kitchen.', ' Xong cả năm đơn, và hai chiếc bình nâu được về bếp.') : T(' All five orders are done, and you never gave up too early.', ' Xong cả năm đơn, và chưa lần nào bạn bỏ cuộc quá sớm.'); }
    } else {
      wrong++;
      note = T(`It can be done. The longest rod for ${a} and ${b} is ${g}, and it goes into ${c}.`, `Làm được đấy. Cây thước dài nhất vừa ${a} và ${b} là ${g}, mà nó chia vừa ${c}.`);
    }
    draw();
  }
  svg.addEventListener('keydown', e => {
    const f = { 1: () => fill(0), 2: () => fill(1), ArrowRight: () => pour(0), ArrowLeft: () => pour(1), q: () => empty(0), w: () => empty(1), n: never }[e.key];
    if (!f) return;
    f(); e.preventDefault();
  });
  box.append(svg, say, tools);
  start();
});
