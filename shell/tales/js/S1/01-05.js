// The crown goes round: six boats in a ring. Choose the first boat and the way round, guess the last boat, then jump from boat to boat.
Tales.start('move-crown', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RUST = '#c2410c', GOLD = '#f2c230', CREAM = '#fffaf0', DARK = '#8a6238';
  const WORDS = vi ? ['một', 'hai', 'ba', 'bốn', 'năm', 'sáu'] : ['one', 'two', 'three', 'four', 'five', 'six'];
  const star = (r, n) => Array.from({ length: n }, (_, k) => [r * Math.cos(k * 2 * Math.PI / n - Math.PI / 2), r * Math.sin(k * 2 * Math.PI / n - Math.PI / 2)]);
  const BOATS = [
    { en: 'red', vi: 'đỏ', c: '#cf4a3c', sign: c => [el('path', { d: 'M0 8 C-16 -4 -8 -14 0 -6 C8 -14 16 -4 0 8 Z', fill: c })] },
    { en: 'blue', vi: 'xanh', c: '#3f78b5', sign: c => [el('path', { d: 'M-11 0 C-5 -8 5 -8 9 0 C5 8 -5 8 -11 0 Z M7 0 L15 -6 V6 Z', fill: c })] },
    { en: 'yellow', vi: 'vàng', c: '#edc03e', sign: c => [el('circle', { r: 6, fill: c }), ...star(12, 8).map(([x, y]) => el('line', { x1: x * .7, y1: y * .7, x2: x, y2: y, stroke: c, 'stroke-width': 2.6, 'stroke-linecap': 'round' }))] },
    { en: 'white', vi: 'trắng', c: '#ffffff', sign: () => [el('path', { d: 'M-11 -4 Q-5 -11 0 -2 Q5 -11 11 -4 Q5 -6 0 4 Q-5 -6 -11 -4 Z', fill: '#7d8790' })] },
    { en: 'purple', vi: 'tím', c: '#8161ab', sign: c => [el('path', { d: 'M3 -11 A11 11 0 1 0 9 7 A9 9 0 0 1 3 -11 Z', fill: c })] },
    { en: 'pink', vi: 'hồng', c: '#ee9dba', sign: c => [...star(6.5, 5).map(([cx, cy]) => el('circle', { cx, cy, r: 4.6, fill: c })), el('circle', { r: 3.4, fill: GOLD })] }];
  // the place of each boat, and a place in the water beside it where the jumps begin and end
  const AT = [[320, 130], [535, 205], [535, 345], [320, 410], [105, 345], [105, 205]], IN = [[320, 182], [448, 222], [448, 318], [320, 326], [192, 318], [192, 222]];
  const name = i => vi ? `thuyền ${BOATS[i].vi}` : `the ${BOATS[i].en} boat`;
  let first = 0, way = 1, guess = -1, done = 0, ends = [];
  const on = j => (first + way * j + 36) % 6, last = () => on(5);
  const svg = el('svg', { viewBox: '0 0 640 470', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p', {});

  function boat(i) {
    const b = BOATS[i], [x, y] = AT[i], edge = i === 3 ? '#7d8790' : DARK, line = { stroke: edge, 'stroke-width': 2, 'stroke-linejoin': 'round' };
    const g = el('g', { transform: `translate(${x} ${y}) scale(.85)` },
      el('path', { d: 'M0 4 V-84', stroke: DARK, 'stroke-width': 4, 'stroke-linecap': 'round' }),
      el('path', { d: 'M4 -76 Q46 -46 36 -12 H4 Z', fill: CREAM, ...line }), el('path', { d: 'M-4 -66 Q-24 -36 -26 -12 H-4 Z', fill: b.c, ...line }),
      el('g', { transform: 'translate(20 -33)' }, ...b.sign(b.c)), el('path', { d: 'M-42 -4 H42 Q36 22 22 22 H-22 Q-36 22 -42 -4 Z', fill: b.c, ...line }),
      el('path', { d: 'M-46 22 q12 -7 23 0 t23 0 t23 0 t23 0', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    if (done === 6 && i === last()) g.append(el('path', { transform: 'translate(0 -82)', d: 'M-19 0 L-23 -24 L-11 -12 L0 -30 L11 -12 L23 -24 L19 0 Z', fill: GOLD, stroke: DARK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
    return g;
  }
  // a white label below a boat: the word it got, or a question mark for the guess
  function label(i, text, colour) {
    const [x, y] = AT[i], w = 24 + 14 * text.length;
    return el('g', {}, el('rect', { x: x - w / 2, y: y + 24, width: w, height: 32, rx: 16, fill: '#fff', stroke: colour, 'stroke-width': 2.5 }),
      el('text', { x, y: y + 47, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: INK }, text));
  }
  function draw() {
    const kids = [el('rect', { width: 640, height: 470, fill: '#9dcbd8' }),
      el('path', { d: 'M293 276 Q320 286 347 276 L338 248 H302 Z', fill: '#cf4a3c', stroke: INK, 'stroke-width': 2 }), el('circle', { cx: 320, cy: 240, r: 7, fill: GOLD, stroke: INK, 'stroke-width': 2 })];
    if (!done) {
      const s = way;
      kids.push(el('path', { d: `M${320 - 54 * s} 226 Q320 186 ${320 + 52 * s} 222`, fill: 'none', stroke: RUST, 'stroke-width': 6, 'stroke-linecap': 'round' }),
        el('polygon', { points: `${320 + 72 * s},238 ${320 + 44 * s},231 ${320 + 62 * s},211`, fill: RUST }));
    }
    for (let j = 1; j < done; j++) {
      const [x1, y1] = IN[on(j - 1)], [x2, y2] = IN[on(j)];
      kids.push(el('path', { d: `M${x1} ${y1} L${x2} ${y2}`, fill: 'none', stroke: RUST, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-dasharray': '1 9' }));
    }
    [0, 1, 5, 2, 4, 3].forEach(i => kids.push(boat(i)));
    for (let j = 0; j < done; j++) {
      const [cx, cy] = IN[on(j)];
      kids.push(el('circle', { cx, cy, r: 7, fill: RUST, stroke: CREAM, 'stroke-width': 3 }), label(on(j), WORDS[j], RUST));
    }
    if (!done) kids.push(label(first, WORDS[0] + '?', RUST));
    if (guess >= 0 && guess !== first && !Array.from({ length: done }, (_, j) => on(j)).includes(guess)) kids.push(label(guess, '?', INK));
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? 'Sáu chiếc thuyền xếp vòng tròn: đỏ, xanh, vàng, trắng, tím, hồng.' : 'Six boats in a ring: red, blue, yellow, white, purple and pink.');
  }
  function tell() {
    const A = name(first);
    if (!done && guess < 0) say.textContent = vi ? `Số một sẽ nhảy vào ${A}. Theo em, số cuối cùng nhảy vào thuyền nào? Em bấm vào tên thuyền ấy.` : `The first word lands on ${A}. Where will the last word land? Press the name of a boat.`;
    else if (!done) say.textContent = vi ? `Em đoán ${name(guess)}. Bây giờ bấm “Nhảy”.` : `Your guess is ${name(guess)}. Now press “Jump”.`;
    else if (done < 6) say.textContent = vi ? `Số ${WORDS[done - 1]} nhảy vào ${name(on(done - 1))}. Em nói to số ấy lên, rồi bấm “Nhảy” tiếp.` : `The word “${WORDS[done - 1]}” lands on ${name(on(done - 1))}. Say it aloud. Then press “Jump” again.`;
    else say.textContent = (vi ? `Số sáu nhảy vào ${name(last())}. Hết thuyền rồi. Em đã đoán ${name(guess)}. ` : `The word “six” lands on ${name(last())}, and no boat is left. Your guess was ${name(guess)}. `)
      + (vi ? 'Muốn chơi lại, em chọn thuyền đầu tiên khác hoặc đổi chiều.' : 'Take another first boat now, or go the other way round.');
    list.textContent = !ends.length ? '' : (vi ? 'Số cuối cùng của các lượt: ' : 'The last words so far: ') + ends.map(i => `${WORDS[5]} (${BOATS[i][lang === 'vi' ? 'vi' : 'en']})`).join(', ') + '.';
  }
  const button = (text, label, f) => el('button', { type: 'button', 'aria-label': label, onclick: f }, text);
  const again = () => { guess = -1; done = 0; show(); };
  const start = button('', '', () => { first = (first + 1) % 6; again(); });
  const turn = button('', '', () => { way = -way; again(); });
  const jump = button(vi ? 'Nhảy' : 'Jump', vi ? 'Nhảy sang thuyền tiếp theo' : 'Jump to the next boat', () => {
    if (guess < 0 || done === 6) return;
    done++;
    if (done === 6) ends = [...ends, last()].slice(-6);
    show();
  });
  const picks = BOATS.map((b, i) => button(vi ? b.vi : b.en, vi ? `Em đoán số cuối cùng nhảy vào ${name(i)}` : `I guess that the last word lands on ${name(i)}`, () => { if (!done) { guess = i; show(); } }));
  function show() {
    start.textContent = vi ? `Thuyền đầu tiên: ${BOATS[first].vi}` : `First boat: ${BOATS[first].en}`;
    start.setAttribute('aria-label', vi ? `Thuyền đầu tiên là ${name(first)}. Bấm để đổi sang thuyền khác.` : `The first boat is ${name(first)}. Press to take another one.`);
    turn.textContent = vi ? 'Đổi chiều' : 'Other way round';
    turn.setAttribute('aria-label', vi ? `Bây giờ thuyền tiếp theo là ${name(on(1))}. Bấm để đổi chiều.` : `The next boat is ${name(on(1))}. Press to go the other way round.`);
    jump.disabled = guess < 0 || done === 6;
    picks.forEach((p, i) => { p.disabled = done > 0; p.setAttribute('aria-pressed', String(guess === i)); });
    draw(); tell();
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, jump, start, turn), list);
  show();
});
