Tales.start('which-gate', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', gates = [10, 8, 9, 12, 14, 15];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const units = n => [...Array(n).keys()].filter(a => gcd(a, n) === 1);
  const order = (a, n) => { let k = 1, x = a; while (x !== 1) { x = x * a % n; k++; } return k; };
  const solved = new Set();
  let n = 10, peg = 0, beat = 0, tried = new Set();
  const svg = el('svg', { viewBox: '0 0 360 236', role: 'img', 'aria-label': vi ? 'Hai đĩa đồng trên cánh cổng bên' : 'The two brass plates of the side gate' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), pegs = el('div', { class: 'row' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const right = () => { let x = 1; for (let k = 0; k < beat; k++) x = x * peg % n; return x; };
  function gate(m) {
    n = m; peg = 0; beat = 0; tried = new Set();
    picks.forEach((b, i) => b.setAttribute('aria-pressed', gates[i] === n));
    pegs.replaceChildren(...units(n).map(a => btn(String(a), () => hang(a), vi ? `Chốt ${a}` : `Peg ${a}`)));
    draw(); say.textContent = vi ? `Cổng đếm theo ${n}: vòng bên trái có ${units(n).length} ô. Treo chốt nào?` : `The gate that counts by ${n}: the left ring has ${units(n).length} places. Which peg do you hang up?`;
  }
  function hang(a) {
    peg = a; beat = 0; draw();
    say.textContent = vi ? `Chốt ${a} đã treo. Cả hai kim đứng ở nhà. Giờ thì quay.` : `Peg ${a} is on. Both hands are at home. Now turn the crank.`;
  }
  function crank() {
    if (!peg) { say.textContent = vi ? 'Đĩa bên phải chưa có chốt.' : 'There is no peg on the right plate yet.'; return; }
    const size = units(n).length, o = order(peg, n);
    if (beat && (right() === 1 || beat === size)) beat = 0;
    beat++; draw();
    if (right() !== 1) { say.textContent = vi ? `Nhịp ${beat}: trái ở ${beat % size}, phải ở ${right()}.` : `Beat ${beat}: left on ${beat % size}, right on ${right()}.`; return; }
    tried.add(peg);
    if (o === size) { solved.add(n); mark(); say.textContent = (vi ? `Cạch! Cả hai về nhà cùng nhịp ${beat}. Chìa xoay được. ` : `Clack! Both are home at beat ${beat}. The key turns. `) + score(); } else {
      say.textContent = vi ? `Nhịp ${beat}: bên phải đã về nhà, bên trái còn ở ô ${beat}. Chìa không nhúc nhích.` : `Beat ${beat}: the right one is home, the left one is still on ${beat}. The key does not move.`;
    }
  }
  function none() {
    const size = units(n).length, best = Math.max(...units(n).map(a => order(a, n)));
    if (best === size) { say.textContent = vi ? 'Có một chốt vừa đấy. Bạn thử tiếp đi.' : 'There is a peg that fits. Try some more.'; return; }
    solved.add(n); mark();
    say.textContent = (vi ? `Đúng! Ở đây ai cũng về nhà chậm nhất sau ${best} nhịp, mà vòng bên trái cần ${size}. ` : `Right! Here everybody is home after ${best} beats at the latest, and the left ring needs ${size}. `)
      + (tried.size ? '' : vi ? 'Mà bạn còn chưa thử chốt nào! ' : 'And you have not even tried a peg! ') + score();
  }
  const score = () => solved.size === 6 ? (vi ? 'Xong cả sáu cổng: ba cổng mở, ba cổng không bao giờ mở.' : 'That was the last of the six: three open, and three never will.') : (vi ? `Đã xong ${solved.size} trên 6 cổng.` : `${solved.size} of 6 gates done.`);
  const mark = () => picks.forEach((b, i) => { if (solved.has(gates[i])) b.textContent = `${gates[i]} ✓`; });
  function plate(cx, names, way, c, sign) {
    const m = names.length, r = m > 6 ? 15 : 17, at = i => { const a = 2 * Math.PI * i / m; return [cx + 66 * Math.sin(a), 96 - 66 * Math.cos(a)]; }, now = way[way.length - 1], kids = [];
    kids.push(el('circle', { cx, cy: 96, r: 66, fill: 'none', stroke: '#d8d2c2', 'stroke-width': 1.5 }));
    if (way.length > 1) kids.push(el('path', { d: 'M' + way.map(i => at(i).map(v => v.toFixed(1)).join(' ')).join(' L'), fill: 'none', stroke: c, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
    const [hx, hy] = at(now), q = .62;
    kids.push(el('path', { d: `M${cx} 96 L${(cx + (hx - cx) * q).toFixed(1)} ${(96 + (hy - 96) * q).toFixed(1)}`, stroke: '#3b3a36', 'stroke-width': 5, 'stroke-linecap': 'round' }), el('circle', { cx, cy: 96, r: 6, fill: '#3b3a36' }));
    names.forEach((k, i) => { const [x, y] = at(i); kids.push(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r, fill: i === now ? '#c79a2b' : way.includes(i) ? '#ead7b6' : '#fff', stroke: '#3b3a36', 'stroke-width': i === now ? 2.6 : 1.3 }), el('text', { x: x.toFixed(1), y: (y + 6).toFixed(1), 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: '#3b3a36' }, String(k))); });
    kids.push(el('text', { x: cx, y: 206, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: c }, sign));
    return kids;
  }
  function draw() {
    const u = units(n), size = u.length, left = [], way = [0];
    for (let k = 0; k <= beat; k++) left.push(k % size);
    for (let k = 1, x = 1; k <= beat; k++) { x = x * peg % n; way.push(u.indexOf(x)); }
    const open = beat === size && order(peg || 1, n) === size;
    svg.replaceChildren(...plate(92, [...Array(size).keys()], left, '#1d4ed8', '+ 1'), ...plate(268, u, way, '#c2410c', peg ? `× ${peg}` : '×'),
      el('g', { transform: `translate(180 196) rotate(${open ? 90 : 0})` }, el('path', { d: 'M0 -14 V18 M0 10 H8 M0 17 H8', stroke: open ? '#c79a2b' : '#8c8779', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }), el('circle', { cx: 0, cy: -20, r: 7, fill: 'none', stroke: open ? '#c79a2b' : '#8c8779', 'stroke-width': 4 })));
  }
  const picks = gates.map(m => btn(String(m), () => gate(m), vi ? `Cổng đếm theo ${m}` : `The gate that counts by ${m}`));
  box.append(el('div', { class: 'row' }, ...picks), svg, say, pegs, el('div', { class: 'row' }, btn(vi ? 'Quay một nhịp' : 'Turn the crank', crank), btn(vi ? 'Ở đây không chốt nào vừa' : 'No peg fits here', none)));
  gate(10);
});
