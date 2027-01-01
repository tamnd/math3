// One cut for two kinds of pins: the reader turns and pushes the cut, or says that there is none.
Tales.start('one-cut', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, INK = '#3b3a36', IRON = '#9a4a2f', COPPER = '#1f7a70';
  const WALL = { A: [0, 1], B: [3, 0], C: [9, 1], D: [7, 6], E: [2, 5], F: [4, 3], G: [7, 3] };
  // the place of each letter beside its pin, clear of the bands
  const PLACE = { A: [-13, -12], B: [-14, 23], C: [8, -15], D: [-20, 2], E: [-19, -7], F: [0, 29], G: [20, 7] };
  const BOARDS = [['AE', 'BCD'], ['BD', 'ACE'], ['CG', 'ABD'], ['CF', 'ABD'], ['FG', 'ACD']], ONE = [true, false, true, false, false];
  const U = 42, X = x => 122 + U * x, Y = y => 290 - U * y, L = -0.7, R = 9.7, LOW = -0.7, TOP = 6.7;
  let now = 0, deg = 0, push = 0, said = false;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': T('A board with two iron pins and three copper pins, and one straight cut', 'Tấm bảng có hai ghim sắt, ba ghim đồng và một nhát cưa thẳng') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  // how far a place is on the shaded side of the cut, in squares; the cut turns about the middle of the board
  const over = ([x, y]) => { const a = deg * Math.PI / 180; return (x - 4.5) * Math.cos(a) + (y - 3) * Math.sin(a) - push; };
  const corners = [[L, LOW], [R, LOW], [R, TOP], [L, TOP]];
  function shaded() {
    const out = [], on = [];
    corners.forEach((p, k) => {
      const q = corners[(k + 1) % 4], a = over(p), b = over(q);
      if (a >= 0) out.push(p);
      if (a * b < 0) { const s = a / (a - b), m = [p[0] + s * (q[0] - p[0]), p[1] + s * (q[1] - p[1])]; out.push(m); on.push(m); }
    });
    return [out, on];
  }
  const points = list => list.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
  const names = list => list.length ? list.join(', ') : T('none', 'không có');
  function show() {
    const [iron, copper] = BOARDS[now], all = [...iron, ...copper], [side, ends] = shaded(), kids = [];
    kids.push(el('rect', { x: X(L), y: Y(TOP), width: U * (R - L), height: U * (TOP - LOW), fill: '#f5f0e6', stroke: '#8a8a86' }));
    if (side.length > 2) kids.push(el('polygon', { points: points(side), fill: '#3d6f8c', opacity: 0.16 }));
    for (let k = 0; k <= 9; k++) kids.push(el('line', { x1: X(k), x2: X(k), y1: Y(-0.5), y2: Y(6.5), stroke: '#dcd5c4' }));
    for (let k = 0; k <= 6; k++) kids.push(el('line', { x1: X(-0.5), x2: X(9.5), y1: Y(k), y2: Y(k), stroke: '#dcd5c4' }));
    const hit = all.filter(n => Math.abs(over(WALL[n])) < 0.17), on = (set, yes) => [...set].filter(n => over(WALL[n]) > 0 === yes);
    const works = !hit.length && [true, false].some(yes => on(iron, yes).length === 2 && on(copper, !yes).length === 3);
    if (said || works) kids.push(
      el('polygon', { points: points([...copper].map(n => WALL[n])), fill: COPPER, 'fill-opacity': 0.16, stroke: COPPER, 'stroke-width': 4 }),
      el('line', { x1: X(WALL[iron[0]][0]), y1: Y(WALL[iron[0]][1]), x2: X(WALL[iron[1]][0]), y2: Y(WALL[iron[1]][1]), stroke: IRON, 'stroke-width': 6 }));
    if (ends.length === 2) kids.push(el('line', { x1: X(ends[0][0]), y1: Y(ends[0][1]), x2: X(ends[1][0]), y2: Y(ends[1][1]), stroke: INK, 'stroke-width': 4, 'stroke-dasharray': '12 7' }));
    all.forEach(n => {
      const x = X(WALL[n][0]), y = Y(WALL[n][1]), [right, down] = PLACE[n];
      kids.push(iron.includes(n) ? el('rect', { x: x - 9, y: y - 9, width: 18, height: 18, fill: IRON, stroke: INK }) : el('circle', { cx: x, cy: y, r: 10, fill: COPPER, stroke: INK }),
        el('text', { x: x + right, y: y + down, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700, fill: INK, stroke: '#f5f0e6', 'stroke-width': 3, 'paint-order': 'stroke' }, n));
    });
    svg.replaceChildren(...kids);
    boards.forEach((b, k) => b.setAttribute('aria-pressed', String(k === now)));
    let s = T(`Board ${now + 1}. `, `Bảng ${now + 1}. `);
    if (hit.length) s += T(`The cut goes through pin ${hit.join(', ')}. That is not allowed.`, `Nhát cưa đi qua ghim ${hit.join(', ')}. Không được phép.`);
    else s += T(`Shaded side: iron ${names(on(iron, true))}; copper ${names(on(copper, true))}. Other side: iron ${names(on(iron, false))}; copper ${names(on(copper, false))}.`,
      `Phía tô đậm: sắt ${names(on(iron, true))}; đồng ${names(on(copper, true))}. Phía kia: sắt ${names(on(iron, false))}; đồng ${names(on(copper, false))}.`);
    if (works) s += T(' This cut parts the two kinds. Look at the two bands: each has a side of its own.', ' Nhát này tách được hai loại. Hãy nhìn hai sợi dây thun: mỗi sợi nằm trọn về một phía.');
    else if (said && ONE[now]) s += T(' But there is a cut here. The areas inside the two bands have no point in common. Look for the room between them.', ' Nhưng ở đây có một nhát cưa đấy. Hai hình trong dây thun không có điểm chung. Hãy tìm khoảng trống giữa hai hình.');
    else if (said) s += T(' You are right, there is none. The areas inside the two bands have a point in common, and no point can be on both sides of a cut.', ' Đúng vậy, không có nhát nào. Hai hình trong dây thun có điểm chung, mà không điểm nào nằm ở cả hai phía của một nhát cưa.') + (now === 4 ? T(' Here the whole iron band lies inside the copper band.', ' Ở đây cả sợi dây quanh ghim sắt nằm trong sợi dây quanh ghim đồng.') : '');
    else s += T(' The kinds are not parted yet.', ' Hai loại chưa tách rời nhau.');
    say.textContent = s;
  }
  const slide = (name, min, max, step, set) => el('input', { type: 'range', min, max, step, value: 0, 'aria-label': name, oninput: e => { set(+e.target.value); show(); } });
  const boards = BOARDS.map((_, k) => el('button', { type: 'button', 'aria-label': T(`Board ${k + 1}`, `Bảng ${k + 1}`), onclick: () => { now = k; said = false; show(); } }, String(k + 1)));
  const turn = slide(T('Turn the cut', 'Xoay nhát cưa'), -90, 90, 5, v => { deg = v; }), move = slide(T('Push the cut', 'Đẩy nhát cưa'), -5, 5, 0.25, v => { push = v; });
  const none = el('button', { type: 'button', onclick: () => { said = true; show(); } }, T('There is no such cut', 'Không có nhát nào như thế'));
  const row = (...kids) => el('div', { class: 'row' }, ...kids);
  box.append(svg, say, row(T('Board', 'Bảng'), ...boards), row(T('Turn', 'Xoay'), turn), row(T('Push', 'Đẩy'), move), row(none)); show();
});
