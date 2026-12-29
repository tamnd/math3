Tales.start('cards', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', W = 420, H = 280, S = 30, OX = 135, OY = 190;
  const keys = [{ name: 'Thomas', v: [2, 1], c: '#1d4ed8' }, { name: 'William', v: [-1, 0], c: '#4d7c5a' }, { name: vi ? 'Chìa dự phòng' : 'The spare', v: [1, 1], c: '#c2410c' }];
  const doors = [{ name: vi ? 'Cửa nhà Clara' : 'Clara\'s door', mark: [1, 1] }, { name: vi ? 'Cổng vườn' : 'The garden gate', mark: [3, 1] }, { name: vi ? 'Hầm than' : 'The coal cellar', mark: [1, 0] }, { name: vi ? 'Chuồng gà' : 'The hen house', mark: [0, 3] }];
  let d = 0, spare = true, n = [0, 0, 0], cards = [];
  const minus = s => String(s).replace(/-/g, '−'), list = v => minus(`(${v.join(', ')})`), shown = c => list(spare ? c : c.slice(0, 2));
  const place = c => [0, 1].map(i => c.reduce((s, q, k) => s + q * keys[k].v[i], 0));
  const X = p => OX + S * p[0], Y = p => OY - S * p[1];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Giấy kẻ ô với đường đi của tấm thẻ và dấu đỏ của cánh cửa' : 'Squared paper with the way of the card and the red mark of the door' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div'), pile = el('ol');
  const picks = doors.map((q, i) => el('button', { type: 'button', onclick: () => { d = i; reset(); } }, q.name));
  const hide = el('button', { type: 'button', onclick: () => { spare = !spare; reset(); } });
  const tryit = el('button', { type: 'button', onclick: () => test() }, vi ? 'Thử tấm thẻ này' : 'Try this card');
  const none = el('button', { type: 'button', onclick: () => refuse() }, vi ? 'Không còn thẻ nào khác' : 'There is no other card');
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#efe6d2' })];
    for (let i = -4; i <= 9; i++) kids.push(el('line', { x1: X([i, 0]), x2: X([i, 0]), y1: 8, y2: 272, stroke: i ? '#d8d2c2' : '#a59c88', 'stroke-width': 1.4 }));
    for (let i = -2; i <= 6; i++) kids.push(el('line', { x1: 8, x2: 412, y1: Y([0, i]), y2: Y([0, i]), stroke: i ? '#d8d2c2' : '#a59c88', 'stroke-width': 1.4 }));
    const m = doors[d].mark; for (const s of [1, -1]) kids.push(el('line', { x1: X(m) - 9, x2: X(m) + 9, y1: Y(m) - 9 * s, y2: Y(m) + 9 * s, stroke: '#c2410c', 'stroke-width': 5, 'stroke-linecap': 'round' }));
    let p = [0, 0];
    n.forEach((q, k) => { for (let i = 0; i < Math.abs(q); i++) { const r = p.map((c, j) => c + Math.sign(q) * keys[k].v[j]); kids.push(arrow(X(p), Y(p), X(r), Y(r), keys[k].c, 3.5)); p = r; } });
    kids.push(el('circle', { cx: X(p), cy: Y(p), r: 7, fill: '#d3a63c', stroke: '#3b3a36', 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
    [...rows.querySelectorAll('output')].forEach((o, k) => { o.textContent = minus(n[k]); });
  }
  function reset() {
    n = [0, 0, 0]; cards = []; pile.replaceChildren(); picks.forEach((b, i) => b.setAttribute('aria-pressed', i === d));
    hide.textContent = spare ? (vi ? 'Cất chìa dự phòng đi' : 'Put the spare away') : (vi ? 'Lấy lại chìa dự phòng' : 'Take the spare out again');
    rows.replaceChildren(...keys.slice(0, spare ? 3 : 2).map((k, i) => {
      const label = el('span', {}, `${k.name} ${list(k.v)}`); label.style.minWidth = '11em'; label.style.color = k.c;
      const b = (s, t, a) => el('button', { type: 'button', 'aria-label': `${k.name}: ${a}`, onclick: () => { const q = n[i] + s; if (Math.abs(q) > 9) return; n[i] = q; draw(); say.textContent = state(); } }, t);
      return el('div', { class: 'row' }, label, b(-1, '−', vi ? 'bớt một vòng' : 'one turn less'), el('output', {}, '0'), b(1, '+', vi ? 'thêm một vòng' : 'one turn more'));
    }));
    draw(); say.textContent = (vi ? `Cánh cửa muốn ${list(doors[d].mark)}. ` : `The door wants ${list(doors[d].mark)}. `) + state();
  }
  const state = () => vi ? `Tấm thẻ này đưa chốt đến ${list(place(n))}.` : `This card brings the bolts to ${list(place(n))}.`;
  function test() {
    const p = place(n), m = doors[d].mark;
    if (p[0] !== m[0] || p[1] !== m[1]) { say.textContent = vi ? `Cửa không mở. Chốt đứng ở ${list(p)}, còn dấu ở ${list(m)}.` : `The door stays shut. The bolts stand at ${list(p)}, and the mark is ${list(m)}.`; return; }
    if (cards.some(c => c.every((q, i) => q === n[i]))) { say.textContent = vi ? 'Cửa mở, nhưng tấm thẻ này bạn đã có rồi.' : 'It opens, but you have this card already.'; return; }
    cards.push([...n]); const c = n.map((q, i) => q - cards[0][i]), t = c[0];
    const li = el('li', {}, shown(n) + (cards.length > 1 ? (vi ? `, khác tấm đầu ${list(c)}, tức là ${minus(t)} lần (1, 1, −1)` : `, and the first card plus ${list(c)}, which is ${minus(t)} times (1, 1, −1)`) : '')); pile.append(li);
    say.textContent = cards.length === 1 ? (vi ? 'Cửa mở. Đây là tấm thẻ đầu tiên. Có tấm nào khác không?' : 'It opens. That is your first card. Is there another one?') : cards.length === 2 ? (vi ? 'Cũng mở. Hãy nhìn xem hai tấm khác nhau thế nào, rồi tìm tấm thứ ba.' : 'It opens as well. Look at the difference of the two cards, and find a third one.') : (vi ? 'Lại mở. Tấm nào cũng khác tấm đầu bằng mấy lần chuyến đi về nhà, và bạn có thể viết mãi không hết.' : 'It opens again. Each card differs from the first one by some walks that come home, and you can go on for ever.');
  }
  function refuse() {
    if (spare) say.textContent = vi ? 'Vẫn còn đấy. Chừng nào còn chìa dự phòng thì còn một chuyến đi về đến nhà. Hãy cộng (1, 1, −1) vào một tấm thẻ đúng.' : 'There is one. While the spare is here, there is a walk that comes home. Add (1, 1, −1) to a card that is right.';
    else if (!cards.length) say.textContent = vi ? 'Hãy tìm tấm thứ nhất trước đã. Chỉ có chìa của Thomas làm chốt thứ hai chuyển động.' : 'Find the first card first. Only Thomas\'s key moves the second bolt.';
    else say.textContent = vi ? 'Đúng thế. Nếu có hai tấm thì hiệu của chúng là một chuyến đi về đến nhà, mà hai chìa này chỉ về đến nhà khi không vặn vòng nào. Vậy mỗi cửa có đúng một tấm thẻ, và hai chìa này là một cơ sở.' : 'You are right. The difference of two cards would be a walk that comes home, and these two keys come home only with nought turns. So each door has exactly one card, and the two keys are a basis.';
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, tryit, none, hide), pile, el('div', { class: 'row' }, ...picks)); reset();
});
