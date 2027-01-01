// The tray with two ends: choose the fruit, guess what a half turn does to the words of counting on, and then turn it.
Tales.start('turn-tray', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', MOST = 10;
  const WORD = vi ? ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'] : ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const big = s => s[0].toUpperCase() + s.slice(1);
  const count = { lemon: 3, plum: 6 };
  let left = 'lemon', turned = false, note = '';
  const other = kind => (kind === 'lemon' ? 'plum' : 'lemon');
  const name = (kind, n) => (vi ? `${WORD[n]} quả ${kind === 'lemon' ? 'chanh' : 'mận'}` : `${n ? WORD[n] : 'no'} ${kind}${n === 1 ? '' : 's'}`);
  const has = kind => (count[kind] ? `có ${name(kind, count[kind])}` : `không có quả ${kind === 'lemon' ? 'chanh' : 'mận'} nào`);
  const svg = el('svg', { viewBox: '0 0 640 250', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });

  function fruit(kind, x, y) {
    const parts = kind === 'lemon'
      ? [el('path', { d: 'M-27 0 C-21 -3 -18 -18 0 -18 S21 -3 27 0 C21 3 18 18 0 18 S-21 3 -27 0 Z', fill: '#edc03e' })]
      : [el('path', { d: 'M0 -18 q-2 -7 4 -10', fill: 'none', 'stroke-width': 3.5 }), el('ellipse', { rx: 18, ry: 19, fill: '#7b4a91' }), el('path', { d: 'M0 -18 Q-9 0 0 18', fill: 'none' })];
    return el('g', { transform: `translate(${x} ${y}) rotate(${turned ? 180 : 0})`, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }, ...parts);
  }
  // each end holds at most ten things, in columns of two from the outer edge
  function end(kind, side) {
    const n = count[kind];
    return Array.from({ length: n }, (_, i) => fruit(kind, 320 + side * (262 - 57 * Math.floor(i / 2)), i % 2 ? 159 : i === n - 1 ? 127 : 95));
  }
  function draw(turning) {
    const right = other(left);
    const tray = el('g', {},
      el('rect', { x: 14, y: 42, width: 612, height: 170, rx: 22, fill: '#d99a5b', stroke: '#6b4a2c', 'stroke-width': 2.5 }),
      el('rect', { x: 26, y: 53, width: 588, height: 148, rx: 14, fill: '#f0cf9f', stroke: '#6b4a2c', 'stroke-width': 1.4 }),
      ...end(left, -1), ...end(right, 1));
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 640, height: 250, fill: '#e7efe2' }), tray);
    svg.setAttribute('aria-label', vi ? `Chiếc khay: bên trái ${has(left)}, bên phải ${has(right)}.` : `The tray: ${name(left, count[left])} at the left, ${name(right, count[right])} at the right.`);
    if (turning && tray.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tray.style.transformOrigin = '320px 127px';
      tray.animate([{ transform: 'rotate(-180deg) scale(1)' }, { transform: 'rotate(-90deg) scale(.38)' }, { transform: 'rotate(0deg) scale(1)' }], { duration: 1400, easing: 'ease-in-out' });
    }
  }
  // what somebody says who starts at the left end and counts on
  function counting() {
    const a = count[left], b = count[other(left)], more = WORD.slice(a + 1, a + b + 1);
    if (!b) return vi ? `${big(WORD[a])}. Bên phải không có quả nào, nên không phải đếm thêm.` : `${big(WORD[a])}. Nothing lies at the right, so there is no more word to say.`;
    const words = vi ? `đếm thêm ${WORD[b]} số` : `${WORD[b]} more word${b === 1 ? '' : 's'}`;
    return vi ? `${big(WORD[a])}, rồi ${more.join(', ')}: ${words}.` : `${big(WORD[a])}, then ${more.join(', ')}: ${words}.`;
  }
  const where = () => {
    const right = other(left);
    return vi ? `Bên trái ${has(left)}, bên phải ${has(right)}.` : `There ${count[left] === 1 ? 'is' : 'are'} ${name(left, count[left])} at the left and ${name(right, count[right])} at the right.`;
  };
  function ask() {
    draw(false);
    say.textContent = `${note}${where()} ${counting()} ${vi ? 'Nếu xoay khay thì phải đếm thêm ít hơn, bằng thế hay nhiều hơn?' : 'And when the tray has turned: will it be fewer words, just as many, or more?'}`;
    note = '';
  }
  function turn(guess) {
    const before = count[other(left)];
    left = other(left);
    turned = !turned;
    const after = count[other(left)], truth = Math.sign(after - before), a = count[left], sum = a + after;
    draw(true);
    const fact = vi ? ['Ít hơn.', 'Vẫn bằng thế.', 'Nhiều hơn.'][truth + 1] : ['Fewer words.', 'Just as many words.', 'More words.'][truth + 1];
    const you = guess === truth ? (vi ? 'Em đoán đúng như thế.' : 'That is what you said.') : (vi ? 'Em đã đoán khác.' : 'You said something else.');
    const found = truth ? '' : (vi ? ' Chiếc khay phải tìm đây rồi.' : ' This is a tray that you were looking for.');
    say.textContent = vi
      ? `Khay xoay đi, chẳng quả nào rơi. ${where()} ${counting()} ${fact} ${you}${found} Vẫn là ${WORD[sum]} quả: ${after} + ${a} = ${a} + ${after}.`
      : `The tray turns. Nothing falls off. ${where()} ${counting()} ${fact} ${you}${found} All together still ${WORD[sum]}: ${after} + ${a} = ${a} + ${after}.`;
  }
  const button = (label, title, f) => el('button', { type: 'button', 'aria-label': title, onclick: f, style: 'font-size:1.15rem;min-width:3.2rem;min-height:3rem' }, label);
  function chooser(kind) {
    const many = el('span', { style: 'font-size:1.15rem;min-width:6.5rem;text-align:center' });
    const show = () => { many.textContent = vi ? `${count[kind]} quả ${kind === 'lemon' ? 'chanh' : 'mận'}` : `${count[kind]} ${kind}${count[kind] === 1 ? '' : 's'}`; };
    const change = d => () => {
      const sum = count.lemon + count.plum + d;
      if (count[kind] + d < 0) note = vi ? 'Hết rồi, không bớt được nữa. ' : 'There is nothing left to take away. ';
      else if (sum > MOST) note = vi ? 'Khay chỉ vừa mười quả. ' : 'The tray has room for ten. ';
      else if (sum < 1) note = vi ? 'Để lại một quả chứ. ' : 'One has to stay on the tray. ';
      else count[kind] += d;
      show(); ask();
    };
    show();
    const what = vi ? (kind === 'lemon' ? 'chanh' : 'mận') : kind;
    return el('div', { class: 'row' }, button('−', vi ? `Bớt một quả ${what}` : `One ${what} fewer`, change(-1)), many, button('+', vi ? `Thêm một quả ${what}` : `One ${what} more`, change(1)));
  }
  const guess = (label, value) => button(label, vi ? `Đoán: ${label.toLowerCase()}, rồi xoay khay` : `Guess: ${label.toLowerCase()}, and turn the tray`, () => turn(value));
  box.append(svg, say,
    el('div', { class: 'row' }, guess(vi ? 'Ít hơn' : 'Fewer', -1), guess(vi ? 'Bằng thế' : 'Just as many', 0), guess(vi ? 'Nhiều hơn' : 'More', 1)),
    chooser('lemon'), chooser('plum'));
  ask();
});
