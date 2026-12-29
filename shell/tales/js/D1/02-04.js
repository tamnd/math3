Tales.start('shore-view', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', LINEN = '#f7edd4';
  // The four flags: 0 is the A with the patch, 1 the plain A, 2 the N with the button, 3 the plain N.
  const CHAR = 'AANN', NAME = vi ? ['A có miếng vá', 'A trơn', 'N có cúc', 'N trơn'] : ['the A with the patch', 'the plain A', 'the N with the button', 'the plain N'];
  const read = o => o.map(k => CHAR[k]).join('');
  const all = [];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) for (let d = 0; d < 4; d++) if (new Set([a, b, c, d]).size === 4) all.push([a, b, c, d]);
  const words = [...new Set(all.map(read))].sort();
  let order, hand, found, step;
  const svg = el('svg', { viewBox: '0 0 418 262', role: 'group', 'aria-label': vi ? 'Bên trái là dây cờ nhìn gần, bên phải là điều tháp đọc được' : 'On the left the rope from close to, on the right what the tower reads' });
  const goal = el('p', { style: 'font-weight:600' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const near = el('g'), last = el('g');
  svg.append(el('rect', { width: 418, height: 262, fill: '#e6f1f5' }), near, last);
  const press = (g, f) => { g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
  const mark = (k, x, y, r) => k === 0 ? el('rect', { x: x - r, y: y - r, width: 2 * r, height: 2 * r, fill: '#1d4ed8', stroke: INK }) : k === 2 ? el('circle', { cx: x, cy: y, r, fill: '#b8372e', stroke: INK }) : el('g');
  near.append(el('path', { d: 'M60 4 V258 M300 40 V222', stroke: '#8a6a3c', 'stroke-width': 3 }), el('path', { d: 'M196 130 h48 m-15 -12 l15 12 l-15 12', fill: 'none', stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  const spots = [0, 1, 2, 3].map(i => {
    const edge = el('rect', { x: 60, y: 10 + 61 * i, width: 116, height: 55, rx: 4, fill: LINEN, stroke: INK, 'stroke-width': 2 });
    const char = el('text', { x: 108, y: 53 + 61 * i, 'text-anchor': 'middle', 'font-size': 42, fill: INK }), sign = el('g');
    const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer' }, edge, char, sign);
    const far = el('text', { x: 329, y: 73 + 42 * i, 'text-anchor': 'middle', 'font-size': 26, fill: INK });
    press(g, () => tap(i)); near.append(g, el('rect', { x: 300, y: 46 + 42 * i, width: 58, height: 36, rx: 3, fill: LINEN, stroke: INK, 'stroke-width': 1.6 }), far);
    return { g, edge, char, sign, far };
  });
  const key = () => order.join('');
  function draw() {
    spots.forEach(({ g, edge, char, sign, far }, i) => {
      const k = order[i];
      char.textContent = far.textContent = CHAR[k]; sign.replaceChildren(mark(k, 156, 28 + 61 * i, 10));
      edge.setAttribute('stroke', hand === i ? '#c2410c' : INK); edge.setAttribute('stroke-width', hand === i ? 6 : 2);
      g.setAttribute('aria-label', vi ? `Chỗ ${i + 1}, ${NAME[k]}` : `Place ${i + 1}, ${NAME[k]}`); g.setAttribute('aria-pressed', hand === i);
    });
    near.style.display = step < 2 ? '' : 'none'; last.style.display = step < 2 ? 'none' : '';
    enough.style.display = step ? 'none' : ''; picks.style.display = step === 1 ? '' : 'none';
    goal.textContent = step === 0 ? (vi ? 'Tìm mọi dây cờ mà từ tháp đọc thành ANNA.' : 'Find all hoists that the tower reads as ANNA.') : step === 1 ? (vi ? 'Bốn lá cờ có 24 thứ tự. Sổ của Fendrisk cần mấy từ?' : 'Four flags have 24 orders. How many words does Fendrisk need in his book?') : (vi ? 'Sáu từ, mỗi từ bốn dây cờ.' : 'Six words, and four hoists for each.');
  }
  function tap(i) {
    if (step) return;
    if (hand === null) { hand = i; draw(); say.textContent = vi ? `Bạn đang cầm lá ${NAME[order[i]]}. Đổi chỗ với lá nào?` : `You hold ${NAME[order[i]]}. Which flag does it change places with?`; return; }
    if (hand === i) { hand = null; draw(); say.textContent = vi ? 'Lá này lại ở chỗ cũ.' : 'It stays where it was.'; return; }
    [order[hand], order[i]] = [order[i], order[hand]]; hand = null; draw();
    const w = read(order);
    if (w !== 'ANNA') { say.textContent = vi ? `Tháp đọc: ${w}.` : `The tower reads ${w}.`; return; }
    if (found.has(key())) { say.textContent = vi ? `Tháp đọc: ANNA. Nhưng dây cờ này bạn đã có rồi. Đã tìm được: ${found.size}.` : `The tower reads ANNA, but you have had this hoist already. Found so far: ${found.size}.`; return; }
    found.add(key());
    say.textContent = found.size === 1 ? (vi ? 'Tháp đọc: ANNA. Đã nhận! Đó là dây thứ nhất. Còn dây nào nữa không?' : 'The tower reads ANNA. Received! That is the first one. Is there another one?') : (vi ? `Tháp đọc: ANNA, và nó tưởng chưa có gì thay đổi. Đã tìm được: ${found.size}.` : `The tower reads ANNA, and it thinks that nothing has changed. Found so far: ${found.size}.`);
  }
  function stop() {
    if (!found.size) { say.textContent = vi ? 'Chưa có dây nào cả. Phải làm sao cho tháp đọc được ANNA đã.' : 'You have none yet. First the tower must read ANNA.'; return; }
    if (found.size < 4) { say.textContent = vi ? `Chưa hết đâu. Bạn mới có ${found.size}. Hãy đổi chỗ hai chữ A, hoặc hai chữ N.` : `Not yet. You have ${found.size}. Try to swap the two letters A, or the two letters N.`; return; }
    step = 1; hand = null; draw(); say.textContent = vi ? 'Đúng, chỉ có bốn: hai cách cho chữ A, nhân hai cách cho chữ N.' : 'Yes, there are only four: two ways for the letters A, times two ways for the letters N.';
  }
  function pick(n) {
    if (n !== 6) {
      say.textContent = n === 24 ? (vi ? 'Thế thì trong sổ ANNA đứng bốn lần, và tháp không biết vì sao.' : 'Then ANNA would be in the book four times, and the tower would not know why.') : n === 4 ? (vi ? 'Bốn là số dây cờ của riêng từ ANNA. Còn những từ khác nữa.' : 'Four is the number of hoists for ANNA alone. There are other words as well.') : (vi ? 'Mười hai thì hoặc hai chữ A, hoặc hai chữ N vẫn bị đếm hai lần.' : 'With twelve, you still count the two letters A or the two letters N double.');
      return;
    }
    step = 2; draw(); say.textContent = vi ? `Đã nhận! 24 : 4 = 6. Mỗi cột là một từ: ${words.join(', ')}. Nhìn gần thì trong cột không dây nào giống dây nào.` : `Received! 24 : 4 = 6. Each column is one word: ${words.join(', ')}. From close to, no two hoists in a column are alike.`;
  }
  words.forEach((w, c) => all.filter(o => read(o) === w).forEach((o, r) => {
    const x = 12 + 68 * c, y = 6 + 64 * r;
    last.append(el('rect', { x, y, width: 54, height: 58, rx: 3, fill: LINEN, stroke: INK, 'stroke-width': 1.2 }));
    o.forEach((k, i) => last.append(el('text', { x: x + 16 + 24 * (i % 2), y: y + 24 + 26 * (i >> 1), 'text-anchor': 'middle', 'font-size': 20, fill: k === 0 ? '#1d4ed8' : k === 2 ? '#b8372e' : INK }, CHAR[k])));
  }));
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const enough = button(vi ? 'Hết rồi, không còn dây nào' : 'That is all of them', stop), picks = el('div', { class: 'row' }, ...[4, 6, 12, 24].map(n => button(vi ? `${n} từ` : `${n} words`, () => pick(n))));
  const reset = () => { order = [2, 0, 3, 1]; hand = null; found = new Set(); step = 0; draw(); say.textContent = vi ? 'Bây giờ tháp đọc: NANA. Bấm vào hai lá cờ để đổi chỗ.' : 'Now the tower reads NANA. Tap on two flags to change their places.'; };
  box.append(goal, svg, say, picks, el('div', { class: 'row' }, enough, button(vi ? 'Làm lại từ đầu' : 'Start again', reset)));
  reset();
});
