// Build the fact that you forgot: a tray with 6, 7 or 8 rows. Begin with 2, 5 or 10 eggs in each row, which Quin knows, and change the rows until the wanted number is there.
Tales.start('build-fact', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RUST = '#c2410c', CREAM = '#fffaf0', DARK = '#8a6238', WOOD = '#ecd0a0', NEST = '#a87845', NEW = '#f2c230';
  const ROWS = [6, 7, 8], WANT = [8, 9, 3, 4, 6, 7], KNOWN = [2, 5, 10], C = 41, X = 18, Y = 62;
  let rows = 6, want = 8, first = 2, each = 2, before = 0, open = false, chain = [2], ways = [];
  const fact = c => vi ? `${c} × ${rows}` : `${rows} × ${c}`;
  const svg = el('svg', { viewBox: '0 0 640 410', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p', {});
  const text = (x, y, words, size, fill = INK, anchor = 'middle') => el('text', { x, y, 'text-anchor': anchor, 'font-size': size, 'font-weight': 700, fill }, words);

  function draw() {
    const kids = [el('rect', { width: 640, height: 410, rx: 10, fill: '#cfe3e4' }),
      el('rect', { x: X - 8, y: Y - 8, width: 10 * C + 16, height: rows * C + 16, rx: 10, fill: WOOD, stroke: DARK, 'stroke-width': 3 })];
    const old = open ? before : each;
    for (let r = 0; r < rows; r++) for (let c = 0; c < 10; c++) {
      const cx = X + (c + .5) * C, cy = Y + (r + .5) * C, full = c < each, fresh = full && c >= old, gone = open && !full && c < old;
      kids.push(el('circle', { cx, cy, r: 17, fill: fresh ? NEW : NEST, 'fill-opacity': full || gone ? 1 : .35, stroke: DARK, 'stroke-width': 1.5 }));
      if (full) kids.push(el('ellipse', { cx, cy, rx: 10, ry: 13, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.8 }));
      if (gone) kids.push(el('ellipse', { cx, cy, rx: 10, ry: 13, fill: 'none', stroke: CREAM, 'stroke-width': 2.4, 'stroke-dasharray': '4 4' }));
    }
    if (each < 10) kids.push(el('path', { d: `M${X + each * C} ${Y - 8} V${Y + rows * C + 8}`, stroke: RUST, 'stroke-width': 4 }));
    for (let c = 1; c <= each; c++) kids.push(text(X + (c - .5) * C, 44, String(c), 20));
    kids.push(el('rect', { x: 454, y: 20, width: 168, height: 50, rx: 8, fill: CREAM, stroke: DARK, 'stroke-width': 3 }), text(538, 55, `${fact(want)} = ?`, 28));
    const shown = chain.slice(-6);
    shown.forEach((c, i) => {
      const hidden = open && i === shown.length - 1;
      kids.push(text(538, 118 + i * 46, `${fact(c)} = ${hidden ? '?' : c * rows}`, 25, hidden ? RUST : INK));
    });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? `Khay có ${rows} hàng, mỗi hàng ${each} quả trứng.` : `A tray with ${rows} rows and ${each} ${each === 1 ? 'egg' : 'eggs'} in each row.`);
  }
  function tell() {
    const now = each * rows, was = before * rows, steps = chain.length - 1;
    if (open) say.textContent = each === 2 * before ? (vi ? `Thêm lần nữa y như thế. ${was} với ${was} là bao nhiêu? Em nói to lên, rồi bấm “Xem số”.` : `The same again is there now. What are ${was} and ${was}? Say it aloud, and then press “Show the number”.`)
      : each > before ? (vi ? `Mỗi hàng thêm một quả, mà có ${rows} hàng. ${was} thêm ${rows} là bao nhiêu? Em nói to lên, rồi bấm “Xem số”.` : `One more egg lies in each of the ${rows} rows. What are ${was} and ${rows}? Say it aloud, and then press “Show the number”.`)
      : (vi ? `Mỗi hàng bớt một quả, mà có ${rows} hàng. ${was} bớt ${rows} còn bao nhiêu? Em nói to lên, rồi bấm “Xem số”.` : `One egg is gone from each of the ${rows} rows. What is ${was} less ${rows}? Say it aloud, and then press “Show the number”.`);
    else if (each === want) say.textContent = vi ? `Em nhớ lại được rồi: ${fact(each)} = ${now}. Em đi hết ${steps} bước. Bấm “Làm lại” để tìm đường khác, hoặc đổi nhãn.`
      : `There it is again: ${fact(each)} = ${now}. It took ${steps} ${steps === 1 ? 'step' : 'steps'}. Press “Begin again” and find another way, or take another label.`;
    else if (!steps) say.textContent = vi ? `Bác Quin thuộc ${fact(each)} = ${now}. Bác cần mỗi hàng ${want} quả. Em làm gì trước?` : `Quin knows ${fact(each)} = ${now}. She wants ${want} eggs in each row. What do you do first?`;
    else say.textContent = vi ? `${fact(each)} = ${now}. Em cần mỗi hàng ${want} quả. Bây giờ làm gì?` : `${fact(each)} = ${now}. You want ${want} eggs in each row. What now?`;
    list.textContent = !ways.length ? '' : (vi ? `Các đường tới ${fact(want)}, tính theo số trứng mỗi hàng: ` : `Your ways to ${fact(want)}, in eggs in each row: `) + ways.map(w => w.join(', ')).join(' | ') + '.';
  }
  const button = (words, label, f) => el('button', { type: 'button', 'aria-label': label, onclick: f }, words);
  const again = () => { each = first; before = 0; open = false; chain = [first]; show(); };
  const next = (all, now) => all[(all.indexOf(now) + 1) % all.length];
  const go = to => { if (open || each === want || to < 1 || to > 10) return; before = each; each = to; open = true; chain = [...chain, to]; show(); };
  const row = button('', '', () => { rows = next(ROWS, rows); ways = []; again(); });
  const wish = button('', '', () => { want = next(WANT, want); ways = []; again(); });
  const starts = KNOWN.map(n => button(vi ? `Từ ${n}` : `From ${n}`, vi ? `Bắt đầu với mỗi hàng ${n} quả` : `Begin with ${n} eggs in each row`, () => { first = n; again(); }));
  const twice = button(vi ? 'Gấp đôi' : 'Double', vi ? 'Gấp đôi số trứng ở mỗi hàng' : 'Double the eggs in each row', () => go(each * 2));
  const more = button(vi ? 'Mỗi hàng thêm một' : 'One more in each row', vi ? 'Thêm một quả vào mỗi hàng' : 'Put one more egg into each row', () => go(each + 1));
  const less = button(vi ? 'Mỗi hàng bớt một' : 'One less in each row', vi ? 'Bớt một quả ở mỗi hàng' : 'Take one egg from each row', () => go(each - 1));
  const look = button(vi ? 'Xem số' : 'Show the number', vi ? 'Xem có bao nhiêu quả trứng' : 'Show how many eggs there are', () => {
    if (!open) return;
    open = false;
    if (each === want && !ways.some(w => w.join() === chain.join())) ways = [...ways, chain].slice(-5);
    show();
  });
  const reset = button(vi ? 'Làm lại' : 'Begin again', vi ? 'Làm lại từ đầu' : 'Begin again with the same label', again);
  function show() {
    row.textContent = vi ? `Số hàng: ${rows}` : `Rows: ${rows}`;
    row.setAttribute('aria-label', vi ? `Khay có ${rows} hàng. Bấm để đổi.` : `The tray has ${rows} rows. Press to change.`);
    wish.textContent = vi ? `Mỗi hàng cần: ${want}` : `Wanted in each row: ${want}`;
    wish.setAttribute('aria-label', vi ? `Mỗi hàng cần ${want} quả. Bấm để đổi.` : `You want ${want} eggs in each row. Press to change.`);
    starts.forEach((b, i) => b.setAttribute('aria-pressed', String(KNOWN[i] === first)));
    const rest = open || each === want;
    twice.disabled = rest || each > 5; more.disabled = rest || each > 9; less.disabled = rest || each < 2; look.disabled = !open;
    draw(); tell();
  }
  box.append(svg, say, el('div', { class: 'row' }, twice, more, less, look), el('div', { class: 'row' }, ...starts, reset), el('div', { class: 'row' }, row, wish), list);
  show();
});
