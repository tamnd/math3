// Kip flies to the nearest perch: choose a number, guess the perch, and then take the small perches away and try the same number again.
Tales.start('nearest-perch', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', DARK = '#6b4a2c', TOP = 150, MOST = 1000;
  let n = 283, big = false, note = '', flight = {};
  const svg = el('svg', { viewBox: '0 0 640 250', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const step = () => (big ? 100 : 10);
  const low = () => Math.min(MOST - step(), Math.floor(n / step()) * step());
  const high = () => low() + step();
  const at = m => 80 + (m - low()) * 480 / step();
  const words = (x, y, t, size = 24, fill = '#fff') => el('text', { x, y, 'font-size': size, 'font-weight': 600, 'text-anchor': 'middle', fill }, String(t));
  const path = (d, fill, more = {}) => el('path', { d, fill, ...more });

  function kip(x, y, look) {
    return el('g', { transform: `translate(${x} ${y}) scale(${1.15 * look} 1.15)`, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' },
      path('M-12 -18 L-24 22 L-14 18 L-10 26 L2 -6 Z', '#2f66ad'), path('M-4 -2 v6 M6 -2 v6', 'none', { stroke: DARK, 'stroke-width': 4 }),
      path('M-16 -16 Q-22 -44 -6 -56 H16 Q24 -30 14 -10 Q0 4 -16 -16 Z', '#5bb04f'), path('M-4 -70 Q-10 -84 0 -82 Q0 -90 10 -82 L12 -70 Z', '#edc03e'),
      el('circle', { cx: 6, cy: -58, r: 15.5, fill: '#5bb04f' }), el('circle', { cx: 10, cy: -60, r: 6.4, fill: '#fff' }), el('circle', { cx: 11.5, cy: -60, r: 2.6, fill: INK, stroke: 'none' }),
      path('M17 -65 Q36 -66 31 -48 Q26 -58 17 -56 Z', '#d2453a'), path('M-14 -44 Q-22 -22 -10 -4 Q6 -12 4 -40 Q-4 -50 -14 -44 Z', '#3f8f45'));
  }
  function perch(m) {
    const wide = m % 100 === 0, h = wide ? 40 : 26, x = at(m);
    return el('g', { stroke: DARK, 'stroke-width': 2 }, el('rect', { x: x - 4, y: TOP - h, width: 8, height: h, fill: '#b98a55' }),
      el('rect', { x: x - (wide ? 24 : 17), y: TOP - h - 3, width: wide ? 48 : 34, height: 7, rx: 3.5, fill: wide ? '#d2453a' : '#d9a860' }));
  }
  const seat = m => TOP - (m % 100 ? 29 : 43);
  // landed: the perch on which Kip sits after his flight, or null while he still stands at his number
  function draw(landed = null) {
    const parts = [el('rect', { x: 0, y: 0, width: 640, height: 250, fill: '#dff0f4' }), el('rect', { x: 0, y: TOP + 6, width: 640, height: 94, fill: '#7f6f5d' }),
      el('rect', { x: 0, y: TOP, width: 640, height: 12, fill: '#a89782', stroke: '#5d5043', 'stroke-width': 1.5 }),
      el('line', { x1: low() ? 0 : at(0), y1: 190, x2: high() < MOST ? 640 : at(MOST), y2: 190, stroke: '#fff', 'stroke-width': 5 })];
    for (let m = low(); m <= high(); m += step() / 10) {
      const end = m === low() || m === high(), h = end ? 18 : 9;
      parts.push(el('line', { x1: at(m), y1: 190 - h, x2: at(m), y2: 190 + h, stroke: '#fff', 'stroke-width': end ? 5 : 2.5 }));
    }
    parts.push(perch(low()), perch(high()), words(at(low()), 236, low()), words(at(high()), 236, high()));
    if (n !== low() && n !== high()) {
      parts.push(el('circle', { cx: at(n), cy: 190, r: 8, fill: '#edc03e', stroke: INK, 'stroke-width': 2 }));
      if (Math.min(at(n) - at(low()), at(high()) - at(n)) > 46) parts.push(words(at(n), 236, n, 24, '#ffe08a'));
      else parts.push(words(at(n) + (n - low() < high() - n ? 34 : -34), 180, n, 24, '#ffe08a'));
    }
    const here = landed ?? n, sits = here % step() === 0;
    const bird = kip(at(here), sits ? seat(here) : TOP - 3, landed === null || landed > n ? 1 : -1);
    svg.replaceChildren(...parts, bird);
    svg.setAttribute('aria-label', vi ? `Bức tường từ ${low()} đến ${high()}. Kip đang ở số ${here}.` : `The wall from ${low()} to ${high()}. Kip is at ${here}.`);
    if (landed !== null && landed !== n && bird.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const from = at(n) - at(landed), down = TOP - 3 - seat(landed), look = landed > n ? 1 : -1, put = (x, y) => ({ transform: `translate(${at(landed) + x}px, ${seat(landed) + y}px) scale(${1.15 * look}, 1.15)` });
      bird.animate([put(from, down), put(from / 2, -26), put(0, 0)], { duration: 900, easing: 'ease-in-out' });
    }
  }
  const many = k => (vi ? `${k} bước` : `${k} step${k === 1 ? '' : 's'}`);
  function ask() {
    draw();
    const there = n % step() === 0;
    const which = big ? (vi ? 'Chỉ còn những chỗ đậu lớn ở các số tròn trăm. ' : 'Only the big perches at the hundreds are left. ') : '';
    say.textContent = note + which + (there
      ? (vi ? `Kip đang ở số ${n}, mà ở đó có sẵn chỗ đậu. Kip ngồi yên. Em chọn số khác đi.` : `Kip is at ${n}, and there is a perch. He stays. Choose another number.`)
      : (vi ? `Kip đang ở số ${n}, giữa chỗ đậu ${low()} và chỗ đậu ${high()}. Chỗ nào gần hơn?` : `Kip is at ${n}, between the perches of ${low()} and ${high()}. Which perch is nearer?`));
    note = '';
    left.textContent = `← ${low()}`; right.textContent = `${high()} →`;
    left.setAttribute('aria-label', vi ? `Đoán: ${low()} gần hơn` : `Guess: ${low()} is nearer`);
    right.setAttribute('aria-label', vi ? `Đoán: ${high()} gần hơn` : `Guess: ${high()} is nearer`);
    for (const b of [left, middle, right]) b.disabled = there;
    number.textContent = n;
    perches.textContent = big ? (vi ? 'Đặt lại các chỗ đậu nhỏ' : 'Put the small perches back') : (vi ? 'Cất các chỗ đậu nhỏ' : 'Take the small perches away');
  }
  function fly(guess) {
    const back = n - low(), on = high() - n, truth = Math.sign(back - on), to = truth < 0 ? low() : high();
    draw(to);
    flight[big ? 'big' : 'small'] = Math.sign(to - n);
    const you = guess === truth ? (vi ? 'Em đoán đúng như thế.' : 'That is what you said.') : (vi ? 'Em đã đoán khác.' : 'You said something else.');
    const count = vi ? `Lùi về ${low()} là ${many(back)}, bay lên ${high()} là ${many(on)}.` : `Back to ${low()} it is ${many(back)}, and forward to ${high()} it is ${many(on)}.`;
    const goes = truth ? (vi ? `Kip ${truth < 0 ? 'lùi về' : 'bay lên'} ${to}.` : `Kip flies ${truth < 0 ? 'back' : 'forward'} to ${to}.`)
      : (vi ? `Hai bên xa như nhau. Người ta đã hẹn: ở chính giữa thì đi lên. Kip bay lên ${to}.` : `Neither is nearer. People have agreed that from the middle one goes up. So Kip flies up to ${to}.`);
    let more = '';
    if (flight.small && flight.big) {
      const way = { '-1': vi ? 'lùi về' : 'back', 1: vi ? 'bay lên' : 'forward' };
      const same = flight.small === flight.big;
      more = vi ? ` Từ ${n}: còn đủ chỗ đậu thì Kip ${way[flight.small]}, chỉ còn chỗ đậu lớn thì Kip ${same ? 'cũng ' : ''}${way[flight.big]}.`
        : ` From ${n}: with all the perches he flies ${way[flight.small]}, and with the big ones only he ${same ? 'also ' : ''}flies ${way[flight.big]}.`;
      if (flight.small > 0 && flight.big < 0) more += vi ? ' Số phải tìm đây rồi.' : ' This is a number that you were looking for.';
    }
    say.textContent = `${count} ${goes} ${vi ? `“Khoảng ${to}!”` : `“About ${to}!”`} ${you}${more}`;
  }
  const button = (label, title, f) => el('button', { type: 'button', 'aria-label': title, onclick: f, style: 'font-size:1.15rem;min-width:3.2rem;min-height:3rem' }, label);
  const move = d => () => {
    if (n + d < 0 || n + d > MOST) note = vi ? 'Tường chỉ có từ 0 đến 1000 thôi. ' : 'The wall goes from 0 to 1000. ';
    else { n += d; flight = {}; }
    ask();
  };
  const left = button('', '', () => fly(-1)), right = button('', '', () => fly(1));
  const middle = button(vi ? 'Xa như nhau' : 'Neither', vi ? 'Đoán: hai bên xa như nhau' : 'Guess: neither is nearer', () => fly(0));
  const number = el('span', { style: 'font-size:1.2rem;font-weight:600;min-width:2.6rem;text-align:center' });
  const perches = el('button', { type: 'button', onclick: () => { big = !big; ask(); }, style: 'font-size:1.05rem;min-height:3rem' });
  const by = (d, label) => button(label, vi ? `${d < 0 ? 'Bớt' : 'Thêm'} ${Math.abs(d)}` : `${Math.abs(d)} ${d < 0 ? 'less' : 'more'}`, move(d));
  box.append(svg, say, el('div', { class: 'row' }, left, middle, right),
    el('div', { class: 'row' }, by(-10, '−10'), by(-1, '−1'), number, by(1, '+1'), by(10, '+10')), el('div', { class: 'row' }, perches));
  ask();
});
