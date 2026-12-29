Tales.start('one-step-higher', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a';
  const BANDS = ['#7fa487', '#92b48f', '#a5c398', '#b9d1a3', '#cddeb2', '#e0eac4', '#f1f3da'], X = 209, Y = 150, S = 46;
  // each meadow has its lease and its hill. In the third one the hill is higher than the whole fence
  const JOBS = [{ shut: false, bump: 20 }, { shut: true, bump: 20 }, { shut: false, bump: 40 }];
  let job = 0, done = false, other = null;
  const height = (x, y) => 9 * y + JOBS[job].bump / (1 + 4 * ((x + 1) ** 2 + (y - .5) ** 2)) - JOBS[job].bump / 6;
  const svg = el('svg', { viewBox: '0 0 418 300', role: 'img', 'aria-label': t('A round meadow from above with you and another sheep', 'Đồng cỏ tròn nhìn từ trên xuống, có bạn và một con cừu khác') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const range = name => el('input', { type: 'range', min: -3, max: 3, step: .1, value: 0, 'aria-label': name });
  const east = range(t('to the east', 'về phía đông')), north = range(t('to the north', 'về phía bắc'));
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const word = (x, y, s, c, anchor) => el('text', { x, y, fill: c, 'font-size': 13, 'text-anchor': anchor || 'middle' }, s);
  // the place of the sliders. Whoever is outside is pulled back to the fence, and in an open meadow to one centimetre before it
  function place() {
    const x = +east.value, y = +north.value, r = Math.hypot(x, y), most = JOBS[job].shut ? 3 : 2.9999;
    return r > 2.96 || (r > 2.85 && JOBS[job].shut) ? [x * most / r, y * most / r] : [x, y];
  }
  // the highest place of the closed meadow, by looking at all places of a fine net and of the fence
  function best() {
    let top = [0, 0];
    const see = (x, y) => { if (height(x, y) > height(...top)) top = [x, y]; };
    for (let i = -60; i <= 60; i += 1) for (let j = -60; j <= 60; j += 1) if (i * i + j * j < 3500) see(i / 20, j / 20);
    for (let k = -628; k <= 628; k += 1) see(3 * Math.sin(k / 200), 3 * Math.cos(k / 200));
    return top;
  }
  const lie = button(t('Lie down here', 'Nằm xuống đây'), () => {
    const p = place(), q = best(), edge = Math.hypot(...q) > 2.99, h = height(...p), cm = v => num(v, 2);
    if ((!edge || JOBS[job].shut) && Math.hypot(p[0] - q[0], p[1] - q[1]) < .16) {
      win(edge ? t('Nobody can be higher. The edge belongs to the meadow, and you lie on it.', 'Không ai cao hơn được nữa. Biên thuộc về đồng cỏ, và bạn đang nằm trên đó.')
        : t('Nobody can be higher. The edge is missing here, but this time the hill is higher than everything at the fence.', 'Không ai cao hơn được nữa. Ở đây không có biên, nhưng lần này ngọn đồi cao hơn mọi chỗ gần rào.'));
    } else {
      // the other sheep goes halfway to the highest place, or a hair higher where you are nearly there
      other = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      let g = height(...other);
      if (g <= h) { other = edge && !JOBS[job].shut ? [q[0] * .99999, q[1] * .99999] : q; g = height(...other); }
      say.textContent = g - h < .01 ? t('You are at ', 'Bạn ở ') + cm(h) + t(' metres. Another sheep stands a hair higher.', ' mét. Có con cừu khác đứng cao hơn một sợi tóc.')
        : t('You are at ', 'Bạn ở ') + cm(h) + t(' metres. Another sheep stands at ', ' mét. Có con cừu khác đứng ở ') + cm(g) + t(' metres.', ' mét.');
    }
    draw();
  });
  const none = button(t('There is no highest place', 'Không có chỗ cao nhất'), () => {
    if (job === 0) win(t('Right. Halfway to the wire there is always a higher place, and the wire itself does not belong to the meadow.', 'Đúng rồi. Ở chính giữa chỗ bạn và dây thép lúc nào cũng có một chỗ cao hơn, mà dây thép thì không thuộc về đồng cỏ.'));
    else say.textContent = t('There is one here. Look once more, also far away from you.', 'Ở đây có đấy. Hãy tìm lại, cả những chỗ ở xa bạn.');
    draw();
  });
  const next = button(t('Next meadow', 'Đồng cỏ tiếp theo'), () => { job += 1; begin(); });
  function win(s) { done = true; other = null; say.textContent = s + (job === 2 ? t(' That was the last meadow.', ' Đó là đồng cỏ cuối cùng.') : ''); }
  let ground = [];
  function paint() {
    // bands of equal height, one path for each colour
    const d = BANDS.map(() => '');
    for (let j = -46; j < 46; j += 1) {
      const y = -(j + .5) * 3 / S, half = Math.sqrt(Math.max(0, 9 - y * y)) * S;
      let last = -1, x0 = -half;
      for (let i = -half; i <= half + 2; i += 2) {
        const c = i > half ? -2 : Math.max(0, Math.min(6, Math.floor((height(i / S, y) + 30) / 7.5)));
        if (c !== last) { if (last >= 0) d[last] += `M${(X + x0).toFixed(1)} ${Y + 3 * j + 1.5}H${(X + Math.min(i, half)).toFixed(1)}`; last = c; x0 = i; }
      }
    }
    ground = d.map((p, i) => el('path', { d: p, stroke: BANDS[i], 'stroke-width': 3.5, fill: 'none' }));
  }
  function draw() {
    const [x, y] = place(), shut = JOBS[job].shut, px = X + S * x, py = Y - S * y;
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 300, fill: '#fffdf8' }), ...ground, el('circle', { cx: X, cy: Y, r: 3 * S, fill: 'none', stroke: INK, 'stroke-width': shut ? 5 : 2.5, 'stroke-dasharray': shut ? 'none' : '4 6' }));
    svg.append(word(8, 22, shut ? t('at most three', 'nhiều nhất là ba') : t('less than three', 'ít hơn ba'), shut ? GREEN : RED, 'start'), word(410, 22, t('north is up', 'bắc ở phía trên'), INK, 'end'));
    if (other) svg.append(el('circle', { cx: X + S * other[0], cy: Y - S * other[1], r: 7, fill: RED, stroke: '#fff', 'stroke-width': 2 }));
    svg.append(el('circle', { cx: px, cy: py, r: 8, fill: '#fff', stroke: INK, 'stroke-width': 3 }), word(px, py + (y > 2 ? 24 : -14), t('you', 'bạn'), INK));
    lie.style.display = none.style.display = done ? 'none' : '';
    next.style.display = done && job < 2 ? '' : 'none';
  }
  for (const s of [east, north]) s.addEventListener('input', () => { if (!done) { other = null; draw(); } });
  function begin() {
    done = false; other = null; east.value = north.value = 0; paint();
    say.textContent = [t('Meadow 1 of 3. The light places are high. Where do you lie down?', 'Đồng cỏ 1 trên 3. Chỗ nhạt là chỗ cao. Bạn nằm ở đâu?'), t('Meadow 2 of 3. The same ground, and the edge belongs to it.', 'Đồng cỏ 2 trên 3. Vẫn mặt đất ấy, và biên thuộc về nó.'), t('Meadow 3 of 3. The edge is missing again, and the hill is twice as high.', 'Đồng cỏ 3 trên 3. Lại không có biên, và ngọn đồi cao gấp đôi.')][job];
    draw();
  }
  box.append(svg, el('div', {}, el('label', {}, t('west ', 'tây '), east, t(' east', ' đông'))), el('div', {}, el('label', {}, t('south ', 'nam '), north, t(' north', ' bắc'))), say, el('div', { class: 'row' }, lie, none, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
