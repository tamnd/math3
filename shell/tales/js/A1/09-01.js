Tales.start('three-squares', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', TINT = ['#8fb3d9', '#e3a45c', '#8db28f'];
  const NAME = vi ? ['Quảng trường Đồng Hồ', 'Quảng trường Đài Phun', 'Quảng trường Sách'] : ['Clock Square', 'Fountain Square', 'Book Square'];
  const COINS = [0, 0.25, 0.5, 0.75], SAY = ['0', '¼', '½', '¾'];
  let start = 0, stay = [2, 2, 2], x = [1, 0, 0], man = 0, strikes = 0;
  // one stroke of the clock: a part of each square stays, and the rest goes to the next one
  const strike = v => v.map((_, i) => COINS[stay[i]] * v[i] + (1 - COINS[stay[(i + 2) % 3]]) * v[(i + 2) % 3]);
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Ba cái hộp nối thành vòng, mỗi hộp là một quảng trường, và cái mũ của Arthur ở một trong ba hộp.' : 'Three boxes in a ring, one for each square, and the hat of Arthur in one of them.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const sign = (i, cx, cy) => i === 0 ? [el('circle', { cx, cy, r: 17, fill: '#fff', stroke: INK, 'stroke-width': 2 }), el('path', { d: `M${cx} ${cy - 11} V${cy} L${cx + 8} ${cy + 4}`, fill: 'none', stroke: INK, 'stroke-width': 2.4 })]
    : i === 1 ? [el('path', { d: `M${cx - 16} ${cy + 7} h32 l-5 9 h-22 Z`, fill: '#e9e4d8', stroke: INK, 'stroke-width': 1.8 }), el('path', { d: `M${cx} ${cy + 6} V${cy - 16} M${cx} ${cy + 6} c-4 -26 -12 -20 -13 -3 M${cx} ${cy + 6} c4 -26 12 -20 13 -3`, fill: 'none', stroke: '#4f86b5', 'stroke-width': 2.4 })]
      : [el('path', { d: `M${cx} ${cy - 10} c-6 -5 -13 -4 -17 -2 v23 c5 -2 11 -2 17 2 c6 -4 12 -4 17 -2 v-23 c-4 -2 -11 -3 -17 2 v23`, fill: '#fff', stroke: INK, 'stroke-width': 1.8 })];
  function draw() {
    const kids = [];
    x.forEach((v, i) => {
      const X = 60 + 200 * i;
      kids.push(el('rect', { x: X, y: 62, width: 120, height: 200, fill: '#fff' }), el('rect', { x: X, y: 262 - 200 * v, width: 120, height: 200 * v, fill: TINT[i] }));
      if (i === 1) kids.push(el('line', { x1: X - 8, x2: X + 128, y1: 162, y2: 162, stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '3 7', 'stroke-linecap': 'round' }));
      kids.push(el('rect', { x: X, y: 62, width: 120, height: 200, rx: 6, fill: 'none', stroke: INK, 'stroke-width': 2 }), ...sign(i, X + 60, 30), el('text', { x: X + 60, y: 294, 'text-anchor': 'middle', 'font-size': 24, fill: INK }, num(100 * v, 1) + ' %'));
      if (i < 2) kids.push(el('path', { d: `M${X + 130} 212 h50 m-12 -8 l12 8 l-12 8`, fill: 'none', stroke: INK, 'stroke-width': 3 }));
      if (man === i) kids.push(el('path', { d: `M${X + 28} 250 h64 M${X + 40} 248 l4 -30 c10 -6 22 -6 32 0 l4 30 Z`, fill: '#5d5850', stroke: '#5d5850', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), el('path', { d: `M${X + 42} 240 h36`, stroke: '#c79a2b', 'stroke-width': 6 }));
    });
    kids.push(el('path', { d: 'M520 304 c0 30 -400 30 -400 4 m-8 12 l8 -12 l8 12', fill: 'none', stroke: INK, 'stroke-width': 3 }));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const next = strike(x), rest = next.every((v, i) => Math.abs(v - x[i]) < 0.0005), half = Math.abs(x[1] - 0.5) < 0.0005;
    let s = !strikes ? (vi ? `Arthur bắt đầu ở ${NAME[start]}. ` : `Arthur starts in ${NAME[start]}. `) : (vi ? `Sau ${strikes} tiếng chuông, cái mũ ở ${NAME[man]}. ` : `After ${strikes} ${strikes === 1 ? 'stroke' : 'strokes'} the hat is in ${NAME[man]}. `);
    if (stay.every(k => !k) && strikes > 2) s += vi ? 'Không đồng xu nào biết nói ở lại, nên các con số cứ chạy vòng mãi, chẳng bao giờ yên.' : 'No coin ever says stay, so the numbers run round for ever and never come to rest.';
    else if (rest && half) s += vi ? 'Đúng rồi! Các con số đã yên, và Arthur ở Quảng trường Đài Phun một nửa thời gian. Hãy cho ông bắt đầu từ chỗ khác xem.' : 'That is it! The numbers rest, and half of his time belongs to Fountain Square. Now let him start in another square.';
    else if (rest) s += vi ? 'Các con số đã yên, nhưng cột giữa chưa dừng ở vạch đỏ. Hãy đổi một đồng xu.' : 'The numbers rest, but the middle box does not stop at the red line. Bend a coin.';
    else s += vi ? 'Các con số còn đang đổi.' : 'The numbers are still moving.';
    say.textContent = s;
  }
  const button = (s, label, f) => el('button', { type: 'button', 'aria-label': label, onclick: f }, s);
  const coins = NAME.map((n, i) => button('', '', () => { stay[i] = (stay[i] + 1) % 4; again(); }));
  function show() {
    coins.forEach((c, i) => {
      c.textContent = `${n(i)}: ${SAY[stay[i]]}`;
      c.setAttribute('aria-label', vi ? `${NAME[i]}: ở lại với khả năng ${SAY[stay[i]]}. Bấm để đổi đồng xu.` : `${NAME[i]}: stays with the chance ${SAY[stay[i]]}. Press to change the coin.`);
    });
    draw(); tell();
  }
  const n = i => vi ? ['Đồng Hồ', 'Đài Phun', 'Sách'][i] : ['Clock', 'Fountain', 'Book'][i];
  const again = () => { x = [0, 0, 0]; x[start] = 1; man = start; strikes = 0; show(); };
  const go = k => () => { for (let j = 0; j < k; j++) { x = strike(x); if (Math.random() >= COINS[stay[man]]) man = (man + 1) % 3; strikes++; } show(); };
  box.append(svg, say,
    el('div', { class: 'row' }, button(vi ? 'Một tiếng chuông' : 'One stroke', vi ? 'Đồng hồ đánh một lần' : 'The clock strikes once', go(1)), button(vi ? 'Một ngày' : 'One day', vi ? 'Hai mươi bốn tiếng chuông' : 'Twenty-four strokes', go(24)), button(vi ? 'Bắt đầu chỗ khác' : 'Start elsewhere', vi ? 'Cho Arthur bắt đầu ở quảng trường tiếp theo' : 'Let Arthur start in the next square', () => { start = (start + 1) % 3; again(); })),
    el('p', {}, vi ? 'Khả năng nói "ở lại" của đồng xu ở mỗi quảng trường:' : 'The chance that the coin of each square says "stay":'),
    el('div', { class: 'row' }, ...coins));
  show();
});
