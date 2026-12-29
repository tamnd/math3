Tales.start('hundred-turns', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', BLUE = '#1d4ed8', RED = '#c2410c', GREEN = '#4d7c5a', INK = '#3b3a36';
  let a = 30, b = 10, turns = 0, timer = 0;
  const parts = n => [(a + b) / 2 * 1.01 ** n, (a - b) / 2 * 0.99 ** n], end = n => { const [s, c] = parts(n); return [s + c, s - c]; };
  const feet = () => Math.abs(a - 30) + Math.abs(b - 10), one = x => num(Math.round(x * 10) / 10, 1);
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Bên trái: hai sợi dây trên bản đồ. Bên phải: phần ngay và phần nghiêng.' : 'Left: the two ropes on the map. Right: the straight part and the crooked part.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const U = 4.2, X = x => 34 + U * x, Y = y => 296 - U * y;
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), stroke: c, 'stroke-width': w, ...more });
  const text = (x, y, s, c, size = 15) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': 'middle' }, s);
  function draw() {
    const kids = [el('rect', { x: X(0), y: Y(66), width: U * 66, height: U * 66, fill: '#fff', stroke: '#d8d2c2' })];
    for (let i = 10; i < 66; i += 10) kids.push(line(i, 0, i, 66, '#eee8d8', 1), line(0, i, 66, i, '#eee8d8', 1));
    kids.push(line(0, 0, 66, 66, '#aebfef', 2), el('rect', { x: X(54), y: Y(60), width: 6 * U, height: 6 * U, fill: '#cfe0c8', stroke: GREEN, 'stroke-width': 2 }));
    kids.push(text(X(33), 320, vi ? 'mũi' : 'bow', INK), text(18, Y(33), vi ? 'lái' : 'stern', INK, 13));
    const way = []; for (let n = 0; n <= turns; n++) way.push(end(n).map((v, i) => (i ? Y(v) : X(v)).toFixed(1)).join());
    const [s, c] = parts(turns), [p, q] = end(turns);
    kids.push(line(s, s, p, q, RED, 2.5), el('polyline', { points: way.join(' '), fill: 'none', stroke: INK, 'stroke-width': 2.5 }), el('circle', { cx: X(a), cy: Y(b), r: 5, fill: INK }), el('circle', { cx: X(p), cy: Y(q), r: 7, fill: turns === 100 ? (good() ? GREEN : RED) : '#c79a2b', stroke: '#fff', 'stroke-width': 1.5 }));
    const bar = (x, h, colour, o) => el('rect', { x, y: 268 - 3.4 * Math.max(h, 0), width: 40, height: 3.4 * Math.abs(h), fill: colour, opacity: o }), [s0, c0] = parts(0);
    kids.push(el('line', { x1: 370, x2: 606, y1: 268, y2: 268, stroke: INK, 'stroke-width': 1.5 }), bar(382, s0, BLUE, 0.4), bar(428, s, BLUE, 1), bar(508, c0, RED, 0.4), bar(554, c, RED, 1),
      text(425, 26, vi ? 'phần ngay' : 'straight', BLUE), text(551, 26, vi ? 'phần nghiêng' : 'crooked', RED), text(425, 318, one(s0) + ' → ' + one(s), BLUE), text(551, 318, one(c0) + ' → ' + one(c), RED));
    svg.replaceChildren(...kids);
    const f = feet(), hand = vi ? `Mũi ${num(a, 0)}, lái ${num(b, 0)}. Quay tay ${num(f, 0)} bước, hết ${num(f * 15, 0)} phút. ` : `Bow ${num(a, 0)}, stern ${num(b, 0)}. Work by hand: ${num(f, 0)} feet, ${num(f * 15, 0)} minutes. `;
    say.textContent = hand + (turns < 100 ? (timer ? (vi ? `Vòng ${turns}.` : `Turn ${turns}.`) : (vi ? 'Tảng đá còn treo trên tháp.' : 'The stone still hangs in the tower.')) : verdict(p, q, f));
  }
  const good = () => end(100).every(v => v >= 54 && v <= 60);
  function verdict(p, q, f) {
    const result = vi ? `Sau một trăm vòng: mũi ${one(p)}, lái ${one(q)}. ` : `After a hundred turns: bow ${one(p)}, stern ${one(q)}. `;
    const fate = (v, n) => v > 60 ? (vi ? `Móc ở ${n} bị cuốn vào bánh xe. ` : `The hook at the ${n} tears out. `) : v < 54 ? (vi ? `Phần ${n} còn mắc trong bùn. ` : `The ${n} stays in the mud. `) : '';
    if (!good()) return result + fate(p, vi ? 'mũi' : 'bow') + fate(q, vi ? 'lái' : 'stern');
    if (f > 9) return result + (vi ? 'Cả hai đều vừa, nhưng đã quá nửa đêm và nước đang rút.' : 'Both are right, but midnight is past and the tide goes out.');
    return result + (f > 6 ? (vi ? 'Con thuyền nổi lên! Có thể làm ít hơn hai bước.' : 'She floats! You can do it with two feet less.') : (vi ? 'Con thuyền nổi lên, và không ai làm ít hơn được.' : 'She floats, and nobody can do it with less.'));
  }
  const stop = () => { clearInterval(timer); timer = 0; };
  const button = (label, name, act) => el('button', { type: 'button', 'aria-label': name, onclick: act }, label);
  const wind = (rope, d) => () => { stop(); turns = 0; if (rope) b = Math.max(0, Math.min(40, b + d)); else a = Math.max(0, Math.min(40, a + d)); draw(); };
  const row = (rope, name) => el('div', { class: 'row' }, button('−1', vi ? `Nới dây ${name} một bước` : `One foot off the ${name} rope`, wind(rope, -1)), el('span', { style: 'min-width:5em;text-align:center' }, vi ? `dây ${name}` : `${name} rope`), button('+1', vi ? `Cuốn dây ${name} một bước` : `One foot on the ${name} rope`, wind(rope, 1)));
  const fall = () => { stop(); turns = 0; if (matchMedia('(prefers-reduced-motion: reduce)').matches) turns = 100; else timer = setInterval(() => { turns += 2; if (turns >= 100) { turns = 100; stop(); } draw(); }, 40); draw(); };
  const again = () => { stop(); a = 30; b = 10; turns = 0; draw(); };
  const L = vi ? ['Thả tảng đá', 'Làm lại'] : ['Let the stone go', 'Start again'];
  box.append(svg, say, row(0, vi ? 'mũi' : 'bow'), row(1, vi ? 'lái' : 'stern'), el('div', { class: 'row' }, button(L[0], L[0], fall), button(L[1], L[1], again))); draw();
});
