// Two plays: beans in three cups, and the stairs with a cap that is stuck.
Tales.start('coin-boxes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36';
  const STARTS = [[2, 1, 1], [2, 0, 0], [1, 1, 2], [2, 2, 1]], NAME = ['A', 'B', 'C'];
  let which = 0, past = [STARTS[0]], best = [0, 0, 0, 0];
  const now = () => past[past.length - 1], round = s => 4 * s[0] + 2 * s[1] + s[2];
  const svg = el('svg', { viewBox: '0 0 640 250', role: 'img', 'aria-label': vi ? 'Ba cái cốc A, B, C với những hạt đậu.' : 'Three cups A, B, C with beans.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function draw() {
    const kids = [];
    now().forEach((n, i) => {
      const X = 50 + 200 * i;
      kids.push(el('path', { d: `M${X} 30 L${X + 14} 180 L${X + 126} 180 L${X + 140} 30`, fill: '#fff', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
      for (let k = 0; k < n; k++) kids.push(el('ellipse', { cx: X + 31 + (k % 5) * 19.5, cy: 168 - Math.floor(k / 5) * 20, rx: 8.5, ry: 6.5, fill: '#c98f4e', stroke: INK, 'stroke-width': 1 }));
      kids.push(
        el('text', { x: X + 70, y: 210, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: INK }, NAME[i]),
        el('text', { x: X + 70, y: 236, 'text-anchor': 'middle', 'font-size': 20, fill: INK }, String(n)));
    });
    svg.replaceChildren(...kids);
  }
  const press = (square, i) => () => {
    const s = [...now()];
    if (!s[i]) { tell(vi ? `Cốc ${NAME[i]} đang rỗng, nên không có gì xảy ra. ` : `Cup ${NAME[i]} is empty, so nothing happens. `); return; }
    s[i]--;
    if (square) [s[1], s[2]] = [s[2], s[1]]; else s[i + 1] += 2;
    past.push(s);
    show();
  };
  function tell(first = '') {
    const s = now(), alone = round(STARTS[which]), end = !s[0] && !s[1];
    if (end) best[which] = Math.max(best[which], s[2]);
    let t = first + (vi ? `Bây giờ các cốc có ${s.join(', ')} hạt. ` : `Now the cups have ${s.join(', ')} beans. `);
    if (end && s[2] > alone) t += vi ? `Xong: ${s[2]} hạt, nhiều hơn ${alone} hạt của riêng nút tròn. Còn hơn được nữa không?` : `The end: ${s[2]} beans, more than the ${alone} of the round buttons alone. Is there still more?`;
    else if (end && s[2] === alone) t += vi ? `Xong: ${s[2]} hạt, bằng khi chỉ dùng nút tròn. Có cách nào hơn không?` : `The end: ${s[2]} beans, as many as with round buttons alone. Does any way give more?`;
    else if (end) t += vi ? `Xong: ${s[2]} hạt. Chỉ dùng nút tròn còn được ${alone} hạt.` : `The end: ${s[2]} beans. Round buttons alone give ${alone}.`;
    else t += vi ? `Chỉ dùng nút tròn thì được ${alone}. Mục tiêu: nhiều hơn ${alone} hạt trong C.` : `Round buttons alone give ${alone}. The goal: more than ${alone} beans in C.`;
    if (best[which] && !end) t += vi ? ` Số lớn nhất của bạn đến giờ: ${best[which]}.` : ` Your best so far: ${best[which]}.`;
    say.textContent = t;
  }
  const show = () => { draw(); tell(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const empty = () => { if (!now()[1]) { press(false, 1)(); return; } const s = [...now()]; s[2] += 2 * s[1]; s[1] = 0; past.push(s); show(); };
  box.append(svg, say,
    el('div', { class: 'row' },
      button(vi ? '● A tròn' : '● A round', vi ? 'Nút tròn của A: mất một hạt trong A, B thêm hai hạt' : 'Round button of A: one bean of A goes, two come into B', press(false, 0)),
      button(vi ? '● B tròn' : '● B round', vi ? 'Nút tròn của B: mất một hạt trong B, C thêm hai hạt' : 'Round button of B: one bean of B goes, two come into C', press(false, 1)),
      button(vi ? '● B tròn đến khi rỗng' : '● B round until empty', vi ? 'Bấm nút tròn của B cho đến khi B rỗng' : 'Press the round button of B until B is empty', empty),
      button(vi ? '■ A vuông' : '■ A square', vi ? 'Nút vuông của A: mất một hạt trong A, hai cốc trên B và C đổi chỗ' : 'Square button of A: one bean of A goes, the cups on B and C change places', press(true, 0))),
    el('div', { class: 'row' },
      button(vi ? 'Lùi lại' : 'Go back', vi ? 'Bỏ nước đi vừa rồi' : 'Take the last press back', () => { if (past.length > 1) past.pop(); show(); }),
      button(vi ? 'Làm lại' : 'Once more', vi ? 'Làm lại từ đầu' : 'Begin again with the same beans', () => { past = [STARTS[which]]; show(); }),
      button(vi ? 'Cách bắt đầu khác' : 'Another start', vi ? 'Chuyển sang cách bắt đầu tiếp theo' : 'Take the next start', () => { which = (which + 1) % 4; past = [STARTS[which]]; show(); })));
  show();
});

Tales.start('red-rows', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c62828', BLUE = '#2a6fbb', STUCK = 4;
  let reds = [1, 1, 1, 2, 1, 1], notes = false;
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Cầu thang sáu bậc có 21 ngọn đèn, mỗi bậc một ngọn đỏ. Đường xanh là một đường đi tốt nhất.' : 'Stairs of six steps with 21 lamps, one red lamp on each step. The blue line is a best walk.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const X = (i, j) => 320 + (j - (i + 1) / 2) * 76, Y = i => 34 + (i - 1) * 54;
  // beside each lamp the largest number of red lamps on a walk to it
  function count() {
    const f = [[1]];
    for (let i = 2; i <= 6; i++) f.push(Array.from({ length: i }, (_, j) => Math.max(f[i - 2][j - 1] || 0, f[i - 2][j] || 0) + (reds[i - 1] === j + 1 ? 1 : 0)));
    return f;
  }
  function walk(f) {
    let j = f[5].indexOf(Math.max(...f[5]));
    const way = [j + 1];
    for (let i = 4; i >= 0; i--) { if (j > i || (j > 0 && f[i][j - 1] > f[i][j])) j--; way.unshift(j + 1); }
    return way;
  }
  const put = (i, j) => { if (i !== STUCK && i > 1) reds[i - 1] = j; show(); };
  function show() {
    const f = count(), way = walk(f), most = Math.max(...f[5]), kids = [];
    kids.push(el('polyline', { points: way.map((j, k) => `${X(k + 1, j)},${Y(k + 1)}`).join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 7, 'stroke-linejoin': 'round' }));
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= i; j++) {
      const red = reds[i - 1] === j, g = el('g', { onclick: () => put(i, j), style: i === STUCK || i === 1 ? '' : 'cursor:pointer' });
      if (red && i === STUCK) g.append(el('rect', { x: X(i, j) - 26, y: Y(i) - 25, width: 52, height: 50, rx: 6, fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-dasharray': '6 4' }));
      if (red) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; g.append(el('line', { x1: X(i, j) + 18 * Math.cos(a), y1: Y(i) + 18 * Math.sin(a), x2: X(i, j) + 24 * Math.cos(a), y2: Y(i) + 24 * Math.sin(a), stroke: RED, 'stroke-width': 3 })); }
      g.append(el('circle', { cx: X(i, j), cy: Y(i), r: 16, fill: red ? RED : '#fff', stroke: red ? RED : INK, 'stroke-width': 2 }));
      if (notes) g.append(el('text', { x: X(i, j), y: Y(i) + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: red ? '#fff' : INK }, String(f[i - 1][j - 1])));
      kids.push(g);
    }
    svg.replaceChildren(...kids);
    const places = reds.join(', '), path = way.join(', ');
    let t = vi ? `Đèn đỏ ở các vị trí ${places}. Một đường đi tốt nhất qua các vị trí ${path} và gặp ${most} ngọn đỏ. ` : `The red lamps are at the places ${places}. A best walk goes over the places ${path} and meets ${most} red lamps. `;
    t += most === 3 ? (vi ? 'Không ai gặp được bốn: bạn làm được rồi! Còn những cách khác nữa.' : 'Nobody gets four: you have done it! There are other ways, too.') : (vi ? 'Mục tiêu: không đường nào gặp bốn ngọn trở lên.' : 'The goal: no walk with four or more.');
    say.textContent = t;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const next = i => button(vi ? `Bậc ${i} →` : `Step ${i} →`, vi ? `Dời chụp đỏ của bậc ${i} sang phải một ngọn, hết thì về đầu bên trái` : `Move the red cap of step ${i} one lamp to the right, and from the end back to the left`, () => put(i, reds[i - 1] % i + 1));
  box.append(svg, say,
    el('div', { class: 'row' }, ...[2, 3, 5, 6].map(next)),
    el('div', { class: 'row' },
      button(vi ? 'Hiện hoặc ẩn các số' : 'Numbers on or off', vi ? 'Hiện hoặc ẩn các số cạnh ngọn đèn' : 'Show or hide the numbers beside the lamps', () => { notes = !notes; show(); })),
    el('p', {}, vi ? 'Bạn cũng có thể chạm vào một ngọn đèn để úp chụp đỏ lên đó. Chụp của bậc 4 bị kẹt.' : 'You can also touch a lamp to put the red cap on it. The cap of step 4 is stuck.'));
  show();
});
