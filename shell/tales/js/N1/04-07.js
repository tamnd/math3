Tales.start('three-ways', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 372, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', N = 6, S = 46, L = 72, T = 34;
  const COLOUR = ['#e6c766', '#eda07d', '#9db4ec', '#93c9a1', '#c3a1f0', '#cfae90', '#c9c5b9'];
  const tables = [                                                            // lot i begins with a^i, and each evening is b times the one before
    { name: vi ? 'Đàn cừu' : 'The sheep', a: 1 / 2, b: 1 / 2, whole: '4', oliver: '1.33' },
    { name: vi ? 'Đồi nhiều cỏ' : 'The hill with more grass', a: 1 / 2, b: 1 / 3, whole: '3', oliver: '1.20' },
    { name: vi ? 'Tốp mang cỏ' : 'Lots that bring hay', a: -1 / 2, b: 1 / 2, whole: '1.33', oliver: '0.80' }];
  const ways = [
    { name: vi ? 'Kiểu Oliver' : 'Oliver’s way', step: k => [[k, k]] },
    { name: vi ? 'Từng hàng' : 'Row by row', step: k => [[0, k]] },
    { name: vi ? 'Từng tối' : 'Evening by evening', step: k => Array.from({ length: k + 1 }, (_, i) => [i, k - i]) }];
  let table = tables[0], way = ways[2], turn = 0, total = 0, last = 0, full = new Map();
  const put = s => vi ? s.replace('.', ',') : s, part = (i, j) => table.a ** i * table.b ** j;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Góc trên bên trái của cái bảng, mỗi hàng là một tốp, mỗi cột là một tối của tốp ấy' : 'The upper left corner of the table, with a row for each lot and a column for each of its evenings' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const t = (x, y, s, size = 15, a = 'middle', fill = INK) => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill }, s);
  function name(i, j) {
    const d = Math.round(1 / Math.abs(part(i, j)));
    return (part(i, j) < 0 ? '-' : '') + (d === 1 ? '1' : `1/${d}`);
  }
  function draw() {
    const c = [t(L + N * S / 2, 14, vi ? 'tối thứ mấy của tốp' : 'evenings of the lot', 14)];
    for (let i = 0; i < N; i++) {
      c.push(t(L + (i + .5) * S, T - 4, String(i + 1), 14), t(L - 8, T + (i + .5) * S + 5, (vi ? 'tốp ' : 'lot ') + (i + 1), 14, 'end'));
      for (let j = 0; j < N; j++) {
        const k = full.get(`${i},${j}`), s = name(i, j);
        c.push(el('rect', { x: L + j * S, y: T + i * S, width: S, height: S, fill: k === undefined ? '#fffdf7' : COLOUR[k % 7], stroke: INK, 'stroke-width': k === turn - 1 ? 2.6 : .8 }));
        c.push(t(L + (j + .5) * S, T + (i + .5) * S + 5, s, s.length > 5 ? 12.5 : 14, 'middle', part(i, j) < 0 ? RED : INK));
      }
      c.push(t(L + N * S + 20, T + (i + .5) * S + 3, '. . .', 15));
    }
    c.push(t(L, 336, (vi ? 'Lần này: ' : 'This time: ') + num(last, 4), 16, 'start'), t(L, 361, (vi ? 'Tổng: ' : 'Total: ') + num(total, 4), 18, 'start'));
    c.push(t(W - 8, 361, (vi ? 'cả bảng: ' : 'whole table: ') + put(table.whole), 16, 'end', BLUE));
    svg.replaceChildren(...c);
  }
  function go(k) {
    for (; k > 0; k--) {
      const boxes = way.step(turn);
      last = 0;
      for (const [i, j] of boxes) { last += part(i, j); full.set(`${i},${j}`, turn); }
      total += last; turn++;
    }
    draw(); word();
  }
  function word() {
    if (way === ways[0]) say.textContent = turn < 6 ? (vi ? 'Tốp một với tối một, tốp hai với tối hai. Hãy nhìn những ô còn trắng.' : 'Lot one meets evening one, and lot two meets evening two. Look at the boxes that stay white.')
      : table === tables[2] ? (vi ? 'Oliver tới gần 0,80, còn số của cả bảng là 1,33, đúng con số cũ của cậu ấy. Cậu ấy có đúng số, nhưng là số của cái bảng khác.' : 'Oliver gets near 0.80. The whole table has 1.33, and that is his old number. So he had a right number, but for another table.')
        : (vi ? `Oliver tới gần ${put(table.oliver)} rồi đứng đó. Cầu thang bỏ quên mọi ô ở hai bên.` : `Oliver gets near ${table.oliver} and stays there. The stair forgets all the boxes on both sides of it.`);
    else if (way === ways[1]) say.textContent = turn < 6 ? (vi ? 'Đến hết hàng thứ nhất thì sang hàng thứ hai.' : 'At the end of the first row you may go on with the second one.')
      : (vi ? `Đã ${turn} ô, và vẫn ở hàng thứ nhất. Hàng này không có chỗ hết, nên tốp thứ hai chẳng bao giờ đến lượt.` : `That is ${turn} boxes, and you are still in the first row. It has no end, so lot two never gets its turn.`);
    else if (turn < 6) say.textContent = vi ? `Tối thứ ${turn} có ${turn} ô, và tối nào cũng có lúc xong.` : `Evening ${turn} has ${turn} ${turn === 1 ? 'box' : 'boxes'}, and each evening comes to an end.`;
    else if (table === tables[2]) say.textContent = vi ? 'Cứ hai ô lại xóa nhau, và cái còn lại là hàng số của Oliver: 1, 1/4, 1/16. Lần này một và một phần ba là đúng.' : 'The boxes cancel, two at a time, and what is left is Oliver’s row: 1, 1/4, 1/16. This time one and a third is right.';
    else say.textContent = vi ? `Ô nào cũng có lúc đến lượt. Tổng tiến tới ${table.whole} mà không vượt qua.` : `Each box gets its turn at some time. The total goes to ${table.whole} and never gets past it.`;
  }
  const top = tables.map(x => button(x.name, () => start(x, way))), mid = ways.map(x => button(x.name, () => start(table, x)));
  function start(x, y) {
    table = x; way = y; turn = total = last = 0; full = new Map(); draw();
    top.forEach((b, i) => b.setAttribute('aria-pressed', tables[i] === x)); mid.forEach((b, i) => b.setAttribute('aria-pressed', ways[i] === y));
    say.textContent = vi ? 'Cái bảng không có mép. Bạn đi lối này có tới được mọi ô không?' : 'The table has no edge. Does this way get to each box at some time?';
  }
  box.append(svg, say, el('div', { class: 'row' }, ...top), el('div', { class: 'row' }, ...mid),
    el('div', { class: 'row' }, button(vi ? 'Tô tiếp' : 'Fill the next', () => go(1)), button(vi ? 'Tô mười lần' : 'Ten times', () => go(10)), button(vi ? 'Xóa bảng' : 'Wipe the table', () => start(table, way))));
  start(tables[0], ways[2]);
});
