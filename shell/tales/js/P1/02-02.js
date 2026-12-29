Tales.start('window-witness', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', YELLOW = '#f2c230', PALE = '#fae9ac', BLUE = '#5b86b8', MIST = '#dbe6f0';
  const JOBS = [
    { y: 5, k: 8, free: 'y', ok: (a, b, y) => a > b && y === 7, tell: ['The witness is right eight times of ten. What is the smallest number of yellow cabs with which the court may say "probably yellow"?', 'Nhân chứng đúng tám lần trong mười lần. Phải có ít nhất bao nhiêu taxi vàng thì tòa mới được nói "có lẽ là xe vàng"?'], end: ['Seven. With six it is exactly a half, and a half is not yet "probably".', 'Bảy chiếc. Với sáu chiếc thì đúng một nửa, mà một nửa thì chưa phải là "có lẽ".'] },
    { y: 12, k: 9, free: 'y', ok: (a, b, y) => a < b && y > 0, tell: ['A better witness: right nine times of ten. He says "yellow", and it shall probably be a blue one all the same. There must be at least one yellow cab.', 'Một nhân chứng giỏi hơn, đúng chín lần trong mười lần. Ông ấy nói "vàng", vậy mà có lẽ vẫn phải là xe xanh. Phải có ít nhất một taxi vàng.'], end: ['So few yellow ones, and even a very good witness is probably wrong when he says "yellow".', 'Xe vàng ít đến thế thì ngay cả một nhân chứng rất giỏi cũng có lẽ sai khi nói "vàng".'] },
    { y: 5, k: 8, free: 'k', ok: (a, b, y, k) => k === 5, tell: ['Five yellow cabs, as in the tale. Find a witness whose word is worth nothing, so that the sixth stays a sixth.', 'Năm taxi vàng như trong truyện. Hãy tìm một nhân chứng nói cũng như không, để một phần sáu vẫn là một phần sáu.'], end: ['Right five times of ten. A coin could stand at the window in his place.', 'Đúng năm lần trong mười lần. Thay ông ấy bằng một đồng xu đứng bên cửa sổ cũng được.'] },
    { y: 5, k: 8, free: 'k', ok: (a, b, y, k) => k === 0, tell: ['Now the court wants to be completely sure. The perfect witness is on holiday, so ten of ten cannot be had.', 'Bây giờ tòa muốn chắc chắn hoàn toàn. Nhân chứng đúng mười lần trong mười lần thì đang đi nghỉ, nên không mời được.'], end: ['He is always wrong. When he says "yellow", it was a blue one for sure. He is as good as the perfect one, if one knows it.', 'Ông ấy lúc nào cũng sai. Hễ ông nói "vàng" thì chắc chắn là xe xanh. Biết trước điều đó thì ông cũng quý như người lúc nào cũng đúng.'] }];
  let job = 0, y, k, done = false;
  const svg = el('svg', { viewBox: '0 0 520 262', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f, more) => el('button', { type: 'button', onclick: f, ...more }, s);
  const rect = (x, h, w, d, fill, more) => el('rect', { x, y: h, width: w, height: d, fill, ...more });
  function draw() {
    const a = y * k, b = (30 - y) * (10 - k), W = 400; svg.replaceChildren();
    for (let i = 0; i < 30; i += 1) for (let j = 0; j < 10; j += 1) {
      const own = i < y, yes = own ? j >= 10 - k : j >= k;
      svg.append(rect(20 + 16 * i, 10 + 15 * j, 15, 14, own ? (yes ? YELLOW : PALE) : (yes ? BLUE : MIST)));
    }
    svg.append(rect(60, 184, W, 26, '#fff', { stroke: INK }));
    if (a + b) svg.append(rect(60, 184, W * a / (a + b), 26, YELLOW, { stroke: INK }), rect(60 + W * a / (a + b), 184, W * b / (a + b), 26, BLUE, { stroke: INK }));
    svg.append(el('line', { x1: 260, y1: 176, x2: 260, y2: 218, stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '5 4' }), el('text', { x: 260, y: 233, 'text-anchor': 'middle', 'font-size': 12, fill: RED }, '1/2'));
    const s = a + b ? t(`He says "yellow" on ${a + b} of 300 evenings. On ${a} of them it is true.`, `Ông ấy nói "vàng" ${a + b} lần trong 300 buổi tối. Trong đó ${a} lần là đúng.`) : t('He never says "yellow".', 'Ông ấy không bao giờ nói "vàng".');
    svg.append(el('text', { x: 260, y: 254, 'text-anchor': 'middle', 'font-size': 14, fill: INK }, s)); svg.setAttribute('aria-label', s);
    const { free } = JOBS[job];
    yellow.textContent = t(`Yellow cabs: ${y} of 30 `, `Taxi vàng: ${y} trên 30 `); eyes.textContent = t(`The witness is right: ${k} of 10 `, `Nhân chứng đúng: ${k} trên 10 `);
    yLess.disabled = done || free !== 'y' || y === 0; yMore.disabled = done || free !== 'y' || y === 30; kLess.disabled = done || free !== 'k' || k === 0; kMore.disabled = done || free !== 'k' || k === 9;
    tell.disabled = done; next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
  }
  function answer() {
    const a = y * k, b = (30 - y) * (10 - k), j = JOBS[job];
    if (j.ok(a, b, y, k)) { done = true; say.textContent = t(...j.end); }
    else if (a === b) say.textContent = t(`${a} and ${b}. That is exactly a half, so it is not "probably" in either direction.`, `${a} và ${b}. Đúng một nửa, nên nghiêng về bên nào cũng chưa phải là "có lẽ".`);
    else if (j.free === 'y') say.textContent = a > b ? t(`${a} of ${a + b}: probably yellow.`, `${a} trên ${a + b}: có lẽ là xe vàng.`) + (job ? t(' The court wants the opposite.', ' Tòa muốn điều ngược lại.') : t(' But fewer would do.', ' Nhưng ít hơn cũng đủ.')) : t(`${a} of ${a + b}: probably a blue one.`, `${a} trên ${a + b}: có lẽ là xe xanh.`) + (y ? '' : t(' And there is no yellow cab at all.', ' Mà cũng chẳng có chiếc taxi vàng nào.'));
    else say.textContent = t(`${a} of ${a + b}. Before he spoke, it was 5 of 30. Look at the order again.`, `${a} trên ${a + b}. Trước khi ông ấy nói thì là 5 trên 30. Hãy đọc lại lệnh.`);
    draw();
  }
  const step = f => () => { f(); draw(); };
  const yellow = el('span', {}), eyes = el('span', {});
  const yLess = button('−', step(() => { y -= 1; }), { 'aria-label': t('One yellow cab less', 'Bớt một taxi vàng') }), yMore = button('+', step(() => { y += 1; }), { 'aria-label': t('One yellow cab more', 'Thêm một taxi vàng') });
  const kLess = button('−', step(() => { k -= 1; }), { 'aria-label': t('A worse witness', 'Nhân chứng kém hơn') }), kMore = button('+', step(() => { k += 1; }), { 'aria-label': t('A better witness', 'Nhân chứng giỏi hơn') });
  const tell = button(t('Tell the court', 'Thưa với tòa'), answer), next = button(t('Next order', 'Lệnh tiếp theo'), () => { job += 1; begin(); });
  function begin() { ({ y, k } = JOBS[job]); done = false; say.textContent = t(...JOBS[job].tell); draw(); }
  box.append(svg, say, el('div', { class: 'row' }, yellow, yLess, ' ', yMore), el('div', { class: 'row' }, eyes, kLess, ' ', kMore), el('div', { class: 'row' }, tell, next, button(t('This order again', 'Làm lại lệnh này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
