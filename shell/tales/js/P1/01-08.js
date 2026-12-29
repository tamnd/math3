Tales.start('pushed-nails', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', PAPER = '#fffdf6', N = 12;
  const COLOURS = [RED, '#7c3aed', '#2f7d5b', '#d08a1d', '#2f6fb0', '#8a5a3c'], SIGNS = 'ABC';
  // step: one may push by this many spots; the spots with the same rest are one family
  const JOBS = [
    { step: 3, right: '1/4', offer: ['1/3', '1/4', '3/4'], tell: ['You may push by three spots, or six, or nine. So there are three families, A, B and C. Drive one nail into each family.', 'Được đẩy ba, sáu hoặc chín chỗ. Vậy có ba họ là A, B và C. Hãy đóng một chiếc đinh vào mỗi họ.'], end: ['Four pushes fill the floor, and all weigh alike. So the nails weigh 1/4.', 'Bốn lần đẩy phủ kín sàn, và lần nào cũng nặng như nhau. Vậy đám đinh nặng 1/4.'] },
    { step: 2, right: '1/6', offer: ['1/2', '1/4', '1/6'], tell: ['Now you may push by two spots, by four, by six and so on. There are two families. Drive one nail into each.', 'Giờ được đẩy hai chỗ, bốn chỗ, sáu chỗ, cứ thế. Có hai họ. Hãy đóng một chiếc đinh vào mỗi họ.'], end: ['Six pushes, all alike. So the nails weigh 1/6. More pushes, less weight.', 'Sáu lần đẩy, như nhau cả. Vậy đám đinh nặng 1/6. Càng đẩy được nhiều lần thì càng nhẹ.'] },
    { all: true, offer: ['1/4', '1/1000', '0'], tell: ['Now the real corridor. You may push by each fraction, and the pushes are a list without an end. All together they fill the floor once. What do the nails weigh?', 'Giờ là hành lang thật. Được đẩy theo mọi phân số, và các lần đẩy là một danh sách không có cuối. Gộp lại chúng phủ kín sàn đúng một lần. Đám đinh nặng bao nhiêu?'], end: ['Right. Nought is too little, and anything more is too much. The box stays empty, and the officer stamps it.', 'Đúng. Số không thì quá nhẹ, còn hơn thế một chút cũng quá nặng. Cái ô để trống, và cô hải quan đóng dấu vào đó.'] }];
  let job = 0, nails, shown, done, timer = null;
  const svg = el('svg', { viewBox: '0 0 520 190', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = 20, W = 40, button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const spots = Array.from({ length: N }, (_, k) => button(String(k + 1), () => nail(k))), pushes = () => N / JOBS[job].step;
  const row = el('div', { class: 'row' }, ...spots), choice = el('div', { class: 'row' });
  const full = () => !JOBS[job].all && nails.size === JOBS[job].step, stop = () => { if (timer) clearInterval(timer); timer = null; };
  function draw() {
    const J = JOBS[job]; svg.replaceChildren(); row.style.display = J.all ? 'none' : '';
    for (let k = 0; k < N; k += 1) {
      const x = X + W * k;
      svg.append(el('rect', { x, y: 34, width: W, height: 36, fill: PAPER, stroke: INK, 'stroke-width': J.all ? 0 : 1.2, style: 'cursor:pointer', onclick: () => nail(k) }));
      if (!J.all) svg.append(el('text', { x: x + W / 2, y: 26, 'text-anchor': 'middle', 'font-size': 14, fill: INK }, SIGNS[k % J.step]));
      if (!J.all && nails.has(k)) svg.append(el('circle', { cx: x + W / 2, cy: 52, r: 9, fill: RED }));
      let by = -1; if (!J.all) for (let p = 0; p < shown; p += 1) if (nails.has(((k - p * J.step) % N + N) % N)) by = p;
      svg.append(el('rect', { x, y: 110, width: W, height: 44, fill: by < 0 ? '#e6d8bd' : COLOURS[by], stroke: INK, 'stroke-width': J.all ? 0 : 1.2 }));
      spots[k].setAttribute('aria-pressed', String(nails.has(k))); spots[k].disabled = shown > 0 || done;
      spots[k].setAttribute('aria-label', J.all ? String(k + 1) : t(`Spot ${k + 1}, family ${SIGNS[k % J.step]}`, `Chỗ ${k + 1}, họ ${SIGNS[k % J.step]}`));
    }
    if (J.all) svg.append(el('rect', { x: X, y: 34, width: W * N, height: 36, fill: 'none', stroke: INK, 'stroke-width': 1.2 }), el('rect', { x: X, y: 110, width: W * N, height: 44, fill: 'none', stroke: INK, 'stroke-width': 1.2 }), el('text', { x: 260, y: 60, 'text-anchor': 'middle', 'font-size': 24, fill: RED }, '?'), el('text', { x: 260, y: 140, 'text-anchor': 'middle', 'font-size': 24, fill: INK }, '1'));
    svg.setAttribute('aria-label', J.all ? t('A corridor that weighs one, and nails that nobody can show.', 'Một hành lang nặng bằng một, và đám đinh không ai chỉ ra được.') : t(`A corridor with twelve spots, ${nails.size} nails, ${shown} pushes shown.`, `Hành lang có mười hai chỗ, ${nails.size} chiếc đinh, đã đẩy ${shown} lượt.`));
    push.style.display = full() && !shown ? '' : 'none'; next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
    choice.replaceChildren(); if (!done && (J.all || shown === pushes())) choice.append(...J.offer.map(s => button(s, () => weigh(s))), ...(J.all ? [button(t('No number fits', 'Không số nào hợp'), () => weigh(''))] : []));
  }
  function nail(k) {
    const J = JOBS[job]; if (J.all || shown || done) return;
    if (nails.has(k)) nails.delete(k); else {
      if ([...nails].some(v => v % J.step === k % J.step)) { say.textContent = t(`Family ${SIGNS[k % J.step]} has a nail already. With two of them, a push would bring one onto the other.`, `Họ ${SIGNS[k % J.step]} đã có đinh rồi. Nếu có hai chiếc thì khi đẩy, chiếc này sẽ đè lên chiếc kia.`); return; }
      nails.add(k);
    }
    say.textContent = full() ? t('Each family has its nail. Now push.', 'Họ nào cũng có đinh rồi. Giờ thì đẩy.') : t(...J.tell); draw();
  }
  function go() {
    shown = 1; draw(); stop();
    timer = setInterval(() => { shown += 1; if (shown >= pushes()) { stop(); say.textContent = t(`After ${pushes()} pushes each spot has its colour once. What do your nails weigh, if the floor weighs one?`, `Sau ${pushes()} lượt, mỗi chỗ có màu đúng một lần. Nếu cả sàn nặng bằng một thì đám đinh của bạn nặng bao nhiêu?`); } draw(); }, 450);
    say.textContent = t('The first colour is the nails themselves, pushed by nought.', 'Màu đầu tiên là chính đám đinh, đẩy đi không chỗ nào.');
  }
  function weigh(s) {
    const J = JOBS[job];
    if (J.all && s) { say.textContent = s === '0' ? t('Then each push weighs nought, and the whole list weighs nought. But the corridor weighs one.', 'Vậy lần đẩy nào cũng nặng không, và cả danh sách nặng không. Nhưng hành lang nặng bằng một.') : t(`Then ${s === '1/4' ? 'five' : 'a thousand and one'} pushes weigh more than one, and there are still pushes to come.`, `Vậy ${s === '1/4' ? 'năm' : 'một nghìn lẻ một'} lần đẩy đã nặng hơn một, mà vẫn còn lần đẩy nữa.`); return; }
    if (!J.all && s !== J.right) { say.textContent = t(`Not ${s}. Count the colours: there are ${pushes()}, all alike, and together they weigh one.`, `Không phải ${s}. Hãy đếm số màu: có ${pushes()} màu, nặng như nhau, và gộp lại là một.`); return; }
    done = true; say.textContent = t(...J.end); draw();
  }
  function begin() { stop(); nails = new Set(); shown = 0; done = false; say.textContent = t(...JOBS[job].tell); draw(); }
  const push = button(t('Push', 'Đẩy'), go), next = button(t('Next corridor', 'Hành lang tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, row, choice, el('div', { class: 'row' }, push, next, button(t('This corridor again', 'Làm lại hành lang này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
