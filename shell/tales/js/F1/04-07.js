Tales.start('last-list', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', N = 'ABCDL';
  // T[i][j] is 1 if the list i names the list j. The reader fills in the last row.
  const TABLES = [
    [[1, 0, 1, 0], [0, 0, 1, 1], [1, 1, 0, 0], [0, 1, 0, 1]],
    [[0, 1, 0, 1], [1, 1, 0, 0], [0, 0, 0, 1], [1, 0, 1, 1]],
    [[0, 0, 1, 1], [1, 0, 0, 1], [0, 1, 1, 0], [1, 1, 0, 0]]
  ];
  let k = 0, T, row, own, flips, out;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Bảng cho biết danh sách nào ghi tên danh sách nào' : 'A table that shows which list names which list' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), tools = el('div', { class: 'row' });
  const btn = (name, f, more = {}) => el('button', { type: 'button', onclick: f, ...more }, name);
  const T1 = (x, y, s, c = INK) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': 19, 'font-family': 'Georgia, serif', fill: c }, s);
  const tick = (x, y) => el('path', { d: `M${x - 8} ${y} l6 7 l11 -15`, fill: 'none', stroke: '#2f7d4f', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const full = () => row.every((v, j) => v === 1 - T[j][j]);
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#e9e2d0' })], cols = out ? 4 : 5, X = out ? 123 : 96, ready = full();
    if (out) kids.push(el('path', { d: 'M20 183 H400', stroke: '#8a5a33', 'stroke-width': 7 }));
    for (let i = 0; i < 5; i++) {
      const y = 30 + i * 37 + (i === 4 ? (out ? 14 : 8) : 0), last = i === 4;
      kids.push(T1(X - 18, y + 26, N[i], last ? RED : INK));
      if (i < cols) kids.push(T1(X + 27 + i * 54, 22, N[i], last ? RED : INK));
      for (let j = 0; j < cols; j++) {
        const x = X + j * 54, corner = last && j === 4, v = last ? (corner ? own : row[j]) : (j < 4 ? T[i][j] : 0);
        const cell = el('g', {}, el('rect', { x, y, width: 54, height: 37, fill: corner ? '#f3cdbb' : last ? '#d8e6d4' : i === j ? '#fbe6a2' : '#fffdf7', stroke: INK, 'stroke-width': 1.4 }), ...(v ? [tick(x + 26, y + 20)] : corner && own === null ? [T1(x + 27, y + 26, '?', RED)] : []));
        if (last && !out && (corner ? ready : !ready)) { cell.style.cursor = 'pointer'; cell.addEventListener('click', () => corner ? flip() : put(j)); }
        kids.push(cell);
      }
    }
    svg.replaceChildren(...kids);
    const next = btn(vi ? 'Bảng khác' : 'Another table', () => { k = (k + 1) % TABLES.length; start(); });
    if (out) tools.replaceChildren(next);
    else if (!ready) tools.replaceChildren(...[0, 1, 2, 3].map(j => btn(N[j], () => put(j), { 'aria-pressed': row[j] ? 'true' : 'false' })), next);
    else tools.replaceChildren(btn(own ? (vi ? 'Xóa L khỏi L' : 'Rub L out of L') : (vi ? 'Ghi L vào L' : 'Write L on L'), flip), ...(flips > 1 ? [btn(vi ? 'Treo L ra ngoài' : 'Hang L outside', hang)] : []), next);
  }
  function put(j) {
    row[j] = 1 - row[j]; draw();
    if (full()) { say.textContent = vi ? 'Bốn chỗ đầu đúng rồi. Còn chỗ cuối: L có ghi tên chính nó không?' : 'The first four places are right. Now the last one: does L name itself?'; return; }
    const names = T[j][j] === 1, on = row[j] === 1;
    if (vi) say.textContent = names ? (on ? `${N[j]} có ghi tên chính nó (ô vàng). Vậy nó không được có trong L.` : `Đúng, ${N[j]} tự ghi tên mình nên không có trong L.`) : (on ? `Đúng, ${N[j]} không ghi tên chính nó nên phải có trong L.` : `${N[j]} không ghi tên chính nó (ô vàng trống). Vậy nó phải có trong L.`);
    else say.textContent = names ? (on ? `${N[j]} names itself, look at the yellow place. So it must not be on L.` : `Right, ${N[j]} names itself, so it is not on L.`) : (on ? `Right, ${N[j]} does not name itself, so it is on L.` : `${N[j]} does not name itself, its yellow place is empty. So it must be on L.`);
  }
  function flip() {
    own = own ? 0 : 1; flips++; draw();
    const a = own ? (vi ? 'Tích. Bây giờ L có ghi tên chính nó. Nhưng L chỉ ghi những danh sách không tự ghi tên mình. Phải xóa đi.' : 'Tick. Now L names itself. But only lists that do not name themselves belong on L. So it must go.') : (vi ? 'Tắc. Bây giờ L không ghi tên chính nó. Nhưng mọi danh sách như thế đều phải có trong L. Phải ghi vào.' : 'Tack. Now L does not name itself. But every such list belongs on L. So it must come back.');
    say.textContent = a;
  }
  function hang() {
    out = true; draw();
    say.textContent = vi ? 'L ở ngoài, và chỉ hỏi về những danh sách trên dây. Bây giờ mọi chỗ đều đúng. Hãy so L với từng hàng: nó khác A ở chỗ A, khác B ở chỗ B, và cứ thế. Nên nó không phải là danh sách nào trên dây.' : 'L is outside, and it only speaks of the lists on the string. Now every place is right. Compare L with each row: it differs from A at the place A, from B at the place B, and so on. So it is none of the lists on the string.';
  }
  function start() {
    T = TABLES[k]; row = [0, 0, 0, 0]; own = null; flips = 0; out = false; draw();
    say.textContent = vi ? 'Dấu tích trong hàng A, cột C nghĩa là: danh sách A ghi tên C. Hãy điền hàng L: tích vào mỗi danh sách không ghi tên chính nó.' : 'A tick in row A, column C means: the list A names C. Fill in the row L: a tick for each list that does not name itself.';
  }
  box.append(svg, say, tools);
  start();
});
