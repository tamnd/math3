Tales.start('singing-kettle', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', VIOLET = '#7c3aed', PAPER = '#fffdf6';
  // want: so many of the twelve parts are asked; apart: no two may touch; whole: one piece after 8.30
  const JOBS = [
    { want: 3, ask: '1/4', tell: ['Choose stretches with a chance of one quarter. Each part has five minutes.', 'Hãy chọn các đoạn có xác suất một phần tư. Mỗi phần dài năm phút.'], end: ['Fifteen minutes of sixty. It does not matter where they lie.', 'Mười lăm phút trên sáu mươi. Chúng nằm ở đâu cũng được.'] },
    { want: 6, apart: true, ask: '1/2', tell: ['Now one half. But no two of your parts may touch.', 'Giờ là một nửa. Nhưng không hai phần nào của bạn được chạm nhau.'], end: ['Half an hour in six pieces is still half an hour.', 'Nửa giờ cắt làm sáu mảnh thì vẫn là nửa giờ.'] },
    { want: 4, whole: true, ask: '1/3', tell: ['Now one third, like the cat. But your stretch must lie after 8.30, and in one piece.', 'Giờ là một phần ba, như con mèo. Nhưng đoạn của bạn phải ở sau 8 giờ 30 và liền một mảnh.'], end: ['Twenty minutes in one piece, and Euclid would fit in.', 'Hai mươi phút liền một mảnh, vừa đúng chỗ cho Euclid.'] },
    { pin: true, tell: ['Now you have only a pin. Put it where its chance is more than nought.', 'Giờ bạn chỉ còn một chiếc ghim. Hãy cắm vào chỗ nó có xác suất lớn hơn không.'], end: ['Right. A moment has no length, so each of them has nought. And still the kettle sings at one of them each time.', 'Đúng. Khoảnh khắc không có độ dài, nên cái nào cũng là không. Vậy mà lần nào ấm nước cũng hát ở một trong số đó.'] }];
  let job = 0, on, sung, pin, done;
  const svg = el('svg', { viewBox: '0 0 520 190', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = 24, W = 472, Y = 60, H = 40, button = (s, f) => el('button', { type: 'button', onclick: f }, s), time = k => `8.${String(5 * k).padStart(2, '0')}`, end = k => k === 12 ? '9.00' : time(k);
  const parts = Array.from({ length: 12 }, (_, k) => button(time(k), () => toggle(k)));
  function draw() {
    const J = JOBS[job]; svg.replaceChildren();
    for (let k = 0; k < 12; k += 1) svg.append(el('rect', { x: X + W * k / 12, y: Y, width: W / 12, height: H, fill: !J.pin && on.has(k) ? VIOLET : PAPER, stroke: INK, 'stroke-width': 1.2, style: 'cursor:pointer', onclick: () => toggle(k) }));
    for (const [k, s] of [[0, '8.00'], [6, '8.30'], [12, '9.00']]) svg.append(el('text', { x: X + W * k / 12, y: Y - 10, 'text-anchor': k === 0 ? 'start' : k === 12 ? 'end' : 'middle', 'font-size': 13, fill: INK }, s));
    if (pin !== null) svg.append(el('path', { d: `M${X + W * pin} ${Y + H} V${Y - 12}`, stroke: RED, 'stroke-width': 1.4 }), el('circle', { cx: X + W * pin, cy: Y - 14, r: 5, fill: RED }));
    sung.forEach((u, i) => svg.append(el('circle', { cx: X + W * u, cy: Y + H + 12 + 7 * (i % 8), r: 2.6, fill: !J.pin && on.has(Math.floor(12 * u)) ? VIOLET : RED })));
    parts.forEach((b, k) => { b.setAttribute('aria-pressed', String(!J.pin && on.has(k))); b.disabled = done; });
    svg.setAttribute('aria-label', J.pin ? t('The hour with one pin.', 'Một giờ với một chiếc ghim.') : t(`Chosen: ${on.size * 5} of 60 minutes.`, `Đã chọn: ${on.size * 5} trên 60 phút.`));
    much.textContent = J.pin ? '' : t(`Chosen: ${on.size * 5} of 60 minutes. `, `Đã chọn: ${on.size * 5} trên 60 phút. `);
    none.style.display = J.pin ? '' : 'none'; none.disabled = done; next.style.display = done && job < JOBS.length - 1 ? '' : 'none';
  }
  function sing() { sung = Array.from({ length: 100 }, () => Math.random()); }
  function toggle(k) {
    if (done) return; const J = JOBS[job];
    if (J.pin) {
      pin = (k + .5) / 12; sing();
      say.textContent = t('The kettle sang a hundred times, and it met the pin 0 times. A dot may look near. Half a second is near too, and it is not the moment.', 'Ấm nước đã hát một trăm lần, và trúng ghim 0 lần. Có chấm trông rất gần. Nửa giây thì cũng gần, mà vẫn không phải khoảnh khắc ấy.'); draw(); return;
    }
    if (on.has(k)) on.delete(k); else on.add(k);
    const list = [...on].sort((a, b) => a - b), touch = list.some((v, i) => i && v === list[i - 1] + 1), one = list.every((v, i) => !i || v === list[i - 1] + 1);
    if (on.size < J.want) say.textContent = t(...J.tell);
    else if (on.size > J.want) say.textContent = t(`That is ${on.size * 5} minutes of 60, and it is more than ${J.ask}.`, `Như thế là ${on.size * 5} phút trên 60, nhiều hơn ${J.ask}.`);
    else if (J.apart && touch) say.textContent = t('The length is right. But two of your parts touch.', 'Độ dài đúng rồi. Nhưng có hai phần chạm nhau.');
    else if (J.whole && (!one || list[0] < 6)) say.textContent = one ? t('The length is right. But a part of it is before 8.30.', 'Độ dài đúng rồi. Nhưng có phần nằm trước 8 giờ 30.') : t('The length is right. But it is not in one piece.', 'Độ dài đúng rồi. Nhưng nó chưa liền một mảnh.');
    else {
      done = true; sing(); const hits = sung.filter(u => on.has(Math.floor(12 * u))).length, where = J.whole ? t(` From ${time(list[0])} to ${end(list[3] + 1)}.`, ` Từ ${time(list[0])} đến ${end(list[3] + 1)}.`) : '';
      say.textContent = `${t(...J.end)}${where} ${t(`The kettle sang a hundred times, and ${hits} times it was in your stretches.`, `Ấm nước đã hát một trăm lần, trong đó ${hits} lần rơi vào các đoạn của bạn.`)}`;
    }
    draw();
  }
  function begin() { on = new Set(); sung = []; pin = null; done = false; say.textContent = t(...JOBS[job].tell); draw(); }
  const much = el('span', {}), none = button(t('No place is like that', 'Không có chỗ nào như thế'), () => { done = true; say.textContent = t(...JOBS[job].end); draw(); });
  const next = button(t('Next wish', 'Yêu cầu tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, ...parts), el('div', { class: 'row' }, much, none, next, button(t('This wish again', 'Làm lại yêu cầu này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
