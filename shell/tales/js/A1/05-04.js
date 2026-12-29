Tales.start('velvet', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 250;
  const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]), power = n => n === 0 ? '1' : n === 1 ? 'x' : `x${sup(n)}`;
  const places = [
    { name: vi ? 'Đường sắt' : 'Railway', dim: 1, keys: [[1], [2], [-1], [3], [-4], [7]] },
    { name: vi ? 'Cánh đồng' : 'Field', dim: 2, keys: [[1, 0], [0, 1], [1, 1], [2, 2], [2, -1], [3, 1]] },
    { name: vi ? 'Cái giá' : 'Rack', dim: 3, keys: [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [1, 1, 1], [2, 1, 1], [0, 1, -1]] },
    { name: vi ? 'Đa thức' : 'Polynomials', dim: Infinity },
  ];
  const minus = s => String(s).replace(/-/g, '−'), name = k => typeof k === 'string' ? k : minus(k.length === 1 ? k[0] : `(${k.join(', ')})`);
  function rank(rows) {
    const M = rows.map(r => r.slice()); let r = 0;
    for (let c = 0; M.length && c < M[0].length; c++) {
      const p = M.findIndex((row, i) => i >= r && Math.abs(row[c]) > 1e-9); if (p < 0) continue;
      [M[r], M[p]] = [M[p], M[r]];
      for (let i = r + 1; i < M.length; i++) { const f = M[i][c] / M[r][c]; M[i] = M[i].map((v, j) => v - f * M[r][j]); }
      r++;
    }
    return r;
  }
  let j = 1, kept = [], out = [], past = [];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Chiếc hộp nhung, những chiếc chìa ở lại và những chiếc bị đẩy ra' : 'The velvet box, the keys that stay and the keys that were pushed out' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div', { class: 'row' });
  const modes = places.map((p, i) => el('button', { type: 'button', onclick: () => { j = i; past = []; reset(); } }, p.name));
  const full = () => kept.length === places[j].dim;
  const slip = (x, y, s, on) => [el('rect', { x, y, width: 74, height: 26, rx: 5, fill: on ? '#fff3cf' : '#fffdf7', stroke: on ? '#d3a63c' : '#8a8578', 'stroke-width': 2 }), el('text', { x: x + 37, y: y + 18, 'font-size': 14, 'text-anchor': 'middle', fill: '#3b3a36' }, s)];
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#e6e0cd' }), el('rect', { x: 14, y: 14, width: 196, height: 176, rx: 10, fill: '#7a5a3c', stroke: '#3b3a36', 'stroke-width': 2 }), el('rect', { x: 24, y: 24, width: 176, height: 156, rx: 6, fill: '#a3243b' })];
    kept.slice(-8).forEach((k, i) => kids.push(...slip(34 + 82 * (i % 2), 34 + 36 * Math.floor(i / 2), name(k), true)));
    out.forEach((k, i) => kids.push(...slip(232 + 88 * (i % 2), 24 + 36 * Math.floor(i / 2), name(k), false)));
    kids.push(el('text', { x: 112, y: 230, 'font-size': 34, 'text-anchor': 'middle', fill: '#3b3a36' }, kept.length));
    if (past.length) kids.push(el('text', { x: 316, y: 230, 'font-size': 18, 'text-anchor': 'middle', fill: '#3b3a36' }, past.slice(-8).join(' · ')));
    svg.replaceChildren(...kids);
  }
  function buttons() {
    const p = places[j], left = p.keys ? p.keys.filter(k => !kept.includes(k) && !out.includes(k)) : [0, 1, 2].map(i => power(kept.length + i));
    rows.replaceChildren(...left.map(k => el('button', { type: 'button', onclick: () => lay(k) }, name(k))), el('button', { type: 'button', onclick: reset }, vi ? 'Dốc hết ra' : 'Empty the box'));
  }
  function reset() {
    kept = []; out = []; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); draw(); buttons();
    say.textContent = places[j].keys ? (vi ? 'Hộp đang rỗng. Hãy đặt một chiếc chìa vào, chiếc nào cũng được.' : 'The box is empty. Lay a key in it, any key you like.') : (vi ? 'Ở đây mỗi chiếc chìa là một lũy thừa của x. Hãy thử làm đầy hộp.' : 'Here each key is a power of x. Try to fill the box.');
  }
  function lay(k) {
    if (!places[j].keys) {
      const n = kept.length; kept.push(power(n)); draw(); buttons();
      say.textContent = k !== power(n) ? (vi ? `Trước nó còn thiếu ${power(n)}, nên ông Edmund đặt ${power(n)} vào trước. Trong hộp có ${n + 1} chiếc, và vẫn chưa đầy.` : `${power(n)} is still missing before it, so Edmund lays that in first. There are ${n + 1} in the box, and it is not full.`) : (vi ? `${power(n)} ở lại, vì các lũy thừa thấp hơn không làm ra được nó. Trong hộp có ${n + 1} chiếc, và vẫn chưa đầy.${n > 5 ? ' Sẽ không bao giờ đầy.' : ''}` : `${power(n)} stays, because the lower powers do not make it. There are ${n + 1} in the box, and it is not full.${n > 5 ? ' It never will be.' : ''}`);
      return;
    }
    const was = full();
    if (rank([...kept, k]) > kept.length) kept.push(k); else out.push(k);
    if (full() && !was) past.push(kept.length);
    draw(); buttons();
    if (out.includes(k)) say.textContent = vi ? `Lớp nhung đẩy ${name(k)} ra. Những chiếc nằm trong hộp làm ra được nó.` : `The velvet pushes ${name(k)} out. The keys in the box can make it.`;
    else if (full()) say.textContent = vi ? `${name(k)} ở lại. Giờ hộp đã đầy: ${kept.length}. Từ đây chiếc nào cũng bị đẩy ra. Hãy dốc hết ra và bắt đầu bằng một chiếc khác.` : `${name(k)} stays. Now the box is full: ${kept.length}. From here on it pushes out everything. Empty it and begin with another key.`;
    else say.textContent = vi ? `${name(k)} ở lại. Vẫn còn chỗ cho một hướng mới.` : `${name(k)} stays. There is still room for a new direction.`;
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, ...modes)); reset();
});
