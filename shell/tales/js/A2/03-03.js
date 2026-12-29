Tales.start('right-readings', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 262, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', PAPER = '#fffdf7';
  const m = n => String(n).replace('-', '−');
  const G = [[1, -1, RED], [-1, 2, GREEN], [1, 2, '#6d7680'], [3, 0, '#6d7680'], [3, -1, '#6d7680'], [1, -2, INK]];
  const BOOKS = [[t("The Office's book", 'Sách của Sở'), [3, -2, 6, 12, 11, 3], [4, 1]], [t('The old book', 'Quyển cũ'), [-3, 8, 10, 6, 1, -8], [2, 5]], [t('The third book', 'Quyển thứ ba'), [2, 2, 2, 2, 2, 2], null]];
  let j = 0, d = [0, 0]; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('Six gauges with their labels, the numbers of the book under them, and the two dials of the pump', 'Sáu đồng hồ với nhãn, dưới mỗi cái là con số trong sách, và hai mặt số của máy bơm') });
  const count = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const shows = () => G.map(([a, b]) => a * d[0] + b * d[1]), agree = () => shows().filter((v, i) => v === BOOKS[j][1][i]).length;
  const tabs = BOOKS.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q[0]));
  function hint() {
    const s = shows(), B = BOOKS[j][1];
    if (s[0] !== B[0]) return t(`The red gauge shows left take away right. The book wants ${m(B[0])} there.`, `Đồng hồ đỏ chỉ trái trừ phải. Sách đòi nó chỉ ${m(B[0])}.`);
    return t('Red agrees now. Turn both dials by the same amount, and it goes on agreeing.', 'Đồng hồ đỏ đã khớp. Hãy xoay hai mặt số thêm bằng nhau, nó vẫn khớp.');
  }
  function turn(i, by) {
    const n = d[i] + by; if (n < 0 || n > 9) return; d[i] = n;
    const p = BOOKS[j][2], n6 = agree();
    if (p && n6 === 5) {
      done[j] = true; say.textContent = j ? t('Here it stood, on 2 and 5. Five agree, and so the misprint is with the gauge 1, 2. It has to be 12.', 'Máy đã đứng ở đây, hai và năm. Năm cái khớp, vậy chỗ in sai là ở đồng hồ 1; 2. Đúng ra phải là 12.') : t('Here is the pump of the book: 4 and 1. Five gauges agree. The sixth one shows 2, and the book says 3.', 'Đây là máy bơm ở trong sách: bốn và một. Năm đồng hồ khớp. Cái thứ sáu chỉ 2, mà sách ghi 3.');
    } else if (!p && d[0] === 6 && d[1] === 4) say.textContent = t('Red and green agree here, and only here. Now look at the gauge 3, 0.', 'Chỉ ở đây thì đỏ và xanh mới cùng khớp. Giờ hãy nhìn đồng hồ 3; 0.');
    else say.textContent = hint();
    draw();
  }
  const never = el('button', { type: 'button', onclick: () => {
    if (j < 2) say.textContent = t('There is one. Five of the six agree there. ', 'Có đấy. Ở đó năm trong sáu cái khớp. ') + hint();
    else { done[2] = true; d = [6, 4]; say.textContent = t('Right. Red and green want 6 and 4, and there the gauge 3, 0 shows 18. A reader who says 2 to every gauge is no setting.', 'Đúng. Đỏ và xanh đòi sáu và bốn, mà ở đó đồng hồ 3; 0 chỉ 18. Ai đọc cái nào cũng ra 2 thì không phải là một vị trí.'); draw(); }
  } }, t('No setting fits', 'Không vị trí nào khớp'));
  const mk = i => { const n = [t('Left', 'Trái'), t('Right', 'Phải')][i]; return [el('span', {}, n), ...[[-1, '−'], [1, '+']].map(([k, s]) => el('button', { type: 'button', 'aria-label': `${n} ${s}`, onclick: () => turn(i, k) }, s))]; };
  function open(i) { j = i; d = [0, 0]; say.textContent = i === 2 ? t('This book has the same number for each gauge. Is there a pump in it?', 'Quyển này ghi cho đồng hồ nào cũng một số. Trong đó có máy bơm nào không?') : t('Where does the pump stand in this book? One number is a misprint.', 'Trong quyển này máy bơm đứng ở đâu? Có một số in sai.'); draw(); }
  function draw() {
    const s = shows(), B = BOOKS[j][1], k = [el('rect', { width: W, height: H, fill: '#f6f1e3' })];
    const tx = (x, y, z, size, extra) => el('text', Object.assign({ x, y, 'font-size': size, 'text-anchor': 'middle', fill: INK }, extra || {}), z), bold = { 'font-weight': 700 };
    G.forEach(([a, b, c], i) => {
      const x = 45 + 74 * i, ok = s[i] === B[i], w = Math.max(-1, Math.min(1, s[i] / 20)) * 2.2;
      k.push(el('rect', { x: x - 30, y: 8, width: 60, height: 27, rx: 4, fill: '#c9ced3', stroke: INK }), tx(x, 27, `${m(a)}${vi ? ';' : ','} ${m(b)}`, 17));
      k.push(el('circle', { cx: x, cy: 73, r: 29, fill: PAPER, stroke: c, 'stroke-width': 4 }), el('line', { x1: x, y1: 73, x2: x + 21 * Math.sin(w), y2: 73 - 21 * Math.cos(w), stroke: '#9aa1a8', 'stroke-width': 3 }), tx(x, 94, m(s[i]), 19, bold));
      k.push(el('rect', { x: x - 22, y: 112, width: 44, height: 34, fill: ok ? '#d5e5d3' : '#f2e6c4', stroke: ok ? GREEN : INK, 'stroke-width': ok ? 3 : 1.4 }), tx(x, 136, m(B[i]), 20, bold));
    });
    k.push(el('rect', { x: 150, y: 160, width: 160, height: 92, rx: 10, fill: '#b5533c', stroke: INK, 'stroke-width': 3 }));
    d.forEach((v, i) => { const x = 192 + 76 * i, w = v / 9 * 2.2; k.push(el('circle', { cx: x, cy: 206, r: 30, fill: PAPER, stroke: INK, 'stroke-width': 3 }), el('line', { x1: x, y1: 206, x2: x + 22 * Math.sin(w), y2: 206 - 22 * Math.cos(w), stroke: '#9aa1a8', 'stroke-width': 3 }), tx(x, 229, v, 21, bold)); });
    svg.replaceChildren(...k); const n = agree();
    count.textContent = t(`Gauges that agree with the book: ${n} of 6.`, `Số đồng hồ khớp với sách: ${n} trên 6.`);
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = BOOKS[i][0] + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, count, el('div', { class: 'row' }, ...mk(0), ...mk(1)), say, el('div', { class: 'row' }, never)); open(0);
});
