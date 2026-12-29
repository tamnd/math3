Tales.start('stones', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 460, H = 292, T = (e, v) => vi ? v : e;
  const floors = [
    [T('The lease of the barn', 'Hợp đồng thuê kho'), [[0, 2, 1, 1], [0, 2, 3, 1], [0, 2, 2, 4], [5, 3, 1, 2]]],
    [T('Three rows', 'Ba hàng'), [[2, 0, 1], [3, 4, 0], [1, 2, 5]]],
    [T('Four rows', 'Bốn hàng'), [[1, 2, 0, 3], [0, 1, 0, 2], [4, 1, 2, 1], [2, 0, 0, 1]]]];
  let f, line, sign, fewest;
  const m = v => String(v).replace('-', '−'), without = (A, i, j) => A.filter((_, r) => r !== i).map(r => r.filter((_, c) => c !== j));
  const det = A => A.length === 1 ? A[0][0] : A[0].reduce((s, v, j) => s + (j % 2 ? -1 : 1) * v * det(without(A, 0, j)), 0);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T('A chequered floor with numbers, and beside it the small tables under the open stones', 'Sàn ô cờ có ghi số, bên cạnh là những bảng nhỏ nằm dưới các viên đá đã mở') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), pick = el('div', { class: 'row' }), rows = el('div', { class: 'row' }), cols = el('div', { class: 'row' }), signs = el('div', { class: 'row' });
  const cells = () => { const n = floors[f][1].length; return line ? [...Array(n).keys()].map(k => line[0] ? [k, line[1]] : [line[1], k]) : []; };
  const open = () => cells().filter(([i, j]) => floors[f][1][i][j] !== 0);
  function number(x, y, s, size, c) { return el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill: c || '#1f2430' }, m(s)); }
  function draw() {
    const A = floors[f][1], n = A.length, q = n === 3 ? 60 : 48, x0 = 14, y0 = (H - n * q) / 2, g = [el('rect', { width: W, height: H, fill: '#efe5d0' })], mine = cells();
    A.forEach((r, i) => r.forEach((v, j) => {
      const dark = (i + j) % 2, on = mine.some(([a, b]) => a === i && b === j), shut = on && v === 0;
      g.push(el('rect', { x: x0 + j * q, y: y0 + i * q, width: q, height: q, fill: dark ? '#8d8371' : '#fffdf7', stroke: '#1f2430', 'stroke-width': 1.4 }));
      if (on) g.push(el('rect', { x: x0 + j * q + 4, y: y0 + i * q + 4, width: q - 8, height: q - 8, rx: 5, fill: shut ? 'none' : '#f3cf6b', stroke: shut ? '#1f2430' : '#7a4a22', 'stroke-width': 2.4, 'stroke-dasharray': shut ? '3 4' : 'none' }));
      g.push(number(x0 + (j + .5) * q, y0 + (i + .5) * q + 8, v, 23, dark && !(on && v) ? '#fff' : ''));
    }));
    const o = open(), h = 70, top = H / 2 - o.length * h / 2;
    o.forEach(([i, j], k) => {
      const y = top + k * h, B = without(A, i, j), c = 25, bx = 322, by = y + h / 2 - B.length * 10, w = B.length * c, s = sign[k];
      g.push(el('rect', { x: 222, y: y + 12, width: 38, height: 38, rx: 6, fill: (i + j) % 2 ? '#8d8371' : '#fffdf7', stroke: '#1f2430', 'stroke-width': 1.6, style: 'cursor:pointer', onclick: () => turn(k) }),
        el('text', { x: 241, y: y + 40, 'font-size': 26, 'text-anchor': 'middle', fill: (i + j) % 2 ? '#fff' : '#1f2430', 'pointer-events': 'none' }, s === 0 ? '?' : s > 0 ? '+' : '−'),
        number(278, y + 40, A[i][j], 23), number(300, y + 39, '·', 26),
        el('path', { d: `M${bx - 4} ${by - 2} v${B.length * 20 + 2} M${bx + w + 2} ${by - 2} v${B.length * 20 + 2}`, stroke: '#1f2430', 'stroke-width': 2, fill: 'none' }));
      B.forEach((r, a) => r.forEach((v, b) => g.push(number(bx + (b + .5) * c, by + (a + .5) * 20 + 6, v, 17))));
      g.push(number(bx + w + 34, y + 40, '= ' + m(det(B)), 20));
    });
    svg.replaceChildren(...g);
    const choice = (side, k) => el('button', { type: 'button', 'aria-pressed': String(!!line && line[0] === side && line[1] === k), onclick: () => choose(side, k) }, (side ? T('Column ', 'Cột ') : T('Row ', 'Hàng ')) + (k + 1));
    rows.replaceChildren(...A.map((_, k) => choice(0, k))); cols.replaceChildren(...A.map((_, k) => choice(1, k)));
    pick.replaceChildren(...floors.map(([t], k) => el('button', { type: 'button', 'aria-pressed': String(k === f), onclick: () => go(k) }, t)));
    signs.replaceChildren(...o.map(([i, j], k) => el('button', { type: 'button', onclick: () => turn(k) }, `${m(A[i][j])} · ${det(without(A, i, j)) < 0 ? '(' + m(det(without(A, i, j))) + ')' : det(without(A, i, j))}: ${sign[k] === 0 ? T('add or take away?', 'cộng hay trừ?') : sign[k] > 0 ? T('add', 'cộng') : T('take away', 'trừ')}`)),
      ...(o.length ? [el('button', { type: 'button', onclick: total }, T('Add up', 'Tính tổng'))] : []));
  }
  function turn(k) { sign[k] = sign[k] > 0 ? -1 : 1; draw(); say.textContent = T('When every stone has its sign, add up.', 'Khi viên đá nào cũng có dấu rồi thì tính tổng.'); }
  function choose(side, k) {
    line = [side, k]; sign = open().map(() => 0); draw(); const c = open().length, shut = floors[f][1].length - c;
    say.textContent = T(`${c === 1 ? 'One stair opens' : c + ' stairs open'}, ${shut === 0 ? 'none stays shut' : shut === 1 ? 'one stays shut' : shut + ' stay shut'}. Give each open stone its sign.`, `${c} cầu thang mở ra, ${shut === 0 ? 'không viên nào đóng' : shut + ' viên vẫn đóng'}. Hãy đặt dấu cho từng viên đá đang mở.`);
  }
  function total() {
    const A = floors[f][1], o = open(); if (sign.some(s => s === 0)) { say.textContent = T('One stone has no sign yet.', 'Còn một viên đá chưa có dấu.'); return; }
    const sum = o.reduce((s, [i, j], k) => s + sign[k] * A[i][j] * det(without(A, i, j)), 0), d = det(A), wrong = o.filter(([i, j], k) => sign[k] !== ((i + j) % 2 ? -1 : 1)).length;
    if (wrong) {
      say.textContent = T(`Your sum is ${m(sum)}. ${sum === d ? 'By luck that is right, but look' : 'Another line would not agree with you. Look'} at the colour of the stones: light is added, dark is taken away. ${wrong === 1 ? 'One sign is' : wrong + ' signs are'} not right yet.`, `Tổng của bạn là ${m(sum)}. ${sum === d ? 'May mà vẫn đúng, nhưng hãy' : 'Đi theo hàng khác sẽ ra số khác. Hãy'} nhìn màu của các viên đá: đá sáng thì cộng, đá tối thì trừ. Còn ${wrong} dấu chưa đúng.`);
      return;
    }
    const c = o.length; fewest = Math.min(fewest, c);
    const best = Math.min(...[0, 1].flatMap(s => A.map((_, k) => A.filter((_, r) => (s ? A[r][k] : A[k][r]) !== 0).length)));
    say.textContent = T(`${m(d)}. That is the number of this floor, and you opened ${c === 1 ? 'one stair' : c + ' stairs'}. `, `${m(d)}. Đó là con số của sàn này, và bạn đã mở ${c} cầu thang. `) + (fewest > best ? T('There is a line with fewer. Try another one: the number stays the same.', 'Có một hàng hoặc cột còn ít hơn. Thử chỗ khác xem: con số vẫn thế.') : T('It cannot be done with fewer. Any other line gives the same number.', 'Không thể ít hơn được nữa. Hàng nào, cột nào cũng ra đúng số ấy.'));
  }
  function go(k) { f = k; line = null; sign = []; fewest = 9; draw(); say.textContent = T('Choose a row or a column. Where are the most noughts?', 'Hãy chọn một hàng hoặc một cột. Chỗ nào có nhiều số không nhất?'); }
  box.append(pick, svg, rows, cols, signs, say); go(0);
});
