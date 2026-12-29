Tales.start('house-opposite', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c0392b', GOLD = '#d9a441', PAPER = '#fffdf7';
  const ALL = [2, 3, 5, 7, 11, 13], HUE = { 2: '#b5483a', 3: '#2f6fb0', 5: '#3f7d4c', 7: '#c98f3a', 11: '#6b5b8c', 13: '#2f7f86' };
  let inn = new Set([2, 3]), open = false, found = [];
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Hai ngôi nhà đối diện nhau và những con tem của chúng' : 'Two houses that face each other, and their stamps' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), pick = el('div', { class: 'row' }), bet = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  const list = () => ALL.filter(p => inn.has(p)), show = () => list().reduce((a, p) => a * p, 1);
  function split(n) { const out = []; for (let d = 2; d * d <= n; d++) while (n % d === 0) { out.push(d); n /= d; } return n > 1 ? [...out, n] : out; }
  const stamp = (x, y, n, s) => el('g', { transform: `translate(${x} ${y}) scale(${s})` }, el('rect', { x: -17, y: -21, width: 34, height: 42, fill: PAPER, stroke: INK, 'stroke-width': 1.4, 'stroke-dasharray': '3 2' }), el('rect', { x: -12, y: -16, width: 24, height: 32, fill: HUE[n] || '#a03f86' }), el('text', { y: 5, 'text-anchor': 'middle', 'font-size': [18, 18, 14, 11, 9][String(n).length - 1], fill: PAPER }, String(n)));
  const house = (x, c, roof, n) => el('g', {}, el('rect', { x, y: 84, width: 110, height: 84, fill: c, stroke: INK, 'stroke-width': 2 }), el('path', { d: `M${x - 10} 84 L${x + 55} 40 L${x + 120} 84 Z`, fill: roof, stroke: INK, 'stroke-width': 2 }), el('rect', { x: x + 40, y: 122, width: 30, height: 46, fill: '#8a5a33', stroke: INK, 'stroke-width': 1.6 }), el('rect', { x: x + 22, y: 94, width: 66, height: 22, rx: 4, fill: PAPER, stroke: INK, 'stroke-width': 1.4 }), el('text', { x: x + 55, y: 111, 'text-anchor': 'middle', 'font-size': 17, fill: INK }, String(n)));
  function row(kids, x0, ps) { const w = Math.min(34, 176 / ps.length), s = Math.min(.9, w / 36); ps.forEach((p, i) => kids.push(stamp(x0 + (i - (ps.length - 1) / 2) * w, 204, p, s))); }
  function draw() {
    const n = show(), kids = [el('rect', { width: 420, height: 236, fill: '#cfdbe3' }), el('path', { d: 'M0 168 H420 V236 H0 Z', fill: '#eef1ee' }), house(45, '#e3d3a8', '#8a4a3a', n), house(265, '#c9b9a0', '#5b7a4a', n + 1), el('text', { x: 210, y: 136, 'text-anchor': 'middle', 'font-size': 24, fill: RED }, '+ 1')];
    row(kids, 100, list());
    if (open) row(kids, 320, split(n + 1)); else kids.push(el('text', { x: 320, y: 214, 'text-anchor': 'middle', 'font-size': 30, fill: RED }, '?'));
    found.forEach((_, i) => kids.push(el('circle', { cx: 190 + i * 20, cy: 18, r: 7, fill: GOLD, stroke: INK })));
    svg.replaceChildren(...kids);
    task.textContent = vi ? `Đã tìm được ${found.length} trên 3 cuốn album có con tem 2 mà số nhà đối diện tách ra.` : `Found: ${found.length} of 3 albums with the stamp of 2 for which the number opposite splits.`;
    pick.replaceChildren(el('span', {}, 'Album:'), ...ALL.map(p => btn(String(p), () => flip(p), inn.has(p))));
    bet.replaceChildren(btn(vi ? 'Số ấy tách ra' : 'It splits', () => guess(true)), btn(vi ? 'Số ấy không tách ra' : 'It does not split', () => guess(false)));
  }
  function flip(p) {
    if (inn.has(p) && inn.size === 1) { say.textContent = vi ? 'Trong album phải còn ít nhất một con tem.' : 'One stamp at least must stay in the album.'; return; }
    if (inn.has(p)) inn.delete(p); else inn.add(p);
    open = false; draw(); say.textContent = vi ? `Nhà đối diện mang số ${show() + 1}. Bạn đoán thế nào?` : `The house opposite has the number ${show() + 1}. What do you bet?`;
  }
  // No stamp of the album ever goes into the number opposite. Whether that number splits is another question.
  function guess(yes) {
    const n = show() + 1, f = split(n), s = f.length > 1, key = list().join(), fresh = s && inn.has(2) && !found.includes(key) && found.length < 3;
    open = true; if (fresh) found = [...found, key];
    draw();
    const start = yes === s ? (vi ? 'Bạn đoán đúng. ' : 'You win the bet. ') : (vi ? 'Lần này bạn thua. ' : 'You lose this bet. ');
    const what = s ? `${n} = ${f.join(' · ')}. ` : (vi ? `${n} không tách ra, và chính nó là con tem mới. ` : `${n} does not split, and it is a new stamp itself. `);
    const end = found.length === 3 && fresh ? (vi ? 'Bạn đã có ba cuốn. Lần nào cũng có tem mới, và không con nào nằm sẵn trong album.' : 'You have your three. There was a new stamp each time, and none of them was in the album before.') : s && !inn.has(2) ? (vi ? 'Album không có con 2 thì con 2 lần nào cũng hiện ra ở đối diện, nên cuốn này không tính.' : 'Without the 2 in the album, the 2 always turns up opposite, so this one does not count.') : (vi ? 'Không con nào ở đối diện nằm trong album.' : 'None of the stamps opposite is in the album.');
    say.textContent = start + what + end;
  }
  box.append(task, pick, svg, bet, say);
  draw(); say.textContent = vi ? 'Hãy chọn tem cho album, rồi đoán.' : 'Choose the stamps of the album, and then bet.';
});
