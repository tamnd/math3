// The reed shed: a bundle or a reed comes or goes, the child says which slate changes, and then the slates turn.
Tales.start('two-doors', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  const W = vi ? {
    shed: 'Kho sậy mở cửa', turned: 'bảng đang úp', moves: ['Thêm một bó', 'Lấy ra một bó', 'Thêm một cây', 'Lấy ra một cây'], picks: ['Chỉ bảng bên trái', 'Chỉ bảng bên phải', 'Cả hai bảng'], from: 'Bắt đầu với',
    now: (t, o) => `Bảng bên trái ghi số ${t}, bảng bên phải ghi số ${o}. Số ${10 * t + o}. Bây giờ có gì vào, có gì ra?`,
    ask: ['Một bó sắp vào cửa trái.', 'Một bó sắp ra cửa trái.', 'Một cây sậy sắp vào cửa phải.', 'Một cây sậy sắp ra cửa phải.'], which: 'Hai bảng đều úp lại rồi. Bảng nào sẽ đổi số?',
    yes: 'Đúng như em nói.', no: 'Lần này khác với em nói.', changed: ['Chỉ bảng bên trái đổi số.', 'Chỉ bảng bên phải đổi số.', 'Cả hai bảng đổi số.'],
    tie: 'Đang có chín cây lẻ. Thêm một cây là đủ mười, buộc thành bó, sang cửa trái.', untie: 'Bên phải chẳng có cây lẻ nào. Phải tháo một bó ra, lấy đi một cây, còn chín cây lẻ.', is: n => `Bây giờ là số ${n}.`,
    full: 'Sau cửa trái đã có chín bó. Thêm một bó nữa là mười bó, kho không còn chỗ. Phải có thêm cửa thứ ba.', fullReed: 'Có chín bó và chín cây lẻ. Thêm một cây là lại đủ một bó, thành mười bó. Hai cửa không đủ nữa. Phải có thêm cửa thứ ba.',
    noBundle: 'Sau cửa trái không có bó nào để lấy.', none: 'Kho trống không. Chẳng còn cây nào để lấy.',
  } : {
    shed: 'The reed shed with open doors', turned: 'the slate is turned round', moves: ['One bundle in', 'One bundle out', 'One reed in', 'One reed out'], picks: ['Only the left slate', 'Only the right slate', 'Both slates'], from: 'Begin with',
    now: (t, o) => `The left slate says ${t}, and the right slate says ${o}. That is ${10 * t + o}. What shall come or go?`,
    ask: ['A bundle is going in at the left door.', 'A bundle is going out at the left door.', 'One reed is going in at the right door.', 'One reed is going out at the right door.'], which: 'Both slates are turned round. Which one will change?',
    yes: 'It is as you said.', no: 'This time it is not as you said.', changed: ['Only the left slate has changed.', 'Only the right slate has changed.', 'Both slates have changed.'],
    tie: 'There were nine loose reeds. One more made ten, so they got a band and went to the left door.', untie: 'There was no loose reed at the right. So one bundle lost its band, one reed went away, and nine loose ones are left.', is: n => `Now it is ${n}.`,
    full: 'Nine bundles are behind the left door. One more makes ten bundles, and there is no room for them. The shed needs a third door.', fullReed: 'There are nine bundles and nine loose reeds. One more reed makes one more bundle, and that is ten bundles. Two doors are not enough. The shed needs a third one.',
    noBundle: 'There is no bundle behind the left door.', none: 'The shed is empty. No reed can go out.',
  };
  let tens = 4, ones = 3, move = null;
  const svg = el('svg', { viewBox: '0 0 420 316', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });

  const bundle = (x, y) => {                              // the middle of the foot; 30 wide, 62 high
    const g = el('g', { stroke: '#8d7434', 'stroke-width': 1.2 });
    g.append(el('rect', { x: x - 15, y: y - 46, width: 30, height: 46, fill: '#dcc177' }), ...[-7.5, 0, 7.5].map(a => el('line', { x1: x + a, y1: y, x2: x + a, y2: y - 46 })));
    [1, 2, 3, 4].forEach(n => { for (let i = 0; i < n; i++) g.append(el('circle', { cx: x - 3.8 * (n - 1) + 7.6 * i, cy: y - 62 + 4.6 * n, r: 3.7, fill: '#eedca0' })); });
    g.append(el('rect', { x: x - 16.5, y: y - 29, width: 33, height: 9, rx: 2, fill: '#cf4a3c', stroke: '#8f2d22' }));
    return g;
  };
  const reed = (x, y) => el('g', { 'stroke-linecap': 'round' }, el('line', { x1: x, y1: y, x2: x, y2: y - 150, stroke: '#8d7434', 'stroke-width': 7 }), el('line', { x1: x, y1: y, x2: x, y2: y - 150, stroke: '#dcc177', 'stroke-width': 4.2 }));
  const slate = (x, digit) => {
    const g = el('g');
    g.append(el('rect', { x: x - 30, y: 20, width: 60, height: 58, rx: 5, fill: move === null ? '#3f4a4d' : '#dcbb8c', stroke: '#8a6238', 'stroke-width': 4 }));
    if (move === null) { const t = el('text', { x, y: 66, 'font-family': 'Helvetica, Arial, sans-serif', 'font-size': 46, 'font-weight': 700, 'text-anchor': 'middle', fill: '#fffdf7' }); t.textContent = digit; g.append(t); }
    else g.append(el('path', { d: `M${x - 22} 28 L${x + 22} 70 M${x + 22} 28 L${x - 22} 70`, stroke: '#8a6238', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    return g;
  };
  const draw = () => {
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 420, height: 316, rx: 10, fill: '#bcd6a0' }), el('rect', { x: 14, y: 8, width: 392, height: 298, fill: '#b98f5e', stroke: '#8a6238', 'stroke-width': 2.5 }),
      ...[26, 216].map(x => el('rect', { x, y: 88, width: 178, height: 212, fill: '#5b4327', stroke: '#8a6238', 'stroke-width': 2.5 })), slate(115, tens), slate(305, ones),
      ...[30, 220].map(x => el('rect', { x, y: 20, width: 44, height: 58, rx: 4, fill: '#fffaf0', stroke: '#8a6238', 'stroke-width': 2 })), el('g', { transform: 'translate(52 74) scale(.78)' }, bundle(0, 0)), el('g', { transform: 'translate(242 74) scale(.33)' }, reed(0, 0)));
    for (let i = 0; i < tens; i++) svg.append(bundle(63 + 52 * (i % 3), 156 + 69 * Math.floor(i / 3)));
    for (let i = 0; i < ones; i++) svg.append(reed(233 + 18 * i, 286));
    svg.setAttribute('aria-label', `${W.shed}: ${move === null ? `${tens}, ${ones}` : W.turned}`);
  };
  const button = (words, f) => el('button', { type: 'button', onclick: f }, words);
  const moves = el('div', { class: 'row', role: 'group' }, ...W.moves.map((words, i) => button(words, () => ask(i))));
  const picks = el('div', { class: 'row', role: 'group' }, ...W.picks.map((words, i) => button(words, () => turn(i))));
  const show = (words, first) => {
    draw(); say.textContent = words;
    moves.hidden = move !== null; picks.hidden = move === null;
    moves.style.display = moves.hidden ? 'none' : ''; picks.style.display = picks.hidden ? 'none' : '';
    if (first) first.focus({ preventScroll: true });
  };
  const ask = i => {
    const stop = i === 0 && tens === 9 ? W.full : i === 1 && !tens ? W.noBundle : i === 2 && tens === 9 && ones === 9 ? W.fullReed : i === 3 && !tens && !ones ? W.none : '';
    if (stop) { say.textContent = stop; return; }
    move = i; show(`${W.ask[i]} ${W.which}`, picks.firstChild);
  };
  const turn = pick => {
    const was = [tens, ones], i = move, n = 10 * tens + ones + [10, -10, 1, -1][i];
    tens = Math.floor(n / 10); ones = n % 10; move = null;
    const real = was[0] === tens ? 1 : was[1] === ones ? 0 : 2;
    show([pick === real ? W.yes : W.no, W.changed[real], real === 2 ? (i === 2 ? W.tie : W.untie) : '', W.is(n)].filter(Boolean).join(' '), moves.children[i]);
  };
  const begin = el('div', { class: 'row', role: 'group', 'aria-label': W.from }, el('span', {}, W.from), ...[43, 67, 98].map(n => button(String(n), () => { tens = Math.floor(n / 10); ones = n % 10; move = null; show(W.now(tens, ones)); })));
  show(W.now(tens, ones));
  box.append(svg, say, moves, picks, begin);
});
