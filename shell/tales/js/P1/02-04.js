Tales.start('mean-stairs', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GOLD = '#c79a2b', SAND = '#e6d6b8';
  const JOBS = [
    { n: 10, k: 4, f: 6, free: 'f', tell: ['Ten steps. How high must the first one be, so that no step has a bend and the gallery is exactly at 100 of 100?', 'Mười bậc. Bậc đầu phải cao bao nhiêu để không bậc nào bị gãy và ban công nằm đúng ở 100 trên 100?'], end: ['Ten of 100. The fourth step is at 40 of 100.', 'Mười trên 100. Bậc thứ tư nằm ở 40 trên 100.'] },
    { n: 20, k: 4, f: 8, free: 'f', tell: ['A dearer lamp: she needs twenty coins, and she still has four. Build the stairs again.', 'Một ngọn đèn đắt hơn: bà cần hai mươi đồng, và vẫn có bốn. Hãy dựng lại cầu thang.'], end: ['Five of 100. Now the fourth step is only at 20 of 100.', 'Năm trên 100. Bây giờ bậc thứ tư chỉ nằm ở 20 trên 100.'] },
    { n: 10, k: 4, free: 'n', ok: (k, n) => n === 5, tell: ['Four coins. Corlod wants to reach her goal in at least 80 of 100 cases, and the goal must be more than four. Where does she have to stop?', 'Có bốn đồng. Bà Corlod muốn đạt mục tiêu ít nhất 80 trên 100 lần, và mục tiêu phải nhiều hơn bốn. Bà phải dừng ở đâu?'], end: ['At five. Whoever wants little often gets it, but it is only one coin.', 'Ở năm đồng. Muốn ít thì hay được, nhưng chỉ được thêm một đồng.'] },
    { n: 10, k: 4, free: 'k', ok: (k, n) => k === 8, tell: ['Ten coins are needed, and it shall work in at least 75 of 100 cases. What is the smallest number of coins with which she may start?', 'Cần mười đồng, và phải được ít nhất 75 trên 100 lần. Lúc bắt đầu bà phải có ít nhất mấy đồng?'], end: ['Eight. She had them too, at half past seven on Wednesday, and it was still not enough.', 'Tám đồng. Tối thứ Tư bà cũng từng có đủ tám đồng, vậy mà vẫn chưa xong.'] }];
  let job = 0, n, k, f, done = false, note = '';
  const svg = el('svg', { viewBox: '0 0 520 290', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), crowd = el('p', { 'aria-live': 'polite' }), what = el('span', {});
  const button = (s, g, more) => el('button', { type: 'button', onclick: g, ...more }, s);
  const word = (x, y, s, fill, size = 14, at = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': at, fill }, s);
  const free = () => JOBS[job].free, high = i => free() === 'f' ? f * i : 100 * i / n, round = x => Math.round(x);
  function draw() {
    const w = 440 / (n + 1), Y = 255; svg.replaceChildren(el('line', { x1: 40, x2: 488, y1: Y - 200, y2: Y - 200, stroke: RED, 'stroke-width': 1.5, 'stroke-dasharray': '6 5' }), word(34, Y - 195, '100', RED, 13, 'end'), word(34, Y + 5, '0', INK, 13, 'end'));
    for (let i = 0; i <= n; i += 1) {
      const top = i === n && free() === 'f' ? 100 : high(i), h = Math.max(1.5, 2 * Math.min(top, 118));
      svg.append(el('rect', { x: 42 + w * i, y: Y - h, width: w - 2, height: h, fill: i === k ? GOLD : SAND, stroke: i === n && Math.abs(high(n) - 100) > 1e-9 ? RED : INK }));
    }
    if (free() === 'f' && f * n !== 100) svg.append(el('circle', { cx: 42 + w * (n - .5), cy: Y - 200, r: 6, fill: 'none', stroke: RED, 'stroke-width': 3 }));
    const s = t(`Step ${k} of ${n}: ${round(high(k))} of 100`, `Bậc ${k} trên ${n}: ${round(high(k))} trên 100`);
    svg.append(el('line', { x1: 40, x2: 488, y1: Y, y2: Y, stroke: INK, 'stroke-width': 2 }), word(42 + w * (k + .5), Y + 18, `${k}`, INK), word(42 + w * (n + .5), Y + 18, `${n}`, INK), word(170, 24, s, INK, 16)); svg.setAttribute('aria-label', s);
    what.textContent = { f: t(`First step: ${f} of 100 `, `Bậc đầu: ${f} trên 100 `), n: t(`She stops at ${n} `, `Bà dừng ở ${n} đồng `), k: t(`She starts with ${k} `, `Bà bắt đầu với ${k} đồng `) }[free()];
    const v = { f, n, k }[free()], lo = { f: 1, n: k + 1, k: 1 }[free()], hi = { f: 20, n: 20, k: n - 1 }[free()];
    less.disabled = done || v <= lo; more.disabled = done || v >= hi; tell.disabled = done; play.disabled = !done;
    next.style.display = done && job < JOBS.length - 1 ? '' : 'none'; crowd.textContent = note;
  }
  const move = d => () => { if (free() === 'f') f += d; else if (free() === 'n') n += d; else k += d; draw(); };
  function answer() {
    const j = JOBS[job], p = round(100 * k / n);
    if (j.free === 'f' ? f * n === 100 : j.ok(k, n)) { done = true; say.textContent = t(...j.end); }
    else if (j.free === 'f') say.textContent = f * n > 100 ? t(`There is a bend at the top. With equal steps you would come to ${f * n}, and the gallery is at 100.`, `Cầu thang bị gãy ở trên cùng. Bậc nào cũng bằng nhau thì bạn lên đến ${f * n}, mà ban công ở 100.`) : t(`There is a bend at the top. With equal steps you come only to ${f * n}, and the last one has to jump.`, `Cầu thang bị gãy ở trên cùng. Bậc nào cũng bằng nhau thì bạn chỉ lên đến ${f * n}, và bậc cuối phải nhảy vọt.`);
    else if (j.free === 'n') say.textContent = t(`From ${k} to ${n} it works in about ${p} of 100 cases. That is too seldom.`, `Từ ${k} đến ${n} thì được khoảng ${p} trên 100 lần. Thế là còn ít quá.`);
    else say.textContent = k / n < .75 ? t(`With ${k} coins it is ${p} of 100. That is too seldom.`, `Với ${k} đồng thì được ${p} trên 100. Thế là còn ít quá.`) : t(`With ${k} coins it is ${p} of 100. But fewer coins would do.`, `Với ${k} đồng thì được ${p} trên 100. Nhưng ít đồng hơn cũng đủ.`);
    draw();
  }
  function many() {
    let up = 0, all = 0, long = 0;
    for (let i = 0; i < 100; i += 1) { let c = k, r = 0; while (c > 0 && c < n) { c += Math.random() < .5 ? 1 : -1; r += 1; } if (c) up += 1; all += r; long = Math.max(long, r); }
    note = t(`A hundred players with ${k} coins: ${up} came to ${n}, and ${100 - up} got a biscuit. One game took about ${round(all / 100)} throws, and the longest one took ${long}.`, `Một trăm người chơi, mỗi người có ${k} đồng: ${up} người lên được ${n}, còn ${100 - up} người được bánh quy. Mỗi ván chừng ${round(all / 100)} lần tung, ván dài nhất ${long} lần.`);
    draw();
  }
  const less = button('−', move(-1), { 'aria-label': t('One less', 'Bớt một') }), more = button('+', move(1), { 'aria-label': t('One more', 'Thêm một') });
  const tell = button(t('That is it', 'Đúng thế này'), answer), play = button(t('Let a hundred people play', 'Cho một trăm người chơi'), many), next = button(t('Next order', 'Lệnh tiếp theo'), () => { job += 1; begin(); });
  function begin() { ({ n, k, f = 0 } = JOBS[job]); done = false; note = ''; say.textContent = t(...JOBS[job].tell); draw(); }
  box.append(svg, say, el('div', { class: 'row' }, what, less, ' ', more), el('div', { class: 'row' }, tell, play, next), crowd, el('div', { class: 'row' }, button(t('This order again', 'Làm lại lệnh này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
