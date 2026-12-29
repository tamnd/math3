Tales.start('hat-boxes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36';
  // A choice is a number: 1 for the top hat, 2 for the straw hat, 4 for the nightcap, 8 for the green hat.
  let pick = 0, done = [], stage = 0;
  const names = vi ? ['Mũ chóp cao', 'Mũ rơm', 'Mũ ngủ'] : ['Top hat', 'Straw hat', 'Nightcap'];
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Ba chiếc mũ và cái kệ đặt những chiếc hộp đã xếp' : 'Three hats, and the shelf with the packed boxes' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), tools = el('div', { class: 'row' });
  const btn = (name, f, more = {}) => el('button', { type: 'button', onclick: f, ...more }, name);
  const P = (d, fill, more = {}) => el('path', { d, fill, stroke: INK, 'stroke-width': 1.4, 'stroke-linejoin': 'round', ...more });
  const HATS = [
    () => [P('M-12 0 L-10 -26 H12 L13 0 Z', '#3a3532'), P('M-12 -5 H13', 'none', { stroke: '#fbf6ea', 'stroke-width': 3 }), P('M-21 0 H22', 'none', { 'stroke-width': 4.4 })],
    () => [P('M-13 -1 C-14 -19 14 -19 14 -1 Z', '#e6c568'), P('M-13 -5 Q0 -1 14 -5', 'none', { stroke: '#c2410c', 'stroke-width': 4.6 }), el('ellipse', { cx: 0, cy: 1, rx: 24, ry: 4.6, fill: '#e6c568', stroke: INK, 'stroke-width': 1.3 })],
    () => [P('M-14 0 C-13 -22 0 -34 18 -26 C26 -22 28 -14 27 -7 C22 -13 17 -14 13 0 Z', '#8fb3cf'), el('rect', { x: -16, y: -4, width: 31, height: 7, rx: 3.5, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.2 }), el('circle', { cx: 27, cy: -2, r: 5, fill: '#c9932c', stroke: INK, 'stroke-width': 1.2 })],
    () => [P('M-10 0 C-11 -18 11 -18 11 0 Z', '#2f7d4f'), P('M-17 1 H18', 'none', { stroke: INK, 'stroke-width': 5 }), P('M-16 1 H17', 'none', { stroke: '#2f7d4f', 'stroke-width': 2.4 })]
  ];
  const H = (i, x, y, s) => el('g', { transform: `translate(${x} ${y}) scale(${s})` }, ...HATS[i]());
  function packed(c, x, y, w, h) {   // an open box, (x, y) is its left lower corner
    const on = [0, 1, 2, 3].filter(i => c >> i & 1), kids = [P(`M${x} ${y} L${x + 7} ${y - h} H${x + w - 7} L${x + w} ${y} Z`, '#8f6b3c')];
    on.forEach((i, k) => kids.push(stage ? H(i, x + w * (k % 2 ? .7 : .3), y - 8 - (k > 1 ? 21 : 0), .5) : H(i, x + w * [[.5], [.29, .69], [.2, .5, .78]][on.length - 1][k], y - 9, on.length > 2 ? .62 : .78)));
    kids.push(el('rect', { x, y: y - 6, width: w, height: 10, fill: '#c99f66', stroke: INK, 'stroke-width': 1.4 }));
    return kids;
  }
  function draw() {
    const kids = [el('rect', { width: 420, height: 236, fill: '#dfe3cf' })], many = stage ? 16 : 8, row = many / 2, step = 404 / row, w = step - (stage ? 5 : 9), h = stage ? 48 : 42;
    for (const y of [150, 220]) kids.push(el('rect', { x: 6, y: y + 4, width: 408, height: 6, fill: '#8a5a33', stroke: INK }));
    for (let k = 0; k < many; k++) {
      const x = 10 + k % row * step, y = k < row ? 150 : 220;
      if (k < done.length) kids.push(...packed(done[k], x, y, w, h));
      else kids.push(el('rect', { x: x + 2, y: y - h, width: w - 4, height: h + 2, fill: 'none', stroke: INK, 'stroke-width': 1.3, 'stroke-dasharray': '4 4', opacity: .6 }));
    }
    if (stage) kids.push(H(3, 210, 70, 1.7));
    else [0, 1, 2].forEach(i => {
      const x = 80 + i * 126, on = pick >> i & 1, g = el('g', {}, el('rect', { x: x - 48, y: 12, width: 100, height: 74, rx: 8, fill: on ? '#fbe6a2' : '#eef0e2', stroke: on ? '#c2410c' : INK, 'stroke-width': on ? 3 : 1.2 }), H(i, x - (i === 2 ? 6 : 0), 68, 1.5));
      g.style.cursor = 'pointer'; g.addEventListener('click', () => toggle(i)); kids.push(g);
    });
    svg.replaceChildren(...kids);
    const again = btn(vi ? 'Làm lại' : 'Again', start);
    if (stage === 2) tools.replaceChildren(again);
    else if (stage === 1) tools.replaceChildren(btn(vi ? 'Mỗi hộp thêm một lần nữa, có mũ mới' : 'Each box once more, with the new hat', double), again);
    else if (done.length === 8) tools.replaceChildren(btn(vi ? 'Chiếc mũ xanh lục đến' : 'The green hat comes', green), again);
    else tools.replaceChildren(...names.map((n, i) => btn(n, () => toggle(i), { 'aria-pressed': pick >> i & 1 ? 'true' : 'false' })), btn(vi ? 'Xếp vào hộp' : 'Pack', pack), again);
  }
  const what = c => { const l = [0, 1, 2].filter(i => c >> i & 1).map(i => names[i].toLowerCase()); return l.length ? l.join(vi ? ' và ' : ' and ') : vi ? 'không có mũ nào' : 'no hat at all'; };
  function toggle(i) { if (stage || done.length === 8) return; pick ^= 1 << i; draw(); say.textContent = (vi ? 'Trong hộp sẽ là: ' : 'Into the box: ') + what(pick) + '.'; }
  function pack() {
    const old = done.indexOf(pick);
    if (old >= 0) { say.textContent = vi ? `Hộp này đã có rồi, ở chỗ thứ ${old + 1}: ${what(pick)}. Hộp không nhớ thứ tự.` : `You have that box already, in place ${old + 1}: ${what(pick)}. A box does not know the order.`; return; }
    const c = pick; done.push(c); pick = 0;
    if (done.length === 8) { done.sort((a, b) => a - b); draw(); say.textContent = vi ? 'Đủ tám hộp. Hàng trên không có mũ ngủ, hàng dưới có. Hộp nào ở hàng trên cũng có bạn nằm ngay dưới nó.' : 'All eight are there. The upper row is without the nightcap, the lower row is with it. Each box above has its partner right below.'; return; }
    draw();
    const n = done.length;
    if (n === 7 && !done.includes(0)) say.textContent = vi ? 'Bảy hộp, và vẫn còn thiếu một. Chủ nhật thì người thợ mũ đội gì?' : 'Seven boxes, and one is still missing. What does the hat maker wear on Sundays?';
    else say.textContent = c ? (vi ? `Đã xếp: ${what(c)}. Còn ${8 - n} chỗ trống.` : `Packed: ${what(c)}. ${8 - n} ${n === 7 ? 'place is' : 'places are'} still free.`) : (vi ? `Một hộp không có mũ nào. Nó cũng là một cách chọn. Còn ${8 - n} chỗ trống.` : `A box with no hat in it. That is a choice too. ${8 - n} ${n === 7 ? 'place is' : 'places are'} still free.`);
  }
  function green() { stage = 1; draw(); say.textContent = vi ? 'Bây giờ có mười sáu chỗ, và tám chỗ đã đầy: đó là những cách chọn không có mũ xanh lục. Tám hộp còn thiếu là những hộp nào?' : 'Now there are sixteen places, and eight of them are full: those are the choices without the green hat. Which eight are missing?'; }
  function double() { done = done.concat(done.map(c => c + 8)); stage = 2; draw(); say.textContent = vi ? 'Mười sáu. Mỗi chiếc mũ mới làm số hộp tăng gấp đôi: 1, 2, 4, 8, 16. Với mười chiếc mũ thì là 1.024 hộp.' : 'Sixteen. Each new hat doubles the number of boxes: 1, 2, 4, 8, 16. With ten hats it would be 1,024.'; }
  function start() { pick = 0; done = []; stage = 0; draw(); say.textContent = vi ? 'Chạm vào những chiếc mũ sẽ nằm chung một hộp, rồi bấm "Xếp vào hộp". Kệ có tám chỗ.' : 'Tap the hats that go into one box, then press "Pack". The shelf has eight places.'; }
  box.append(svg, say, tools);
  start();
});
