Tales.start('ship-window', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', SOFT = '#d9d3c3';
  const X = q => 60 + 34 * q, Y = n => 176 - 9 * n, clock = q => `${Math.floor((250 + 15 * q) / 60)}.${String((250 + 15 * q) % 60).padStart(2, '0')}`;
  const chance = () => b - a + (a === 0 ? 4 : 0);   // in sixteenths, and both ends belong to the window
  const part = n => { let g = 16; while (n % g || 16 % g) g /= 2; return n === 0 ? '0' : n === 16 ? '1' : `${n / g}/${16 / g}`; };
  const JOBS = [
    { ask: ['The baker comes at 4.10 and waits. He wants a chance of 1/2. When can he go home?', 'Bác thợ bánh ra từ 4.10 rồi đợi. Bác muốn có xác suất 1/2. Mấy giờ thì bác được về?'], want: 8, ok: () => a === 0, no: ['The chance is right. But the baker comes at 4.10.', 'Xác suất thì đúng rồi. Nhưng bác thợ bánh ra từ 4.10 cơ.'], yes: ['Right. One hour of waiting gives 1/4, and the jump at 4.10 gives the other 1/4.', 'Đúng. Đợi một tiếng được 1/4, còn bước nhảy lúc 4.10 cho 1/4 kia.'] },
    { ask: ['The witness still sells spectacles at 4.10, so he comes later. He wants 3/8.', 'Lúc 4.10 người làm chứng còn bận bán kính nên sẽ ra sau. Ông muốn có 3/8.'], want: 6, ok: () => a > 0, no: ['The chance is right. But the witness is not there yet at 4.10.', 'Xác suất thì đúng rồi. Nhưng lúc 4.10 người làm chứng chưa có mặt.'], yes: ['Right. Without the jump that takes an hour and a half, no matter when he begins.', 'Đúng. Không có bước nhảy thì phải mất một tiếng rưỡi, bắt đầu lúc nào cũng vậy.'] },
    { ask: ['The customs officer also wants 3/8. But she wants to wait as short a time as possible.', 'Cô hải quan cũng muốn có 3/8. Nhưng cô muốn đợi càng ngắn càng tốt.'], want: 6, ok: () => b - a === 2, no: ['The chance is right. But there is a shorter window.', 'Xác suất thì đúng rồi. Nhưng còn một cửa sổ ngắn hơn.'], yes: ['Right. Half an hour is enough, because the jump lies in the window.', 'Đúng. Nửa tiếng là đủ, vì bước nhảy nằm trong cửa sổ.'] },
    { ask: ['Corlod wants 1/4, and she does not want to wait at all.', 'Bà Corlod muốn có 1/4, mà bà thì chẳng muốn đợi chút nào.'], want: 4, ok: () => a === b, no: ['The chance is right. But Corlod already looks at her watch.', 'Xác suất thì đúng rồi. Nhưng bà Corlod đang nhìn đồng hồ kìa.'], yes: ['Right! From 4.10 until 4.10. A window without any width, and a quarter of all ships looks out of it. At no other time does that work.', 'Đúng! Từ 4.10 đến 4.10. Một cửa sổ chẳng có tí bề rộng nào, thế mà một phần tư số tàu nhìn ra từ đó. Vào giờ khác thì không được đâu.'] }];
  let job = 0, a = 2, b = 5, done = false;
  const svg = el('svg', { viewBox: '0 0 520 220', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const from = el('input', { type: 'range', min: 0, max: 12, step: 1, value: 2, style: 'width:100%;min-height:44px' }), until = el('input', { type: 'range', min: 0, max: 12, step: 1, value: 5, style: 'width:100%;min-height:44px' });
  const seg = (x1, y1, x2, y2, c, w, dash) => el('path', { d: `M${x1} ${y1} L${x2} ${y2}`, stroke: c, 'stroke-width': w, fill: 'none', ...(dash ? { 'stroke-dasharray': dash } : {}) });
  const word = (x, y, s, c, size = 15) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill: c }, s);
  function draw() {
    const low = a === 0 ? 0 : 4 + a, high = 4 + b;
    svg.replaceChildren(el('rect', { x: X(a), y: Y(16) - 8, width: Math.max(2, X(b) - X(a)), height: 184 - Y(16), fill: SOFT, stroke: BLUE, 'stroke-width': 1.6 }), seg(14, 176, 510, 176, INK, 2));
    for (let q = 0; q <= 12; q += 1) { svg.append(seg(X(q), 172, X(q), 180, INK, 1.4)); if (q % 4 === 0) svg.append(word(X(q), 198, clock(q), INK)); }
    svg.append(seg(14, 176, X(0), 176, RED, 4), seg(X(0), Y(4), X(12), Y(16), RED, 4), seg(X(12), Y(16), 508, Y(16), RED, 4), el('circle', { cx: X(0), cy: 176, r: 5.5, fill: '#fff', stroke: RED, 'stroke-width': 2.4 }), el('circle', { cx: X(0), cy: Y(4), r: 5.5, fill: RED }));
    svg.append(seg(28, Y(low), X(a), Y(low), BLUE, 1.4, '4 4'), seg(28, Y(high), X(b), Y(high), BLUE, 1.4, '4 4'), seg(28, Y(low), 28, Y(high), BLUE, 4), word(X(a) - (a === b ? 0 : 4), 216, clock(a), BLUE, 14));
    if (a !== b) svg.append(word(X(b) + 4, 216, clock(b), BLUE, 14));
    svg.setAttribute('aria-label', t(`Window from ${clock(a)} until ${clock(b)}. Chance ${part(chance())}.`, `Cửa sổ từ ${clock(a)} đến ${clock(b)}. Xác suất ${part(chance())}.`));
    from.value = a; until.value = b; from.disabled = until.disabled = done;
    show.textContent = t(`From ${clock(a)} until ${clock(b)}`, `Từ ${clock(a)} đến ${clock(b)}`);
    next.style.display = done && job < JOBS.length - 1 ? '' : 'none'; ask.disabled = done;
  }
  function begin() { a = 2; b = 5; done = false; say.textContent = t(...JOBS[job].ask); draw(); }
  function measure() {
    const J = JOBS[job], n = chance();
    if (n !== J.want) say.textContent = t(`The curve climbs by ${part(n)} here. Wanted is ${part(J.want)}. `, `Ở đây đường cong lên thêm ${part(n)}. Cần có là ${part(J.want)}. `) + (n > J.want ? t('That is too much.', 'Thế là thừa.') : t('That is too little.', 'Thế là thiếu.'));
    else if (!J.ok()) say.textContent = t(...J.no);
    else { done = true; say.textContent = t(...J.yes); }
    draw();
  }
  from.addEventListener('input', () => { a = Number(from.value); b = Math.max(a, b); draw(); });
  until.addEventListener('input', () => { b = Number(until.value); a = Math.min(a, b); draw(); });
  const show = el('p', { class: 'say' }), ask = button(t('Measure', 'Đo thử'), measure), next = button(t('Next person', 'Người tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('label', {}, t('Begin ', 'Bắt đầu '), from), el('label', {}, t(' End ', ' Kết thúc '), until), show, el('div', { class: 'row' }, ask, next, button(t('This person again', 'Làm lại người này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
