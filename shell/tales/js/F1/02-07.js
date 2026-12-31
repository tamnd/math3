Tales.start('two-papers', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2f6db3', RED = '#c2410c', GREY = '#a8a294', WARM = '#fbdcc0';
  const DOORS = [8, 9, 10, 11, 12], KEYS = 'ABCDE', N = 5, U = 58, X = 90, Y = 60, MOST = 20;
  const THURSDAY = ['11000', '01111', '10100', '00010', '11101'];
  let dots = THURSDAY.map(r => [...r].map(Number)), best = 0;
  const text = (x, y, s, more = {}) => el('text', { x, y, fill: INK, 'font-size': 17, 'text-anchor': 'middle', ...more }, s);
  const svg = el('svg', { viewBox: '0 0 480 420', role: 'group', 'aria-label': vi ? 'Bảng năm chìa và năm cửa. Mỗi ô có thể có một dấu.' : 'A table of five keys and five doors. Each field can hold a dot.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  // the fields stay in the page, so the keyboard keeps its place while the dots change
  const cells = dots.map((row, r) => row.map((_, c) => {
    const back = el('rect', { x: X + c * U, y: Y + r * U, width: U, height: U, stroke: GREY, 'stroke-width': 1.5 }), dot = el('circle', { cx: X + (c + .5) * U, cy: Y + (r + .5) * U, r: 14 });
    const turn = () => { dots[r][c] = 1 - dots[r][c]; draw(); };
    const g = el('g', { tabindex: 0, role: 'checkbox', style: 'cursor:pointer', onclick: turn, onkeydown: e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); turn(); return; }
      const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (!step) return;
      e.preventDefault(); cells[(r + step[0] + N) % N][(c + step[1] + N) % N].g.focus();
    }, 'aria-label': vi ? `chìa ${KEYS[r]}, cửa ${DOORS[c]}` : `key ${KEYS[r]}, door ${DOORS[c]}` }, back, dot);
    return { g, back, dot };
  }));
  const heads = DOORS.map((d, c) => text(X + (c + .5) * U, 50, String(d), { 'font-weight': 'bold' })), names = [...KEYS].map((k, r) => text(66, Y + (r + .5) * U + 6, k, { 'font-weight': 'bold' }));
  const count = text(424, 210, '', { 'font-size': 26, 'font-weight': 'bold' }), left = { 'text-anchor': 'start' }, bold = { 'font-weight': 'bold' };
  const a = text(380, 380, '', bold), b = text(380, 406, '', bold);
  svg.append(text(236, 24, vi ? 'cửa' : 'door', { 'font-size': 15 }), text(30, 58, vi ? 'chìa' : 'key', { 'font-size': 15 }), ...heads, ...names, ...cells.flat().map(q => q.g), count, text(424, 234, vi ? 'dấu' : 'dots', { 'font-size': 15 }),
    text(90, 380, vi ? 'Tờ A: cửa nào cũng có chìa' : 'Paper A: each door has a key', left), a, text(90, 406, vi ? 'Tờ B: một chìa cho mọi cửa' : 'Paper B: one key for all doors', left), b);
  const set = f => () => { dots = dots.map((row, r) => row.map((_, c) => f(r, c))); draw(); };
  const button = (s, f) => el('button', { type: 'button', onclick: set(f) }, s);
  function draw() {
    const n = dots.flat().reduce((s, x) => s + x, 0), full = dots.map(r => r.every(Boolean)), empty = DOORS.map((_, c) => dots.every(r => !r[c]));
    const isA = !empty.includes(true), isB = full.includes(true), truth = v => v ? (vi ? 'đúng' : 'true') : (vi ? 'sai' : 'false');
    cells.forEach((row, r) => row.forEach((q, c) => {
      q.back.setAttribute('fill', full[r] ? WARM : empty[c] ? '#e4e0d6' : '#fff'); q.dot.setAttribute('fill', dots[r][c] ? (full[r] ? RED : BLUE) : 'none');
      q.g.setAttribute('aria-checked', String(Boolean(dots[r][c])));
    }));
    count.textContent = String(n); a.textContent = truth(isA); b.textContent = truth(isB); a.setAttribute('fill', isA ? BLUE : RED); b.setAttribute('fill', isB ? RED : BLUE);
    const door = DOORS[empty.indexOf(true)], key = KEYS[full.indexOf(true)];
    if (isA && !isB) best = Math.max(best, n);
    let words;
    if (!isA) words = vi ? `Cửa ${door} không có chiếc chìa nào, nên tờ A sai. ` + (n === MOST ? 'Đủ 20 dấu rồi, nhưng các chỗ hở dồn vào một cột.' : 'Hãy đặt một dấu vào cột ấy.') : `Door ${door} has no key, so paper A is false. ` + (n === MOST ? 'There are 20 dots, but all the gaps stand in one column.' : 'Put a dot into its column.');
    else if (isB) words = vi ? `Hàng ${key} đầy, nên tờ B đúng. Hãy bớt một dấu ở hàng ấy.` : `Row ${key} is full, so paper B is true. Take a dot out of it.`;
    else if (n === MOST) words = vi ? 'Tờ A đúng, tờ B sai, với 20 dấu. Mỗi hàng còn một chỗ hở. Thêm một dấu nữa thì chuyện gì xảy ra?' : 'Paper A is true and paper B is false, with 20 dots. Each row has one gap left. What happens with one dot more?';
    else words = vi ? `Tờ A đúng, tờ B sai, với ${n} dấu. Nhiều nhất từ đầu đến giờ: ${best}. Còn thêm được không?` : `Paper A is true and paper B is false, with ${n} dots. Your best so far: ${best}. Can you add more?`;
    say.textContent = words;
  }
  box.append(svg, say, el('div', { class: 'row' }, button(vi ? 'Tối thứ Năm' : 'Thursday evening', (r, c) => Number(THURSDAY[r][c])), button(vi ? 'Bảng đầy' : 'All dots', () => 1), button(vi ? 'Bảng trống' : 'No dots', () => 0))); draw();
});
