Tales.start('clear-window', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', CLEAR = '#8fb8d4';
  const JOBS = [
    { p: .2, goal: .5, need: 4, tell: ['One fifth each night. Oliver wants to say "probably", so more than 0.5.', 'Mỗi đêm một phần năm. Oliver muốn được nói "có lẽ", tức là hơn 0,5.'], end: ['Four nights. After three it was 0.488, and that is just too little.', 'Bốn đêm. Sau ba đêm mới có 0,488, thiếu một chút xíu.'] },
    { p: .2, goal: .9, need: 11, tell: ['One fifth each night. Alice wants more than 0.9.', 'Mỗi đêm một phần năm. Alice muốn hơn 0,9.'], end: ['Eleven nights. The new rings are thin by now.', 'Mười một đêm. Mấy vòng mới giờ đã mỏng lắm.'] },
    { p: .2, goal: .99, need: 21, tell: ['One fifth each night. The officer wants more than 0.99.', 'Mỗi đêm một phần năm. Cô hải quan muốn hơn 0,99.'], end: ['Twenty-one nights. From one nine to two nines it takes ten nights more.', 'Hai mươi mốt đêm. Từ một số chín lên hai số chín mất thêm mười đêm.'] },
    { p: .5, goal: .99, need: 7, tell: ['Now it is the coin of the porter, with a half each time. He wants to see tails with more than 0.99.', 'Giờ là đồng xu của bác khuân vác, mỗi lần một nửa. Bác muốn thấy mặt sấp với hơn 0,99.'], end: ['Seven throws. If half of the mist goes each time, it goes fast.', 'Bảy lần tung. Mỗi lần tan nửa lớp hơi nước thì nhanh thật.'] },
    { p: .2, goal: 1, need: 0, tell: ['One fifth each night. The council wants it to be certain: exactly 1.', 'Mỗi đêm một phần năm. Hội đồng muốn chắc chắn: đúng bằng 1.'], end: ['Right. On no night is it 1. The 1 belongs to all the nights together.', 'Đúng. Không đêm nào được 1. Số 1 là của tất cả các đêm gộp lại.'] }];
  let job = 0, n, done;
  const svg = el('svg', { viewBox: '0 0 520 250', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), seen = k => 1 - (1 - JOBS[job].p) ** k;
  const num = x => { let d = 3; while (d < 9 && Number(x.toFixed(d)) === 1) d += 1; const s = Number(x.toFixed(d)) === 1 ? '0.' + '9'.repeat(9) : x.toFixed(d); return vi ? s.replace('.', ',') : s; };
  function draw() {
    const { goal } = JOBS[job], p = seen(n); svg.replaceChildren();
    svg.append(el('circle', { cx: 130, cy: 125, r: 112, fill: '#b08a5b', stroke: INK }), el('circle', { cx: 130, cy: 125, r: 102, fill: '#f4f5f7', stroke: INK }));
    for (let k = Math.min(n, 60); k > 0; k -= 1) svg.append(el('circle', { cx: 130, cy: 125, r: 102 * Math.sqrt(seen(k)), fill: CLEAR, stroke: '#fff', 'stroke-width': k < 8 ? 2 : .7 }));
    svg.append(el('rect', { x: 280, y: 66, width: 220, height: 24, fill: '#f4f5f7', stroke: INK }), el('rect', { x: 280, y: 66, width: 220 * p, height: 24, fill: CLEAR, stroke: INK }));
    svg.append(el('line', { x1: 280 + 220 * goal, y1: 56, x2: 280 + 220 * goal, y2: 100, stroke: RED, 'stroke-width': 3 }), el('text', { x: 280 + 220 * goal, y: 48, 'text-anchor': 'middle', 'font-size': 15, fill: RED }, vi ? `${goal}`.replace('.', ',') : `${goal}`));
    svg.append(el('text', { x: 390, y: 162, 'text-anchor': 'middle', 'font-size': 44, fill: '#7c3aed' }, `${n}`), el('text', { x: 390, y: 196, 'text-anchor': 'middle', 'font-size': 18, fill: INK }, n ? num(p) : '0'));
    svg.setAttribute('aria-label', t(`After ${n} nights ${n ? num(p) : 0} of the window is clear.`, `Sau ${n} đêm, ${n ? num(p) : 0} ô cửa đã trong.`));
    less.disabled = done || n === 0; [one, ten, enough, noneB].forEach(b => { b.disabled = done; }); next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
  }
  function win() { done = true; say.textContent = t(...JOBS[job].end); draw(); }
  function move(d) { n = Math.max(0, Math.min(200, n + d)); say.textContent = t(...JOBS[job].tell); draw(); }
  function check() {
    const { need, goal } = JOBS[job];
    if (need && n === need) { win(); return; }
    if (!need) say.textContent = n < 60 ? t('There is still mist on the window. Add more nights.', 'Trên cửa vẫn còn hơi nước. Thêm đêm nữa xem.') : t('One cannot see the mist now. But each night four fifths of it stay. Is there a night on which nothing is left?', 'Giờ thì mắt không thấy hơi nước nữa. Nhưng đêm nào cũng còn lại bốn phần năm. Có đêm nào mà không còn gì không?');
    else if (seen(n) <= goal) say.textContent = t('Not yet. The clear part has not passed the red mark.', 'Chưa đủ. Phần trong chưa vượt qua vạch đỏ.');
    else say.textContent = t('That is enough, but it is more than enough. Take a night away and look again.', 'Đủ rồi, nhưng thừa. Bớt một đêm rồi nhìn lại xem.');
  }
  function none() {
    if (!JOBS[job].need) { win(); return; }
    say.textContent = t('It can be done. Each night wipes a part of the mist that is still there.', 'Làm được đấy. Mỗi đêm lau đi một phần của lớp hơi nước còn lại.');
  }
  function begin() { n = 0; done = false; say.textContent = t(...JOBS[job].tell); draw(); }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const less = button(t('One less', 'Bớt một'), () => move(-1)), one = button(t('One more', 'Thêm một'), () => move(1)), ten = button(t('Ten more', 'Thêm mười'), () => move(10));
  const enough = button(t('This is the first one that is enough', 'Đến đây là vừa đủ'), check), noneB = button(t('No number is enough', 'Bao nhiêu cũng không đủ'), none), next = button(t('Next wish', 'Yêu cầu tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, less, one, ten), el('div', { class: 'row' }, enough, noneB, next, button(t('This wish again', 'Làm lại yêu cầu này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
