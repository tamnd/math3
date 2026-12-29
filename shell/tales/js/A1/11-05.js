Tales.start('two-discs', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GREEN = '#4d7c5a';
  const ERRORS = [7, 2, -2, -1, -2, 2], ROWS = [[1, 1, 1, 1, 1, 1], [2, 1, -1, -2, -1, 1], [2, -1, -1, 2, -1, -1]], weights = [0, 0, 0];
  const svg = el('svg', { viewBox: '0 0 360 290', role: 'img', 'aria-label': T('Six bars: what is still wrong at each of the six spokes', 'Sáu thanh: ở mỗi cái nan còn lệch bao nhiêu') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const write = (x, y, s, size, c) => el('text', { x, y, 'font-size': size, fill: c, 'text-anchor': 'middle' }, s);
  const names = [T('The nail (level)', 'Cái đinh (đều)'), T('The slow disc', 'Đĩa chậm'), T('The quick disc', 'Đĩa nhanh')];
  const bars = names.map((n, i) => el('input', { type: 'range', min: -2, max: i ? 3 : 4, step: 0.5, value: 0, style: 'width:100%', 'aria-label': n, oninput: e => { weights[i] = +e.target.value; draw(); } }));
  const heads = names.map(() => el('span', {}));
  const left = w => ERRORS.map((e, k) => e - ROWS.reduce((s, r, i) => s + w[i] * r[k], 0)), floor = w => left(w).reduce((s, v) => s + v * v, 0);
  function draw() {
    const rest = left(weights), all = floor(weights), kids = [el('line', { x1: 10, x2: 350, y1: 146, y2: 146, stroke: INK, 'stroke-width': 2 })], unit = 11;
    rest.forEach((v, k) => {
      const x = 38 + 57 * k, h = Math.min(116, unit * Math.abs(v));
      kids.push(el('rect', { x: x - 17, y: v > 0 ? 146 - h : 146, width: 34, height: h, fill: v > 0 ? RED : BLUE }), write(x, v > 0 ? 138 - h : v < 0 ? 164 + h : 138, num(v, Number.isInteger(v) ? 0 : 1), 18, v ? INK : GREEN), write(x, 286, k + 1, 14, '#8d8a86'));
    });
    svg.replaceChildren(...kids);
    heads.forEach((h, i) => { h.textContent = `${names[i]}: ${num(weights[i], 1)} `; bars[i].value = weights[i]; });
    // is one of the three at its own best place?
    const best = [1, 2, 1], good = names.filter((_, i) => weights[i] === best[i]);
    const what = all === 0 ? T('Six noughts. Henry takes off his hat.', 'Sáu số không. Bác Henry ngả mũ.')
      : good.length === 0 ? T('Move one of the three until the sum is as small as it can get.', 'Hãy di một trong ba thứ cho đến khi tổng nhỏ hết mức.')
        : T(`In its best place: ${good.join(', ')}. It can stay there.`, `Đã vào chỗ tốt nhất: ${good.join(', ')}. Cứ để nguyên đó.`).replace('It can stay', good.length > 1 ? 'They can stay' : 'It can stay');
    say.textContent = `${T('Sum of the squares', 'Tổng các bình phương')}: ${num(all, Number.isInteger(all) ? 0 : 1)}. ${what}`;
  }
  const set = w => () => { w.forEach((v, i) => { weights[i] = v; }); draw(); };
  box.append(svg, say, ...bars.map((b, i) => el('label', { style: 'display:block' }, heads[i], b)), el('div', { class: 'row' }, el('button', { type: 'button', onclick: set([0, 0, 0]) }, T('Take everything out', 'Tháo hết ra')), el('button', { type: 'button', onclick: () => { weights[0] = 4; weights[2] = 3; draw(); } }, T('Upset the other two', 'Làm rối hai thứ kia')))); draw();
});
