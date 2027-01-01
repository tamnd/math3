// Two ways with the same eggs: share them among n baskets in rounds, or put n eggs into each basket. The answer is the same number, in another place.
Tales.start('two-ways', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RUST = '#c2410c', DARK = '#8a6238', SIGN = vi ? ':' : '÷';
  const HEAPS = [12, 18], NUMBERS = [2, 3, 6], ANSWERS = [2, 3, 4, 6, 9];
  let eggs = 12, n = 3, fill = false, guess = 0, done = 0, past = [];
  const answer = () => eggs / n;
  const svg = el('svg', { viewBox: '0 0 640 470', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p', {});
  const egg = (x, y, k = 1) => el('ellipse', { cx: x, cy: y, rx: 10 * k, ry: 13 * k, fill: '#fdf0da', stroke: '#9a7343', 'stroke-width': 2 });

  // a basket from above with its eggs in threes, so that up to nine can be counted
  function basket(x, y, number, mark) {
    const g = el('g', {}, el('ellipse', { cx: x, cy: y, rx: 58, ry: 54, fill: '#c98f4a', stroke: DARK, 'stroke-width': 3 }), el('ellipse', { cx: x, cy: y, rx: 48, ry: 44, fill: '#5f3c1c' }));
    const rows = Math.ceil(number / 3);
    for (let i = 0; i < number; i++) {
      const row = Math.floor(i / 3), wide = Math.min(3, number - row * 3);
      g.append(egg(x + (i % 3 - (wide - 1) / 2) * 25, y + (row - (rows - 1) / 2) * 28));
    }
    if (mark) g.append(el('rect', { x: x - 20, y: y + 42, width: 40, height: 30, rx: 15, fill: '#fff', stroke: RUST, 'stroke-width': 2.5 }),
      el('text', { x, y: y + 65, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 700, fill: INK }, String(mark)));
    return g;
  }
  // where the baskets stand: all n of them in the first way, one more after each step in the second way
  const place = (i, all) => all <= 3 ? [320 + (i - (all - 1) / 2) * 150, 280] : all === 6 && !fill ? [320 + (i % 3 - 1) * 150, 232 + 132 * Math.floor(i / 3)] : [72 + 124 * (i % 5), 232 + 132 * Math.floor(i / 5)];
  function draw() {
    const kids = [el('rect', { width: 640, height: 470, fill: '#cfe2e4' }), el('rect', { x: 20, y: 18, width: 600, height: 124, rx: 60, fill: '#dcb95a', stroke: '#8d6f26', 'stroke-width': 2.5 })];
    for (let i = 0; i < eggs - done * n; i++) kids.push(egg(104 + 54 * (i % 9), i < 9 ? 58 : 104, 1.25));
    const over = done === answer();
    if (fill) for (let i = 0; i < done; i++) kids.push(basket(...place(i, 9), n, over ? i + 1 : 0));
    else for (let i = 0; i < n; i++) kids.push(basket(...place(i, n), done, over && i === 0 ? done : 0));
    svg.replaceChildren(...kids);
    const left = eggs - done * n;
    svg.setAttribute('aria-label', fill ? (vi ? `Trong đống còn ${left} quả trứng. Có ${done} giỏ, mỗi giỏ ${n} quả.` : `${left} eggs in the heap. Baskets with ${n} eggs in each: ${done}.`)
      : (vi ? `Trong đống còn ${left} quả trứng. Có ${n} giỏ, mỗi giỏ ${done} quả.` : `${left} eggs in the heap. There are ${n} baskets. Eggs in each: ${done}.`));
  }
  function tell() {
    const left = eggs - done * n, sum = `${eggs} ${SIGN} ${n} = ${answer()}`;
    if (!done && !guess) say.textContent = fill ? (vi ? `Có ${eggs} quả trứng, mỗi giỏ xếp ${n} quả. Xếp được mấy giỏ? Em đoán đi.` : `${eggs} eggs, and ${n} go into each basket. How many baskets will there be? Guess first.`)
      : (vi ? `Có ${eggs} quả trứng, chia đều cho ${n} giỏ. Mỗi giỏ được mấy quả? Em đoán đi.` : `${eggs} eggs for ${n} baskets. How many eggs will be in each? Guess first.`);
    else if (!done) say.textContent = vi ? `Em đoán ${guess}. Bây giờ bấm “${go.textContent}”.` : `Your guess is ${guess}. Now press “${go.textContent}”.`;
    else if (left) say.textContent = fill ? (vi ? `Đã xếp ${done} giỏ. Trong đống còn ${left} quả.` : `Baskets so far: ${done}. Eggs in the heap: ${left}.`)
      : (vi ? `Đã chia ${done} vòng, mỗi giỏ có ${done} quả. Trong đống còn ${left} quả.` : `Rounds so far: ${done}. Eggs in each basket: ${done}. Eggs in the heap: ${left}.`);
    else say.textContent = (fill ? (vi ? `Hết trứng. Có ${done} giỏ. ` : `The heap is gone. There are ${done} baskets. `) : (vi ? `Hết trứng. Mỗi giỏ có ${done} quả. ` : `The heap is gone. There are ${done} eggs in each basket. `))
      + `${sum}. ` + (vi ? `Em đã đoán ${guess}. ` : `Your guess was ${guess}. `)
      + (past.some(p => p.join() === [eggs, n, !fill].join()) ? (vi ? 'Cách kia cũng ra đúng số ấy. Lần này số ấy đếm cái gì?' : 'The other way gave the same number. What does it count this time?')
        : (vi ? 'Bây giờ em thử cách kia với đúng hai số ấy.' : 'Now try the other way with the same two numbers.'));
    list.textContent = !past.length ? '' : (vi ? 'Các lượt đã chơi: ' : 'So far: ') + past.slice(-6).map(([e, m, f]) => vi ? `${e} : ${m}, ${f ? `được ${e / m} giỏ` : `mỗi giỏ ${e / m} quả`}` : `${e} ÷ ${m}, ${f ? `${e / m} baskets` : `${e / m} in each basket`}`).join('; ') + '.';
  }
  const button = (text, label, f) => el('button', { type: 'button', 'aria-label': label, onclick: f }, text);
  const again = () => { guess = 0; done = 0; show(); };
  const go = button('', '', () => {
    if (!guess || done === answer()) return;
    done++;
    if (done === answer()) past = [...past.filter(p => p.join() !== [eggs, n, fill].join()), [eggs, n, fill]].slice(-12);
    show();
  });
  const picks = ANSWERS.map(a => button(String(a), vi ? `Em đoán ${a}` : `My guess is ${a}`, () => { if (!done) { guess = a; show(); } }));
  const way = button('', '', () => { fill = !fill; again(); });
  const heap = button('', '', () => { eggs = HEAPS[(HEAPS.indexOf(eggs) + 1) % HEAPS.length]; again(); });
  const number = button('', '', () => { n = NUMBERS[(NUMBERS.indexOf(n) + 1) % NUMBERS.length]; again(); });
  function show() {
    go.textContent = fill ? (vi ? 'Xếp một giỏ' : 'Fill a basket') : (vi ? 'Chia một vòng' : 'Go one round');
    go.setAttribute('aria-label', go.textContent);
    go.disabled = !guess || done === answer();
    way.textContent = fill ? (vi ? `Mỗi giỏ ${n} quả` : `${n} in each basket`) : (vi ? `Chia cho ${n} giỏ` : `Share among ${n} baskets`);
    way.setAttribute('aria-label', way.textContent + (vi ? '. Bấm để đổi cách.' : '. Press for the other way.'));
    heap.textContent = vi ? `Số trứng: ${eggs}` : `Eggs: ${eggs}`;
    heap.setAttribute('aria-label', heap.textContent + (vi ? '. Bấm để đổi.' : '. Press to change it.'));
    number.textContent = vi ? `Số kia: ${n}` : `The other number: ${n}`;
    number.setAttribute('aria-label', number.textContent + (vi ? '. Bấm để đổi.' : '. Press to change it.'));
    picks.forEach((p, i) => { p.disabled = done > 0; p.setAttribute('aria-pressed', String(guess === ANSWERS[i])); });
    draw(); tell();
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, go), el('div', { class: 'row' }, way, number, heap), list);
  show();
});
