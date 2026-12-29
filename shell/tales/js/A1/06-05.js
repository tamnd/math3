Tales.start('long-way', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 292, K = 22, X = 54, Y = 182, INK = '#3b3a36', GOLD = '#b98b3a', HIS = '#4a637d', HERS = '#a5485a', SEEN = '#4d7c5a';
  const n0 = x => num(x, Number.isInteger(x) ? 0 : 1), tup = v => v.map(n0).join(vi ? '; ' : ', '), use = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1]);
  const A = [[2, 1], [1, 2]], who = [
    { name: 'Kora', d: [[1, 1], [1, -1]], b: [[.5, .5], [.5, -.5]], pins: [[2, 1], [1, 2], [2, -1]] },
    { name: 'William', d: [[1, 1], [0, 1]], b: [[1, -1], [0, 1]], pins: [[1, 1], [2, 1], [-1, 2]] }];
  const cards = { d: vi ? 'Từ điển: sang lời Kester' : 'Dictionary: into Kester’s words', k: vi ? 'Tấm biển của Kester' : 'Kester’s plate', b: vi ? 'Từ điển: trở về lời mình' : 'Dictionary: back into their words' };
  const brief = vi ? { d: 'từ điển, đi', k: 'tấm biển', b: 'từ điển, về' } : { d: 'dictionary, there', k: 'the plate', b: 'dictionary, back' };
  let w = 0, row = [], pin = 0, done = [false, false], ran = false;
  const m = c => c === 'd' ? who[w].d : c === 'b' ? who[w].b : A;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Tấm vải với cái kim trước và sau cánh cổng, và hàng thẻ' : 'The cloth with the pin before and after the gate, and the row of cards' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const people = who.map((q, i) => el('button', { type: 'button', onclick: () => { w = i; row = []; pin = 0; ran = false; hello(); draw(); } }, q.name));
  const add = Object.keys(cards).map(c => el('button', { type: 'button', onclick: () => { if (row.length === 3) { say.textContent = vi ? 'Trong hàng chỉ có chỗ cho ba tấm thẻ. Hãy lấy một tấm ra trước.' : 'There is room for only three cards in the row. Take one away first.'; return; } row.push(c); ran = false; draw(); step(); } }, cards[c]));
  const less = el('button', { type: 'button', onclick: () => { row.pop(); ran = false; draw(); step(); } }, vi ? 'Bỏ tấm cuối' : 'Take away the last card');
  const test = el('button', { type: 'button', onclick: () => judge() }, vi ? 'Thử với cả ba cái kim' : 'Test with three pins');
  const other = el('button', { type: 'button', onclick: () => { pin = (pin + 1) % 3; draw(); step(); } }, vi ? 'Cái kim khác' : 'Another pin');
  const want = p => use(who[w].b, use(A, use(who[w].d, p))), path = p => row.reduce((a, c) => [...a, use(m(c), a[a.length - 1])], [p]);
  function hello() {
    const [p, q] = [who[w].d.map(r => r[0]), who[w].d.map(r => r[1])];
    say.textContent = vi ? `${who[w].name} đếm bằng hai mũi tên đỏ. Theo lời Kester thì đó là (${tup(p)}) và (${tup(q)}). Hãy xếp các tấm thẻ thành một hàng.` : `${who[w].name} counts with the two red arrows. In Kester’s words they are (${tup(p)}) and (${tup(q)}). Lay the cards in a row.`;
  }
  function step() {
    const p = who[w].pins[pin], r = path(p);
    say.textContent = (vi ? `${who[w].name} nói ${tup(p)}. ` : `${who[w].name} says ${tup(p)}. `) + (row.length ? row.map((c, i) => `${brief[c]} → ${tup(r[i + 1])}`).join(' · ') + '. ' : '') + (vi ? `Phải ra ${tup(want(p))}.` : `The answer must be ${tup(want(p))}.`);
  }
  function judge() {
    if (!row.length) { say.textContent = vi ? 'Trong hàng chưa có thẻ nào.' : 'There is no card in the row yet.'; return; }
    ran = true; const bad = who[w].pins.findIndex(p => path(p).pop().join() !== want(p).join());
    if (bad >= 0) {
      pin = bad; draw(); const p = who[w].pins[bad], r = path(p).pop(), z = want(p), his = use(who[w].d, z);
      let why = '';
      if (r.join() === his.join()) why = vi ? ' Đó là đúng chỗ, nhưng nói bằng lời của Kester. Còn phải đi về.' : ' That is the right place, but in Kester’s words. You still have to go back.';
      else if (row[0] === 'k') why = vi ? ' Tấm biển của Kester nhận những con số chưa ai dịch cho nó.' : ' Kester’s plate was given numbers that nobody had translated for it.';
      else if (row[0] === 'b') why = vi ? ' Ngay từ đầu bạn đã dịch ngược: tấm thẻ đầu tiên chờ lời Kester mà lại nhận lời của người khác.' : ' You translated the wrong way at the start: the first card waits for Kester’s words, and it was given other ones.';
      else if (!row.includes('k')) why = vi ? ' Tấm vải chưa đi qua cổng.' : ' The cloth has not been through the gate yet.';
      say.textContent = (vi ? `Chưa được. ${who[w].name} nói ${tup(p)}, bạn trả lời ${tup(r)}, mà phải là ${tup(z)}.` : `Not yet. ${who[w].name} says ${tup(p)}. You answer ${tup(r)}, and it must be ${tup(z)}.`) + why;
      return;
    }
    done[w] = true; draw(); const luck = row.join('') === 'bkd';
    say.textContent = (vi ? 'Đúng với cả ba cái kim. ' : 'Right for all three pins. ') + (luck ? (vi ? 'Lạ chưa: bạn đã dùng hai tấm từ điển đổi chỗ cho nhau. Với Kora thì vẫn đúng, vì chiều đi chỉ gấp đôi chiều về. Hãy thử hàng thẻ này với William.' : 'And yet you have changed over the two dictionaries. With Kora this is right by luck, because the way there is only the way back times two. Try the same row with William.') : done.every(Boolean) ? (vi ? 'Hai người, hai quyển từ điển, và ở giữa vẫn là tấm biển của Kester, không đổi một số nào.' : 'Two people, two dictionaries, and Kester’s plate stands in the middle both times, with nothing changed.') : (vi ? `Sang, qua cổng, rồi về. Giờ đến ${who[1 - w].name}.` : `There, through the gate, and back. Now take ${who[1 - w].name}.`));
  }
  function draw() {
    const q = who[w], p = q.pins[pin], r = path(p), at = v => [X + K * v[0], Y - K * v[1]], kids = [el('rect', { width: W, height: H, fill: '#fffdf7' }), el('rect', { x: X - 2 * K, y: Y - 7.6 * K, width: 11 * K, height: 12 * K, fill: '#e8eef5' })];
    for (let i = -2; i <= 9; i++) kids.push(el('line', { x1: X + K * i, x2: X + K * i, y1: Y - 7.6 * K, y2: Y + 4.4 * K, stroke: i ? '#c5d0dc' : '#8f9cab' }));
    for (let j = -4; j <= 7; j++) kids.push(el('line', { x1: X - 2 * K, x2: X + 9 * K, y1: Y - K * j, y2: Y - K * j, stroke: j ? '#c5d0dc' : '#8f9cab' }));
    const a = at(use(q.d, p)), z = at(use(A, use(q.d, p))), e1 = at(use(q.d, [1, 0])), e2 = at(use(q.d, [0, 1]));
    kids.push(el('line', { x1: a[0], y1: a[1], x2: z[0], y2: z[1], stroke: '#8d877a', 'stroke-dasharray': '5 5' }), Tales.arrow(X, Y, e1[0], e1[1], HERS, 3), Tales.arrow(X, Y, e2[0], e2[1], HERS, 3), el('circle', { cx: X, cy: Y, r: 4, fill: GOLD, stroke: INK }));
    kids.push(el('circle', { cx: a[0], cy: a[1], r: 6, fill: '#1d4ed8', stroke: '#fff' }), el('circle', { cx: z[0], cy: z[1], r: 6, fill: SEEN, stroke: '#fff' }));
    if (ran) { const v = at(use(q.d, r[r.length - 1])); if (v[0] > 12 && v[0] < 250 && v[1] > 16 && v[1] < 278) kids.push(el('circle', { cx: v[0], cy: v[1], r: 11, fill: 'none', stroke: HERS, 'stroke-width': 2.6 })); }
    kids.push(el('circle', { cx: 278, cy: 26, r: 6, fill: '#1d4ed8' }), el('text', { x: 292, y: 31, 'font-size': 14, fill: INK }, `${q.name}: ${tup(p)}`));
    for (let i = 0; i < 3; i++) {
      const y = 46 + 62 * i, c = row[i];
      kids.push(el('rect', { x: 268, y, width: 182, height: 32, rx: 7, fill: c ? '#e7cf97' : '#fff', stroke: GOLD, 'stroke-width': 2, 'stroke-dasharray': c ? 'none' : '5 4' }));
      if (c) kids.push(el('text', { x: 359, y: y + 21, 'font-size': 14, 'text-anchor': 'middle', fill: INK }, brief[c]), el('text', { x: 359, y: y + 51, 'font-size': 16, 'text-anchor': 'middle', fill: INK }, tup(r[i + 1])));
    }
    kids.push(el('circle', { cx: 278, cy: 254, r: 6, fill: SEEN }), el('text', { x: 292, y: 259, 'font-size': 14, fill: INK }, (vi ? 'Phải ra: ' : 'It must be: ') + tup(want(p))));
    svg.replaceChildren(...kids); people.forEach((b, i) => { b.setAttribute('aria-pressed', i === w); b.textContent = who[i].name + (done[i] ? ' ✓' : ''); });
  }
  box.append(svg, say, el('div', { class: 'row' }, ...people, other), el('div', { class: 'row' }, ...add), el('div', { class: 'row' }, less, test)); draw(); hello();
});
