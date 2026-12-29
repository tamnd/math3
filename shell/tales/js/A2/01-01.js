Tales.start('stubborn-tap', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', CX = 150, CY = 160, R = 108;
  // Each tap: the hours of its clock and its gear. The third and the fifth tap never give oil.
  const TAPS = [[5, 2], [7, 3], [6, 4], [8, 3], [9, 6]];
  const after = (n, a) => { for (let k = 1; k <= n; k++) if (k * a % n === 1) return k; return 0; };
  const LAST = vi ? [
    'Đúng 3 nấc! 3 · 2 = 6, và trên đồng hồ này sáu là một.',
    'Đúng 5 nấc! Bảy là số nguyên tố, nên kim đi qua mọi giờ.',
    'Đúng rồi! Kim chỉ đến 0, 4 và 2. Nó không bao giờ đứng ở một.',
    'Đúng 3 nấc, vì 3 · 3 = 9. Bánh răng ba thì được, nhưng đồng hồ tám giờ vẫn có những bánh răng không được, chẳng hạn bánh răng hai.',
    'Đúng rồi! Kim chỉ đến 0, 6 và 3. Chín là ba nhân ba, và bốn mươi năm nữa cũng vẫn thế.'
  ] : [
    'After 3 notches! 3 · 2 = 6, and on this clock six is one.',
    'After 5 notches! Seven is a prime, so the hand goes past each hour.',
    'That is right! The hand only visits 0, 4 and 2. It never stands at one.',
    'After 3 notches, because 3 · 3 = 9. Gear three does it, but the clock with eight hours still has gears that do not, for example gear two.',
    'That is right! The hand only visits 0, 6 and 3. Nine is three times three, and forty years do not change that.'
  ];
  let t = 0, k = 0, done = false, over = false;
  const svg = el('svg', { viewBox: '0 0 418 330', role: 'group', 'aria-label': vi ? 'Một vòi dầu có khóa đồng hồ' : 'An oil tap with a clock as its lock' });
  const title = el('p', { style: 'font-weight:600', 'aria-live': 'polite' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const at = (n, h, r) => [CX + r * Math.sin(2 * Math.PI * h / n), CY - r * Math.cos(2 * Math.PI * h / n)];
  function draw() {
    const [n, a] = TAPS[t], hour = k * a % n;
    svg.replaceChildren(el('rect', { width: 418, height: 330, fill: '#2a2c34' }), el('path', { d: 'M12 330 V26 Q150 -6 288 26 V330 Z', fill: '#59616b', stroke: '#17181d', 'stroke-width': 3 }),
      el('circle', { cx: CX, cy: CY, r: R + 26, fill: '#fffdf7', stroke: '#c79a2b', 'stroke-width': 7 }));
    for (let i = 0; i < Math.min(k, n); i++) {
      const [x, y] = at(n, i * a % n, R - 20), [u, v] = at(n, (i + 1) * a % n, R - 20), d = Math.hypot(u - x, v - y) || 1;
      svg.append(arrow(x + 5 * (u - x) / d, y + 5 * (v - y) / d, u - 5 * (u - x) / d, v - 5 * (v - y) / d, '#c2410c', 3));
    }
    for (let h = 0; h < n; h++) {
      const [x, y] = at(n, h, R), seen = [...Array(k + 1).keys()].some(i => i * a % n === h);
      svg.append(el('circle', { cx: x, cy: y, r: 20, fill: h === hour ? '#c2410c' : seen ? '#f3c98b' : '#fffdf7', stroke: h === 1 ? '#4d7c5a' : '#3b3a36', 'stroke-width': h === 1 ? 5 : 1.5 }),
        el('text', { x, y: y + 9, 'text-anchor': 'middle', 'font-size': 26, fill: h === hour ? '#fff' : '#3b3a36' }, String(h)));
    }
    const runs = done && after(n, a);
    svg.append(el('path', { d: 'M288 176 H340 V206 H364 V230 H328 V206 H288 Z', fill: '#c79a2b', stroke: '#17181d', 'stroke-width': 2 }),
      el('path', { d: `M314 176 L${done ? '352 170' : '340 128'}`, stroke: '#17181d', 'stroke-width': 9, 'stroke-linecap': 'round' }),
      el('path', { d: 'M322 330 L314 284 H378 L370 330 Z', fill: '#8a6a48', stroke: '#17181d', 'stroke-width': 2 }));
    if (runs) svg.append(el('path', { d: 'M346 232 V292', stroke: '#e8b52c', 'stroke-width': 10, 'stroke-linecap': 'round' }));
    svg.append(el('text', { x: 346, y: 60, 'text-anchor': 'middle', 'font-size': 52, fill: '#f6dd9a' }, String(k)), el('text', { x: 346, y: 88, 'text-anchor': 'middle', 'font-size': 23, fill: '#f6dd9a' }, vi ? 'nấc' : k === 1 ? 'notch' : 'notches'));
    title.textContent = over ? (vi ? 'Hết vòi rồi. Bác Forsolk cảm ơn bạn.' : 'No more taps. Forsolk thanks you.') : vi ? `Vòi ${t + 1} trong 5: đồng hồ ${n} giờ, bánh răng ${a}` : `Tap ${t + 1} of 5: a clock with ${n} hours, gear ${a}`;
    pull.style.display = never.style.display = done ? 'none' : ''; next.style.display = done && !over ? '' : 'none';
  }
  const finish = () => { done = true; if (t === 4) over = true; draw(); say.textContent = LAST[t]; };
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const pull = button(vi ? 'Kéo một nấc' : 'Pull one notch', () => {
    const [n, a] = TAPS[t], h = ++k * a % n;
    if (h === 1) { finish(); return; }
    draw();
    say.textContent = k > 2 * n ? (vi ? 'Kim đã đi đúng quãng đường ấy mấy vòng rồi. Còn kéo nữa thì phải ghi lên bảng của ông bác.' : 'The hand has gone the same way several times. If you go on, you must use the board of the uncle.')
      : h === 0 ? (vi ? 'Kim lại về không. Từ đây nó sẽ đi lại đúng đường cũ.' : 'The hand is home again. From here it goes the same way once more.') : vi ? `Kim đứng ở ${h}. Không có dầu.` : `The hand stands at ${h}. No oil.`;
  });
  const never = button(vi ? 'Vòi này không bao giờ chảy' : 'This tap will never run', () => {
    const [n, a] = TAPS[t];
    if (after(n, a)) say.textContent = vi ? 'Có chảy đấy. Vẫn còn giờ mà kim chưa đến, và số một ở trong đó.' : 'It will run. There are hours where the hand has not been yet, and one is among them.';
    else { k = Math.max(k, n); finish(); }
  });
  const next = button(vi ? 'Vòi tiếp theo' : 'Next tap', () => { t++; k = 0; done = false; draw(); hint(); });
  const hint = () => { say.textContent = vi ? 'Kim đang đứng ở 0. Dầu chảy khi kim đứng ở 1.' : 'The hand stands at 0. The oil runs when it stands at 1.'; };
  const reset = () => { t = k = 0; done = over = false; draw(); hint(); };
  box.append(title, svg, say, el('div', { class: 'row' }, pull, never, next, button(vi ? 'Làm lại từ đầu' : 'Start again', reset)));
  reset();
});
