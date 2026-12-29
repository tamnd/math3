Tales.start('silver-star', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 440, H = 236, INK = '#3b3a36', BLUE = '#1d4ed8', GREEN = '#4d7c5a', SILVER = '#c4ccd2';
  const K = [
    ['Thomas', [2, 1, 0, 0, 0, 0, 0, 0]], ['William', [-1, 0, 0, 0, 0, 0, 0, 0]], ['Nell', [0, 0, 2, 1, 0, 0, 0, 0]], ['Eleanor', [0, 0, 1, 1, 1, 0, 0, 0]], ['Sorrel', [0, 0, 0, 1, 1, 0, 0, 0]],
    [vi ? 'Cô gác chắn' : 'Crossing', [1, 3, 0, 2, 1, 1, 0, 0]], [vi ? 'Cánh đồng' : 'Field', [1, 3, 0, 2, 1, 0, 1, 0]], [vi ? 'Căn lều' : 'Shed', [-1, -3, 0, -2, -1, 0, 0, 1]], ['Henry', [0, 0, 0, 0, 0, 1, 1, 1]],
    [vi ? 'Ngôi sao' : 'Star', [1, 3, 0, 2, 1, 0, 0, 0]],
  ].map(([name, v], id) => ({ name, v, id })), STAR = 9, SIDES = [[0, 1, 2, 3, 4], [5, 6, 7, 8]];
  let slots = Array(8).fill(null), order = [];
  const near = t => Math.abs(t) < 1e-9;
  // the amounts with which the keys in the list make the key v, or null
  function recipe(list, v) {
    const n = list.length, m = v.map((t, i) => [...list.map(k => K[k].v[i]), t]), pivots = [];
    for (let c = 0, r = 0; c < n && r < 8; c++) {
      let p = r;
      for (let i = r; i < 8; i++) if (Math.abs(m[i][c]) > Math.abs(m[p][c])) p = i;
      if (near(m[p][c])) continue;
      [m[r], m[p]] = [m[p], m[r]];
      const d = m[r][c]; m[r] = m[r].map(t => t / d);
      for (let i = 0; i < 8; i++) if (i !== r) { const f = m[i][c]; m[i] = m[i].map((t, j) => t - f * m[r][j]); }
      pivots[c] = r++;
    }
    const done = pivots.filter(p => p !== undefined).length;
    if (m.slice(done).some(q => !near(q[n]))) return null;
    return list.map((_, c) => pivots[c] === undefined ? 0 : m[pivots[c]][n]);
  }
  const num = t => { const s = t < 0 ? '−' : '', a = Math.abs(t); for (const q of [1, 2, 3, 4, 5, 6]) if (near(a * q - Math.round(a * q))) return s + (q === 1 ? Math.round(a) : `${Math.round(a * q)}/${q}`); return s + a.toFixed(2); };
  const spell = (list, w) => list.map((k, i) => near(w[i]) ? '' : `${num(w[i])} × ${K[k].name}`).filter(Boolean).join(vi ? '; ' : ', ');
  const open = s => SIDES[s].every(k => recipe(order, K[k].v));
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Chiếc hộp nhung đỏ có tám chỗ lõm và hai cánh cửa của hai phía' : 'The red velvet box with eight hollows, and the two doors of the two sides' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const bs = K.map(k => el('button', { type: 'button', onclick: () => touch(k.id) }, k.name));
  function drawKey(x, y, k, c) {
    const kids = [el('circle', { cx: x, cy: y, r: 7, fill: 'none', stroke: c, 'stroke-width': 4 }), el('rect', { x: x - 2.5, y: y + 8, width: 5, height: 66, fill: c })];
    K[k].v.forEach((t, i) => { if (t) kids.push(el('rect', { x: t > 0 ? x - 2.5 - 4.4 * t : x + 2.5, y: y + 16 + 7 * i, width: 4.4 * Math.abs(t), height: 5.5, fill: c })); });
    return kids;
  }
  const star = (x, y, r, c) => el('polygon', { points: [...Array(10)].map((_, i) => { const q = i % 2 ? r * .42 : r, a = Math.PI * i / 5; return `${(x + q * Math.sin(a)).toFixed(1)},${(y - q * Math.cos(a)).toFixed(1)}`; }).join(' '), fill: c, stroke: INK, 'stroke-width': 1 });
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#efe6d2' }), el('rect', { x: 14, y: 94, width: 412, height: 132, rx: 12, fill: '#7a4a2b' }), el('rect', { x: 22, y: 102, width: 396, height: 116, rx: 8, fill: '#a3243b' })];
    [[118, BLUE], [322, GREEN]].forEach(([x, c], s) => {
      const on = open(s);
      kids.push(el('rect', { x: x - 24, y: 14, width: 48, height: 66, fill: on ? '#fbe7a8' : '#4b443b', stroke: INK, 'stroke-width': 2 }));
      kids.push(on ? el('path', { d: `M${x - 24} 14 L${x - 44} 24 V88 L${x - 24} 80 Z`, fill: c, stroke: INK, 'stroke-width': 1.5 }) : el('rect', { x: x - 22, y: 16, width: 44, height: 62, fill: c }));
      if (!on) kids.push(el('circle', { cx: x + 14, cy: 48, r: 3.5, fill: '#d3a63c' }));
      const can = SIDES[s].filter(k => recipe(order, K[k].v)).length;
      kids.push(el('text', { x: x + 34, y: 54, 'font-size': 18, fill: INK }, `${can}/${SIDES[s].length}`));
    });
    slots.forEach((k, i) => {
      const x = 48 + 49 * i;
      kids.push(el('rect', { x: x - 19, y: 110, width: 38, height: 100, rx: 8, fill: '#7d1a2c' }));
      if (i === 4) kids.push(star(x, 125, 13, k === null ? '#5c1220' : SILVER));
      if (k !== null) { kids.push(...drawKey(x, 125, k, k === STAR ? SILVER : k < 5 ? '#8fb4ff' : '#9fdca9')); if (i === 4) kids.push(star(x, 125, 12, SILVER)); }
    });
    svg.replaceChildren(...kids);
    bs.forEach((b, i) => b.setAttribute('aria-pressed', order.includes(i)));
  }
  function touch(k) {
    const name = K[k].name;
    if (order.includes(k)) { order = order.filter(q => q !== k); slots = slots.map(q => q === k ? null : q); say.textContent = vi ? `${name}: đã lấy ra. Trong hộp còn ${order.length} chiếc.` : `${name}: taken out. There are ${order.length} left in the box.`; draw(); return; }
    const w = recipe(order, K[k].v);
    if (w) { say.textContent = vi ? `${name}: lớp nhung đẩy ra. Các chìa trong hộp đã làm ra nó: ${spell(order, w)}.` : `${name}: the velvet pushes it out. The keys in the box can make it: ${spell(order, w)}.`; return; }
    const places = k === STAR ? [4] : k < 5 ? [0, 1, 2, 3, 5, 6, 7] : [5, 6, 7, 0, 1, 2, 3], free = places.find(i => slots[i] === null);
    if (free === undefined) { say.textContent = vi ? `${name}: chiếc này mới thật, nhưng hết chỗ rồi. Chỗ ở giữa chỉ nhận ngôi sao.` : `${name}: this one is new, but there is no hollow left. The one in the middle takes only the star.`; return; }
    slots[free] = k; order.push(k);
    const a = open(0), b = open(1);
    if (a && b) say.textContent = vi ? 'Tám chiếc chìa, và mọi cánh cửa đều mở. 5 + 4 − 1 = 8. Hai chiếc ở ngoài được về nhà với chủ. Hãy thử để hai chiếc khác ở ngoài.' : 'Eight keys, and all the doors are open. 5 + 4 − 1 = 8. The two keys outside may go home with their owners. Try it with two others outside.';
    else say.textContent = vi ? `${name}: nằm yên.${a ? ' Phía bến cảng đã mở.' : ''}${b ? ' Phía đồi đã mở.' : ''} Trong hộp có ${order.length} chiếc.` : `${name}: it holds.${a ? ' The harbour side is open.' : ''}${b ? ' The hill side is open.' : ''} Keys in the box: ${order.length}.`;
    draw();
  }
  function reset() { slots = Array(8).fill(null); order = []; draw(); say.textContent = vi ? 'Chiếc hộp trống. Cửa xanh lam là phía bến cảng, cửa xanh lục là phía đồi.' : 'The box is empty. The blue door is the harbour side, and the green door is the hill side.'; }
  box.append(svg, say, el('div', { class: 'row' }, ...bs.slice(0, 5)), el('div', { class: 'row' }, ...bs.slice(5)), el('div', { class: 'row' }, el('button', { type: 'button', onclick: reset }, vi ? 'Dốc hết ra' : 'Empty the box'))); reset();
});
