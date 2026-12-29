Tales.start('two-drums', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BAND = '#ece7da', ROWS = 15;
  const JOBS = [
    { drums: 1, tell: ['One drum. On day n there are n balls in it. Turn it row by row. When does the case come for the last time?', 'Một trống. Ngày thứ n trong trống có n quả bóng. Hãy quay từng hàng một. Bao giờ vụ này được gọi lần cuối?'] },
    { drums: 2, tell: ['Two drums, and both must be red on the same day. Turn them row by row.', 'Hai trống, và cả hai phải ra đỏ trong cùng một ngày. Hãy quay từng hàng một.'] },
    { drums: 2, n: 40, tell: ['Two drums. Corlod can sleep if the chance that the case ever comes again is less than one in a hundred. After which day is this so for the first time?', 'Hai trống. Bà Corlod chỉ ngủ yên khi khả năng vụ này còn trở lại nhỏ hơn một phần trăm. Sau ngày nào thì lần đầu tiên được như thế?'], end: ['After day 100. From there on there is one in 101 left for the whole of eternity.', 'Sau ngày 100. Từ đó trở đi, cho đến mãi mãi về sau chỉ còn một phần 101.'] },
    { drums: 1, n: 100, never: true, tell: ['And with one drum? After which day is the chance that the case ever comes again less than one in a hundred?', 'Còn với một trống thì sao? Sau ngày nào thì khả năng vụ này còn trở lại nhỏ hơn một phần trăm?'], end: ['There is none. After each day the case still comes again, with chance one. Each row to come is half full.', 'Không có ngày nào. Sau bất cứ ngày nào vụ này cũng còn trở lại, với xác suất một. Hàng nào sau đó cũng có một nửa khả năng gặp ngày đỏ.'] }];
  let job = 0, n = 0, red = [], rows = 0, done = false;
  const svg = el('svg', { viewBox: '0 0 520 300', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), what = el('span', {});
  const button = (s, f, more) => el('button', { type: 'button', onclick: f, ...more }, s);
  const word = (x, y, s, fill, size = 12, at = 'end') => el('text', { x, y, 'font-size': size, 'text-anchor': at, fill }, s);
  const from = j => j ? 2 ** (j - 1) + 1 : 1, to = j => 2 ** j, num = x => x.toLocaleString(vi ? 'vi-VN' : 'en-US');
  function draw() {
    const j = JOBS[job], quiz = 'n' in j; svg.replaceChildren();
    for (let i = 0; i < ROWS; i += 1) {
      const y = 8 + 18.5 * i, on = quiz || i < rows;
      svg.append(el('rect', { x: 120, y, width: 350, height: 14, rx: 4, fill: BAND, opacity: on ? 1 : .35 }), word(112, y + 11.5, i < 2 ? `${to(i)}` : `${num(from(i))} - ${num(to(i))}`, on ? INK : '#b9b4a8'));
      if (quiz) { const a = Math.min(1, Math.max(0, (to(i) - Math.max(n, from(i) - 1)) / (to(i) - from(i) + 1))); svg.append(el('rect', { x: 120 + 350 * (1 - a), y, width: 350 * a, height: 14, rx: 4, fill: RED, opacity: .3 })); }
    }
    if (!quiz) red.forEach(d => { const i = Math.ceil(Math.log2(d)); if (i < rows) svg.append(el('circle', { cx: 128 + 334 * (d - from(i) + .5) / (to(i) - from(i) + 1), cy: 15 + 18.5 * i, r: 6, fill: RED })); });
    const seen = red.filter(d => d <= to(rows - 1)), last = seen[seen.length - 1];
    const s = quiz ? t(`Red: everything that is still to come after day ${n}`, `Màu đỏ: tất cả những gì còn ở phía trước sau ngày ${n}`) : rows ? t(`${num(to(rows - 1))} days, ${seen.length} red, the last one on day ${num(last)}`, `${num(to(rows - 1))} ngày, ${seen.length} ngày đỏ, lần cuối là ngày ${num(last)}`) : t('Nothing has been turned yet.', 'Chưa quay lần nào.');
    svg.append(word(260, 296, s, INK, 14, 'middle')); svg.setAttribute('aria-label', s);
    what.textContent = quiz ? t(`After day ${n} `, `Sau ngày ${n} `) : '';
    turn.style.display = all.style.display = quiz ? 'none' : ''; pick.style.display = quiz ? '' : 'none';
    turn.disabled = all.disabled = done; tell.disabled = never.disabled = done; steps.forEach(([d, b]) => { b.disabled = done || n + d < 1 || n + d > 300; });
    next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
  }
  function add(k) {
    rows = Math.min(ROWS, rows + k);
    if (rows === ROWS) {
      done = true; const last = red[red.length - 1], empty = Array.from({ length: ROWS }, (_, i) => i).filter(i => !red.some(d => d >= from(i) && d <= to(i))).length;
      say.textContent = JOBS[job].drums === 1 ? t(`Forty-five years, ${red.length} red days, and ${empty} of ${ROWS} rows without one. The last one so far was on day ${num(last)}. Nothing says that it was the last of all, for the next row has a half again.`, `Bốn mươi lăm năm, ${red.length} ngày đỏ, và ${empty} trên ${ROWS} hàng không có ngày nào. Lần gần nhất là ngày ${num(last)}. Chẳng có gì nói rằng đó là lần cuối, vì hàng sau lại có một nửa khả năng.`)
        : t(`Forty-five years, and the last red day was day ${num(last)}. For all the time after them there is less than one in 16,384 left. Turn again, and it ends on another day.`, `Bốn mươi lăm năm, và ngày đỏ cuối cùng là ngày ${num(last)}. Cho tất cả thời gian về sau chỉ còn chưa đến một phần 16.384. Quay lại lần nữa thì nó dừng ở một ngày khác.`);
    }
    draw();
  }
  function answer(none) {
    const j = JOBS[job];
    if (none ? j.never : !j.never && n === 100) { done = true; say.textContent = t(...j.end); }
    else if (none) say.textContent = t('There is such a day. Two drums give one in four, one in nine, one in sixteen, and all of this together is not much.', 'Có ngày như thế đấy. Hai trống cho một phần tư, một phần chín, một phần mười sáu, và gộp cả lại cũng chẳng bao nhiêu.');
    else if (j.never) say.textContent = t(`After day ${n} the days ${n + 1} to ${2 * n} have a half again, and so have the days up to ${4 * n}.`, `Sau ngày ${n} thì các ngày từ ${n + 1} đến ${2 * n} lại có một nửa khả năng, và các ngày đến ${4 * n} cũng thế.`);
    else say.textContent = t(`After day ${n} there is one in ${n + 1} left. `, `Sau ngày ${n} thì còn một phần ${n + 1}. `) + (n < 100 ? t('That is still too much.', 'Thế vẫn còn nhiều quá.') : t('That is enough, but she could have slept earlier.', 'Thế là đủ, nhưng bà ấy đã có thể ngủ yên sớm hơn.'));
    draw();
  }
  const turn = button(t('Turn one row', 'Quay một hàng'), () => add(1)), all = button(t('Turn all rows', 'Quay hết các hàng'), () => add(ROWS)), next = button(t('Next order', 'Lệnh tiếp theo'), () => { job += 1; begin(); });
  const steps = [-10, -1, 1, 10].map(d => [d, button(d < 0 ? `−${-d}` : `+${d}`, () => { n += d; draw(); }, { 'aria-label': d < 0 ? t(`${-d} days earlier`, `Sớm hơn ${-d} ngày`) : t(`${d} days later`, `Muộn hơn ${d} ngày`) })]);
  const tell = button(t('This is the day', 'Chính là ngày này'), () => answer(false)), never = button(t('There is no such day', 'Không có ngày nào'), () => answer(true));
  const pick = el('div', { class: 'row' }, what); steps.forEach(([, b]) => pick.append(b, ' ')); pick.append(tell, never);
  function begin() {
    const j = JOBS[job]; n = j.n || 0; rows = 0; red = []; done = false; say.textContent = t(...j.tell);
    if (!('n' in j)) for (let d = 1; d <= to(ROWS - 1); d += 1) if (Math.random() < 1 / d ** j.drums) red.push(d);
    draw();
  }
  box.append(svg, say, pick, el('div', { class: 'row' }, turn, all, next), el('div', { class: 'row' }, button(t('This order again', 'Làm lại lệnh này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
