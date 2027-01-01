// Votes for a picnic on a sheet with seven squares in each row: one picture for one child, or one picture for two.
Tales.start('tap-votes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BARK = '#8a6238', RED = '#c2410c', ROOM = 7, MOST = 14, CELL = 72, X = 112, Y = 16;
  const NAMES = vi ? ['táo', 'lê', 'chuối'] : ['apple', 'pear', 'banana'];
  const votes = [0, 0, 0];
  let per = 1, told = false;
  const svg = el('svg', { viewBox: '0 0 640 300', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const path = (d, fill, more = {}) => el('path', { d, fill, stroke: BARK, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...more });
  const FRUIT = [
    () => [path('M0 -12 C-12 -21 -25 -11 -24 4 C-22 18 -10 25 0 20 C10 25 22 18 24 4 C25 -11 12 -21 0 -12 Z', '#cf4a3c'), path('M0 -12 Q0 -22 5 -26', 'none', { 'stroke-width': 4 })],
    () => [path('M0 -16 C-8 -16 -8 -6 -13 1 C-24 18 -13 27 0 27 C13 27 24 18 13 1 C8 -6 8 -16 0 -16 Z', '#c9cf57'), path('M0 -16 Q1 -24 7 -28', 'none', { 'stroke-width': 4 })],
    () => [path('M-27 -17 Q-24 20 22 15 Q29 12 27 6 Q-4 7 -17 -21 Q-23 -25 -27 -17 Z', '#f2c230')],
  ];
  function fruit(i, x, y, k = 1, half = false) {
    return el('g', { transform: `translate(${x} ${y}) scale(${k})` }, el('g', half ? { 'clip-path': 'url(#tap-votes-half)' } : {}, ...FRUIT[i]()),
      ...(half ? [el('path', { d: 'M0 -30 V32', stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '5 4' })] : []));
  }
  const without = () => votes.map(n => per === 1 ? Math.max(0, n - ROOM) : 0);
  function pictures(n) {
    const whole = per === 1 ? Math.min(n, ROOM) : Math.floor(n / 2), half = per === 2 && n % 2 === 1;
    if (vi) return half ? (whole ? `${whole} hình rưỡi` : 'nửa hình') : `${whole} hình`;
    return half ? (whole ? `${whole} and a half` : 'half a picture') : `${whole}`;
  }
  function draw() {
    const kids = [el('defs', {}, el('clipPath', { id: 'tap-votes-half' }, el('rect', { x: -40, y: -40, width: 40, height: 80 }))), el('rect', { x: 4, y: 4, width: 632, height: 292, rx: 4, fill: '#fffdf7', stroke: '#a89c80', 'stroke-width': 2 })];
    for (let i = 0; i <= 3; i++) kids.push(el('line', { x1: X, x2: X + ROOM * CELL, y1: Y + i * CELL, y2: Y + i * CELL, stroke: '#bfb59c', 'stroke-width': 1.6 }));
    for (let j = 0; j <= ROOM; j++) kids.push(el('line', { x1: X + j * CELL, x2: X + j * CELL, y1: Y, y2: Y + 3 * CELL, stroke: '#bfb59c', 'stroke-width': 1.6 }));
    kids.push(el('line', { x1: X, x2: X, y1: Y - 6, y2: Y + 3 * CELL + 6, stroke: RED, 'stroke-width': 6 }));
    votes.forEach((n, i) => {
      const y = Y + (i + .5) * CELL, whole = per === 1 ? Math.min(n, ROOM) : Math.floor(n / 2);
      kids.push(fruit(i, 58, y, .8));
      for (let j = 0; j < whole; j++) kids.push(fruit(i, X + (j + .5) * CELL, y));
      if (per === 2 && n % 2) kids.push(fruit(i, X + (whole + .5) * CELL, y, 1, true));
    });
    kids.push(el('text', { x: 320, y: 274, 'text-anchor': 'middle', 'font-size': 27, 'font-weight': 600, fill: INK }, vi ? (per === 1 ? 'Một hình là 1 bạn.' : 'Một hình là 2 bạn.') : (per === 1 ? 'One picture is 1 child.' : 'One picture is 2 children.')));
    svg.setAttribute('aria-label', (vi ? 'Biểu đồ có ba dãy, mỗi dãy bảy ô. ' : 'A graph with three rows of seven squares. ') + votes.map((n, i) => `${NAMES[i]}: ${pictures(n)}`).join(', ') + '.');
    svg.replaceChildren(...kids);
    one.setAttribute('aria-pressed', String(per === 1));
    two.setAttribute('aria-pressed', String(per === 2));
  }
  function tell() {
    const out = without().reduce((a, b) => a + b, 0), all = votes.reduce((a, b) => a + b, 0);
    if (told) say.textContent = vi
      ? `${votes.map((n, i) => `${n} bạn chọn ${NAMES[i]}`).join(', ')}. Tất cả là ${all} bạn.`
      : `${votes.map((n, i) => `${n} for the ${NAMES[i]}`).join(', ')}. That is ${all} in all.`;
    else if (out) say.textContent = vi ? `Hết chỗ rồi! Còn ${out} hình không vừa tờ giấy. Em làm thế nào?` : `The paper is full! ${out} more ${out === 1 ? 'picture has' : 'pictures have'} no room. What can you do?`;
    else say.textContent = vi ? 'Mỗi loại quả có mấy bạn chọn? Em đếm đi, rồi bấm “Tất cả là mấy bạn?”' : 'How many children chose each fruit? Count them, and then tap “How many children?”';
  }
  const change = f => () => { f(); draw(); tell(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const vote = (i, by) => change(() => { told = false; votes[i] = Math.min(MOST, Math.max(0, votes[i] + by)); });
  const one = button(vi ? 'Một hình, một bạn' : 'One picture, one child', vi ? 'Một hình là một bạn' : 'One picture stands for one child', change(() => { per = 1; told = false; }));
  const two = button(vi ? 'Một hình, hai bạn' : 'One picture, two children', vi ? 'Một hình là hai bạn' : 'One picture stands for two children', change(() => { per = 2; told = false; }));
  box.append(svg, say,
    ...NAMES.map((name, i) => el('div', { class: 'row' },
      button(vi ? `Thêm 1 bạn chọn ${name}` : `1 more for the ${name}`, vi ? `Thêm một bạn chọn ${name}` : `One more child for the ${name}`, vote(i, 1)),
      button(vi ? 'Bớt 1 bạn' : '1 fewer', vi ? `Bớt một bạn chọn ${name}` : `One child fewer for the ${name}`, vote(i, -1)))),
    el('div', { class: 'row' }, one, two),
    el('div', { class: 'row' }, button(vi ? 'Tất cả là mấy bạn?' : 'How many children?', vi ? 'Nghe xem mỗi loại có mấy bạn chọn' : 'Hear how many children there are', change(() => { told = true; }))));
  draw(); tell();
});
