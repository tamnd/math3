Tales.start('plaster-seat', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GOLD = '#c79a2b', WHITE = '#fffdf7';
  const DIST = [400, 200, 100, 50, 20, 10, 5, 2, 1];                                // millimetres from the middle
  const high = d => 10 * Math.sin(2 * d * Math.PI / 180);                            // the first model of sums.py: the distance does not matter
  const num = x => { const s = Math.abs(x).toFixed(1); return (x < -.04 ? '−' : x > .04 ? '+' : '') + (vi ? s.replace('.', ',') : s) + ' cm'; };
  const JOBS = [
    { en: 'Bring the cat to one millimetre from the middle, so that he stands exactly as high as the two strings.', vi: 'Hãy đưa con mèo đến cách chính giữa một mi-li-mét, sao cho nó đứng cao đúng bằng hai sợi dây.', h: 0 },
    { en: 'Again one millimetre from the middle, but now ten centimetres above the strings.', vi: 'Vẫn cách chính giữa một mi-li-mét, nhưng lần này cao hơn hai sợi dây mười xăng-ti-mét.', h: 10 },
    { en: 'One millimetre from the middle, and five centimetres below the strings.', vi: 'Cách chính giữa một mi-li-mét, và thấp hơn hai sợi dây năm xăng-ti-mét.', h: -5 }];
  let job = 0, done = false;
  const svg = el('svg', { viewBox: '0 0 418 250', role: 'img', 'aria-label': t('On the left the plaster model from above with the cat, on the right how high the cat stands beside the pencil in the middle', 'Bên trái là mô hình nhìn từ trên xuống với con mèo, bên phải là độ cao của con mèo cạnh cây bút chì ở chính giữa') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const turn = el('input', { type: 'range', min: 0, max: 355, step: 5, value: 25, 'aria-label': t('direction', 'hướng') });
  const near = el('input', { type: 'range', min: 0, max: DIST.length - 1, step: 1, value: 0, 'aria-label': t('closer to the middle', 'lại gần chính giữa') });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const word = (x, y, s, c, size, anchor) => el('text', { x, y, fill: c || INK, 'font-size': size || 14, 'text-anchor': anchor || 'middle' }, s);
  const cat = (x, y) => el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, el('path', { d: 'M-9 0 C-10 -14 -4 -18 0 -18 C6 -18 9 -8 9 0 Z', fill: INK }), el('circle', { cx: -2, cy: -21, r: 7, fill: INK }), el('path', { d: 'M-8 -24 L-8 -33 L-2 -27 Z M4 -24 L4 -33 L-2 -27 Z', fill: INK }), el('path', { d: 'M8 -3 Q18 -4 15 -14', fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }));
  const check = button(t('Here', 'Chỗ này'), () => {
    const mm = DIST[+near.value], h = high(+turn.value);
    if (mm > 1) say.textContent = t(`He is still ${mm} millimetres away. Lead him closer. Watch what his height does.`, `Nó còn cách ${mm} mi-li-mét. Hãy đưa nó lại gần nữa. Và để ý xem độ cao của nó thay đổi thế nào.`);
    else if (Math.abs(h - JOBS[job].h) < .05) { done = true; say.textContent = [t('Right. Whoever stands on a string notices nothing, one millimetre from the cliff.', 'Đúng. Ai đứng trên dây thì chẳng thấy gì lạ, dù vách đá chỉ cách một mi-li-mét.'), t('Right. The same place almost, and a whole hand higher.', 'Đúng. Gần như vẫn chỗ ấy, mà cao hơn cả một gang tay nhỏ.'), t('Right. You can have each height from −10 to +10 as near to the middle as you like. That is what no plate will lie on.', 'Đúng. Độ cao nào từ −10 đến +10 cũng có, gần chính giữa bao nhiêu tùy bạn. Không cái đĩa nào nằm yên trên đó được.')][job]; }
    else say.textContent = t(`Here he stands at ${num(h)}. Coming closer does not change this. Turn.`, `Ở đây nó đứng ở độ cao ${num(h)}. Lại gần nữa cũng vẫn thế. Phải xoay hướng.`);
    draw();
  });
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  function draw() {
    const d = +turn.value, mm = DIST[+near.value], h = high(d), CX = 118, CY = 126, R = 94, a = d * Math.PI / 180;
    const q = 8 + (R - 14) * Math.log(mm) / Math.log(400), shade = v => v > 0 ? `rgba(77,124,90,${(v / 14).toFixed(2)})` : `rgba(194,65,12,${(-v / 14).toFixed(2)})`;
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 250, fill: '#f1e7d3' }), el('circle', { cx: CX, cy: CY, r: R, fill: WHITE }));
    for (let i = 0; i < 360; i += 10) { const p = w => `${(CX + R * Math.cos(w * Math.PI / 180)).toFixed(1)} ${(CY - R * Math.sin(w * Math.PI / 180)).toFixed(1)}`; svg.append(el('path', { d: `M${CX} ${CY} L${p(i)} A${R} ${R} 0 0 0 ${p(i + 10)} Z`, fill: shade(high(i + 5)) })); }
    svg.append(el('line', { x1: CX - R, y1: CY, x2: CX + R, y2: CY, stroke: RED, 'stroke-width': 3 }), el('line', { x1: CX, y1: CY - R, x2: CX, y2: CY + R, stroke: BLUE, 'stroke-width': 3 }), el('circle', { cx: CX, cy: CY, r: R, fill: 'none', stroke: INK, 'stroke-width': 2 }));
    svg.append(word(CX + R + 11, CY + 5, t('E', 'Đ'), INK, 14), word(CX, CY - R - 6, t('N', 'B'), INK, 14), el('line', { x1: CX, y1: CY, x2: CX + R * Math.cos(a), y2: CY - R * Math.sin(a), stroke: INK, 'stroke-width': 1.6, 'stroke-dasharray': '4 5' }), el('circle', { cx: CX, cy: CY, r: 5, fill: GOLD, stroke: INK }), cat(CX + q * Math.cos(a), CY - q * Math.sin(a) + 9));
    const PX = 292, Y0 = 138, y = Y0 - 7.6 * h, X = PX + 12 + (mm === 1 ? 8 : 22 + 44 * Math.log(mm) / Math.log(400));
    svg.append(el('rect', { x: PX - 4, y: 34, width: 8, height: 206, rx: 3, fill: GOLD, stroke: INK }), el('line', { x1: 256, y1: Y0, x2: 404, y2: Y0, stroke: RED, 'stroke-width': 2.5 }), el('line', { x1: PX + 4, y1: y, x2: 404, y2: y, stroke: INK, 'stroke-width': 4 }), cat(X, y - 2));
    svg.append(word(276, y + 5, num(h).replace(' cm', ''), INK, 15, 'end'), word(332, 22, t(`${mm} mm from the middle`, `cách chính giữa ${mm} mm`), INK, 14));
    check.style.display = done ? 'none' : ''; next.style.display = done && job < 2 ? '' : 'none';
  }
  const moved = () => { if (done) { done = false; ask(); } draw(); };
  turn.addEventListener('input', moved); near.addEventListener('input', moved);
  function ask() { say.textContent = t(`Job ${job + 1} of 3. `, `Việc ${job + 1} trên 3. `) + t(JOBS[job].en, JOBS[job].vi); }
  function begin() { done = false; ask(); draw(); }
  box.append(svg, el('label', {}, t('direction ', 'hướng '), turn), el('label', {}, t('closer ', 'lại gần '), near), say, el('div', { class: 'row' }, check, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; turn.value = 25; near.value = 0; begin(); })));
  begin();
});
