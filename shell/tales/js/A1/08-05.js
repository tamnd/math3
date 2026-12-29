Tales.start('level-sail', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', BLUE = '#1d4ed8', RED = '#c2410c', GREEN = '#4d7c5a', INK = '#3b3a36', WOOD = '#8b5e34';
  let a = 1, b = 1, n = 0, shown = [1, 1], frame = 0;
  const at = k => [2 ** k * a + k * 2 ** (k - 1) * b, 2 ** k * b], F = 9.4, G = 290, TOP = 30;
  const one = x => num(Math.round(x * 100) / 100, Number.isInteger(x) ? 0 : Number.isInteger(2 * x) ? 1 : 2);
  const svg = el('svg', { viewBox: '0 0 640 320', role: 'img', 'aria-label': vi ? 'Cánh buồm treo giữa hai cột. Hai đầu thanh gỗ phải dừng ở 24 bước.' : 'The sail between two masts. Both ends of the bar must stop at 24 feet.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c) => el('text', { x, y, fill: c, 'font-size': 19, 'text-anchor': 'middle' }, s);
  const y = h => G - F * Math.min(h, 27.6);
  function draw() {
    const [l, r] = shown, yl = y(l), yr = y(r), kids = [el('rect', { width: 640, height: 320, fill: '#f6f1e4' })];
    const ok = l === 24 && r === 24;
    for (const x of [150, 490]) kids.push(line(x, G, x, TOP, '#a98457', 9));
    kids.push(line(168, y(24), 472, y(24), GREEN, 1.6, { 'stroke-dasharray': '6 6' }), text(106, y(24) + (Math.abs(l - 24) < 2 && !ok ? -14 : 6), ok ? '' : '24', GREEN));
    for (let i = 0; i < 9; i++) {
      const x1 = 190 + 260 * i / 9, x2 = 190 + 260 * (i + 1) / 9, y1 = yl + (yr - yl) * i / 9, y2 = yl + (yr - yl) * (i + 1) / 9, low = v => Math.min(v + 44, G);
      kids.push(el('path', { d: `M${x1} ${y1} L${x2} ${y2} L${x2} ${low(y2)} L${x1} ${low(y1)} Z`, fill: i % 2 ? RED : '#fffaf0' }));
    }
    kids.push(line(172, yl - 18 * (yr - yl) / 260, 468, yr + 18 * (yr - yl) / 260, WOOD, 8), line(190, yl, 150, TOP, BLUE, 2.5), line(450, yr, 490, TOP, RED, 2.5));
    for (const [x, d] of [[154, 1], [486, -1]]) kids.push(el('path', { d: `M${x} ${y(24) - 10} L${x + d * 16} ${y(24) - 10} L${x + d * 16} ${y(24)} a7 7 0 0 ${d > 0 ? 1 : 0} ${-d * 13} 3`, fill: 'none', stroke: '#c79a2b', 'stroke-width': 4 }));
    kids.push(el('rect', { y: G, width: 640, height: 14, fill: '#8d6b43' }), text(92, yl + 6, one(Math.round(l * 100) / 100), BLUE), text(548, yr + 6, one(Math.round(r * 100) / 100), RED));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const [l, r] = at(n), hand = a + b, two = 2 ** n;
    const head = vi ? `Quấn tay: trái ${num(a, 0)}, phải ${num(b, 0)}. ` : `By hand: left ${num(a, 0)}, right ${num(b, 0)}. `;
    if (!n) { say.textContent = head + (vi ? 'Cái tời chưa quay vòng nào.' : 'The winch has not turned yet.'); return; }
    const now = vi ? `Sau ${num(n, 0)} vòng: trái ${one(l)}, phải ${one(r)}. ` : `After ${n === 1 ? '1 turn' : num(n, 0) + ' turns'}: left ${one(l)}, right ${one(r)}. `;
    const calm = vi ? `Bỏ phần gấp đôi đi thì còn ${one(l / two)} và ${one(r / two)}.` : `Without the doubling: ${one(l / two)} and ${one(r / two)}.`;
    let end = calm;
    if (l === 24 && r === 24) end = hand === 6 ? (vi ? 'Tách! Hai cái móc cùng khớp, và chỉ mất sáu bước quấn tay. Không ai làm ít hơn được.' : 'Click! Both hooks hold, with only six feet by hand. Nobody can do it with less.') : (vi ? `Tách! Hai cái móc cùng khớp. Nhưng mất ${num(hand, 0)} bước quấn tay. Có một cách chỉ mất sáu.` : `Click! Both hooks hold. But that was ${num(hand, 0)} feet by hand. There is a way with six.`);
    else if (l > 24 || r > 24) end = (vi ? 'Quá cao rồi, thanh gỗ trượt khỏi móc. ' : 'Too high: the bar misses the hooks. ') + calm;
    else if (l === r && l) end = (vi ? 'Lúc này thanh gỗ nằm ngang, nhưng chưa đến móc. ' : 'The bar is level now, but not at the hooks. ') + calm;
    say.textContent = head + now + end;
  }
  function move(to) {
    cancelAnimationFrame(frame);
    const from = shown, t0 = performance.now();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { shown = to; draw(); return; }
    const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / 700)); shown = k < 1 ? from.map((v, i) => v + (to[i] - v) * k) : to; draw(); if (k < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
  }
  const reset = () => { cancelAnimationFrame(frame); n = 0; shown = [a, b]; draw(); tell(); };
  const button = (label, name, act) => el('button', { type: 'button', 'aria-label': name, onclick: act }, label);
  const wind = (right, d) => () => { if (right) b = Math.max(0, Math.min(14, b + d)); else a = Math.max(0, Math.min(14, a + d)); reset(); };
  const row = (right, name) => el('div', { class: 'row' }, button('−1', vi ? `Bớt một bước ở trống ${name}` : `One foot less on the ${name} drum`, wind(right, -1)), el('span', { style: 'min-width:6em;text-align:center' }, vi ? `trống ${name}` : `${name} drum`), button('+1', vi ? `Thêm một bước ở trống ${name}` : `One foot more on the ${name} drum`, wind(right, 1)));
  const turn = () => { if (n > 3 || Math.max(...at(n)) > 24) return; n++; move(at(n)); tell(); };
  const L = vi ? ['Quay một vòng', 'Tháo ra'] : ['One turn', 'Unwind'];
  box.append(svg, say, row(0, vi ? 'trái' : 'left'), row(1, vi ? 'phải' : 'right'), el('div', { class: 'row' }, button(L[0], L[0], turn), button(L[1], L[1], reset))); draw(); tell();
});
