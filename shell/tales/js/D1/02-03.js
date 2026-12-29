Tales.start('matchstick-fence', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', EDGE = ['#8d4a6a', '#4d7c5a', '#c2410c'];
  const WHO = vi ? ['Đứa cao', 'Đứa giữa', 'Đứa bé'] : ['Tall', 'Middle', 'Small'];
  // Each wish: the text, the test, and what the tower says when it is fulfilled. The fifth one cannot be fulfilled.
  const WISH = vi ? [
    ['Đứa cao hai viên, đứa giữa ba viên, đứa bé hai viên.', (a, b, c) => a === 2 && b === 3 && c === 2, 'Đã nhận! Ba đứa đều có kẹo.'],
    ['Đứa giữa được cả bảy viên.', (a, b) => b === 7, 'Đã nhận! Hai que diêm đứng ở hai đầu hàng.'],
    ['Đứa giữa không được viên nào, đứa cao hơn đứa bé một viên.', (a, b, c) => b === 0 && a === c + 1, 'Đã nhận! Hai que diêm đứng sát nhau, và ở giữa chẳng có gì.'],
    ['Đứa bé một viên, còn đứa cao và đứa giữa được bằng nhau.', (a, b, c) => c === 1 && a === b, 'Đã nhận! Ba, ba và một.'],
    ['Cả ba đứa được bằng nhau.', () => false, '']
  ] : [
    ['Two for the tall child, three for the middle one, two for the small one.', (a, b, c) => a === 2 && b === 3 && c === 2, 'Received! All three have something.'],
    ['All seven for the middle child.', (a, b) => b === 7, 'Received! The matchsticks stand at the two ends.'],
    ['Nothing for the middle child, and the tall one gets one more than the small one.', (a, b, c) => b === 0 && a === c + 1, 'Received! The matchsticks stand side by side, and there is nothing between them.'],
    ['One for the small child, and the same for the tall one and the middle one.', (a, b, c) => c === 1 && a === b, 'Received! Three, three and one.'],
    ['The same for all three.', () => false, '']
  ];
  let sticks = [3, 5], n = 0, done = false;
  const svg = el('svg', { viewBox: '0 0 418 214', role: 'group', 'aria-label': vi ? 'Một hàng chín chỗ và phần kẹo của ba đứa trẻ' : 'A row of nine places and the shares of the three children' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), wish = el('p', { 'aria-live': 'polite', style: 'font-weight:600' });
  svg.append(el('rect', { width: 418, height: 214, fill: '#fffdf6' }));
  const press = (g, f) => { g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
  const seats = [...Array(9)].map((_, i) => {
    const sweet = el('g', {}, el('path', { d: 'M-10 0 L-20 -8 V8 Z M10 0 L20 -8 V8 Z', fill: '#f2cf3a', stroke: '#3b3a36', 'stroke-width': 1.6 }), el('circle', { r: 11.5, fill: '#f2cf3a', stroke: '#3b3a36', 'stroke-width': 1.8 }));
    const match = el('g', {}, el('path', { d: 'M0 26 V-20', stroke: '#8a5a2b', 'stroke-width': 6, 'stroke-linecap': 'round' }), el('ellipse', { cy: -23, rx: 5.5, ry: 8, fill: '#b8372e' }));
    const g = el('g', { role: 'button', tabindex: 0, transform: `translate(${29 + 45 * i} 48)`, style: 'cursor:pointer' }, el('rect', { x: -22, y: -40, width: 44, height: 76, rx: 8, fill: '#f1ead8' }), sweet, match);
    press(g, () => tap(i)); svg.append(g); return { g, sweet, match };
  });
  const plates = WHO.map((w, i) => {
    const num = el('text', { x: 74 + 135 * i, y: 186, 'text-anchor': 'middle', 'font-size': 52, fill: '#3b3a36' });
    svg.append(el('rect', { x: 14 + 135 * i, y: 100, width: 120, height: 108, rx: 12, fill: '#fff', stroke: EDGE[i], 'stroke-width': 5 }), el('text', { x: 74 + 135 * i, y: 134, 'text-anchor': 'middle', 'font-size': 25, fill: EDGE[i] }, w), num);
    return num;
  });
  const share = () => { const [a, b] = [...sticks].sort((x, y) => x - y); return [a, b - a - 1, 8 - b]; };
  function draw() {
    seats.forEach(({ g, sweet, match }, i) => {
      const s = sticks.includes(i);
      sweet.style.display = s ? 'none' : ''; match.style.display = s ? '' : 'none';
      g.setAttribute('aria-label', vi ? `Chỗ ${i + 1}, ${s ? 'que diêm' : 'viên kẹo'}` : `Place ${i + 1}, ${s ? 'a matchstick' : 'a sweet'}`);
    });
    share().forEach((c, i) => { plates[i].textContent = c; });
    wish.textContent = done ? (vi ? 'Tháp tín hiệu không còn điều gì muốn nhắn.' : 'The tower has no more wishes.') : (vi ? `Lời nhắn ${n + 1} trong 5: ` : `Wish ${n + 1} of 5: `) + WISH[n][0];
    send.style.display = no.style.display = done ? 'none' : '';
  }
  const told = () => { const [a, b, c] = share(); return vi ? `Đứa cao ${a}, đứa giữa ${b}, đứa bé ${c}.` : `Tall ${a}, middle ${b}, small ${c}.`; };
  function tap(i) {
    if (sticks.includes(i)) { say.textContent = vi ? 'Chỗ này đã có que diêm. Hãy bấm vào một viên kẹo.' : 'There is a matchstick already. Tap on a sweet.'; return; }
    sticks = [sticks[1], i]; draw(); say.textContent = told();
  }
  function go() {
    if (!WISH[n][1](...share())) {
      say.textContent = told() + (n === 4 && Math.max(...share()) - Math.min(...share()) === 1 ? (vi ? ' Gần được rồi, nhưng vẫn có đứa hơn một viên.' : ' That is near, but one of them still has one more.') : (vi ? ' Tháp muốn khác cơ.' : ' That is not what the tower wants.'));
      return;
    }
    const s = WISH[n][2]; n++; draw(); say.textContent = s;
  }
  function never() {
    if (n < 4) { say.textContent = vi ? 'Có đấy, có một hàng làm được. Hãy thử xem hai que diêm phải đứng đâu.' : 'Yes, it can be done, and there is one row for it. Where must the two matchsticks stand?'; return; }
    done = true; draw();
    say.textContent = vi ? 'Đúng rồi! Bảy viên kẹo không chia đều được cho ba đứa. Cả 36 hàng đều không có hàng ấy, và que diêm cũng chịu thua.' : 'That is right! Seven sweets cannot be shared equally among three. None of the 36 rows does it, and no matchstick can help.';
  }
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const send = button(vi ? 'Gửi hàng này' : 'Send this row', go), no = button(vi ? 'Không ai làm được' : 'Nobody can do that', never);
  const reset = () => { sticks = [3, 5]; n = 0; done = false; draw(); say.textContent = vi ? 'Bấm vào một viên kẹo để đặt que diêm vào chỗ ấy.' : 'Tap on a sweet to put a matchstick in its place.'; };
  box.append(wish, svg, say, el('div', { class: 'row' }, send, no, button(vi ? 'Làm lại từ đầu' : 'Start again', reset)));
  reset();
});
