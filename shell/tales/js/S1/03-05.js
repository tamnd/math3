// The play: two stacks of crates and two planks. Choose the stacks, guess where Fifi runs, and then the upper plank is laid.
Tales.start('two-stacks', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', WOOD = '#b98f5e', DARK = '#8a6238', A = 26, LOW = 352, X = [190, 424], MOST = 10;
  const WORD = vi ? ['số 0', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'] : ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const big = w => w[0].toUpperCase() + w.slice(1);
  let n = [7, 4], guess = null;                        // guess: -1 to the left, 0 stands still, 1 to the right, null for no guess yet
  const way = () => Math.sign(n[0] - n[1]);            // she runs down, to the side with fewer crates
  const svg = el('svg', { viewBox: '0 0 640 440', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, stroke, width) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': width, 'stroke-linecap': 'round' });

  function goat(x, y, turn, look) {
    const p = (d, more = {}) => el('path', { d, fill: 'none', stroke: INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...more });
    return el('g', { transform: `translate(${x} ${y}) rotate(${turn}) scale(${look} 1)` },
      p('M-19 -20 V0 M-11 -18 V0 M12 -18 V0 M19 -20 V0', { stroke: '#6b5a48', 'stroke-width': 5 }),
      p('M-22 -36 Q0 -45 19 -36 L32 -54 Q45 -57 50 -44 L38 -38 Q34 -20 21 -16 L-19 -16 Q-28 -25 -22 -36 Z', { fill: '#f4ede0' }),
      p('M-20 -33 Q-8 -40 2 -38 Q0 -24 -12 -22 Q-20 -24 -20 -33 Z', { fill: '#c9a06c', stroke: 'none' }),
      p('M35 -55 Q30 -69 19 -69 M40 -56 Q37 -72 26 -75 M44 -40 q1 9 -3 12 M-22 -34 q-9 -4 -7 -11', { 'stroke-width': 2.6 }),
      p('M31 -51 q-10 2 -12 8 q9 2 15 -2 Z', { fill: '#e6dac4' }),
      el('circle', { cx: 41, cy: -48, r: 1.9, fill: INK }),
      p('M26 -45 L36 -36', { stroke: '#3f8f5b', 'stroke-width': 5 }),
      el('circle', { cx: 33, cy: -31, r: 4, fill: '#f2c230', stroke: INK, 'stroke-width': 1.8 }));
  }

  function upper() {
    // the plank lies on the corners of the stacks that are lower down the slope
    const w = way(), edge = w > 0 ? A : w < 0 ? 0 : A / 2, a = [X[0] + edge, LOW - A * n[0]], b = [X[1] + edge, LOW - A * n[1]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / L, d = (b[1] - a[1]) / L, over = i => (n[i] ? 34 : 0);
    const left = [a[0] - c * (over(0) + edge), a[1] - d * (over(0) + edge)], right = [b[0] + c * (over(1) + A - edge), b[1] + d * (over(1) + A - edge)], up = [d * 11, -c * 11];
    const at = t => [left[0] + up[0] + t * (right[0] - left[0]), left[1] + up[1] + t * (right[1] - left[1])];
    const points = [left, right, [right[0] + up[0], right[1] + up[1]], [left[0] + up[0], left[1] + up[1]]].map(p => p.map(v => v.toFixed(1)).join()).join(' ');
    const [x, y] = at(w > 0 ? 0.82 : w < 0 ? 0.18 : 0.5);
    return [el('polygon', { points, fill: WOOD, stroke: DARK, 'stroke-width': 2 }), goat(x.toFixed(1), y.toFixed(1), (Math.atan2(d, c) * 180 / Math.PI).toFixed(1), w < 0 ? -1 : 1)];
  }

  function draw() {
    const laid = guess !== null, w = way();
    const kids = [el('rect', { width: 640, height: 300, fill: '#dff0f4' }), el('path', { d: 'M0 250 Q160 226 320 248 T640 242 V440 H0 Z', fill: '#bcd6a0' }), el('rect', { x: 150, y: LOW, width: 340, height: 11, rx: 2, fill: WOOD, stroke: DARK, 'stroke-width': 2 })];
    n.forEach((many, i) => {
      for (let k = 0; k < many; k++) {
        const y = LOW - A * (k + 1);
        kids.push(el('rect', { x: X[i] + 1, y: y + 1, width: A - 2, height: A - 2, rx: 2, fill: '#dcbb8c', stroke: DARK, 'stroke-width': 2 }), el('path', { d: `M${X[i] + 6} ${y + 6} l${A - 12} ${A - 12} m0 ${12 - A} l${12 - A} ${A - 12}`, stroke: DARK, 'stroke-width': 1.3, opacity: 0.5 }));
      }
      kids.push(el('text', { x: X[i] + A / 2, y: 422, 'text-anchor': 'middle', 'font-size': 46, 'font-weight': 700, fill: INK }, String(many)));
    });
    if (laid) {
      kids.push(...upper());
      const [a, b] = w > 0 ? [13, 0] : w < 0 ? [0, 13] : [8, 8];
      kids.push(line(294, 406 - a, 346, 406 - b, DARK, 8), line(294, 406 + a, 346, 406 + b, DARK, 8));
    } else kids.push(goat(308, LOW, 0, 1), el('rect', { x: 516, y: 214, width: 11, height: 196, rx: 2, fill: WOOD, stroke: DARK, 'stroke-width': 2, transform: 'rotate(6 521 400)' }));
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? `Chồng thùng bên trái có ${n[0]} chiếc, bên phải có ${n[1]} chiếc. ${laid ? 'Tấm ván đã bắc ở trên.' : 'Tấm ván chưa bắc lên.'}` : `Crates on the left: ${n[0]}. Crates on the right: ${n[1]}. ${laid ? 'The plank lies on top.' : 'The plank is not on top yet.'}`);
  }

  function tell() {
    const [a, b] = n.map(k => WORD[k]), w = way();
    if (guess === null) {
      say.textContent = vi ? `Bên trái: ${a}. Bên phải: ${b}. Tấm ván trên chưa bắc lên. Fifi sẽ chạy về phía nào?` : `On the left: ${a}. On the right: ${b}. The upper plank is not laid yet. Where will Fifi run?`;
      return;
    }
    const went = vi ? { '-1': 'sang trái', 0: 'đứng yên', 1: 'sang phải' } : { '-1': 'to the left', 0: 'she stands still', 1: 'to the right' };
    const does = vi ? { '-1': 'Fifi chạy sang trái, xuống dốc.', 0: 'Fifi đứng yên. Chẳng phía nào có dốc.', 1: 'Fifi chạy sang phải, xuống dốc.' } : { '-1': 'Fifi runs to the left, down the plank.', 0: 'Fifi stands still. Nowhere does it go down.', 1: 'Fifi runs to the right, down the plank.' };
    const fact = vi ? `${big(a)} ${w > 0 ? 'lớn hơn' : w < 0 ? 'bé hơn' : 'bằng'} ${b}.` : `${big(a)} is ${w > 0 ? 'greater than' : w < 0 ? 'less than' : 'equal to'} ${b}.`;
    say.textContent = (vi ? `Em đoán: ${went[guess]}. ` : `Your guess: ${went[guess]}. `) + does[w] + ' ' + fact;
  }

  const button = (label, f) => el('button', { type: 'button', onclick: f, style: 'font-size:1.1em;min-height:3em' }, label);
  const change = (i, by) => () => { n[i] = Math.max(0, Math.min(MOST, n[i] + by)); guess = null; show(); };
  const SIDE = vi ? ['Bên trái', 'Bên phải'] : ['Left', 'Right'];
  const crates = [0, 1].map(i => [1, -1].map(by => button(vi ? `${SIDE[i]}: ${by > 0 ? 'thêm' : 'bớt'} một thùng` : `${SIDE[i]}: ${by > 0 ? 'one more crate' : 'take one away'}`, change(i, by))));
  const guesses = [[-1, vi ? 'Chạy sang trái' : 'She runs left'], [0, vi ? 'Đứng yên' : 'She stands still'], [1, vi ? 'Chạy sang phải' : 'She runs right']].map(([g, label]) => button(label, () => { guess = g; show(); }));
  function show() {
    draw(); tell();
    crates.forEach(([more, less], i) => { more.disabled = n[i] === MOST; less.disabled = n[i] === 0; });
  }
  box.append(svg, say,
    el('div', { class: 'row', role: 'group', 'aria-label': vi ? 'Em đoán xem' : 'Your guess' }, ...guesses),
    el('div', { class: 'row', role: 'group', 'aria-label': vi ? 'Chồng thùng bên trái' : 'The left stack' }, ...crates[0]),
    el('div', { class: 'row', role: 'group', 'aria-label': vi ? 'Chồng thùng bên phải' : 'The right stack' }, ...crates[1]));
  show();
});
