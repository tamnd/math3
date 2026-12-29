Tales.start('screw', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', W = 460, H = 290, X = 118, Y = 142;
  const WOOD = '#c79f6b', BOARD = '#b98d58', INK = '#3b3a36', n0 = x => num(x, 0).replace('-', '−');
  let j = 0, r = 3, deg = 60, lift = 0, done = false;
  const F = () => [Math.cos(deg * Math.PI / 180) * 100, Math.sin(deg * Math.PI / 180) * 100];
  const T = () => Math.round(r / 10 * F()[1]);
  const jobs = [
    { name: vi ? 'Dài nhất' : 'The longest', ask: vi ? 'Lúc nào bạn cũng đẩy mạnh như nhau, 100 niutơn. Tìm mũi tên thứ ba dài nhất, chỉ lên trên.' : 'You always push equally hard, with 100 newtons. Find the longest third arrow that points up.' },
    { name: vi ? 'Đẩy uổng công' : 'All for nothing', ask: vi ? 'Đẩy hết sức ở tận đầu cán chổi, mà chân bàn không hề quay.' : 'Push with all your force at the very end of the broom, so that the leg does not turn at all.' },
    { name: vi ? 'Vặn chân bàn' : 'The leg', ask: vi ? 'Chân bàn phải đi lên, mà ren của nó là ren trái. Vòng cuối cùng cần ít nhất 100. Mũi tên thứ ba phải chỉ về phía nào?' : 'The leg has to go up, and its thread is left-handed. The last turn needs at least 100. To which side must the third arrow point?' }];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Cán chổi nhìn từ trên xuống, với bàn tay và lực đẩy. Bên cạnh là chân bàn nhìn từ bên, với mũi tên thứ ba' : 'The broom from above, with the hand and the push. Beside it the leg from the side, with the third arrow' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slide = (name, label, min, max, step, set) => {
    const input = el('input', { type: 'range', name, min, max, step, 'aria-label': label, oninput: e => { set(+e.target.value); draw(); tell(); } });
    input.style.flex = '1';
    return { input, row: el('div', { class: 'row' }, el('span', {}, label), input) };
  };
  const sr = slide('hand', vi ? 'Bàn tay: gần hay xa chân bàn' : 'The hand: near the leg or far from it', 0, 12, 1, x => { r = x; });
  const sd = slide('push', vi ? 'Hướng đẩy' : 'The direction of the push', -180, 180, 10, x => { deg = x; });
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  function reset() {
    [r, deg] = [[3, 60], [12, 90], [6, 50]][j]; done = false; lift = 0; sr.input.value = r; sd.input.value = deg;
    modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); draw(); say.textContent = jobs[j].ask;
  }
  function tell() {
    const t = T(), size = vi ? `Diện tích: ${n0(Math.abs(t))}. ` : `Area: ${n0(Math.abs(t))}. `;
    if (j === 0) {
      done = t === 120;
      say.textContent = size + (done ? (vi ? 'Không thể dài hơn được nữa. Bàn tay ở tận đầu cán, và lực đẩy vuông góc với cán chổi.' : 'It does not get any longer. The hand is at the very end, and the push stands square to the broom.') : t === -120 ? (vi ? 'Dài thì dài nhất rồi, nhưng nó chỉ xuống dưới.' : 'It is as long as it can be, but it points down.') : '');
    } else if (j === 1) {
      done = t === 0 && r === 12;
      say.textContent = done ? (vi ? 'Hai mũi tên nằm trên cùng một đường thẳng. Hình bình hành bẹp dí, và chẳng có gì quay cả.' : 'The two arrows lie along one line. The parallelogram is quite flat, and nothing turns.') : t === 0 ? (vi ? 'Đúng là không có gì quay. Nhưng bàn tay phải ở tận đầu cán chổi cơ.' : 'Nothing turns, that is true. But the hand should be at the very end.') : size;
    } else {
      done = t <= -100;
      say.textContent = done ? (vi ? `${size}Cạch! Mũi tên chỉ xuống, chân bàn đi lên. Một con ốc thường thì đã đi theo mũi tên.` : `${size}Knock! The arrow points down and the leg goes up. An ordinary screw would have followed the arrow.`) : t >= 100 ? (vi ? `${size}Lực thì đủ, nhưng mũi tên chỉ lên, nên chân bàn đi xuống. Khe hở to ra rồi.` : `${size}That is enough, but the arrow points up, and so the leg goes down. The gap has become wider.`) : size + (vi ? 'Chân bàn kêu kẹt kẹt, nhưng không nhúc nhích.' : 'The leg groans, but it stays.');
    }
  }
  function draw() {
    const [u, v] = F(), t = T(), hx = X + 13 * r, fx = u * .8, fy = -v * .8;
    lift = j === 2 ? (t <= -100 ? 23 : t >= 100 ? -12 : 0) : 0;
    const kids = [el('rect', { width: W, height: H, fill: '#efe3cb' }), el('line', { x1: 356, x2: 356, y1: 16, y2: H - 16, stroke: '#d8c8a6', 'stroke-width': 2 })];
    if (t !== 0) kids.push(el('path', { d: `M${X} ${Y} L${hx} ${Y} L${hx + fx} ${Y + fy} L${X + fx} ${Y + fy} Z`, fill: '#1d4ed8', opacity: .2 }), el('path', { d: `M${hx + fx} ${Y + fy} L${X + fx} ${Y + fy} L${X} ${Y}`, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 1.6, 'stroke-dasharray': '5 5' }));
    for (const [c, w] of [[INK, 10], [WOOD, 7]]) kids.push(el('line', { x1: X - 30, x2: X + 170, y1: Y, y2: Y, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }));
    kids.push(el('circle', { cx: X, cy: Y, r: 20, fill: BOARD, stroke: INK, 'stroke-width': 2 }), el('line', { x1: X - 20, x2: X + 20, y1: Y, y2: Y, stroke: INK, 'stroke-width': 3 }));
    kids.push(arrow(hx, Y, hx + fx, Y + fy, '#c2410c', 4.5), el('circle', { cx: hx, cy: Y, r: 8, fill: '#f0c9a4', stroke: INK, 'stroke-width': 1.6 }));
    const lx = 396, top = 150 - lift;
    kids.push(el('rect', { x: lx - 11, y: top - 62, width: 22, height: 66, fill: BOARD, stroke: INK, 'stroke-width': 1.4 }));
    for (let y = top - 52; y < top - 2; y += 10) kids.push(el('line', { x1: lx - 12, y1: y - 5, x2: lx + 12, y2: y + 5, stroke: INK, 'stroke-width': 2 }));
    kids.push(el('path', { d: `M364 104 H${lx - 11} V126 H364 Z M${lx + 11} 104 H${W - 4} V126 H${lx + 11} Z`, fill: WOOD, stroke: INK, 'stroke-width': 1.4 }), el('rect', { x: lx - 18, y: top, width: 36, height: 84, fill: BOARD, stroke: INK, 'stroke-width': 1.5 }));
    if (t !== 0) kids.push(arrow(438, 142, 438, 142 - t * .85, '#1d4ed8', 4.5));
    else kids.push(el('circle', { cx: 438, cy: 142, r: 4.5, fill: '#1d4ed8' }));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, sr.row, sd.row, el('div', { class: 'row' }, ...modes)); reset();
});
