Tales.start('butter-knife', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', BUTTER = '#f5cf5b', RED = '#c2410c';
  const PART = ['', '¼', '½', '¾'], show = q => q === 0 ? '0' : (q >= 4 ? String(Math.floor(q / 4)) : '') + PART[q % 4];   // quarters
  const JOBS = [   // wide and there are in quarters of an hour, have is the thickness that lies on the first part already
    { wide: 4, part: 0, have: 0, ask: ['A slice of one hour. How thick does the pat lie on it?', 'Một lát dài một giờ. Miếng bơ nằm trên đó dày bao nhiêu?'], yes: ['One hour times 1 per hour. That is one pat.', 'Một giờ nhân với 1 mỗi giờ. Đúng một miếng bơ.'] },
    { wide: 2, part: 0, have: 0, ask: ['A slice of half an hour. The pat is the same.', 'Một lát dài nửa giờ. Miếng bơ thì vẫn thế.'], yes: ['Thickness 2, and nobody has complained. The butter is still one pat.', 'Độ dày 2, và chẳng ai khiếu nại. Bơ thì vẫn chỉ một miếng.'] },
    { wide: 8, part: 0, have: 0, ask: ['Corlod came early. Her slice is two hours long.', 'Bà Corlod đến sớm. Lát bánh của bà dài hai giờ.'], yes: ['Thickness ½. One can see the holes in the bread.', 'Độ dày ½. Nhìn thấy cả lỗ trên bánh.'] },
    { wide: 4, part: 2, have: 6, ask: ['On the first half hour the butter already lies 1½ thick. How thick does the rest lie on the second half hour?', 'Nửa giờ đầu đã có bơ dày 1½. Phần bơ còn lại trải lên nửa giờ sau thì dày bao nhiêu?'], yes: ['Three quarters of the pat were used up. One quarter on half an hour, that is ½.', 'Đã dùng hết ba phần tư miếng bơ. Một phần tư trải lên nửa giờ thì dày ½.'] },
    { wide: 0, part: 0, have: 0, ask: ['The slice of the cook. It is exactly ten past four, and not a bit wider.', 'Lát bánh của ông đầu bếp. Nó là đúng bốn giờ mười, không rộng hơn tí nào.'] }];
  let job = 0, q = 0, done = false;
  const svg = el('svg', { viewBox: '0 0 520 230', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const slide = el('input', { type: 'range', min: 0, max: 24, step: 1, value: 0, 'aria-label': t('Thickness of the butter', 'Độ dày của bơ'), style: 'width:100%;min-height:44px' });
  const used = () => { const J = JOBS[job]; return J.part * J.have + (J.wide - J.part) * q; };   // in sixteenths of a pat
  const word = (x, y, s, c = INK, size = 16) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill: c }, s);
  const rect = (x, y, w, h, fill, line, more) => el('rect', { x, y, width: w, height: h, fill, stroke: line, 'stroke-width': 1.8, ...more });
  function draw() {
    const J = JOBS[job], W = 48 * J.wide, left = 280 - W / 2, H = 6.2, y = 180;
    svg.replaceChildren(rect(20, 30, 40, 40, BUTTER, INK), word(40, 92, '1'), el('path', { d: `M84 ${y} V20 M78 ${y - 24.8} H90 M78 ${y - 49.6} H90 M78 ${y - 99.2} H90 M78 ${y - 148.8} H90`, stroke: INK, 'stroke-width': 1.4, fill: 'none' }), word(104, y - 19, '1', INK, 14), word(104, y - 44, '2', INK, 14), word(104, y - 94, '4', INK, 14), word(104, y - 143, '6', INK, 14));
    if (J.wide) svg.append(rect(left, y, W, 24, '#ead2a4', '#a9773c', { rx: 7 }));
    else svg.append(el('path', { d: `M280 ${y} V${y + 24}`, stroke: '#a9773c', 'stroke-width': 1.4 }));
    if (J.part) svg.append(rect(left, y - J.have * H, 48 * J.part, J.have * H, '#d9b445', INK));
    if (q) svg.append(J.wide ? rect(left + 48 * J.part, y - q * H, 48 * (J.wide - J.part), q * H, BUTTER, INK) : el('path', { d: `M280 ${y} V${y - q * H}`, stroke: RED, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }));
    if (q) svg.append(word(280 + W / 2 + 24, y - q * H / 2 + 5, show(q), RED, 18));
    svg.append(word(280, 224, J.wide ? `${show(J.wide)} h` : '4.10'));
    svg.setAttribute('aria-label', t(`A slice of ${show(J.wide)} hours, thickness ${show(q)}.`, `Lát bánh dài ${show(J.wide)} giờ, độ dày ${show(q)}.`));
    slide.value = q; slide.disabled = spread.disabled = never.disabled = done; next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
  }
  function begin() { q = 0; done = false; say.textContent = t(...JOBS[job].ask); draw(); }
  function measure() {
    const J = JOBS[job], n = used();
    if (!J.wide) say.textContent = t(`Thickness ${show(q)}, width nought. There is no butter on it. The whole pat is still in your hand.`, `Độ dày ${show(q)}, bề rộng bằng không. Trên đó chẳng có tí bơ nào. Cả miếng bơ vẫn còn trong tay bạn.`);
    else if (n < 16) say.textContent = t('Some of the pat is left over. Spread it thicker.', 'Miếng bơ vẫn còn thừa. Hãy phết dày hơn.');
    else if (n > 16) say.textContent = t('That is more than one pat. The cook points to the rule.', 'Thế là hơn một miếng bơ. Ông đầu bếp chỉ tay lên nội quy.');
    else { done = true; say.textContent = t(...J.yes); }
    draw();
  }
  function refuse() {
    if (JOBS[job].wide) { say.textContent = t('It can be done. The slice has a width.', 'Được chứ. Lát bánh có bề rộng mà.'); return; }
    done = true; say.textContent = t('Right. A slice without width has no butter, however thick you spread. So 4.10 has a thickness only together with its neighbours, and never a pat of its own. The ship with the lamps can do it: a quarter of its butter lies on one dot. But that is no thickness, that is a step.', 'Đúng. Lát bánh không có bề rộng thì chẳng có bơ, phết dày đến đâu cũng vậy. Nên 4.10 chỉ có độ dày khi đứng cùng hàng xóm của nó, chứ không bao giờ có riêng một miếng bơ. Con tàu chở đèn thì làm được: một phần tư bơ của nó nằm trên đúng một điểm. Nhưng đó không phải là độ dày, đó là một cái bậc.'); draw();
  }
  slide.addEventListener('input', () => { q = Number(slide.value); draw(); });
  const spread = button(t('Spread it', 'Phết bơ'), measure), never = button(t('It cannot be done', 'Không thể được'), refuse), next = button(t('Next slice', 'Lát tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, slide, el('div', { class: 'row' }, spread, never), el('div', { class: 'row' }, next, button(t('This slice again', 'Làm lại lát này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
