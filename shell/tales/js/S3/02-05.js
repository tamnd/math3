// No empty nest: choose 2 to 24 eggs and the length of a row, guess if the last row will be full, then see the eggs in their rows.
Tales.start('row-finder', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', DARK = '#8a6238', WOOD = '#dcb67f', HOLLOW = '#a97b46', EGG = '#fff3dc';
  const LEAST = 2, MOST = 24;
  let eggs = 12, row = 5, guess = null, found = [];
  const rows = () => Math.ceil(eggs / row), empty = () => rows() * row - eggs;
  const lengths = () => Array.from({ length: eggs }, (_, i) => i + 1).filter(k => eggs % k === 0);

  const svg = el('svg', { viewBox: '0 0 640 470', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p', {});
  const nest = (x, y, size) => el('ellipse', { cx: x, cy: y, rx: size * .36, ry: size * .4, fill: HOLLOW, stroke: DARK, 'stroke-width': Math.max(1, size * .03) });
  const egg = (x, y, size) => el('path', { transform: `translate(${x} ${y}) scale(${size / 60})`, d: 'M0 -23 C11 -23 18 -5 18 5 C18 15 10 21 0 21 C-10 21 -18 15 -18 5 C-18 -5 -11 -23 0 -23 Z', fill: EGG, stroke: DARK, 'stroke-width': 2.4 });
  const board = (x, y, w, h) => el('rect', { x, y, width: w, height: h, rx: 8, fill: WOOD, stroke: DARK, 'stroke-width': 3 });

  function draw() {
    const kids = [el('rect', { width: 640, height: 470, fill: '#cfe3d4' })];
    if (guess === null) {
      // the first row waits with empty nests, and the eggs lie on the cloth in a spiral, so that no rows are seen yet
      const size = Math.min(60, 600 / row), left = 320 - row * size / 2;
      kids.push(board(left - 6, 24, row * size + 12, size + 12));
      for (let c = 0; c < row; c++) kids.push(nest(left + (c + .5) * size, 30 + size / 2, size));
      for (let i = 0; i < eggs; i++) {
        const turn = i * 2.39996, far = Math.sqrt(i + .5);
        kids.push(egg(320 + 54 * far * Math.cos(turn), 285 + 32 * far * Math.sin(turn), 50));
      }
    } else {
      const size = Math.min(84, 600 / row, 430 / rows()), left = 320 - row * size / 2, top = 235 - rows() * size / 2;
      kids.push(board(left - 6, top - 6, row * size + 12, rows() * size + 12));
      for (let i = 0; i < rows() * row; i++) {
        const x = left + (i % row + .5) * size, y = top + (Math.floor(i / row) + .5) * size;
        kids.push(nest(x, y, size));
        if (i < eggs) kids.push(egg(x, y, size * 1.02));
      }
    }
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', guess === null
      ? (vi ? `${eggs} quả trứng nằm rải rác, và một hàng có ${row} ổ trống.` : `${eggs} eggs lie on a cloth, and one row with ${row === 1 ? '1 empty nest' : `${row} empty nests`} waits.`)
      : (vi ? `${eggs} quả trứng trong khay, mỗi hàng ${row} ổ, có ${rows()} hàng. Số ổ trống: ${empty()}.` : `${eggs} eggs in a tray, ${rows()} ${rows() === 1 ? 'row' : 'rows'} of ${row}. Empty nests: ${empty()}.`));
  }
  function tell() {
    if (guess === null) {
      say.textContent = vi ? `Có ${eggs} quả trứng, mỗi hàng ${row} quả. Hàng cuối sẽ đầy chứ?` : `${eggs} eggs, with ${row} in each row. Will the last row be full?`;
    } else {
      const full = empty() === 0, right = guess === full, r = rows(), e = empty(), last = row - e;
      const hit = right ? (vi ? 'Em đoán đúng rồi.' : 'You saw it coming.') : (vi ? 'Khác với em đoán nhỉ.' : 'That is not what you thought.');
      if (full) {
        say.textContent = vi ? `${hit} Hàng cuối đầy. Mỗi hàng ${row} quả, có ${r} hàng: ${row} × ${r} = ${eggs}.`
          : `${hit} The last row is full. ${r} ${r === 1 ? 'row' : 'rows'} of ${row}: ${r} × ${row} = ${eggs}.`;
      } else {
        say.textContent = vi ? `${hit} Hàng cuối có ${last} quả, còn ${e} ổ trống.`
          : `${hit} The last row has ${last} ${last === 1 ? 'egg' : 'eggs'}, and ${e} ${e === 1 ? 'nest is' : 'nests are'} empty.`;
      }
    }
    const all = found.length === lengths().length, names = [...found].sort((a, b) => a - b).join(', ');
    list.textContent = !found.length ? (vi ? `${eggs} quả trứng, chưa tìm được cách xếp kín nào.` : `${eggs} eggs. No row without a gap is found yet.`)
      : (vi ? `${eggs} quả trứng, xếp kín khi mỗi hàng có: ${names}.${all ? ' Thế là đủ hết rồi!' : ''}` : `${eggs} eggs. No gap with so many in each row: ${names}.${all ? ' These are all of them!' : ''}`);
  }
  function button(text, name, f) {
    return el('button', { type: 'button', 'aria-label': name, onclick: f }, text);
  }
  function setEggs(n) {
    if (n < LEAST || n > MOST) return;
    eggs = n; row = Math.min(row, eggs); guess = null; found = [];
    show();
  }
  function setRow(k) {
    if (k < 1 || k > eggs) return;
    row = k; guess = null;
    show();
  }
  function answer(yes) {
    guess = yes;
    if (empty() === 0 && !found.includes(row)) found.push(row);
    show();
  }
  const count = el('strong', {}), length = el('strong', {});
  const eggsLess = button('−', vi ? 'bớt một quả trứng' : 'one egg fewer', () => setEggs(eggs - 1)), eggsMore = button('+', vi ? 'thêm một quả trứng' : 'one egg more', () => setEggs(eggs + 1));
  const rowLess = button('−', vi ? 'hàng ngắn đi một ổ' : 'a row with one nest fewer', () => setRow(row - 1)), rowMore = button('+', vi ? 'hàng dài thêm một ổ' : 'a row with one nest more', () => setRow(row + 1));
  const yes = button(vi ? 'Đầy' : 'Full', vi ? 'hàng cuối sẽ đầy' : 'the last row will be full', () => answer(true)), no = button(vi ? 'Hở' : 'A gap', vi ? 'hàng cuối sẽ hở' : 'the last row will have a gap', () => answer(false));
  function show() {
    draw(); tell();
    count.textContent = vi ? ` Số trứng: ${eggs} ` : ` Eggs: ${eggs} `;
    length.textContent = vi ? ` Mỗi hàng: ${row} ` : ` In each row: ${row} `;
    eggsLess.disabled = eggs === LEAST; eggsMore.disabled = eggs === MOST;
    rowLess.disabled = row === 1; rowMore.disabled = row === eggs;
    yes.disabled = no.disabled = guess !== null;
  }
  box.append(svg, say, el('div', { class: 'row' }, yes, no), el('div', { class: 'row' }, eggsLess, count, eggsMore), el('div', { class: 'row' }, rowLess, length, rowMore), list);
  show();
});
