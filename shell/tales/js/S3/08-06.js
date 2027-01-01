// Pins out: take a long tray apart behind its full tens, fill racks from the loose eggs, put them on the roof, and fetch them once at the end.
Tales.start('pins-out', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', DARK = '#8a6238', WOOD = '#b98f5e', LIGHT = '#ecd2a4', HOLLOW = '#a97a48', SHELL = '#fdf0da', RED = '#c9503f';
  // rows, columns, and the width of a nest in the drawing
  const TRAYS = [[3, 13, 34], [4, 17, 30], [5, 24, 23], [3, 36, 16]], W = 660, H = 400;
  let pick = 1, s, past, word, shown;
  const rows = () => TRAYS[pick][0], columns = () => TRAYS[pick][1], tens = () => Math.floor(columns() / 10), all = () => rows() * columns();
  // line: the number of columns to the left of the line. loose: eggs without a rack. roof: new racks that wait. down: racks that came down from the roof. done: the roof was fetched, or it was empty
  const fresh = () => { s = { line: 5, apart: false, loose: rows() * (columns() % 10), roof: 0, down: 0, done: false }; past = []; word = ''; shown = false; };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), digits = el('p', { class: 'say', 'aria-live': 'polite' });
  const cell = () => TRAYS[pick][2];
  const words = (x, y, t, size = 22) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 'bold', 'font-family': 'Helvetica, Arial, sans-serif', fill: '#2b2b2b' }, String(t));
  const egg = (x, y, c) => el('ellipse', { cx: x, cy: y, rx: c * .36, ry: c * .47, fill: SHELL, stroke: '#8a6b45', 'stroke-width': 1.3 });

  // the tray from above, and the line that one can move
  function whole() {
    const c = cell(), h = c * 1.25, x = (W - c * columns()) / 2, y = 190 - h * rows() / 2, kids = [el('rect', { width: W, height: H, rx: 10, fill: '#cfe2e3' })];
    kids.push(el('rect', { x: x - 8, y: y - 8, width: c * columns() + 16, height: h * rows() + 16, rx: 8, fill: LIGHT, stroke: DARK, 'stroke-width': 3 }));
    for (let r = 0; r < rows(); r++) for (let i = 0; i < columns(); i++) kids.push(el('ellipse', { cx: x + c * (i + .5), cy: y + h * (r + .5), rx: c * .45, ry: h * .45, fill: HOLLOW }), egg(x + c * (i + .5), y + h * (r + .5), c));
    const a = x + c * s.line;
    kids.push(el('path', { d: `M${a} ${y - 30} V${y + h * rows() + 30}`, stroke: '#fff', 'stroke-width': 8 }), el('path', { d: `M${a} ${y - 30} V${y + h * rows() + 30}`, stroke: '#c2410c', 'stroke-width': 4 }), el('circle', { cx: a, cy: y - 34, r: 8, fill: '#c2410c' }));
    svg.setAttribute('aria-label', vi ? `Chiếc khay có ${rows()} hàng, mỗi hàng ${columns()} quả. Bên trái vạch có ${s.line} cột.` : `A tray with ${rows()} rows of ${columns()} eggs. ${s.line} columns are to the left of the line.`);
    return kids;
  }
  // one rack from the side: ten eggs over a bar
  function rack(x, y, c) {
    const g = el('g');
    for (let i = 0; i < 10; i++) g.append(egg(x + c * (i + .5), y - c * .66, c));
    g.append(el('rect', { x: x + 1, y: y - c * .42, width: 10 * c - 2, height: c * .36, rx: 2, fill: WOOD, stroke: DARK, 'stroke-width': 1.3 }));
    return g;
  }
  // the cart with its roof at the left, the cloth with the loose eggs at the right
  function apart() {
    const c = cell(), h = c * 1.25, t = tens(), ones = columns() % 10, wide = 10 * c * t, x = 22, bed = 342, roof = bed - h * (rows() + 2) - 16, kids = [];
    kids.push(el('rect', { width: W, height: H, rx: 10, fill: '#dfeecb' }), el('rect', { y: 352, width: W, height: 48, fill: '#e3cfa6' }));
    for (const a of [x - 6, x + wide + 6]) kids.push(el('path', { d: `M${a} ${bed} V${roof}`, stroke: DARK, 'stroke-width': 6 }));
    kids.push(el('rect', { x: x - 16, y: roof - 6, width: wide + 32, height: 12, rx: 3, fill: RED, stroke: DARK, 'stroke-width': 1.5 }), el('rect', { x: x - 14, y: bed, width: wide + 28, height: 14, rx: 3, fill: WOOD, stroke: DARK, 'stroke-width': 2 }));
    for (const a of [x + 42, x + wide - 42]) kids.push(el('circle', { cx: a, cy: 368, r: 22, fill: LIGHT, stroke: DARK, 'stroke-width': 5 }), el('circle', { cx: a, cy: 368, r: 5, fill: DARK }));
    for (let i = 0; i < rows() * t + s.down; i++) kids.push(rack(x + 10 * c * (i % t), bed - h * Math.floor(i / t), c));
    for (let i = 0; i < s.roof; i++) kids.push(rack(x + 10 * c * (i % t), roof - 6 - h * Math.floor(i / t), c));
    const left = x + wide + 34, w = Math.max(c * ones, 50);
    kids.push(el('rect', { x: left - 8, y: bed - h * rows() - 10, width: w + 16, height: h * rows() + 20, rx: 6, fill: '#fffaf0', stroke: '#8a8a8a', 'stroke-width': 2 }));
    for (let i = 0; i < s.loose; i++) kids.push(egg(left + c * (i % ones + .5), bed - h * (rows() - Math.floor(i / ones) - .5), c));
    svg.setAttribute('aria-label', vi ? `Trong xe có ${rows() * t + s.down} vỉ. Trên nóc xe có ${s.roof} vỉ. Trên tấm khăn có ${s.loose} quả lẻ.` : `Racks in the cart: ${rows() * t + s.down}. Racks on the roof: ${s.roof}. Loose eggs on the cloth: ${s.loose}.`);
    return kids;
  }
    function turn(f) { const before = { ...s }; if (f()) past.push(before); show(); }
  const range = el('input', { type: 'range', min: 1, step: 1, 'aria-label': vi ? 'Kéo vạch' : 'Move the line', oninput: () => { s.line = Number(range.value); word = ''; show(); } });
  const step = d => () => { s.line = Math.min(columns() - 1, Math.max(1, s.line + d)); word = ''; show(); };

  const pull = () => turn(() => {
    const n = s.line, rest = columns() - n;
    if (n % 10) { word = vi ? `Khúc bên trái có ${n} quả ở mỗi hàng. Số trứng vẫn thế, nhưng như vậy thì không xếp vừa khít vào các vỉ mười quả. Em thử chỗ khác xem.` : `The left piece would have ${n} in each row. That is just as many eggs, but it does not fill racks of ten and leave none over. Try another place.`; return false; }
    if (rest > 9) { word = vi ? `Bên trái thì vừa vỉ rồi. Nhưng bên phải còn ${rest} quả ở mỗi hàng. Trong đó vẫn lấy ra được một vỉ đầy.` : `The left piece fits into racks. But on the right there are still ${rest} in each row, and a full rack is hiding in there.`; return false; }
    s.apart = true;
    word = vi ? `Cạch! Khúc bên trái lên xe: mỗi hàng ${tens()} vỉ. Trứng của khúc bên phải nằm trên tấm khăn. Theo em, xếp được thêm mấy vỉ mới?` : `Clack! The left piece goes onto the cart, with ${tens()} ${tens() > 1 ? 'racks' : 'rack'} for each row. The eggs of the right piece lie on the cloth. How many new racks can you fill?`;
    return true;
  });
  const fill = () => turn(() => {
    if (s.loose < 10) { word = vi ? (s.loose ? `Trên khăn còn ${s.loose} quả. Chưa đủ một vỉ. Giờ em xem trên nóc xe.` : 'Trên khăn hết trứng rồi. Giờ em xem trên nóc xe.') : (s.loose ? `Only ${s.loose} loose eggs are there. That does not fill a rack. Now look at the roof.` : 'No egg is left on the cloth. Now look at the roof.'); return false; }
    s.loose -= 10; s.roof++;
    word = vi ? 'Mười quả lẻ thành một vỉ. Vỉ mới lên nóc xe chờ.' : 'Ten loose eggs are a rack now. It waits on the roof.';
    return true;
  });
  const fetch = () => turn(() => {
    if (s.done) return false;
    if (s.loose > 9) { word = vi ? 'Khoan đã. Trên khăn vẫn còn đủ trứng cho một vỉ đầy.' : 'Wait. There are still enough eggs on the cloth for a full rack.'; return false; }
    s.down = s.roof; s.roof = 0; s.done = true;
    return true;
  });
  const button = (text, f) => el('button', { type: 'button', onclick: f }, text);
  const picks = TRAYS.map(([a, b], i) => button(vi ? `${b} × ${a}` : `${a} × ${b}`, () => { pick = i; fresh(); show(); }));
  const lineRow = el('div', { class: 'row' }, button(vi ? 'Sang trái' : 'Left', step(-1)), range, button(vi ? 'Sang phải' : 'Right', step(1)), button(vi ? 'Rút chốt' : 'Pull out the pins', pull));
  const workRow = el('div', { class: 'row' }, button(vi ? 'Xếp đầy một vỉ' : 'Fill a rack', fill), button(vi ? 'Lấy vỉ trên nóc xuống' : 'Fetch from the roof', fetch));
  const stage = el('div'), back = button(vi ? 'Lùi một bước' : 'One step back', () => { s = past.pop() || s; word = ''; show(); }), again = button(vi ? 'Làm lại từ đầu' : 'From the start', () => { fresh(); show(); });
  const read = button(vi ? 'Xem kết quả' : 'Show the number', () => { shown = true; show(); });
  function show() {
    const end = s.done, racks = rows() * tens() + s.down, sum = vi ? `${columns()} × ${rows()}` : `${rows()} × ${columns()}`;
    if (!end) shown = false;
    for (const b of workRow.children) b.disabled = end;
    picks.forEach((p, i) => p.setAttribute('aria-pressed', String(i === pick)));
    if (stage.firstChild !== (s.apart ? workRow : lineRow)) stage.replaceChildren(s.apart ? workRow : lineRow);
    read.hidden = !end; back.disabled = !past.length;
    range.max = columns() - 1; range.value = s.line;
    svg.replaceChildren(...(s.apart ? apart() : whole()));
    say.textContent = end
      ? (vi ? (s.down ? 'Các vỉ trên nóc đã nằm trong xe. ' : 'Chưa đủ mười quả lẻ nên trên nóc xe không có gì. ') + 'Trong xe có mấy vỉ? Trên khăn còn mấy quả? Em nói số trứng rồi hãy bấm “Xem kết quả”.' : (s.down ? 'The racks from the roof are in the cart now. ' : 'There are not ten loose eggs, so the roof stays empty. ') + 'How many racks are in the cart? How many eggs are on the cloth? Say the number, and then press “Show the number”.')
      : word || (s.apart ? (vi ? 'Trước hết là mấy quả lẻ.' : 'The loose eggs come first.') : (vi ? `Khay có ${rows()} hàng, mỗi hàng ${columns()} quả. Bên trái vạch đang có ${s.line} cột. Em kéo vạch tới chỗ muốn tháo khay.` : `The tray has ${rows()} rows with ${columns()} eggs in each. Now ${s.line} ${s.line > 1 ? 'columns are' : 'column is'} to the left of the line. Move the line to the place where you want to take the tray apart.`));
    digits.textContent = shown ? (vi ? `${racks} vỉ và ${s.loose || 'không có'} quả lẻ${s.loose ? '' : ' nào'}: ${sum} = ${all()}` : `${racks} racks and ${s.loose || 'no'} loose eggs: ${sum} = ${all()}`) : '';
  }
  fresh();
  box.append(el('div', { class: 'row' }, ...picks), svg, say, stage, el('div', { class: 'row' }, back, again, read), digits);
  show();
});
