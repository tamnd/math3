Tales.start('cab-register', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', YELLOW = '#f2c230', BLUE = '#5b86b8', GREY = '#d9dbe0';
  // each card: colour, lamp, place; the same register as in the tale
  const CABS = [['y', 'round', 'out', 5], ['y', 'round', 'shed', 4], ['y', 'square', 'out', 15], ['b', 'round', 'out', 25], ['b', 'round', 'shed', 2], ['b', 'square', 'out', 15], ['b', 'square', 'shed', 6]].flatMap(([c, l, p, n]) => Array.from({ length: n }, () => ({ c, l, p })));
  const LAMP = [['', t('nothing', 'chưa biết gì')], ['round', t('it was round', 'đèn tròn')], ['square', t('it was square', 'đèn vuông')]];
  const SHED = [['', t('nothing', 'chưa biết gì')], ['out', t('it was in the street', 'xe ở ngoài phố')], ['shed', t('it was in the shed', 'xe ở trong nhà rửa')]];
  const JOBS = [
    { ok: (y, n) => 4 * y === n, tell: ['Yellow shall be exactly one quarter. What has to be known?', 'Màu vàng phải là đúng một phần tư. Cần biết điều gì?'], end: ['The round lamp is enough. Nine of thirty-six.', 'Chỉ cần biết đèn tròn. Chín trên ba mươi sáu.'] },
    { ok: (y, n) => 6 * y === n, tell: ['Yellow shall be exactly one sixth.', 'Màu vàng phải là đúng một phần sáu.'], end: ['Round and in the street. Five of thirty. This is the number that Alice wrote down.', 'Đèn tròn và ở ngoài phố. Năm trên ba mươi. Đây là con số Alice đã ghi.'] },
    { ok: (y, n) => 2 * y > n, tell: ['Now it shall probably be a yellow one. That is more than a half.', 'Lần này phải có lẽ là taxi vàng, nghĩa là hơn một nửa.'], end: ['Round again, but from the shed. Four of six. The ring speaks for yellow here and against yellow in the street.', 'Vẫn là đèn tròn, nhưng ở trong nhà rửa. Bốn trên sáu. Ở đây vết tròn nghiêng về màu vàng, còn ngoài phố thì ngược lại.'] },
    { ok: (y, n) => 3 * y === n && n < 72, tell: ['Something shall be known, and yellow shall stay at one third all the same.', 'Phải biết thêm một điều, vậy mà màu vàng vẫn cứ là một phần ba.'], end: ['Cards have gone, and yellow has not moved. The shed had its third of yellow ones too, so the street or the shed alone says nothing about the colour.', 'Có thẻ bị gạch đi mà màu vàng không nhúc nhích. Trong nhà rửa cũng có đúng một phần ba xe vàng, nên chỉ biết xe ở phố hay ở nhà rửa thì chưa biết gì về màu.'] },
    { ok: y => y === 0, tell: ['Now no yellow card at all shall be left.', 'Bây giờ không được còn tấm thẻ vàng nào.'], end: ['A square lamp in the shed. There were only six blue ones of this kind.', 'Đèn vuông ở trong nhà rửa. Loại này chỉ có sáu chiếc màu xanh.'] }];
  let job = 0, lamp = '', shed = '', done = false;
  const svg = el('svg', { viewBox: '0 0 520 244', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f, more) => el('button', { type: 'button', onclick: f, ...more }, s);
  const up = c => (!lamp || c.l === lamp) && (!shed || c.p === shed);
  function share() { const left = CABS.filter(up); return [left.filter(c => c.c === 'y').length, left.length]; }
  function draw() {
    const [y, n] = share(), W = 440; svg.replaceChildren();
    CABS.forEach((c, i) => {
      const x = 12 + (i % 18) * 27.8, h = 10 + Math.floor(i / 18) * 34, on = up(c);
      svg.append(el('rect', { x, y: h, width: 23, height: 29, rx: 3, fill: on ? (c.c === 'y' ? YELLOW : BLUE) : GREY, stroke: INK, 'stroke-width': on ? 1.3 : .4 }));
      if (on) svg.append(c.l === 'round' ? el('circle', { cx: x + 11.5, cy: h + 14.5, r: 6, fill: '#fff', stroke: INK }) : el('rect', { x: x + 6, y: h + 9, width: 11, height: 11, fill: '#fff', stroke: INK }));
    });
    svg.append(el('rect', { x: 40, y: 166, width: W, height: 28, fill: BLUE, stroke: INK }), el('rect', { x: 40, y: 166, width: W * y / n, height: 28, fill: YELLOW, stroke: INK }));
    svg.append(el('line', { x1: 40 + W / 2, y1: 158, x2: 40 + W / 2, y2: 202, stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '5 4' }), el('text', { x: 40 + W / 2, y: 218, 'text-anchor': 'middle', 'font-size': 12, fill: RED }, '1/2'));
    const s = t(`${y} yellow of ${n} cards`, `${y} thẻ vàng trên ${n} thẻ`);
    svg.append(el('text', { x: 40, y: 236, 'font-size': 14, fill: INK }, s)); svg.setAttribute('aria-label', s);
    for (const [list, now] of [[lamps, lamp], [sheds, shed]]) list.forEach(([b, v]) => { b.setAttribute('aria-pressed', String(v === now)); b.style.fontWeight = v === now ? '700' : ''; b.disabled = done; });
    next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
  }
  function look() {
    const [y, n] = share(), j = JOBS[job]; done = Boolean(j.ok(y, n));
    say.textContent = done ? t(...j.end) : `${t(...j.tell)} ${t(`Now it is ${y} of ${n}.`, `Bây giờ là ${y} trên ${n}.`)}`; draw();
  }
  const choose = (list, set) => list.map(([v, name]) => [button(name, () => { set(v); look(); }), v]);
  const lamps = choose(LAMP, v => { lamp = v; }), sheds = choose(SHED, v => { shed = v; });
  const next = button(t('Next order', 'Lệnh tiếp theo'), () => { job += 1; begin(); });
  function begin() { lamp = ''; shed = ''; done = false; say.textContent = t(...JOBS[job].tell); draw(); }
  box.append(svg, say, el('div', { class: 'row' }, t('Known about the lamp: ', 'Biết về cây đèn: '), ...lamps.flatMap(([b]) => [b, ' '])), el('div', { class: 'row' }, t('Known about the shed: ', 'Biết về nhà rửa xe: '), ...sheds.flatMap(([b]) => [b, ' '])),
    el('div', { class: 'row' }, next, button(t('This order again', 'Làm lại lệnh này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
