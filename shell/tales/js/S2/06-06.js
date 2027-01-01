// Luka's squared page beside the three trays: first guess how many bands are needed, then tie or open them, and the page writes along.
Tales.start('squared-page', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  const PAGES = [[526, '+', 319], [736, '−', 214], [275, '+', 349], [582, '−', 247], [243, '+', 125], [602, '−', 335]];
  const W = vi ? {
    picture: 'Ba khay và trang giấy kẻ ô', bands: ['Không dây nào', 'Một dây', 'Hai dây'], count: ['không cần dây nào', 'một dây', 'hai dây'], used: ['Chẳng phải dùng dây nào.', 'Đã dùng một dây.', 'Đã dùng hai dây.'], back: 'Lùi một bước', next: 'Trang khác',
    plus: ['Buộc dây đỏ', 'Buộc dây xanh', 'Viết chữ số'], minus: ['Tháo dây đỏ', 'Tháo dây xanh', 'Bớt đi rồi viết'],
    askPlus: (a, b) => `${a} + ${b}. Que của cả hai số đã nằm trong khay. Em đoán xem: phải buộc mấy sợi dây?`, askMinus: (a, b) => `${a} − ${b}. Trong khay có ${a} que. Em đoán xem: phải tháo mấy sợi dây?`,
    go: 'Để rồi xem. Bắt đầu từ cột que lẻ nhé.',
    tieRed: n => `Mười que lẻ buộc thành một bó, bó sang khay đỏ. Còn ${n} que lẻ. Trên trang giấy có thêm số 1 nhỏ ở cột đỏ.`, tieBlue: n => `Mười bó buộc thành một bó to, sang khay xanh. Còn ${n} bó. Trên trang giấy có thêm số 1 nhỏ ở cột xanh.`,
    fewRods: n => `Chỉ có ${n} que lẻ. Phải đủ mười que mới buộc được dây đỏ.`, fewBundles: n => `Chỉ có ${n} bó. Phải đủ mười bó mới buộc được dây xanh.`, later: 'Khoan đã. Làm xong cột que lẻ trước nhé.',
    one: n => `Mỗi ô chỉ viết một chữ số, mà ở đây có tới ${n}. Phải buộc dây trước đã.`,
    openRed: (r, l) => `Tách! Bớt một bó, còn ${r} bó. Thêm mười que, thành ${l} que lẻ. Trên trang giấy có thêm số 1 nhỏ ở cột đỏ.`, openBlue: (b, r) => `Tách! Bớt một bó to, còn ${b}. Thêm mười bó, thành ${r} bó. Trên trang giấy có thêm số 1 nhỏ ở cột xanh.`,
    nobody: 'Khay đỏ trống. Nhà này đi vắng, gõ cửa nhà bên.', stay: 'Không cần tháo dây này. Cột đang làm có đủ rồi.', other: 'Không phải dây này. Em nhìn khay ngay bên cạnh cột đang làm nhé.', few: (have, want) => `Ở đây có ${have}, mà phải bớt ${want}. Chưa đủ.`,
    column: ['Giờ đến cột đỏ.', 'Giờ đến cột xanh.'], wrote: d => `Viết ${d}.`, took: (a, b, d) => `${a} bớt ${b} còn ${d}. Viết ${d}.`,
    end: (sum, n, guess) => `${sum}. ${n} ${guess}`, yes: 'Đúng như em đoán.', no: g => `Lúc đầu em đoán ${g}.`,
  } : {
    picture: 'Three trays and the squared page', bands: ['No band', 'One band', 'Two bands'], count: ['no band', 'one band', 'two bands'], used: ['It took no band.', 'It took one band.', 'It took two bands.'], back: 'One step back', next: 'Another page',
    plus: ['Tie a red band', 'Tie a blue band', 'Write the digit'], minus: ['Open a red band', 'Open a blue band', 'Take away and write'],
    askPlus: (a, b) => `${a} + ${b}. The rods of both numbers lie in the trays. Guess first: how many bands must be tied?`, askMinus: (a, b) => `${a} − ${b}. In the trays lie ${a} rods. Guess first: how many bands must be opened?`,
    go: 'We shall see. Begin with the column of the loose rods.',
    tieRed: n => `Ten loose rods are a bundle now, and it goes to the red tray. Loose rods left: ${n}. A small 1 stands over the red column.`, tieBlue: n => `Ten bundles are a big bundle now, and it goes to the blue tray. Bundles left: ${n}. A small 1 stands over the blue column.`,
    fewRods: n => `Loose rods here: ${n}. A red band needs ten.`, fewBundles: n => `Bundles here: ${n}. A blue band needs ten.`, later: 'Not yet. Finish the column of the loose rods first.',
    one: n => `A square has room for one digit, and here are ${n}. Tie a band first.`,
    openRed: (r, l) => `Pling! One bundle less: ${r}. Ten rods more: ${l}. Look at the small digits on the page.`, openBlue: (b, r) => `Pling! One big bundle less: ${b}. Ten bundles more: ${r}. Look at the small digits on the page.`,
    nobody: 'The red tray is empty. Nobody home? Go one door on.', stay: 'This band can stay as it is. There is enough in the column where you work.', other: 'Not this band. Look at the tray next to the column where you work.', few: (have, want) => `Here are ${have}, and ${want} must go. That is not enough.`,
    column: ['Now the red column.', 'Now the blue column.'], wrote: d => `Write ${d}.`, took: (a, b, d) => `${a} take away ${b} is ${d}. Write ${d}.`,
    end: (sum, n, guess) => `${sum}. ${n} ${guess}`, yes: 'That was your guess.', no: g => `Your guess was ${g}.`,
  };
  const RED = '#cf4a3c', BLUE = '#2f66ad', INK = '#262a33', RUST = '#bf3f0c', WILLOW = '#a9b862', EDGE = '#6b7a2c';
  const digits = n => [n % 10, Math.floor(n / 10) % 10, Math.floor(n / 100)];           // ones first
  let at = 0, past = [], now;
  // trays: what lies there, ones first; top: the numbers on the page above the column after a band; column: where the hand works, 3 is the end
  const fresh = () => {
    const [a, sign, b] = PAGES[at], A = digits(a), B = digits(b);
    return { guess: null, trays: sign === '+' ? A.map((d, i) => d + B[i]) : A, red: false, blue: false, column: 0, answer: [], words: (sign === '+' ? W.askPlus : W.askMinus)(a, b) };
  };
  const svg = el('svg', { viewBox: '0 0 420 424', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, words, size, fill = INK) => el('text', { x, y, 'font-family': 'Helvetica, Arial, sans-serif', 'font-size': size, 'font-weight': 700, 'text-anchor': 'middle', fill, ...(size < 20 ? { stroke: '#fffdf7', 'stroke-width': 3, 'paint-order': 'stroke' } : {}) }, String(words));

  const rod = (x, y) => el('rect', { x: x - 3.6, y, width: 7.2, height: 62, rx: 3, fill: WILLOW, stroke: EDGE, 'stroke-width': 1.3 });
  const bundle = (x, y) => el('g', {}, el('path', { d: `M${x - 8} ${y + 34} V${y + 9} L${x} ${y} L${x + 8} ${y + 9} V${y + 34} Z`, fill: WILLOW, stroke: EDGE, 'stroke-width': 1.3 }), el('rect', { x: x - 9.5, y: y + 17, width: 19, height: 7, rx: 2, fill: RED, stroke: '#8f2d22' }));
  const raft = (x, y) => el('g', {}, el('rect', { x: x - 17, y, width: 34, height: 36, rx: 3, fill: WILLOW, stroke: EDGE, 'stroke-width': 1.3 }), ...[-10.2, -3.4, 3.4, 10.2].map(a => el('line', { x1: x + a, y1: y, x2: x + a, y2: y + 36, stroke: EDGE })), el('rect', { x: x - 17, y: y + 6, width: 34, height: 4, fill: RED }), el('rect', { x: x - 19, y: y + 16, width: 38, height: 9, rx: 2, fill: BLUE, stroke: '#1d4578' }));
  const draw = () => {
    const [a, sign, b] = PAGES[at], A = digits(a), B = digits(b), plus = sign === '+', size = 52, x0 = 106, y0 = 206, mid = p => x0 + size * (3.5 - p);
    svg.replaceChildren(el('rect', { x: 2, y: 2, width: 416, height: 190, rx: 8, fill: '#c49a68', stroke: '#8a6238', 'stroke-width': 2 }));
    [['#5a8fd0', 2], ['#e07766', 1], ['#e6cf9e', 0]].forEach(([fill, p], i) => {
      svg.append(el('rect', { x: 10 + 135 * i, y: 10, width: 130, height: 174, rx: 6, fill, stroke: now.column === p && now.guess !== null ? RUST : '#8a6238', 'stroke-width': now.column === p && now.guess !== null ? 4 : 1.5 }));
      for (let j = 0; j < now.trays[p]; j++) {
        const left = 10 + 135 * i;
        svg.append(p === 2 ? raft(left + 23 + 42 * (j % 3), 20 + 52 * Math.floor(j / 3)) : p === 1 ? bundle(left + 17 + 24 * (j % 5), 18 + 41 * Math.floor(j / 5)) : rod(left + 11 + 12 * (j % 10), 24 + 78 * Math.floor(j / 10)));
      }
    });
    svg.append(el('rect', { x: x0 - 12, y: y0 - 6, width: 4 * size + 24, height: 4 * size + 14, rx: 6, fill: '#fffdf7', stroke: '#8a6238', 'stroke-width': 2 }));
    ['#fffdf7', '#d3e3f5', '#f8d6cf', '#f7ecd2'].forEach((fill, c) => { for (let r = 0; r < 4; r++) svg.append(el('rect', { x: x0 + c * size, y: y0 + r * size, width: size, height: size, fill, stroke: '#a9b4b8', 'stroke-width': 1 })); });
    const row = (r, list) => list.forEach((d, p) => { if (d !== undefined) svg.append(text(mid(p), y0 + size * r + 38, d, 34)); });
    row(1, A); row(2, B); row(3, now.answer);
    svg.append(text(mid(3), y0 + size * 2 + (vi ? 10 : 38), sign, 34), el('line', { x1: x0 + 4, y1: y0 + 3 * size, x2: x0 + 4 * size - 2, y2: y0 + 3 * size, stroke: INK, 'stroke-width': 3.5 }));
    if (plus) { if (now.red) svg.append(text(mid(1), y0 + 40, 1, 22, '#8f2d22')); if (now.blue) svg.append(text(mid(2), y0 + 40, 1, 22, '#1d4578')); }
    else if (vi) { if (now.red) svg.append(text(mid(1) - 17, y0 + 2 * size + 21, 1, 20, '#8f2d22')); if (now.blue) svg.append(text(mid(2) - 17, y0 + 2 * size + 21, 1, 20, '#1d4578')); }
    else {
      const over = [now.red ? A[0] + 10 : null, now.red || now.blue ? A[1] + (now.blue ? 10 : 0) - (now.red ? 1 : 0) : null, now.blue ? A[2] - 1 : null];
      const twice = now.red && now.blue, strike = (x1, y1, x2, y2, w) => el('line', { x1, y1, x2, y2, stroke: RUST, 'stroke-width': w, 'stroke-linecap': 'round' });
      if (twice) svg.append(text(mid(1), y0 + 47, A[1] ? A[1] - 1 : 10, 20, RUST), strike(mid(1) - 14, y0 + 45, mid(1) + 14, y0 + 34, 2.4));       // the middle digit changes two times
      over.forEach((d, p) => { if (d !== null) svg.append(text(mid(p), y0 + (p === 1 && twice ? 24 : 44), d, 22, RUST), strike(mid(p) - 14, y0 + size + 42, mid(p) + 14, y0 + size + 12, 3.5)); });
    }
    svg.setAttribute('aria-label', `${W.picture}: ${a} ${sign} ${b}. ${[...now.trays].reverse().join(', ')}.`);
  };

  const button = (words, f) => el('button', { type: 'button', onclick: f }, words);
  const guesses = el('div', { class: 'row', role: 'group' }, ...W.bands.map((words, i) => button(words, () => step({ guess: i, words: W.go }))));
  const acts = el('div', { class: 'row', role: 'group' }, ...[0, 1, 2].map(i => button('', () => act(i))));
  const back = button(W.back, () => { if (past.length) { now = past.pop(); show(); } });
  const other = el('div', { class: 'row', role: 'group' }, back, button(W.next, () => { at = (at + 1) % PAGES.length; past = []; now = fresh(); show(); guesses.firstChild.focus({ preventScroll: true }); }));
  const show = () => {
    draw(); say.textContent = now.words;
    const part = now.guess === null ? guesses : now.column < 3 ? acts : null;
    for (const r of [guesses, acts]) { r.hidden = r !== part; r.style.display = r === part ? '' : 'none'; }
    [...acts.children].forEach((b, i) => { b.textContent = (PAGES[at][1] === '+' ? W.plus : W.minus)[i]; });
    back.disabled = !past.length; back.style.opacity = past.length ? 1 : .45;
  };
  const step = change => {
    const focus = now.guess === null; past.push(now); now = { ...now, ...change }; show();
    if (focus) acts.firstChild.focus({ preventScroll: true });
    if (now.column === 3) other.lastChild.focus({ preventScroll: true });
  };
  const act = i => {
    const [a, sign, b] = PAGES[at], plus = sign === '+', c = now.column, [l, r, h] = now.trays, want = digits(b)[c], tell = words => { say.textContent = words; };
    if (i === 2) {
      if (plus && now.trays[c] > 9) return tell(W.one(now.trays[c]));
      if (!plus && now.trays[c] < want) return tell(c === 0 && !r ? `${W.few(now.trays[c], want)} ${W.nobody}` : W.few(now.trays[c], want));
      const d = plus ? now.trays[c] : now.trays[c] - want, trays = now.trays.map((n, p) => p === c ? d : n), answer = [...now.answer, d];
      let words = plus ? W.wrote(d) : W.took(now.trays[c], want, d);
      if (c < 2) words += ' ' + W.column[c];
      else { const n = now.red + now.blue; words += ' ' + W.end(`${a} ${sign} ${b} = ${100 * answer[2] + 10 * answer[1] + answer[0]}`, W.used[n], n === now.guess ? W.yes : W.no(W.count[now.guess])); }
      return step({ trays, answer, column: c + 1, words });
    }
    if (plus) {
      if (i === 0) return l > 9 ? step({ trays: [l - 10, r + 1, h], red: true, words: W.tieRed(l - 10) }) : tell(W.fewRods(l));
      return r < 10 ? tell(W.fewBundles(r)) : c === 0 ? tell(W.later) : step({ trays: [l, r - 10, h + 1], blue: true, words: W.tieBlue(r - 10) });
    }
    if (c === 2 || now.trays[c] >= want) return tell(W.stay);
    if (i === 0) return c === 1 ? tell(W.other) : !r ? tell(W.nobody) : step({ trays: [l + 10, r - 1, h], red: true, words: W.openRed(r - 1, l + 10) });
    return c === 0 && r ? tell(W.other) : step({ trays: [l, r + 10, h - 1], blue: true, words: W.openBlue(h - 1, r + 10) });
  };
  now = fresh(); show();
  box.append(svg, say, guesses, acts, other);
});
