Tales.start('half-steps', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 226, max = 5;
  const ratios = [[1, 2, 2], [1, 3, 1.5], [2, 3, 3], [3, 4, 4], [1, 1, null]];
  let k = 0, n = 0, nail = 2.5, told = false;
  const X = m => 16 + m * 77, r = () => ratios[k][0] / ratios[k][1], step = i => r() ** (i - 1);
  const total = m => r() === 1 ? m : (1 - r() ** m) / (1 - r());
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Các bậc nối nhau trên một đường thẳng, và cây đinh đỏ' : 'The steps one after the other on a line, and the red nail' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('span', {}, num(nail, 1));
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const slide = el('input', { type: 'range', min: 0, max: 50, step: 1, value: 25, 'aria-label': vi ? 'Cây đinh đỏ, tính bằng mét' : 'The red nail, in metres', oninput: e => { nail = +e.target.value / 10; out.textContent = num(nail, 1); draw(); } });
  const t = (x, y, s, size = 14, a = 'middle', fill = '#3b3a36') => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill }, s);
  const show = x => num(x, x < .01 && x > 0 ? 6 : 4);
  function draw() {
    const c = [];
    for (let m = 0; m <= max; m++) c.push(el('line', { x1: X(m), x2: X(m), y1: 142, y2: 152, stroke: '#3b3a36', 'stroke-width': 1.5 }), t(X(m), 172, String(m), 15));
    c.push(el('line', { x1: X(0), x2: W - 4, y1: 142, y2: 142, stroke: '#3b3a36', 'stroke-width': 2 }));
    for (let i = 1; i <= Math.min(n, 60); i++) {
      const a = total(i - 1), b = Math.min(total(i), max + .2);
      if (a > max) break;
      c.push(el('rect', { x: X(a), y: 118, width: X(b) - X(a), height: 24, fill: i === n ? '#c79a2b' : '#d8d2c2', stroke: '#3b3a36', 'stroke-width': X(b) - X(a) > 3 ? 1 : .2 }));
      if (X(b) - X(a) > 5) c.push(el('path', { d: `M${X(a)} 116 Q${(X(a) + X(b)) / 2} ${100 - (X(b) - X(a)) * .5} ${X(b)} 116`, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 1.6 }));
      if (total(i) <= max) c.push(el('circle', { cx: X(total(i)), cy: 142, r: 4, fill: '#1d4ed8' }));
    }
    c.push(el('line', { x1: X(nail), x2: X(nail), y1: 26, y2: 156, stroke: '#c2410c', 'stroke-width': 2.5 }), el('circle', { cx: X(nail), cy: 24, r: 7, fill: '#c2410c' }));
    c.push(t(16, 200, (vi ? 'Đá: ' : 'Stones: ') + n, 15, 'start'), t(W - 8, 200, (vi ? 'Đã ra tới: ' : 'Out by: ') + show(total(n)) + ' m', 15, 'end', '#1d4ed8'));
    if (n) c.push(t(W - 8, 220, (vi ? 'Bậc cuối: ' : 'Last step: ') + show(step(n)) + ' m', 15, 'end', '#8a6510'));
    svg.replaceChildren(...c);
  }
  function lay(d) {
    n = Math.min(500, n + d); draw(); told = true;
    const s = total(n), gap = nail - s;
    if (gap < -1e-9) say.textContent = vi ? 'Đống đá đã vượt qua đinh. Hãy dời đinh ra xa hơn.' : 'The pile has passed the nail. Put the nail further out.';
    else if (gap < 1e-9) say.textContent = vi ? 'Gần đến mức không đo được nữa.' : 'So near that nobody can measure the gap any more.';
    else say.textContent = (vi ? 'Đến đinh còn thiếu ' : 'Missing up to the nail: ') + show(gap) + (vi ? ` m. Thế là bằng ${num(gap / step(n), 2)} lần bậc cuối.` : ` m. That is ${num(gap / step(n), 2)} times the last step.`);
  }
  function judge(here) {
    const s = ratios[k][2];
    if (!told) { say.textContent = vi ? 'Hãy đặt vài viên đá trước đã.' : 'Lay a few stones first.'; return; }
    if (here) say.textContent = s === null ? (vi ? 'Không. Bậc nào cũng dài một mét, nên đinh nào rồi cũng bị vượt qua.' : 'No. Each step is a whole metre, so every nail is passed.')
      : Math.abs(s - nail) < 1e-9 ? (vi ? `Đúng, ${num(s, s % 1 ? 1 : 0)} mét. Không viên nào tới đó, và chỗ nào ở trước đó rồi cũng bị vượt qua.` : `Yes, ${num(s, s % 1 ? 1 : 0)} metres. No stone gets there, and every place before it is passed.`)
        : nail < s ? (vi ? 'Chưa phải. Cứ đặt thêm đá, đinh này sẽ bị vượt qua.' : 'Not yet. Lay more stones, and this nail is passed.') : (vi ? 'Xa quá. Có một chỗ gần hơn mà đống đá cũng không bao giờ vượt qua.' : 'Too far. There is a nearer place that the pile never passes either.');
    else say.textContent = s === null ? (vi ? 'Đúng. Các bậc không nhỏ đi, nên tổng vượt qua mọi chỗ.' : 'Yes. The steps do not get smaller, so the totals pass every place.') : (vi ? 'Có đấy. Hãy nhìn phần còn thiếu so với bậc cuối.' : 'It does go somewhere. Compare what is missing with the last step.');
  }
  const modes = ratios.map((q, i) => button(q[1] === 1 ? '1' : `${q[0]}/${q[1]}`, () => pick(i)));
  function pick(i) {
    k = i; n = 0; told = false; modes.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); draw();
    say.textContent = vi ? 'Cắm đinh vào chỗ bạn nghĩ hàng đá sẽ đi tới, rồi đặt đá.' : 'Put the nail where you think that the pile goes. Then lay stones.';
  }
  box.append(svg, say,
    el('div', { class: 'row' }, el('span', {}, vi ? 'Bậc sau bằng' : 'Next step ='), ...modes, el('span', {}, vi ? 'bậc trước' : 'of the last')),
    el('div', { class: 'row' }, el('span', {}, vi ? 'Đinh' : 'Nail'), slide, out),
    el('div', { class: 'row' }, button(vi ? 'Một viên' : 'One stone', () => lay(1)), button(vi ? 'Mười viên' : 'Ten stones', () => lay(10))),
    el('div', { class: 'row' }, button(vi ? 'Nó đi tới đinh' : 'It goes to the nail', () => judge(true)), button(vi ? 'Nó không dừng ở đâu' : 'It goes past every nail', () => judge(false))));
  pick(0);
});
