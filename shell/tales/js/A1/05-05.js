Tales.start('maps', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', W = 420, H = 280, S = 40, OX = 100, OY = 180;
  const sets = [
    { name: vi ? 'Phố' : 'Streets', v: [[1, 0], [0, 1]], n: vi ? ['Sang đông', 'Lên bắc'] : ['East', 'North'], c: ['#c2410c', '#1d4ed8'] },
    { name: vi ? 'Ngõ' : 'Lanes', v: [[1, 1], [1, -1]], n: vi ? ['Ngõ Trên', 'Ngõ Dưới'] : ['Upper Lane', 'Lower Lane'], c: ['#4d7c5a', '#c79a2b'] },
    { name: vi ? 'Ngõ, đổi thứ tự' : 'Lanes, other order', v: [[1, -1], [1, 1]], n: vi ? ['Ngõ Dưới', 'Ngõ Trên'] : ['Lower Lane', 'Upper Lane'], c: ['#c79a2b', '#4d7c5a'] },
  ];
  const houses = [{ p: [4, 2], name: vi ? 'Ông thợ bánh' : 'The baker' }, { p: [2, 0], name: vi ? 'Trạm thư' : 'The letter box' }, { p: [1, 3], name: vi ? 'Cối xay gió' : 'The windmill' }, { p: [5, -1], name: vi ? 'Đài phun nước' : 'The fountain' }, { p: [-1, 1], name: 'Clara' }];
  const minus = s => String(s).replace(/-/g, '−'), list = v => minus(`(${v.join(', ')})`);
  let h = 0, m = 0, c = [0, 0], found = {};
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bản đồ với bưu điện, một ngôi nhà và con đường của bạn' : 'A map with the post office, a house and your way' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div', { class: 'row' });
  const hs = houses.map((q, i) => el('button', { type: 'button', onclick: () => { h = i; reset(); } }, q.name));
  const ms = sets.map((q, i) => el('button', { type: 'button', onclick: () => { m = i; reset(); } }, q.name));
  const at = p => [OX + S * p[0], OY - S * p[1]], end = () => [0, 1].map(i => c[0] * sets[m].v[0][i] + c[1] * sets[m].v[1][i]);
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#f3ecd9' })], ln = (p, q) => el('line', { x1: at(p)[0], y1: at(p)[1], x2: at(q)[0], y2: at(q)[1], stroke: '#d8ccab', 'stroke-width': 3 });
    if (m === 0) { for (let i = -2; i <= 8; i++) kids.push(ln([i, -3], [i, 5])); for (let j = -2; j <= 4; j++) kids.push(ln([-3, j], [9, j])); }
    else for (let k = -12; k <= 14; k += 2) kids.push(ln([-3, -3 - k], [9, 9 - k]), ln([-3, k + 3], [9, k - 9]));
    houses.forEach((q, i) => { const [x, y] = at(q.p), on = i === h; kids.push(el('rect', { x: x - 11, y: y - 16, width: 22, height: 16, fill: on ? '#f0b95a' : '#e4dcc8', stroke: on ? '#3b3a36' : '#a59c86', 'stroke-width': 1.6 }), el('polygon', { points: `${x - 15},${y - 15} ${x},${y - 28} ${x + 15},${y - 15}`, fill: on ? '#a8492e' : '#c4b9a0', stroke: on ? '#3b3a36' : '#a59c86', 'stroke-width': 1.6 })); });
    let p = [0, 0];
    [0, 1].forEach(i => { const s = Math.sign(c[i]), v = sets[m].v[i]; for (let k = 0; k < Math.abs(c[i]); k++) { const q = [p[0] + s * v[0], p[1] + s * v[1]]; kids.push(arrow(...at(p), ...at(q), sets[m].c[i], 4)); p = q; } });
    kids.push(el('circle', { cx: OX, cy: OY, r: 7, fill: '#d3a63c', stroke: '#3b3a36', 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const e = end(), t = houses[h].p, ok = e[0] === t[0] && e[1] === t[1];
    if (ok) {
      (found[h] ||= {})[m] = list(c); const all = Object.keys(found[h]).map(k => `${sets[k].name} ${found[h][k]}`).join(' · ');
      say.textContent = vi ? `Đến nơi rồi. ${all}. Ngôi nhà không hề nhúc nhích.` : `You are at the door. ${all}. The house has not moved.`;
    } else say.textContent = vi ? `Địa chỉ ${list(c)}. Chưa tới cửa.` : `Address ${list(c)}. That is not the door yet.`;
  }
  function step(i, d) { c[i] = Math.max(-5, Math.min(6, c[i] + d)); draw(); tell(); }
  function reset() {
    c = [0, 0]; hs.forEach((b, i) => b.setAttribute('aria-pressed', i === h)); ms.forEach((b, i) => b.setAttribute('aria-pressed', i === m));
    rows.replaceChildren(...sets[m].n.flatMap((n, i) => [el('button', { type: 'button', onclick: () => step(i, -1) }, `${n} −1`), el('button', { type: 'button', onclick: () => step(i, 1) }, `${n} +1`)]));
    draw(); say.textContent = vi ? `Bạn đang đứng ở bưu điện. Hãy đi đến: ${houses[h].name}.` : `You stand at the post office. Go to: ${houses[h].name}.`;
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, ...ms), el('div', { class: 'row' }, ...hs)); reset();
});
