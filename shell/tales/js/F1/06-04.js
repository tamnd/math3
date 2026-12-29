Tales.start('all-cuts', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', L = 'ABCD', C = ['#f0cf8a', '#bcd3dd', '#e2b19f', '#c0d4b0'], P = [[76, 82], [148, 82], [76, 154], [148, 154]];
  // Every cake as four digits: figure A is on plate 0, and each new piece gets the next number. Sorted by the sizes of the pieces.
  const cakes = ['0000', '0001', '0010', '0100', '0111', '0011', '0101', '0110', '0012', '0102', '0120', '0112', '0121', '0122', '0123'];
  let on = [0, 0, 0, 0], kept = [], shown = null;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Cái bánh có bốn người A, B, C, D và mười lăm ô trống' : 'A cake with four figures A, B, C, D and fifteen boxes' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), who = el('div', { class: 'row' }), tools = el('div', { class: 'row' });
  const btn = (t, f, p) => el('button', { type: 'button', onclick: f, 'aria-pressed': p ? 'true' : 'false' }, t);
  const plain = a => { const seen = []; return a.map(c => { if (!seen.includes(c)) seen.push(c); return seen.indexOf(c); }).join(''); };
  const words = k => [...new Set(k)].map(c => [...L].filter((_, i) => k[i] === c).join(' ')).join(' | ');
  const sizes = k => [...new Set(k)].map(c => [...k].filter(d => d === c).length).sort((a, b) => b - a).join(' + ');
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#cfc6b4' }), el('circle', { cx: 112, cy: 118, r: 92, fill: '#fbf3ea', stroke: INK, 'stroke-width': 2 })];
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (on[i] === on[j]) kids.push(el('path', { d: `M${P[i]} L${P[j]}`, stroke: C[on[i]], 'stroke-width': 26, 'stroke-linecap': 'round' }));
    P.forEach(([x, y], i) => kids.push(el('g', { style: 'cursor:pointer', onclick: () => move(i) }, el('circle', { cx: x, cy: y, r: 25, fill: C[on[i]], stroke: INK, 'stroke-width': 2 }), el('text', { x, y: y + 9, 'font-size': 25, 'text-anchor': 'middle', fill: INK }, L[i]))));
    cakes.forEach((k, n) => {
      const x = 246 + n % 5 * 37, y = 62 + Math.floor(n / 5) * 56, have = kept.includes(k);
      kids.push(el('rect', { x: x - 15, y: y - 20, width: 30, height: 40, rx: 4, fill: '#fffdf4', 'fill-opacity': have ? 1 : .4, stroke: INK, 'stroke-width': shown === k ? 3.5 : 1.4 }));
      if (have) [[-7, -8], [7, -8], [-7, 8], [7, 8]].forEach(([a, b], i) => kids.push(el('circle', { cx: x + a, cy: y + b, r: 5.4, fill: C[+k[i]], stroke: INK, 'stroke-width': 1 })));
    });
    svg.replaceChildren(...kids);
    task.textContent = vi ? `Đã giữ ${kept.length}/15 cái. Bây giờ: ${words(plain(on))}` : `Kept: ${kept.length} of 15. Now: ${words(plain(on))}`;
    who.replaceChildren(el('span', {}, vi ? 'Chuyển:' : 'Move:'), ...[...L].map((c, i) => btn(c, () => move(i))), btn(vi ? 'Giữ cái bánh này' : 'Keep this cake', keep));
    tools.replaceChildren(btn(vi ? 'Còn thiếu loại nào?' : 'What is missing?', hint), btn(vi ? 'Cắt thêm một miếng không có ai' : 'Cut a piece with nobody on it', nobody), btn(vi ? 'Làm lại' : 'Again', begin));
  }
  function move(i) { on[i] = (on[i] + 1) % 4; shown = null; draw(); const k = plain(on), n = new Set(k).size; say.textContent = vi ? `${L[i]} sang đĩa khác. Bánh có ${n} miếng: ${words(k)}.` : `${L[i]} moves to another plate. ${n === 1 ? 'One piece' : `${n} pieces`}: ${words(k)}.`; }
  function keep() {
    const k = plain(on); shown = k;
    if (kept.includes(k)) { draw(); say.textContent = vi ? `Cái bánh ${words(k)} thì có rồi, màu khác cũng vậy thôi. Xem ô viền đậm.` : `You have the cake ${words(k)} already, in these colours or in others. Look at the box with the thick line.`; return; }
    kept.push(k); draw();
    if (kept.length === 15) { say.textContent = vi ? 'Đủ mười lăm cái: 1 + 4 + 3 + 6 + 1. Có năm người thì sẽ là 52.' : 'All fifteen: 1 + 4 + 3 + 6 + 1. With five figures there would be 52.'; return; }
    say.textContent = vi ? `Giữ cái bánh ${words(k)}. Còn ${15 - kept.length} cái nữa.` : `The cake ${words(k)} is kept. ${15 - kept.length} to go.`;
  }
  function hint() {
    const all = {}, have = {}; cakes.forEach(k => { const s = sizes(k); all[s] = (all[s] || 0) + 1; if (kept.includes(k)) have[s] = (have[s] || 0) + 1; });
    const miss = Object.keys(all).filter(s => (have[s] || 0) < all[s]).map(s => `${s} (${have[s] || 0}/${all[s]})`);
    if (!miss.length) { say.textContent = vi ? 'Không thiếu cái nào.' : 'Nothing is missing.'; return; }
    say.textContent = vi ? `Còn thiếu, tính theo số người trên mỗi miếng: ${miss.join(', ')}.${kept.includes('0000') ? '' : ' Có cái bánh chẳng cần đến dao.'}` : `Missing, by the number of figures on each piece: ${miss.join(', ')}.${kept.includes('0000') ? '' : ' For one of the cakes you need no knife.'}`;
  }
  // The impossible job: an empty piece may be cut, but it does not make a new cake.
  function nobody() { say.textContent = vi ? 'Euclid ăn mất miếng ấy rồi. Miếng không có ai thì không tính, không thì mỗi cái bánh lại thành bao nhiêu cái cũng được.' : 'Euclid has eaten it. A piece with nobody on it does not count. Otherwise each cake could be turned into as many cakes as you like.'; }
  function begin() { on = [0, 0, 0, 0]; kept = []; shown = null; draw(); say.textContent = vi ? 'Cả bốn người nằm trên một miếng. Chạm vào một người để chuyển đi.' : 'All four figures lie on one piece. Tap one of them to move it.'; }
  box.append(task, svg, who, say, tools);
  begin();
});
