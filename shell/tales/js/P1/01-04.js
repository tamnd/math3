Tales.start('painted-gates', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', VIOLET = '#7c3aed';
  const NAMES = [t('garden', 'khu vườn'), t('tea house', 'quán trà'), t('kite loft', 'gác diều'), t('orchard', 'vườn quả'), t('ferry', 'bến phà')];
  // for each gate: n means "probably not here", y "probably here", and - a gate that is closed and carries nothing
  const JOBS = [
    { signs: 'nnnnn', can: true, tell: ['"The tiger is probably not here" shall hang on all five gates.', 'Cả năm cổng đều treo biển "Con cọp có lẽ không ở đây".'], end: ['Five times "probably not", and together it is certain. Five times four would do, and so do many other numbers.', 'Năm lần "có lẽ không", vậy mà gộp lại là chắc chắn. Nhiều bộ số khác cũng làm được như thế.'] },
    { signs: 'nnynn', can: true, tell: ['On the kite loft shall hang "probably here", and on the others "probably not here".', 'Gác diều treo biển "có lẽ ở đây", các cổng khác treo "có lẽ không ở đây".'], end: ['More than ten of twenty are at the loft, so less than ten are left for all the others together.', 'Gác diều giữ hơn mười phần, nên tất cả các cổng kia gộp lại còn chưa đến mười.'] },
    { signs: 'nnnnn', pair: true, can: true, tell: ['"Probably not here" on each gate. But garden and tea house together shall be more than a half.', 'Cổng nào cũng "có lẽ không". Nhưng khu vườn và quán trà gộp lại phải hơn một nửa.'], end: ['Not the one and not the other, but probably one of the two. Words do not add up. Weights do.', 'Chẳng phải nơi này, chẳng phải nơi kia, mà có lẽ là một trong hai. Lời nói không cộng được. Trọng lượng thì cộng được.'] },
    { signs: 'nnn--', can: true, tell: ['The orchard and the ferry are closed. "Probably not here" on the three others.', 'Vườn quả và bến phà đóng cửa. Ba cổng còn lại đều "có lẽ không".'], end: ['With three it is still possible.', 'Ba cổng thì vẫn còn làm được.'] },
    { signs: 'nn---', can: false, tell: ['Now only the garden and the tea house are open. "Probably not here" on both.', 'Giờ chỉ còn khu vườn và quán trà mở cửa. Cả hai đều "có lẽ không".'], end: ['Right. Each of the two is the opposite of the other. If one is below a half, the other is above it.', 'Đúng. Hai nơi này là hai câu ngược nhau. Nơi này dưới một nửa thì nơi kia phải trên một nửa.'] }];
  let job = 0, w, done;
  const svg = el('svg', { viewBox: '0 0 520 268', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = i => 60 + 100 * i, FLOOR = 212;
  const button = (s, f, more) => el('button', { type: 'button', onclick: f, ...more }, s);
  const rows = NAMES.map((name, i) => {
    const less = button('−', () => move(i, -1), { 'aria-label': t(`One less at the ${name}`, `Bớt một ở ${name}`) }), more = button('+', () => move(i, 1), { 'aria-label': t(`One more at the ${name}`, `Thêm một ở ${name}`) });
    return { less, more, row: el('span', {}, `${name} `, less, ' ', more, ' ') };
  });
  const sum = () => w.reduce((a, v) => a + v, 0);
  function right(i) { const s = JOBS[job].signs[i]; return s === 'n' ? w[i] < 10 : s === 'y' ? w[i] > 10 : w[i] === 0; }
  function draw() {
    const { signs } = JOBS[job]; svg.replaceChildren();
    svg.append(el('line', { x1: 12, y1: FLOOR - 100, x2: 508, y2: FLOOR - 100, stroke: RED, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }), el('text', { x: 508, y: FLOOR - 105, 'text-anchor': 'end', 'font-size': 12, fill: RED }, '10'));
    w.forEach((v, i) => {
      const shut = signs[i] === '-', x = X(i);
      for (let j = 0; j < v; j += 1) svg.append(el('rect', { x: x - 17, y: FLOOR - 10 * (j + 1), width: 34, height: 9, rx: 2, fill: VIOLET }));
      svg.append(el('line', { x1: x - 40, y1: FLOOR, x2: x + 40, y2: FLOOR, stroke: INK, 'stroke-width': 2, opacity: shut ? .25 : 1 }));
      svg.append(el('text', { x, y: FLOOR + 18, 'text-anchor': 'middle', 'font-size': 13, fill: INK, opacity: shut ? .4 : 1 }, `${v}`));
      if (!shut) svg.append(el('rect', { x: x - 46, y: FLOOR + 27, width: 92, height: 24, rx: 3, fill: right(i) ? '#e3f1e2' : '#f8ddd3', stroke: INK }), el('text', { x, y: FLOOR + 43, 'text-anchor': 'middle', 'font-size': 11.5, fill: INK }, signs[i] === 'y' ? t('probably here', 'có lẽ ở đây') : t('probably not', 'có lẽ không')));
      rows[i].row.style.display = shut ? 'none' : ''; rows[i].less.disabled = done || v === 0; rows[i].more.disabled = done || sum() === 20;
    });
    svg.setAttribute('aria-label', t(`Weights at the five gates: ${w.join(', ')}. ${20 - sum()} of twenty are left.`, `Trọng lượng ở năm cổng: ${w.join(', ')}. Còn ${20 - sum()} trong hai mươi.`));
    left.textContent = t(`Still in your hand: ${20 - sum()} of 20. `, `Còn trong tay: ${20 - sum()} trên 20. `);
    noneB.disabled = done; next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
  }
  function win() { done = true; say.textContent = t(...JOBS[job].end); draw(); }
  function move(i, d) {
    w[i] += d; const { signs, pair, can } = JOBS[job], bad = w.findIndex((_, k) => !right(k));
    if (sum() < 20) { say.textContent = t(...JOBS[job].tell); draw(); return; }
    if (bad < 0 && !(pair && w[0] + w[1] <= 10)) { win(); return; }
    if (bad >= 0) say.textContent = w[bad] === 10 ? t(`Ten at the ${NAMES[bad]} is just a half. Then neither sign is right.`, `Mười ở ${NAMES[bad]} là đúng một nửa. Khi ấy biển nào cũng không đúng.`) : t(`Look at the sign of the ${NAMES[bad]}. It is ${w[bad]} of twenty there. Is the sign right?`, `Hãy nhìn tấm biển ở ${NAMES[bad]}. Ở đó đang có ${w[bad]} phần hai mươi. Tấm biển có đúng không?`);
    else say.textContent = t(`Garden and tea house have ${w[0] + w[1]} together. That is not yet more than a half.`, `Khu vườn và quán trà gộp lại có ${w[0] + w[1]}. Như thế chưa hơn một nửa.`);
    if (!can && signs) say.textContent += t(' Is there another way at all?', ' Liệu có cách nào khác không?');
    draw();
  }
  function none() {
    if (!JOBS[job].can) { win(); return; }
    say.textContent = t('It can be done. Lay down all twenty and look at the red line.', 'Làm được đấy. Hãy đặt hết hai mươi phần và nhìn vạch đỏ.');
  }
  function begin() { w = [0, 0, 0, 0, 0]; done = false; say.textContent = t(...JOBS[job].tell); draw(); }
  const left = el('span', {}), noneB = button(t('This cannot be done', 'Không thể làm được'), none);
  const next = button(t('Next order', 'Lệnh tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, left, ...rows.map(r => r.row)), el('div', { class: 'row' }, noneB, next, button(t('This order again', 'Làm lại lệnh này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
