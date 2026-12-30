// Two corridors of lamps: make the distance smaller than 1/4 with as few right lamps as possible.
Tales.start('two-corridors', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREEN = '#2f7d6b', RED = '#c2410c', LIGHT = '#f5c84b';
  const UPPER = [1, 0, 1, 1, 0, 0, 1, 0], REST = [1, 0, 1];
  let wrong = Array(9).fill(false); // places 0 to 7 are the lamps 1 to 8, place 8 is all the others
  const weight = i => i < 8 ? 256 / 2 ** (i + 1) : 1; // in parts of 1/256
  const part = n => { let a = n, b = 256; while (a && a % 2 === 0) { a /= 2; b /= 2; } return a === 0 ? '0' : a === b ? '1' : `${a}/${b}`; };
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Hai hành lang đèn, hành lang nọ dưới hành lang kia, và một thanh đo khoảng cách từ 0 đến 1 có vạch ở 1/4.' : 'Two corridors of lamps, one below the other, and a bar for the distance from 0 to 1 with a mark at 1/4.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, more = {}) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': 17, fill: INK, ...more }, s);
  const bulb = (cx, cy, on, r) => [el('circle', { cx, cy, r, fill: on ? LIGHT : '#fff', stroke: INK, 'stroke-width': 2 }), ...(on ? [el('path', { d: `M${cx} ${cy - r - 4}v-6M${cx - r * 0.8 - 3} ${cy - r * 0.6 - 3}l-4 -4M${cx + r * 0.8 + 3} ${cy - r * 0.6 - 3}l4 -4`, stroke: INK, 'stroke-width': 2, fill: 'none' })] : [])];
  const X = i => i < 8 ? 34 + 62 * i : 578;
  const sum = () => wrong.reduce((s, w, i) => s + (w ? weight(i) : 0), 0);
  function draw() {
    const d = sum(), kids = [
      text(10, 20, vi ? 'Hành lang trên' : 'Upper corridor', { 'text-anchor': 'start', 'font-weight': 700 }),
      text(10, 118, vi ? 'Hành lang dưới' : 'Lower corridor', { 'text-anchor': 'start', 'font-weight': 700 }),
      text(578, 20, vi ? 'sau đèn 8' : 'after 8')];
    wrong.forEach((w, i) => {
      if (i < 8) kids.push(...bulb(X(i), 66, UPPER[i], 17), ...bulb(X(i), 164, UPPER[i] ? !w : w, 17));
      else {
        kids.push(el('rect', { x: 526, y: 34, width: 104, height: 54, rx: 8, fill: 'none', stroke: '#8a8a8a' }), el('rect', { x: 526, y: 132, width: 104, height: 54, rx: 8, fill: 'none', stroke: '#8a8a8a' }));
        REST.forEach((on, k) => kids.push(...bulb(546 + 32 * k, 66, on, 10), ...bulb(546 + 32 * k, 164, on ? !w : w, 10)));
      }
      kids.push(text(X(i), 212, w ? (vi ? 'sai' : 'wrong') : (vi ? 'đúng' : 'right'), { fill: w ? RED : GREEN, 'font-weight': w ? 700 : 400 }), text(X(i), 236, part(weight(i))));
    });
    kids.push(
      el('rect', { x: 34, y: 262, width: 560, height: 22, fill: '#fff' }),
      el('rect', { x: 34, y: 262, width: 560 * d / 256, height: 22, fill: d < 64 ? GREEN : RED }),
      el('rect', { x: 34, y: 262, width: 560, height: 22, fill: 'none', stroke: INK, 'stroke-width': 2 }),
      el('line', { x1: 174, x2: 174, y1: 254, y2: 294, stroke: INK, 'stroke-width': 4 }),
      text(34, 316, '0'), text(174, 316, '1/4', { 'font-weight': 700 }), text(594, 316, '1'));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const d = sum(), k = wrong.slice(0, 8).filter(w => !w).length, rest = wrong[8];
    let s = vi ? `Khoảng cách: ${part(d)}. Số đèn đúng: ${rest ? k : 'vô hạn'}. ` : `Distance: ${part(d)}. Right lamps: ${rest ? k : 'infinitely many'}. `;
    if (d === 0) s += vi ? 'Mọi đèn đều đúng. Bạn hãy bấm để làm sai những đèn có thể bỏ qua.' : 'All lamps are right. Press the ones that you can allow to be wrong.';
    else if (wrong[0]) s += vi ? 'Xa quá: riêng đèn 1 đã nặng 1/2. Hãy cho đèn 1 đúng trở lại.' : 'Too far: lamp 1 alone weighs 1/2. Make it right again.';
    else if (d === 64) s += (vi ? 'Vừa đúng 1/4, mà ta cần nhỏ hơn 1/4. ' : 'That is exactly 1/4, and it must be smaller. ') + (wrong[1] ? (vi ? 'Một mình đèn 2 đã nặng chừng ấy.' : 'Lamp 2 alone weighs so much.') : (vi ? 'Vô hạn đèn từ đèn 3 trở đi gộp lại chỉ nặng bằng một mình đèn 2! Chỉ cần thêm một đèn đúng nữa thôi.' : 'All the infinitely many lamps from lamp 3 on weigh together only as much as lamp 2 alone! One more right lamp is enough.'));
    else if (d > 64) s += vi ? 'Xa quá: đèn 2 đã nặng 1/4, lại còn đèn khác sai nữa. Hãy cho đèn 2 đúng trở lại.' : 'Too far: lamp 2 weighs 1/4 already, and others are wrong too. Make lamp 2 right again.';
    else if (!rest) s += vi ? 'Đủ gần rồi, nhưng vẫn còn vô hạn đèn đúng. Các đèn sau đèn 8 có cần đúng không?' : 'Near enough, but infinitely many lamps are still right. Must the lamps after lamp 8 be right?';
    else if (k > 3) s += vi ? 'Đủ gần rồi. Còn làm được với ít đèn đúng hơn.' : 'Near enough. It can be done with fewer right lamps.';
    else s += vi ? 'Đạt rồi, không thể ít hơn! Đèn 1 và đèn 2 phải đúng, và cần thêm một đèn nữa, đèn nào cũng được. Bạn thử đổi sang đèn khác xem.' : 'Done, and fewer is not possible! Lamps 1 and 2 must be right, and one more, whichever you like. Try another one.';
    say.textContent = s;
  }
  const lamps = wrong.map((_, i) => el('button', { type: 'button', onclick: () => { wrong[i] = !wrong[i]; show(); } }, i < 8 ? String(i + 1) : (vi ? 'Mọi đèn sau đèn 8' : 'All after 8')));
  function show() {
    lamps.forEach((b, i) => {
      const name = i < 8 ? (vi ? `Đèn ${i + 1}` : `Lamp ${i + 1}`) : (vi ? 'Mọi đèn sau đèn 8' : 'All lamps after lamp 8');
      b.setAttribute('aria-label', `${name}: ${wrong[i] ? (vi ? 'sai' : 'wrong') : (vi ? 'đúng' : 'right')}. ${vi ? 'Bấm để đổi.' : 'Press to change.'}`);
      b.setAttribute('aria-pressed', String(wrong[i]));
    });
    draw(); tell();
  }
  box.append(svg, say,
    el('p', {}, vi ? 'Bấm số để đổi ngọn đèn ở hành lang dưới (nút tối màu là đèn sai):' : 'Press a number to change this lamp in the lower corridor (a dark button is a wrong lamp):'),
    el('div', { class: 'row' }, ...lamps),
    el('div', { class: 'row' }, el('button', { type: 'button', onclick: () => { wrong = Array(9).fill(false); show(); } }, vi ? 'Cho mọi đèn đúng' : 'Make all lamps right')));
  show();
});
