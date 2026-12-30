// The address book: which doors of the sleeper's address does the postman read, and how many rugs does that cost?
Tales.start('address-book', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', WOOD = '#c9a57a', ORANGE = '#e3a45c', N = 8;
  let read = new Set([1, 2, 3, 4]), all = false;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Tám cánh cửa, cửa nào bác đưa thư đọc thì mở ra và thấy đèn tắt. Bên dưới là các tấm thảm còn cần.' : 'Eight doors. A door that the postman reads is open and shows a dark lamp. Below them are the rugs that are still needed.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, words, size = 19, more = {}) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: INK, ...more }, words);
  const last = () => Math.max(0, ...read);
  function draw() {
    const kids = [];
    for (let n = 1; n <= N; n++) {
      const x = 12 + 72 * (n - 1), open = all || read.has(n), need = all || n <= last();
      kids.push(text(x + 28, 24, n),
        el('rect', { x, y: 34, width: 56, height: 96, fill: open ? '#fff' : WOOD, stroke: INK, 'stroke-width': 2 }),
        open ? el('circle', { cx: x + 28, cy: 74, r: 13, fill: INK }) : el('circle', { cx: x + 46, cy: 84, r: 4, fill: INK }));
      if (open) kids.push(text(x + 28, 118, '0'));
      kids.push(el('rect', { x, y: 178, width: 56, height: 50, rx: 8, fill: need ? ORANGE : '#fff', stroke: need ? INK : '#9a968c', 'stroke-width': 2, 'stroke-dasharray': need ? 'none' : '5 5' }),
        text(x + 28, 210, n, 19, need ? {} : { fill: '#77736a' }));
    }
    kids.push(text(608, 90, '…', 30), text(608, 210, '…', 30),
      text(320, 166, vi ? 'Thảm theo ngọn đèn sáng đầu tiên' : 'Rugs by the first burning lamp', 18),
      el('rect', { x: 12, y: 262, width: 560, height: 50, rx: 8, fill: '#d9e4f1', stroke: INK, 'stroke-width': 2 }),
      text(292, 293, vi ? 'Thảm của người ngủ' : 'The sleeper\'s rug'));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const doors = [...read].sort((a, b) => a - b), m = last();
    let s;
    if (all) s = vi ? 'Bản thiết kế của Oliver: hỏi mọi cửa cùng một lúc, kể cả những cửa không vẽ ở đây. Trên thảm chỉ có mỗi người ngủ. Không cất được tấm nào, nên cần vô hạn tấm.' : 'Oliver\'s plan: the rug asks at all doors at once, also at those that are not drawn. Nobody but the sleeper is on it. No other rug can go, so infinitely many are needed.';
    else if (!m) s = vi ? 'Bác đưa thư không đọc dòng nào. Ai cũng đứng được trên thảm của người ngủ, nên một tấm là đủ.' : 'The postman reads nothing. Everybody may stand on the sleeper\'s rug, so one rug is enough.';
    else {
      let k = 1; while (read.has(k)) k++;
      const guest = Array.from({ length: Math.max(k, N) }, (_, i) => i + 1 === k ? 1 : 0).join('');
      s = vi ? `Bác đọc cửa ${doors.join(', ')}. Cùng đứng với người ngủ còn có ${guest}… Cửa cuối cùng được đọc là ${m}, nên cần ${m} + 1 = ${m + 1} tấm thảm.` : `The postman reads ${doors.length > 1 ? 'doors' : 'door'} ${doors.join(', ')}. With the sleeper stands, for example, ${guest}… The last door that is read is ${m}, so ${m} + 1 = ${m + 1} rugs are needed.`;
      if (doors.length === 3) s += m === 3 ? (vi ? ' Với ba cửa thì không thể ít hơn.' : ' With three doors it cannot be fewer.') : (vi ? ' Ba cửa khác có rẻ hơn không?' : ' Are three other doors cheaper?');
    }
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const doors = Array.from({ length: N }, (_, i) => button(String(i + 1), '', () => { if (all) { all = false; read = new Set(); } read.has(i + 1) ? read.delete(i + 1) : read.add(i + 1); show(); }));
  function show() {
    doors.forEach((b, i) => {
      const on = all || read.has(i + 1);
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', vi ? `Cửa ${i + 1}: ${on ? 'có đọc' : 'không đọc'}. Bấm để đổi.` : `Door ${i + 1}: ${on ? 'read' : 'not read'}. Press to change it.`);
    });
    draw(); tell();
  }
  box.append(svg, say, el('div', { class: 'row' }, vi ? 'Đọc cửa:' : 'Read door:', ...doors),
    el('div', { class: 'row' },
      button(vi ? 'Không đọc gì' : 'Read nothing', vi ? 'Bác đưa thư không đọc dòng nào' : 'The postman reads no line', () => { all = false; read = new Set(); show(); }),
      button(vi ? 'Bản thiết kế của Oliver' : 'Oliver\'s plan', vi ? 'Hỏi tất cả các cửa cùng một lúc' : 'Ask at all doors at once', () => { all = true; show(); })));
  show();
});
