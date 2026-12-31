// The second die: paint six faces so that each sum comes up as often as with two ordinary dice.
Tales.start('second-die', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#3f74a3', GREEN = '#398d76', ORANGE = '#c98a2b';
  const FIRST = [1, 2, 2, 3, 3, 4], GOAL = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
  let second = [1, 2, 3, 4, 5, 6];
  const svg = el('svg', { viewBox: '0 0 640 390', role: 'img', 'aria-label': vi ? 'Hai con xúc xắc và số cách gieo ra mỗi tổng' : 'Two dice and the number of throws for each sum' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, words, more = {}) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': 18, fill: INK, ...more }, String(words));

  // How many of the 36 throws give the sums 2 to 13.
  function ways() {
    const w = Array(12).fill(0);
    for (const a of FIRST) for (const b of second) w[a + b - 2] += 1;
    return w;
  }

  function die(y, name, faces, colour) {
    const kids = [text(200, y + 27, name, { 'text-anchor': 'end', 'font-weight': 700 })];
    faces.forEach((face, k) => kids.push(
      el('rect', { x: 220 + k * 62, y, width: 42, height: 40, rx: 8, fill: '#fff', stroke: colour, 'stroke-width': 2.4 }),
      text(241 + k * 62, y + 28, face, { 'font-size': 21, 'font-weight': 700 })));
    return kids;
  }

  function draw() {
    const w = ways(), base = 356, u = 18, kids = [
      ...die(8, vi ? 'con của Oliver' : "Oliver's die", FIRST, INK), ...die(58, vi ? 'con thứ hai' : 'the second die', second, BLUE),
      el('line', { x1: 14, y1: base, x2: 626, y2: base, stroke: INK, 'stroke-width': 1.6 })];
    w.forEach((n, k) => {
      const x = 22 + k * 50, goal = GOAL[k] || 0, right = n === goal;
      kids.push(el('rect', { x: x + 6, y: base - n * u, width: 34, height: n * u, fill: right ? GREEN : ORANGE, 'fill-opacity': .6 }));
      if (goal) kids.push(el('path', { d: `M${x} ${base}V${base - goal * u}H${x + 46}V${base}`, fill: 'none', stroke: INK, 'stroke-width': 2.4 }));
      kids.push(text(x + 23, base - Math.max(n, goal) * u - 6, n, { 'font-size': 16 }), text(x + 23, base + 23, k + 2, { 'font-weight': 700 }));
    });
    svg.replaceChildren(...kids);
  }

  function tell() {
    const w = ways(), good = GOAL.filter((n, k) => w[k] === n).length, faces = second.join(', ');
    const all = good === GOAL.length;
    say.textContent = vi
      ? `Con thứ hai: ${faces}. ${all ? 'Cả 11 tổng từ 2 đến 12 đều khớp. Ông chủ quán sẽ không nhận ra gì cả.' : `Trong 11 tổng từ 2 đến 12, có ${good} tổng khớp với khung.`}`
      : `The second die: ${faces}. ${all ? 'All 11 sums from 2 to 12 fit. The landlord will not notice anything.' : `Of the 11 sums from 2 to 12, ${good} fit${good === 1 ? 's' : ''} the outline.`}`;
  }

  const show = () => { draw(); tell(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const turn = (k, d) => () => { second[k] = Math.min(9, Math.max(1, second[k] + d)); show(); };
  const row = (sign, d) => el('div', { class: 'row' }, ...second.map((_, k) => button(`${vi ? 'Mặt' : 'Face'} ${k + 1} ${sign}`,
    vi ? `Mặt ${k + 1} ${d > 0 ? 'thêm' : 'bớt'} 1` : `Face ${k + 1}, one ${d > 0 ? 'more' : 'less'}`, turn(k, d))));
  const again = vi ? 'Làm lại từ đầu' : 'Start again';
  box.append(svg, say, row('+', 1), row('−', -1), el('div', { class: 'row' }, button(again, again, () => { second = [1, 2, 3, 4, 5, 6]; show(); })));
  show();
});
