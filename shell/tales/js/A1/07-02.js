Tales.start('laws', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 440, H = 262;
  const T = (e, v) => vi ? v : e, minus = n => String(n).replace('-', '−');
  const field = p => Math.abs(p[0] * p[3] - p[2] * p[1]);
  const rounds = [
    { a: [3, 1, 1, 2], b: [3, 1, 4, 3], why: T('The hedge on the right is the old hedge and the wall together. A slide along the wall costs nothing.', 'Hàng rào bên phải là hàng rào cũ cộng với bức tường. Trượt dọc theo bức tường thì không mất gì.') },
    { a: [2, 0, 1, 3], b: [4, 0, 1, 3], why: T('One side is twice as long and the other one is the same. That is twice the land.', 'Một cạnh dài gấp đôi, cạnh kia giữ nguyên. Đất gấp đôi.') },
    { a: [2, 1, 0, 2], b: [4, 2, 0, 4], why: T('Both sides are twice as long. That is not two times the land but four times.', 'Cả hai cạnh dài gấp đôi. Đất không gấp hai mà gấp bốn.') },
    { a: [4, 2, 2, 1], b: [1, 0, 0, 1], why: T('On the left the two sides lie on each other. There is nothing between them. One small square is more than that.', 'Bên trái, hai cạnh nằm chồng lên nhau. Ở giữa chẳng có gì. Một ô vuông nhỏ cũng nhiều hơn thế.') },
    { a: [4, 0, 3, 2], b: [3, 0, 0, 3], why: T('The field on the left has the longer sides. The one on the right has more land.', 'Ruộng bên trái có cạnh dài hơn. Ruộng bên phải lại nhiều đất hơn.') },
    { a: [5, 1, 2, 2], b: [5, 1, -3, 1], why: T('Look at the red side. From (2, 2) to (−3, 1) it has gone back by just one blue side. It is a slide again.', 'Hãy nhìn cạnh đỏ. Từ (2, 2) đến (−3, 1), nó lùi lại đúng bằng một cạnh xanh. Lại là một cú trượt.') }];
  let r = 0, won = 0, open = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T('Two leaning fields side by side on squared ground', 'Hai thửa ruộng nghiêng nằm cạnh nhau trên nền kẻ ô') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const size = f => T(`${field(f)} ${field(f) === 1 ? 'square' : 'squares'}`, `${field(f)} ô`);
  const fence = f => num(2 * (Math.hypot(f[0], f[1]) + Math.hypot(f[2], f[3])), 1);
  function one(f, x0, width) {
    const xs = [0, f[0], f[2], f[0] + f[2]], lo = Math.min(...xs), k = 24.5, X = x => x0 + (width - k * 8) / 2 + (x - lo) * k, Y = y => 200 - y * k, g = [];
    for (let i = 0; i <= 8; i++) g.push(el('line', { x1: X(lo + i), x2: X(lo + i), y1: Y(0), y2: Y(7), stroke: '#a3ba82' }));
    for (let i = 0; i <= 7; i++) g.push(el('line', { x1: X(lo), x2: X(lo + 8), y1: Y(i), y2: Y(i), stroke: '#a3ba82' }));
    g.push(el('polygon', { points: [[0, 0], [f[0], f[1]], [f[0] + f[2], f[1] + f[3]], [f[2], f[3]]].map(p => `${X(p[0])},${Y(p[1])}`).join(' '), fill: '#e4efcf', stroke: '#1f2430', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
    g.push(Tales.arrow(X(0), Y(0), X(f[0]), Y(f[1]), '#1d4ed8', 5), Tales.arrow(X(0), Y(0), X(f[2]), Y(f[3]), '#c2410c', 3.4));
    g.push(el('rect', { x: x0 + width / 2 - 28, y: 218, width: 56, height: 28, rx: 4, fill: '#c9a13b', stroke: '#1f2430' }), el('text', { x: x0 + width / 2, y: 238, 'font-size': 18, 'text-anchor': 'middle', fill: '#1f2430' }, open ? String(field(f)) : '?'));
    return g;
  }
  function draw() {
    svg.replaceChildren(el('rect', { width: W, height: H, fill: '#b9cf97' }), el('line', { x1: W / 2, x2: W / 2, y1: 10, y2: H - 10, stroke: '#fffdf7', 'stroke-width': 3 }), ...one(rounds[r].a, 0, W / 2), ...one(rounds[r].b, W / 2, W / 2));
  }
  const sides = f => `(${minus(f[0])}, ${minus(f[1])}) ${T('and', 'và')} (${minus(f[2])}, ${minus(f[3])})`;
  function start() {
    open = false; draw(); bets.forEach(b => { b.disabled = false; }); next.disabled = true;
    say.textContent = T(`Round ${r + 1} of ${rounds.length}. Left: ${sides(rounds[r].a)}. Right: ${sides(rounds[r].b)}. Where is more land?`, `Vòng ${r + 1} trên ${rounds.length}. Bên trái: ${sides(rounds[r].a)}. Bên phải: ${sides(rounds[r].b)}. Bên nào nhiều đất hơn?`);
  }
  function bet(s) {
    const q = rounds[r], right = Math.sign(field(q.b) - field(q.a)) === s;
    open = true; if (right) won++; draw(); bets.forEach(b => { b.disabled = true; }); next.disabled = false;
    const last = r === rounds.length - 1;
    next.textContent = last ? T('Start again', 'Chơi lại') : T('Next round', 'Vòng sau');
    say.textContent = `${right ? T('You have won the bet.', 'Bạn thắng cược.') : T('You carry the chain.', 'Bạn phải vác dây xích.')} ${T(`Left ${size(q.a)}, right ${size(q.b)}. The way round is ${fence(q.a)} on the left and ${fence(q.b)} on the right.`, `Trái ${size(q.a)}, phải ${size(q.b)}. Đi một vòng, bên trái dài ${fence(q.a)}, bên phải dài ${fence(q.b)}.`)} ${q.why}${last ? ' ' + T(`Bets won: ${won} of ${rounds.length}.`, `Số lần thắng cược: ${won} trên ${rounds.length}.`) : ''}`;
  }
  const bets = [[-1, T('Left', 'Bên trái')], [0, T('The same', 'Bằng nhau')], [1, T('Right', 'Bên phải')]].map(([s, name]) => el('button', { type: 'button', onclick: () => bet(s) }, name));
  const next = el('button', { type: 'button', onclick: () => { r = (r + 1) % rounds.length; if (!r) won = 0; next.textContent = T('Next round', 'Vòng sau'); start(); } }, T('Next round', 'Vòng sau'));
  box.append(svg, say, el('div', { class: 'row' }, ...bets, next)); start();
});
