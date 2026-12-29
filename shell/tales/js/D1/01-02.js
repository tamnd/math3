Tales.start('store-window', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', D = 78, X = 92, Y = 24, dots = [], found = new Map();
  const all = new Set();
  for (let i = 0; i < 16; i++) for (let k = 0; k < 16; k++) if (i !== k) { const q = square(i, k); if (q) all.add(q.join()); }
  let first = null, last = null;
  const at = i => [X + D * (i % 4), Y + D * Math.floor(i / 4)];
  function square(i, k) {  // the square that has i to k as a side and lies to the right of it, or null
    const x = i % 4, y = Math.floor(i / 4), a = k % 4 - x, b = Math.floor(k / 4) - y;
    const pts = [[x, y], [x + a, y + b], [x + a - b, y + b + a], [x - b, y + a]];
    return pts.every(p => p[0] >= 0 && p[0] < 4 && p[1] >= 0 && p[1] < 4) ? pts.map(p => p[0] + 4 * p[1]).sort((p, q) => p - q) : null;
  }
  const kind = q => { const [a, b] = q, dx = Math.abs(a % 4 - b % 4), dy = Math.floor(b / 4) - Math.floor(a / 4); return dx && dy ? 'tilt' : String(dx || dy); };
  const count = k => [...found.values()].filter(q => kind(q) === k).length;
  const svg = el('svg', { viewBox: '0 0 418 282', role: 'group', 'aria-label': vi ? 'Cửa sổ có chín ô kính, mười sáu góc' : 'A window with nine panes and sixteen corners' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), tally = el('p', { class: 'say' });
  const back = el('g'), shape = el('g');
  back.append(el('rect', { x: X - 14, y: Y - 14, width: 3 * D + 28, height: 3 * D + 28, rx: 4, fill: '#b08a5a' }));
  for (let i = 0; i < 9; i++) back.append(el('rect', { x: X + D * (i % 3), y: Y + D * Math.floor(i / 3), width: D, height: D, fill: '#dcebf0', stroke: '#6d4f30', 'stroke-width': 4 }));
  svg.append(back, shape);
  for (let i = 0; i < 16; i++) {
    const [x, y] = at(i), name = vi ? `Hàng ${Math.floor(i / 4) + 1}, cột ${i % 4 + 1}` : `Row ${Math.floor(i / 4) + 1}, column ${i % 4 + 1}`;
    const ring = el('circle', { cx: x, cy: y, r: 8, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 2 });
    const g = el('g', { role: 'button', tabindex: 0, 'aria-label': name, style: 'cursor:pointer' }, el('circle', { cx: x, cy: y, r: 32, fill: 'transparent' }), ring);
    g.addEventListener('click', () => touch(i));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(i); } });
    dots.push(ring); svg.append(g);
  }
  function draw() {
    dots.forEach((d, i) => { d.setAttribute('fill', i === first ? '#c2410c' : '#fffdf7'); });
    const kids = [], ring = q => { const c = q.map(at), mx = c.reduce((s, p) => s + p[0], 0) / 4, my = c.reduce((s, p) => s + p[1], 0) / 4; return c.sort((p, r) => Math.atan2(p[1] - my, p[0] - mx) - Math.atan2(r[1] - my, r[0] - mx)).map(p => p.join()).join(' '); };
    if (last) kids.push(el('polygon', { points: ring(last), fill: '#c2410c', 'fill-opacity': .18, stroke: '#c2410c', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    shape.replaceChildren(...kids);
    const s = [1, 2, 3].map(k => vi ? `cạnh ${k}: ${count(String(k))}` : `side ${k}: ${count(String(k))}`), t = count('tilt');
    tally.textContent = (vi ? 'Đã tìm được ' : 'Found: ') + found.size + (vi ? ' hình vuông. ' : '. ') + (vi ? 'Trong đó, ' : 'By cases, ') + s.join(', ') + (t ? (vi ? `, nghiêng: ${t}` : `, tilted: ${t}`) : '') + '.';
  }
  function touch(i) {
    if (first === null || first === i) { first = first === i ? null : i; last = null; draw(); say.textContent = first === null ? (vi ? 'Hãy chạm vào một góc.' : 'Touch a corner.') : (vi ? 'Bây giờ chạm vào đầu kia của cạnh ấy.' : 'Now touch the other end of that side.'); return; }
    const two = [square(first, i), square(i, first)].filter(Boolean), q = two.find(s => !found.has(s.join())) || two[0]; first = null;
    if (!q) { last = null; draw(); say.textContent = vi ? 'Hình vuông có cạnh này lòi ra ngoài cửa sổ.' : 'A square on this side does not fit into the window.'; return; }
    const old = found.has(q.join()); found.set(q.join(), q); last = q; draw();
    const slant = kind(q) === 'tilt';
    if (found.size === all.size) say.textContent = vi ? 'Đó là hình cuối cùng. 9 + 4 + 1 + 6 = 20. Giáo sư nói đúng.' : 'That was the last one. 9 + 4 + 1 + 6 = 20. The professor was right.';
    else if (old) say.textContent = vi ? 'Hình này đã đếm rồi. Mỗi hình chỉ được đếm một lần.' : 'You have counted this one before. Each square counts once.';
    else say.textContent = slant && count('tilt') === 1 ? (vi ? 'Một hình vuông đứng trên góc của nó. Bốn cạnh bằng nhau, bốn góc vuông, nên nó cũng được tính.' : 'This one stands on a corner. Four equal sides and four right angles, so it counts.') : (vi ? 'Một hình vuông mới.' : 'A new square.');
  }
  function claim() {
    first = null; draw();
    const straight = [1, 2, 3].reduce((s, k) => s + count(String(k)), 0), t = count('tilt'), n = found.size;
    if (n === all.size) say.textContent = vi ? 'Đúng, hết rồi. 9 + 4 + 1 + 6 = 20.' : 'Yes, that is all. 9 + 4 + 1 + 6 = 20.';
    else if (straight === 14 && t === 0) say.textContent = vi ? 'Alice cũng nói 14. Nhưng giáo sư được 20. Có một trường hợp chưa ai hỏi tới. Hãy nghiêng đầu mà nhìn.' : 'Alice says 14 too. But the professor has 20. There is a case that nobody has asked about. Put your head on one side.';
    else if (straight < 14) { const miss = [[1, 9], [2, 4], [3, 1]].find(([k, m]) => count(String(k)) < m)[0]; say.textContent = vi ? `Chưa hết. Trong các hình có cạnh ${miss} vẫn còn thiếu.` : `Not yet. There are more squares with side ${miss}.`; }
    else say.textContent = vi ? `Chưa hết. Các hình đứng thẳng đã đủ 14. Còn thiếu ${6 - t} hình nghiêng.` : `Not yet. All 14 upright ones are there. Tilted ones that are still missing: ${6 - t}.`;
  }
  const fill = () => { for (const s of all) { const q = s.split(',').map(Number); if (kind(q) === '1') found.set(s, q); } first = last = null; draw(); say.textContent = vi ? 'Chín ô nhỏ đã được đếm giúp bạn. Còn gì nữa không?' : 'The nine small panes are counted for you. What else is there?'; };
  const reset = () => { found.clear(); first = last = null; draw(); say.textContent = vi ? 'Theo bạn có bao nhiêu hình vuông? Hãy đoán trước, rồi chạm vào hai góc cửa sổ.' : 'How many squares do you expect? Guess first, and then touch two corners of the window.'; };
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  box.append(svg, say, tally, el('div', { class: 'row' }, button(vi ? 'Hết rồi' : 'That is all', claim), button(vi ? 'Đếm sẵn chín ô nhỏ' : 'Count the nine panes for me', fill), button(vi ? 'Làm lại' : 'Start again', reset)));
  reset();
});
