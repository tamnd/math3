Tales.start('full-tray', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', DARK = '#8a6233', WILLOW = '#a9bd62', EDGE = '#5d6d2c', RED = '#cf4a3c', BLUE = '#2f66b0';
  const TRAY = [['#5b8fce', '#2b548d', '#d5e4f6'], ['#df7468', '#8f2d22', '#f9d8d2'], ['#e3cb98', '#8a6233', '#f8ecd2']];
  const names = vi ? ['khay xanh', 'khay đỏ', 'khay gỗ'] : ['blue tray', 'red tray', 'plain tray'];
  const START = [2, 4, 9];
  let trays = [...START], from = null, at = -1, tied = 0, guess = null;    // from: the number before the rod came; at: the tray where something waits, or -1
  const write = t => String(t[0] * 100 + t[1] * 10 + t[2]), full = () => from && from.every(n => n === 9);
  const svg = el('svg', { viewBox: '0 0 480 400', role: 'img' });
  const ask = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (words, act, more = {}) => el('button', { type: 'button', onclick: () => { act(); draw(); }, ...more }, words);
  const row = (...kids) => el('div', { class: 'row' }, ...kids);
  const change = (i, by) => button(by > 0 ? '+ 1' : '− 1', () => { trays[i] += by; from = null; guess = null; }, {
    'aria-label': vi ? `${by > 0 ? 'Thêm' : 'Bớt'} một ở ${names[i]}` : `One ${by > 0 ? 'more' : 'less'} in the ${names[i]}`,
  });
  const steps = [0, 1, 2].map(i => [change(i, -1), change(i, 1)]);
  const comes = button(vi ? 'Thêm một que đến' : 'One more rod comes', () => { from = [...trays]; at = 2; tied = 0; guess = null; });
  const cards = [0, 1, 2].map(i => button('', () => { guess = choices()[i]; }));
  const put = button('', () => {
    if (trays[at] < 9) { trays[at]++; at = -1; } else { trays[at] = 0; at--; tied++; }
  });
  const back = button(vi ? 'Trả que lại' : 'Take it back', () => { trays = [...from]; from = null; at = -1; guess = null; });

  // Three numbers to choose from: the right one, the digits as one hears them, and the tray emptied without a bundle for the next one.
  function choices() {
    const [b, r, p] = from, n = b * 100 + r * 10 + p;
    if (full()) return ['990', '999', vi ? 'Khay chật mất rồi' : 'There is no room'];
    if (p < 9) return [String(n + 1), String(r < 9 ? n + 10 : n - 10), String(b < 9 ? n + 100 : n - 100)].sort((x, y) => x - y);
    if (n === 9) return ['0', '10', '100'];
    return [String(n - 9), String(n + 1), `${b || ''}${r}10`].sort((x, y) => x - y);
  }
  const right = () => full() ? choices()[2] : String(from[0] * 100 + from[1] * 10 + from[2] + 1);

  function thing(kind, x, y, k) {                                          // (x, y) is the middle of its foot; kind 0 big bundle, 1 red bundle, 2 rod
    const g = el('g', { transform: `translate(${x} ${y}) scale(${k})`, 'stroke-linejoin': 'round' });
    const wide = [40, 22, 6][kind], stalks = [10, 4, 1][kind];
    for (let i = 0; i < stalks; i++) g.append(el('rect', { x: -wide / 2 + i * wide / stalks, y: -44, width: wide / stalks, height: 44, rx: 1.5, fill: WILLOW, stroke: EDGE, 'stroke-width': 1 }));
    if (kind < 2) for (let i = 0; i < stalks; i++) g.append(el('ellipse', { cx: -wide / 2 + (i + .5) * wide / stalks, cy: -44, rx: wide / stalks / 2, ry: 2.6, fill: '#f4f0cf', stroke: EDGE, 'stroke-width': 1 }));
    if (kind < 2) g.append(el('rect', { x: -wide / 2 - 1.5, y: kind ? -25 : -37, width: wide + 3, height: kind ? 7 : 5, rx: 2, fill: RED, stroke: '#8f2d22', 'stroke-width': 1 }));
    if (kind === 0) g.append(el('rect', { x: -wide / 2 - 2.5, y: -24, width: wide + 5, height: 11, rx: 2.5, fill: BLUE, stroke: '#1d4178', 'stroke-width': 1.2 }));
    return g;
  }
  function draw() {
    const waits = at >= 0, stuck = waits && at === 0 && trays[0] === 9, [b, r, p] = trays;
    svg.replaceChildren(el('rect', { width: 480, height: 400, fill: '#ecdcb4' }), el('rect', { x: 8, y: 8, width: 464, height: 372, rx: 8, fill: '#c69a68', stroke: DARK, 'stroke-width': 3 }));
    TRAY.forEach(([fill, dark, tint], i) => {
      const x = 16 + 151 * i;
      svg.append(el('rect', { x, y: 18, width: 146, height: 200, rx: 7, fill, stroke: dark, 'stroke-width': 3 }));
      for (let j = 0; j < 9; j++) {
        const cx = x + 25 + 48 * (j % 3), cy = 74 + 63 * Math.floor(j / 3), w = [45, 27, 13][i];
        svg.append(el('rect', { x: cx - w / 2, y: cy - 48, width: w, height: 53, rx: 5, fill: dark, 'fill-opacity': .6 }));
        if (j < trays[i]) svg.append(thing(i, cx, cy, 1));
      }
      svg.append(el('rect', { x: x + 48, y: 322, width: 50, height: 48, rx: 5, fill: tint, stroke: dark, 'stroke-width': 3 }),
        el('text', { x: x + 73, y: 359, 'text-anchor': 'middle', 'font-size': 36, 'font-weight': 700, fill: INK }, String(trays[i])));
      if (waits && i === at) svg.append(thing(i, x + 73, 306, 1.6));
    });
    const words = vi ? `Khay xanh có ${b}, khay đỏ có ${r}, khay gỗ có ${p}. ` : `${b} in the blue tray, ${r} in the red tray, ${p} in the plain tray. `;
    svg.setAttribute('aria-label', words);
    steps.forEach(([less, more], i) => { less.disabled = waits || trays[i] === 0; more.disabled = waits || trays[i] === 9; });
    comes.disabled = waits; back.disabled = !from;
    const open = from !== null, list = open ? choices() : ['?', '?', '?'];
    cards.forEach((c, i) => { c.textContent = list[i]; c.disabled = !waits || tied > 0; c.setAttribute('aria-pressed', String(open && guess === list[i])); });
    put.disabled = !waits || guess === null || stuck;
    put.textContent = waits && trays[at] === 9 && !stuck ? (vi ? 'Buộc mười cái lại' : 'Tie the ten together') : (vi ? 'Đặt vào rãnh' : 'Put it in a groove');
    ask.textContent = !open ? (vi ? 'Em đọc số trên bàn. Rồi cho thêm một que đến.' : 'Read the number on the table. Then let one more rod come.')
      : (vi ? 'Thêm một que nữa thì thành số nào? Em chọn trước nhé.' : 'Which number will it be with the new rod? Choose first.');
    const what = vi ? ['bó to', 'bó', 'que'] : ['big bundle', 'bundle', 'rod'];
    let then;
    if (!open) then = vi ? `Đó là số ${write(trays)}.` : `That is ${write(trays)}.`;
    else if (stuck) then = (vi ? 'Mười bó to rồi, mà bên trái khay xanh chẳng còn khay nào. Bó to cuối cùng đành nằm chờ. Ai mà buộc nổi một bó to như thế?' : 'Now there are ten big bundles, and to the left of the blue tray there is no tray. The last big bundle has to wait. Who has a band for so many?')
      + (guess === right() ? '' : (vi ? ` Em đã chọn ${guess}.` : ` You chose ${guess}.`));
    else if (waits && guess === null) then = vi ? 'Que mới đang chờ ở trước khay gỗ.' : 'The new rod is waiting in front of the plain tray.';
    else if (waits && trays[at] === 9) then = vi ? `${names[at][0].toUpperCase() + names[at].slice(1)} đầy rồi. Chín với một là mười ${what[at]}. Mười thì phải buộc.` : `The ${names[at]} is full. Nine and one are ten ${what[at]}s. Ten must be tied.`;
    else if (waits) then = vi ? `Còn rãnh trống cho một ${what[at]}.` : `There is a free groove for one ${what[at]}.`;
    else then = (vi ? `Bây giờ là ${write(trays)}. ` : `Now it is ${write(trays)}. `)
      + (tied === 0 ? (vi ? 'Chẳng phải buộc gì. ' : 'Nothing had to be tied. ') : tied === 1 ? (vi ? 'Em đã buộc một lần. ' : 'You tied once. ') : (vi ? 'Em đã buộc hai lần. ' : 'You tied twice. '))
      + (guess === right() ? (vi ? 'Đúng là số em chọn.' : 'That is the number that you chose.') : (vi ? `Em đã chọn ${guess}.` : `You chose ${guess}.`));
    say.textContent = (open ? words : '') + then;
  }
  const plus = i => row(`${names[i][0].toUpperCase()}${names[i].slice(1)}:`, ...steps[i]);
  box.append(svg, ask, row(comes), row(...cards), row(put, back), say, plus(0), plus(1), plus(2));
  draw();
});
