Tales.start('flag-rope', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', FILL = ['#c2410c', '#1d4ed8', '#e3b21c', '#ffffff', '#2b2a2e', '#4d7c5a'];
  const NAME = vi ? ['đỏ', 'xanh', 'vàng', 'trắng', 'đen', 'sọc'] : ['red', 'blue', 'yellow', 'white', 'black', 'striped'];
  const CALLS = [21, 47, 120, 73, 8, 100, 34, 62];        // the boats that call, one after the other
  const list = [];
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) for (let c = 0; c < 6; c++) if (a !== b && a !== c && b !== c) list.push([a, b, c]);
  let turn = 0, rope = [], done = false;
  const svg = el('svg', { viewBox: '0 0 418 336', role: 'group', 'aria-label': vi ? 'Cột cờ, chiếc thuyền đang gọi và ngăn kéo có sáu lá cờ' : 'The mast, the boat that calls and the drawer with six flags' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const cloth = (x, y, w, h, k) => {
    const g = el('g', {}, el('rect', { x, y, width: w, height: h, fill: FILL[k], stroke: '#3b3a36', 'stroke-width': 1.5 }));
    if (k === 5) g.append(el('rect', { x: x + .8, y: y + h * .3, width: w - 1.6, height: h * .4, fill: '#6fa8dc' }), el('rect', { x: x + w * .42, y: y + h * .2, width: w * .16, height: h * .6, fill: '#8a5a2b' }));
    return g;
  };
  svg.append(el('rect', { width: 418, height: 250, fill: '#e6f1f5' }), el('rect', { y: 196, width: 418, height: 54, fill: '#a9cfdd' }),
    el('path', { d: 'M40 8 V214 M40 16 H72', stroke: '#7a5a3a', 'stroke-width': 7, fill: 'none' }), el('path', { d: 'M70 16 V186', stroke: '#8a6a3c', 'stroke-width': 3 }),
    el('path', { d: 'M232 196 H384 L362 230 H254 Z', fill: '#4d7c5a', stroke: '#3b3a36', 'stroke-width': 2 }), el('path', { d: 'M308 196 V44', stroke: '#3b3a36', 'stroke-width': 4 }), el('path', { d: 'M302 72 V188 H246 Z', fill: '#fff', stroke: '#3b3a36', 'stroke-width': 1.6 }),
    el('rect', { x: 2, y: 256, width: 414, height: 76, rx: 6, fill: '#c79a63', stroke: '#6d4f30', 'stroke-width': 2 }), el('rect', { x: 9, y: 263, width: 400, height: 62, rx: 3, fill: '#f4e8d0' }));
  const number = el('text', { x: 308, y: 222, 'text-anchor': 'middle', 'font-size': 28, fill: '#fff' }), up = el('g', {}), mast = el('g', {});
  svg.append(number, up, mast);
  const press = (g, f) => { g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
  const drawer = NAME.map((n, k) => {
    const x = 15 + 65.6 * k, body = cloth(x, 271, 60, 46, k), gap = el('rect', { x, y: 271, width: 60, height: 46, fill: '#f4e8d0', stroke: '#a5835a', 'stroke-width': 2, 'stroke-dasharray': '6 6' });
    const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer' }, gap, body); press(g, () => take(k)); svg.append(g); return { g, body };
  });
  const words = a => a.map(k => NAME[k]).join(', '), boat = a => list.findIndex(s => s.every((k, i) => k === a[i])) + 1;
  function draw() {
    number.textContent = CALLS[turn % CALLS.length]; up.replaceChildren(); mast.replaceChildren();
    for (let i = 0; i < 3; i++) {
      const y = 24 + 52 * i;
      up.append(i < rope.length ? cloth(71, y, 76, 46, rope[i]) : el('rect', { x: 74, y, width: 72, height: 44, fill: 'none', stroke: '#9aa7ab', 'stroke-width': 2, 'stroke-dasharray': '6 6' }));
    }
    if (done) rope.forEach((k, i) => mast.append(cloth(310, 48 + 26 * i, 36, 23, k)));
    drawer.forEach(({ g, body }, k) => { const out = rope.includes(k); body.style.display = out ? 'none' : ''; g.setAttribute('aria-label', vi ? `Cờ ${NAME[k]}${out ? ', đang treo trên dây' : ''}` : `The ${NAME[k]} flag${out ? ', it is on the rope' : ''}`); });
    more.style.display = done ? '' : 'none'; down.style.display = clear.style.display = done ? 'none' : '';
  }
  function call() {
    const n = CALLS[turn % CALLS.length];
    return vi ? `Thuyền số ${n} đang gọi. Hãy treo ba lá cờ của nó, bắt đầu từ lá trên cùng.` : `Boat ${n} is calling. Hoist its three flags, and begin with the one at the top.`;
  }
  function take(k) {
    if (done) { say.textContent = vi ? 'Tín hiệu này đúng rồi. Hãy gọi thuyền tiếp theo.' : 'This signal is right. Call the next boat.'; return; }
    if (rope.includes(k)) { say.textContent = vi ? `Trong ngăn kéo không còn cờ ${NAME[k]}. Nó đang treo trên dây.` : `There is no ${NAME[k]} flag in the drawer. It hangs on the rope.`; return; }
    if (rope.length === 3) { say.textContent = vi ? 'Trên dây đã đủ ba lá. Hãy hạ bớt xuống trước.' : 'Three flags are on the rope. Take some of them down first.'; return; }
    rope.push(k); const want = CALLS[turn % CALLS.length], left = 6 - rope.length;
    if (rope.length < 3) {
      say.textContent = vi ? `Trên dây: ${words(rope)}. Trong ngăn kéo còn ${left} lá.` : `On the rope: ${words(rope)}. There are ${left} flags left in the drawer.`;
    } else {
      const got = boat(rope), first = 20 * rope[0];
      if (got === want) {
        done = true;
        say.textContent = turn === 0 ? (vi ? `Đã nhận! Đúng là thuyền ${want}. Hai mươi thuyền đầu đều có cờ đỏ trên cùng, và thuyền 21 mở đầu nhóm cờ xanh.` : `Received! That is boat ${want}. The first twenty boats all have red at the top, and boat 21 is the first one with blue.`)
          : (vi ? `Đã nhận! Thuyền ${want}: ${words(rope)}. Lá trên cùng cho biết thuyền nằm trong khoảng ${first + 1} đến ${first + 20}. Lá giữa chia khoảng ấy thành năm nhóm, mỗi nhóm bốn thuyền.` : `Received! Boat ${want} has ${words(rope)}. The top flag says that it is one of the boats ${first + 1} to ${first + 20}. The middle flag cuts these into five groups of four.`);
      } else {
        const far = Math.abs(got - want);
        say.textContent = (vi ? `Đó là thuyền ${got}. Bạn ${got > want ? 'đi quá' : 'còn thiếu'} ${far}. ` : `That is boat ${got}. You are ${far} too ${got > want ? 'high' : 'low'}. `)
          + (far >= 20 ? (vi ? 'Có bao nhiêu thuyền cùng một lá trên cùng?' : 'How many boats have the same flag at the top?') : far >= 4 ? (vi ? 'Có bao nhiêu thuyền cùng hai lá trên?' : 'How many boats have the same two flags at the top?') : (vi ? 'Chỉ cần đổi rất ít.' : 'Only a little must change.'));
      }
    }
    draw();
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const down = button(vi ? 'Hạ lá dưới cùng' : 'Take down the lowest flag', () => { rope.pop(); draw(); say.textContent = rope.length ? (vi ? `Trên dây: ${words(rope)}.` : `On the rope: ${words(rope)}.`) : call(); });
  const clear = button(vi ? 'Hạ hết' : 'Take them all down', () => { rope = []; draw(); say.textContent = call(); });
  const next = () => { turn += 1; rope = []; done = false; draw(); say.textContent = call(); };
  const more = button(vi ? 'Thuyền tiếp theo' : 'Next boat', next);
  const reset = () => { turn = 0; rope = []; done = false; draw(); say.textContent = call(); };
  box.append(svg, say, el('div', { class: 'row' }, down, clear, more, button(vi ? 'Làm lại từ đầu' : 'Start again', reset)));
  reset();
});
