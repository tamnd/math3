Tales.start('quiet-lath', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', GOLD = '#c79a2b';
  const MARKS = [1.5, 4.5, 5, 5.5, 8.5];
  let left = 5, right = 5, timer = 0, freed = false;
  const at = t => left + (right - left) / 4 * t, errors = () => MARKS.map((y, t) => y - at(t));
  const lift = () => errors().reduce((s, e) => s + e, 0), turn = () => errors().reduce((s, e, t) => s + e * t, 0), floor = () => errors().reduce((s, e) => s + e * e, 0);
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Cây thước gỗ trên năm sợi dây chun và hai cái cân.' : 'The lath on five elastic cords and two balances.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = t => 60 + 76 * t, Y = y => 278 - 25 * y;
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  const text = (x, y, s, c, size = 16) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': 'middle' }, s);
  const zero = v => Math.abs(v) < 0.02;
  function dial(y, v, most, label) {
    const c = zero(v) ? GREEN : RED, a = Math.max(-1, Math.min(1, v / most)) * 1.35;
    return [el('path', { d: `M464 ${y} A72 72 0 0 1 608 ${y}`, fill: 'none', stroke: '#d8d2c2', 'stroke-width': 8 }), line(536, y, 536 + 62 * Math.sin(a), y - 62 * Math.cos(a), c, 5), el('circle', { cx: 536, cy: y, r: 7, fill: INK }), text(536, y + 28, label + num(zero(v) ? 0 : v, 1), c, 17)];
  }
  function draw() {
    const kids = [];
    MARKS.forEach((y, t) => kids.push(line(X(t), Y(0), X(t), Y(10), '#eae4d4', 1.2), text(X(t), 302, String(t), INK, 15)));
    MARKS.forEach((y, t) => kids.push(line(X(t), Y(y), X(t), Y(at(t)), RED, 5)));
    kids.push(line(X(-0.4), Y(at(-0.4)), X(4.4), Y(at(4.4)), INK, 13), line(X(-0.4), Y(at(-0.4)), X(4.4), Y(at(4.4)), '#d9b779', 10));
    MARKS.forEach((y, t) => kids.push(el('circle', { cx: X(t), cy: Y(y), r: 7, fill: GOLD, stroke: INK, 'stroke-width': 1.6 })));
    svg.replaceChildren(...kids, ...dial(122, lift(), 25, vi ? 'nâng: ' : 'lift: '), ...dial(256, turn(), 65, vi ? 'xoay: ' : 'turn: '));
    const l = zero(lift()), r = zero(turn()), f = (vi ? 'Mặt sàn cần ' : 'The floor needs ') + num(floor(), 2) + (vi ? ' viên gạch. ' : ' tiles. ');
    say.textContent = f + (timer ? (vi ? 'Dây chun đang kéo.' : 'The cords are at work.') : l && r ? (freed ? (vi ? 'Nó tự dừng ở đây. Kéo đầu nào đi nữa thì sàn cũng to ra.' : 'It has stopped here by itself. Move an end as you like: the floor only grows.') : (vi ? 'Hai cái cân cùng chỉ số không. Bạn thả tay ra cũng được: nó không nhúc nhích.' : 'Both balances show nought. You can let go: it will not move.'))
      : l ? (vi ? 'Không gì nâng nó, nhưng vẫn có cái xoay nó.' : 'Nothing lifts it, but something still turns it.') : r ? (vi ? 'Không gì xoay nó quanh đêm 0, nhưng vẫn có cái nâng nó.' : 'Nothing turns it round night 0, but something still lifts it.') : (vi ? 'Có cái nâng nó, có cái xoay nó.' : 'Something lifts it and something turns it.'));
  }
  const stop = () => { clearInterval(timer); timer = 0; };
  const button = (label, name, act) => el('button', { type: 'button', 'aria-label': name, onclick: act }, label);
  const move = (end, d) => () => { stop(); freed = false; const v = Math.max(0, Math.min(10, Math.round(((end ? right : left) + d) * 2) / 2)); if (end) right = v; else left = v; draw(); };
  const row = (end, name) => el('div', { class: 'row' }, button('↓', vi ? `Hạ ${name}` : `${name} down`, move(end, -0.5)), el('span', { style: 'min-width:6em;text-align:center' }, name), button('↑', vi ? `Nâng ${name}` : `${name} up`, move(end, 0.5)));
  function free() {
    stop(); freed = true;
    const rest = () => { stop(); left = 2; right = 8; draw(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return rest();
    let steps = 0;
    timer = setInterval(() => { const e = errors(), a = lift() / 5, b = e.reduce((s, x, t) => s + x * (t - 2), 0) / 10; left += 0.12 * (a - 2 * b); right += 0.12 * (a + 2 * b); if (++steps > 50) rest(); else draw(); }, 40);
    draw();
  }
  const again = () => { stop(); freed = false; left = right = 5; draw(); };
  const L = vi ? ['Thả tay', 'Làm lại'] : ['Let go', 'Start again'];
  box.append(svg, say, row(0, vi ? 'đầu trái' : 'left end'), row(1, vi ? 'đầu phải' : 'right end'), el('div', { class: 'row' }, button(L[0], L[0], free), button(L[1], L[1], again))); draw();
});
