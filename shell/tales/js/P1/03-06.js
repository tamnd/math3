Tales.start('both-sides', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', LAMP = '#f5cf5b';
  const num = v => v.toFixed(1).replace('.', vi ? ',' : '.'), clock = k => `${k < 0 ? 11 : k < 10 ? 12 : 13}.${String((k * 6 + 60) % 60).padStart(2, '0')}`;
  const JOBS = [   // lo and hi are the window of the fee, parts are the stretches in tenths of an hour
    { lo: 0, hi: 3.6, parts: [[-6, 6]], ask: ['The fee was at most 3.6 coins. When did the boat come?', 'Lệ phí nhiều nhất là 3,6 xu. Thuyền đã đến lúc nào?'], yes: ['Two stretches again, but they touch at noon and become one.', 'Vẫn là hai đoạn, nhưng chúng chạm nhau lúc giữa trưa nên thành một.'] },
    { lo: 1.6, hi: 4.9, parts: [[-7, -4], [4, 7]], ask: ['The fee was between 1.6 and 4.9 coins.', 'Lệ phí từ 1,6 đến 4,9 xu.'], yes: ['One stretch early, one stretch late.', 'Một đoạn sớm, một đoạn muộn.'] },
    { lo: 8.1, hi: 10, parts: [[-10, -9], [9, 10]], ask: ['The fee was 8.1 coins or more.', 'Lệ phí từ 8,1 xu trở lên.'], yes: ['Only one box on each side. Dear fees are rare. The salt boat was in the box on the left.', 'Mỗi bên chỉ có một ô. Lệ phí đắt thì hiếm. Thuyền muối đã nằm trong ô bên trái.'] },
    { lo: 1.6, hi: 4.9, parts: [[4, 7]], odd: true, ask: ['A new fee! Whoever is late pays as before. Whoever is early gets the same coins back. Somebody paid between 1.6 and 4.9 coins.', 'Lệ phí mới! Ai đến muộn vẫn trả như trước. Ai đến sớm thì được nhận lại đúng ngần ấy xu. Có người đã trả từ 1,6 đến 4,9 xu.'], yes: ['Now only one stretch belongs to it. This fee only climbs, so each fee has exactly one time, and nobody has to look left and right.', 'Bây giờ chỉ còn một đoạn. Lệ phí này chỉ có đi lên, nên mỗi mức lệ phí ứng với đúng một giờ, và chẳng ai phải ngó sang hai phía.'] }];
  let job = 0, a = -2, b = 2, marks = new Set(), done = false;
  const svg = el('svg', { viewBox: '0 0 520 262', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const word = (x, y, s, c = INK, size = 15, where = 'middle') => el('text', { x, y, 'text-anchor': where, 'font-size': size, fill: c }, s);
  const slider = name => el('input', { type: 'range', min: -10, max: 10, step: 1, value: 0, 'aria-label': name, style: 'width:100%;min-height:44px' });
  const from = slider(t('From', 'Từ')), to = slider(t('To', 'Đến')), fromText = el('span'), toText = el('span');
  const X = k => 270 + 22 * k, wanted = () => new Set(JOBS[job].parts.flatMap(([lo, hi]) => Array.from({ length: hi - lo }, (_, i) => lo + i)));
  function draw() {
    const J = JOBS[job], zero = J.odd ? 110 : 200, unit = J.odd ? 9 : 17, Y = z => zero - unit * z, fee = x => (J.odd && x < 0 ? -1 : 1) * x * x / 10;
    const curve = Array.from({ length: 101 }, (_, i) => -10 + i / 5).map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(fee(x)).toFixed(1)}`).join('');
    svg.replaceChildren(el('rect', { x: X(-10), y: Y(J.hi), width: 440, height: unit * (J.hi - J.lo), fill: LAMP, opacity: .45 }), word(X(-10) - 6, Y(J.hi) + 5, num(J.hi), RED, 15, 'end'), word(X(-10) - 6, Y(J.lo) + 5, num(J.lo), RED, 15, 'end'), el('path', { d: `M${X(-10)} ${Y(0)} H${X(10)}`, stroke: INK, 'stroke-width': 1 }), el('path', { d: curve, stroke: BLUE, 'stroke-width': 3, fill: 'none' }));
    for (let k = -10; k < 10; k++) svg.append(el('rect', { x: X(k), y: 210, width: 22, height: 22, fill: marks.has(k) ? LAMP : '#fff', stroke: INK, 'stroke-width': 1.3 }), ...(marks.has(k) ? [el('path', { d: `M${X(k) + 4} 228 L${X(k) + 18} 214`, stroke: INK, 'stroke-width': 1.6 })] : []));
    if (!done) svg.append(el('path', { d: `M${X(a)} 206 V236 M${X(b)} 206 V236 M${X(a)} 236 H${X(b)}`, stroke: RED, 'stroke-width': 3, fill: 'none' }));
    svg.append(...[-10, -5, 0, 5, 10].map(k => word(X(k), 256, clock(k))));
    svg.setAttribute('aria-label', t(`Marked boxes: ${marks.size} of 20.`, `Đã đánh dấu ${marks.size} trong 20 ô.`));
    from.value = a; to.value = b; fromText.textContent = `${t('From', 'Từ')} ${clock(a)}`; toText.textContent = `${t('To', 'Đến')} ${clock(b)}`;
    from.disabled = to.disabled = mark.disabled = wipe.disabled = ready.disabled = done; next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
  }
  function begin() { a = -2; b = 2; marks = new Set(); done = false; say.textContent = t(...JOBS[job].ask); draw(); }
  function check() {
    const J = JOBS[job], W = wanted(), wrong = [...marks].filter(k => !W.has(k)), missing = [...W].filter(k => !marks.has(k)), side = s => missing.length && missing.every(k => (k < 0) === (s < 0));
    if (!marks.size) say.textContent = t('Nothing is marked yet.', 'Chưa có ô nào được đánh dấu.');
    else if (J.odd && wrong.some(k => k < 0)) say.textContent = t('The early ones pay nothing now. They get money back.', 'Bây giờ ai đến sớm thì không trả gì. Họ còn được nhận tiền về.');
    else if (wrong.length) say.textContent = t('A box is marked where the fee lies outside the window. Look up from the box to the blue curve.', 'Có một ô được đánh dấu mà lệ phí ở đó nằm ngoài cửa sổ. Hãy nhìn từ ô ấy lên đường cong màu xanh.');
    else if (!J.odd && side(-1)) say.textContent = t('All of that is right, and it is only half. What about the early ones?', 'Tất cả đều đúng, nhưng mới được một nửa. Thế những lần đến sớm thì sao?');
    else if (!J.odd && side(1)) say.textContent = t('All of that is right, and it is only half. What about the late ones?', 'Tất cả đều đúng, nhưng mới được một nửa. Thế những lần đến muộn thì sao?');
    else if (missing.length) say.textContent = t('That is right, but there are more.', 'Đúng rồi, nhưng vẫn còn nữa.');
    else { done = true; say.textContent = `${t(...J.yes)} ${t(`${W.size} of 20 boxes, so the chance is ${W.size / 20}.`, `${W.size} trong 20 ô, vậy xác suất là ${String(W.size / 20).replace('.', ',')}.`)}`; }
    draw();
  }
  from.addEventListener('input', () => { a = Math.min(9, Number(from.value)); b = Math.max(b, a + 1); draw(); });
  to.addEventListener('input', () => { b = Math.max(-9, Number(to.value)); a = Math.min(a, b - 1); draw(); });
  const mark = button(t('Mark this stretch', 'Đánh dấu đoạn này'), () => { for (let k = a; k < b; k++) marks.add(k); say.textContent = t(`Marked boxes: ${marks.size}. Is that all?`, `Đã đánh dấu ${marks.size} ô. Đã hết chưa?`); draw(); });
  const wipe = button(t('Wipe the chalk away', 'Xóa phấn'), () => { marks = new Set(); say.textContent = t(...JOBS[job].ask); draw(); }), ready = button(t('That is all', 'Hết rồi'), check), next = button(t('Next slip', 'Tờ tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('label', {}, fromText, from), el('label', {}, toText, to), el('div', { class: 'row' }, mark, ready, wipe), el('div', { class: 'row' }, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
