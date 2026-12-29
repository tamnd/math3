Tales.start('full-house', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', apart = (a, b) => Math.abs(a - b);
  // the four rounds: how many numbers, how many to choose, which pairs are not allowed, and the boxes (or a choice that works)
  const ROUNDS = [
    { n: 10, k: 5, bad: (a, b) => apart(a, b) === 1, show: [1, 3, 5, 7, 9] },
    { n: 10, k: 6, bad: (a, b) => apart(a, b) === 1, boxes: [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10]] },
    { n: 10, k: 6, bad: (a, b) => a + b === 11, boxes: [[1, 10], [2, 9], [3, 8], [4, 7], [5, 6]] },
    { n: 12, k: 6, bad: (a, b) => apart(a, b) === 6, show: [1, 2, 3, 4, 5, 6] }];
  const TASK = vi
    ? ['Hãy chọn 5 số từ 1 đến 10 sao cho không có hai số nào liền nhau.', 'Bây giờ hãy chọn 6 số từ 1 đến 10. Vẫn không được có hai số nào liền nhau.', 'Hãy chọn 6 số từ 1 đến 10 sao cho không có hai số nào cộng lại bằng 11.', 'Hãy chọn 6 số từ 1 đến 12 sao cho không có hai số nào hơn kém nhau đúng 6.']
    : ['Choose 5 of the numbers 1 to 10, and no two of them may be neighbours.', 'Now choose 6 of the numbers 1 to 10. Still no two of them may be neighbours.', 'Choose 6 of the numbers 1 to 10, and no two of them may make 11 together.', 'Choose 6 of the numbers 1 to 12, and no two of them may differ by exactly 6.'];
  const TINT = ['#f6d6c4', '#cfe0f5', '#cfe6d2', '#f3dfa6', '#e2d3ee'];
  let turn = 0, on = new Set(), over = false, open = false;
  const svg = el('svg', { viewBox: '0 0 418 250', role: 'group', 'aria-label': vi ? 'Các thẻ số để chọn' : 'The cards with the numbers to choose' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const pair = () => { const r = ROUNDS[turn], a = [...on].sort((x, y) => x - y); for (const x of a) for (const y of a) if (x < y && r.bad(x, y)) return [x, y]; return null; };
  function draw() {
    const { n, boxes } = ROUNDS[turn], bad = pair() ?? [], cols = n / 2, w = 380 / cols;
    svg.replaceChildren(el('rect', { width: 418, height: 250, fill: '#efe4cc' }));
    for (let i = 1; i <= n; i++) {
      const x = 19 + ((i - 1) % cols) * w, y = i > cols ? 130 : 24, group = open && boxes ? boxes.findIndex(b => b.includes(i)) : -1;
      const card = el('g', { role: 'button', tabindex: 0, 'aria-pressed': on.has(i), 'aria-label': vi ? `Số ${i}` : `Number ${i}`, style: 'cursor:pointer', onclick: () => tap(i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } } });
      card.append(el('rect', { x: x + 3, y, width: w - 6, height: 94, rx: 9, fill: group >= 0 ? TINT[group] : on.has(i) ? '#f3dfa6' : '#fffdf7', stroke: bad.includes(i) ? '#c2410c' : '#8a6436', 'stroke-width': bad.includes(i) ? 4 : 1.6 }),
        el('text', { x: x + w / 2, y: y + (on.has(i) ? 32 : 58), 'font-size': on.has(i) ? 22 : 30, 'text-anchor': 'middle', fill: '#3b3a36' }, String(i)));
      if (on.has(i)) card.append(el('path', { transform: `translate(${x + w / 2} ${y + 86}) scale(.9)`, d: 'M-14 -18 L-34 -10 L-32 -4 L-12 -7 C-4 -5 12 -6 20 -30 L28 -35 L21 -38 C18 -44 10 -42 9 -34 C4 -26 -8 -26 -14 -18 Z', fill: '#7c8796', stroke: '#3b3a36' }));
      svg.append(card);
    }
    no.style.display = over ? 'none' : ''; next.style.display = over && turn < ROUNDS.length - 1 ? '' : 'none';
  }
  function tap(i) {
    if (over) return;
    if (on.has(i)) on.delete(i); else on.add(i);
    const { k } = ROUNDS[turn], bad = pair(), left = k - on.size;
    if (bad) say.textContent = vi ? `${bad[0]} và ${bad[1]} không được ở cùng nhau. Hãy bỏ một số ra.` : `${bad[0]} and ${bad[1]} must not be there together. Take one of them away.`;
    else if (left > 0) say.textContent = vi ? `Được. Bạn có ${on.size} số, còn thiếu ${left}.` : `Good so far. You have ${on.size}, and ${left} more to go.`;
    else { over = true; say.textContent = (vi ? 'Đủ số, và không cặp nào phạm luật. Làm được! ' : 'That is enough numbers, and no pair breaks the rule. It can be done! ') + last(); }
    draw();
  }
  const last = () => turn < ROUNDS.length - 1 ? '' : vi ? 'Sáu ngăn cho sáu số: nguyên lý không cấm gì cả. Thế là hết bốn vòng.' : 'Six boxes for six numbers: here the principle says nothing. These were all four rounds.';
  function cannot() {
    const { k, show, boxes } = ROUNDS[turn]; over = true;
    if (boxes) {
      open = true; const list = boxes.map(b => b.join(vi ? ' và ' : ' and ')).join(vi ? '; ' : '; ');
      say.textContent = vi ? `Đúng rồi, chẳng ai làm được. Các ngăn là: ${list}. Đó là ${boxes.length} ngăn cho ${k} số, nên có hai số ở chung một ngăn.` : `You are right, nobody can. The boxes are: ${list}. These are ${boxes.length} boxes for ${k} numbers, so two of the numbers come from one box.`;
    } else {
      on = new Set(show); say.textContent = (vi ? `Vẫn làm được đấy. Chẳng hạn: ${show.join(', ')}. ` : `But it can be done. Here is one way: ${show.join(', ')}. `) + last();
    }
    draw();
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const start = () => { on = new Set(); over = open = false; draw(); say.textContent = TASK[turn]; };
  const no = button(vi ? 'Không thể làm được' : 'It cannot be done', cannot), next = button(vi ? 'Vòng tiếp theo' : 'The next round', () => { turn += 1; start(); });
  box.append(svg, say, el('div', { class: 'row' }, no, next, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { turn = 0; start(); })));
  start();
});
