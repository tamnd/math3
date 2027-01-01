// Two plays against the empty chair of the champion: three heaps of pebbles, and skittles in rows.
Tales.start('three-heaps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', STONE = '#9aa3a8';
  const DEALS = [[3, 4, 5], [2, 4, 6], [4, 5, 6], [1, 6, 7]];
  let deal = 0, heaps, on, heap, take, note;
  const svg = el('svg', { viewBox: '0 0 640 250', role: 'img', 'aria-label': vi ? 'Ba đống sỏi, mỗi đống xếp thành một dòng.' : 'Three heaps of pebbles, each laid in a line.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const list = a => a.join(', '), left = () => heaps.reduce((a, b) => a + b, 0);
  const lay = () => { heaps = [...DEALS[deal]]; on = false; heap = 0; take = 1; note = vi ? 'Bạn muốn đi trước, hay để chiếc ghế trống đi trước?' : 'Do you want to begin, or shall the empty chair begin?'; show(); };
  function chair() {
    const x = heaps.reduce((a, b) => a ^ b, 0);
    let i = heaps.findIndex(n => (n ^ x) < n), to = i < 0 ? 0 : heaps[i] ^ x;
    if (i < 0) { i = heaps.indexOf(Math.max(...heaps)); to = heaps[i] - 1; }
    const n = heaps[i] - to;
    heaps[i] = to;
    note = vi ? `Chiếc ghế trống bốc ${n} viên ở đống thứ ${i + 1}.` : `The empty chair takes ${n} from heap ${i + 1}.`;
    if (!left()) { on = false; note += vi ? ' Đó là viên cuối cùng. Chiếc ghế thắng.' : ' That was the last pebble. The chair wins.'; }
  }
  function move() {
    heaps[heap] -= take;
    if (left()) chair();
    else { on = false; note = vi ? 'Bạn bốc viên cuối cùng. Bạn thắng!' : 'You take the last pebble. You win!'; }
    show();
  }
  const button = (name, f) => el('button', { type: 'button', onclick: f }, name);
  const mine = button(vi ? 'Tôi đi trước' : 'I begin', () => { on = true; note = vi ? 'Đến lượt bạn.' : 'It is your turn.'; show(); });
  const yours = button(vi ? 'Chiếc ghế đi trước' : 'The chair begins', () => { on = true; chair(); show(); });
  const which = button('', () => { do heap = (heap + 1) % 3; while (!heaps[heap]); take = 1; show(); });
  const many = button('', () => { take = take % heaps[heap] + 1; show(); });
  const go = button(vi ? 'Bốc' : 'Take them', move);
  const again = button(vi ? 'Ván khác' : 'Other heaps', () => { deal = (deal + 1) % DEALS.length; lay(); });
  const same = button(vi ? 'Chơi lại ván này' : 'The same heaps again', lay);
  function show() {
    const kids = [], fresh = !on && left() === DEALS[deal].reduce((a, b) => a + b, 0);
    if (on && !heaps[heap]) { heap = heaps.findIndex(n => n); take = 1; }
    take = Math.min(take, heaps[heap] || 1);
    heaps.forEach((n, i) => {
      const y = 46 + 78 * i;
      kids.push(el('text', { x: 24, y: y + 8, 'font-size': 24, 'font-weight': 700, fill: INK }, n));
      for (let j = 0; j < n; j++) {
        const chosen = on && i === heap && j >= n - take;
        kids.push(el('ellipse', { cx: 100 + 76 * j, cy: y, rx: 30, ry: 24, fill: chosen ? BLUE : STONE, stroke: INK, 'stroke-width': 2, style: 'cursor:pointer', onclick: () => { if (on) { heap = i; take = n - j; show(); } } }));
      }
    });
    svg.replaceChildren(...kids);
    say.textContent = (vi ? `Các đống: ${list(heaps)}. ` : `The heaps: ${list(heaps)}. `) + note;
    which.textContent = vi ? `Đống thứ ${heap + 1}` : `Heap ${heap + 1}`;
    which.setAttribute('aria-label', vi ? `Đang chọn đống thứ ${heap + 1}. Bấm để chọn đống khác.` : `Heap ${heap + 1} is chosen. Press for another heap.`);
    many.textContent = vi ? `${take} viên` : `${take} of them`;
    many.setAttribute('aria-label', vi ? `Sẽ bốc ${take} viên. Bấm để đổi.` : `You will take ${take}. Press to change the number.`);
    for (const b of [mine, yours]) b.hidden = !fresh;
    for (const b of [which, many, go]) b.hidden = !on;
  }
  box.append(svg, say, el('div', { class: 'row' }, mine, yours, which, many, go), el('div', { class: 'row' }, same, again));
  lay();
});

Tales.start('skittle-alley', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', RED = '#c8553d';
  const DEALS = [[4, 7], [5, 9], [2, 3, 6], [1, 4]], K = [0, 1, 2, 3, 1, 4, 3, 2, 1, 4];
  let deal = 0, up, on, at, two, note;
  const svg = el('svg', { viewBox: '0 0 640 130', role: 'img', 'aria-label': vi ? 'Những con ky đứng thành hàng, giữa các hàng có chỗ trống.' : 'Skittles in rows with gaps between the rows.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const rows = a => { const r = []; a.forEach((v, i) => { if (v) { if (i && a[i - 1]) r[r.length - 1]++; else r.push(1); } }); return r; };
  const number = a => rows(a).reduce((s, n) => s ^ K[n], 0);
  const shots = a => a.flatMap((v, i) => !v ? [] : a[i + 1] ? [[i, 1], [i, 2]] : [[i, 1]]);
  const after = (a, [i, n]) => a.map((v, j) => v && (j < i || j >= i + n));
  const lay = () => { up = DEALS[deal].flatMap((n, i) => [...(i ? [false] : []), ...Array(n).fill(true)]); on = false; at = 0; two = false; note = vi ? 'Bạn muốn đi trước, hay để chiếc ghế trống đi trước?' : 'Do you want to begin, or shall the empty chair begin?'; show(); };
  const place = i => up.slice(0, i + 1).filter(v => v).length;
  function chair() {
    const all = shots(up), s = all.find(m => !number(after(up, m))) || all[0], p = place(s[0]);
    note = vi ? `Chiếc ghế trống đánh đổ con thứ ${p}${s[1] > 1 ? ` và con thứ ${p + 1}` : ''}, đếm từ trái.` : `The empty chair knocks down skittle ${p}${s[1] > 1 ? ` and skittle ${p + 1}` : ''} from the left.`;
    up = after(up, s);
    if (!up.includes(true)) { on = false; note += vi ? ' Không còn con nào đứng. Chiếc ghế thắng.' : ' Nothing stands any more. The chair wins.'; }
  }
  function move() {
    up = after(up, [at, two ? 2 : 1]);
    if (up.includes(true)) chair();
    else { on = false; note = vi ? 'Bạn đánh đổ con ky cuối cùng. Bạn thắng!' : 'You knock down the last skittle. You win!'; }
    show();
  }
  const button = (name, f) => el('button', { type: 'button', onclick: f }, name);
  const mine = button(vi ? 'Tôi đi trước' : 'I begin', () => { on = true; note = vi ? 'Đến lượt bạn.' : 'It is your turn.'; show(); });
  const yours = button(vi ? 'Chiếc ghế đi trước' : 'The chair begins', () => { on = true; chair(); show(); });
  const next = d => () => { const n = up.length; do at = (at + d + n) % n; while (!up[at]); show(); };
  const back = button('◀', next(-1)), on1 = button('▶', next(1));
  back.setAttribute('aria-label', vi ? 'Chọn con ky bên trái' : 'Choose the skittle on the left');
  on1.setAttribute('aria-label', vi ? 'Chọn con ky bên phải' : 'Choose the skittle on the right');
  const size = button('', () => { two = !two; show(); });
  const go = button(vi ? 'Lăn bóng' : 'Roll the ball', move);
  const again = button(vi ? 'Ván khác' : 'Other rows', () => { deal = (deal + 1) % DEALS.length; lay(); });
  const same = button(vi ? 'Chơi lại ván này' : 'The same rows again', lay);
  function show() {
    const kids = [], step = 620 / 16, x0 = 320 - step * (up.length - 1) / 2;
    if (on && !up[at]) at = up.indexOf(true);
    const pair = two && up[at + 1];
    kids.push(el('line', { x1: 8, x2: 632, y1: 101, y2: 101, stroke: '#8a6b43', 'stroke-width': 4 }));
    up.forEach((v, i) => {
      if (!v) return;
      const x = x0 + step * i, chosen = on && (i === at || (pair && i === at + 1));
      kids.push(
        el('path', { d: `M${x - 9} 100C${x - 18} 78 ${x - 12} 62 ${x - 6} 48C${x - 5} 42 ${x - 10} 37 ${x - 10} 30C${x - 10} 16 ${x + 10} 16 ${x + 10} 30C${x + 10} 37 ${x + 5} 42 ${x + 6} 48C${x + 12} 62 ${x + 18} 78 ${x + 9} 100Z`, fill: chosen ? BLUE : '#fbf6ea', stroke: INK, 'stroke-width': 2, style: 'cursor:pointer', onclick: () => { if (on) { at = i; show(); } } }),
        el('line', { x1: x - 6, x2: x + 6, y1: 46, y2: 46, stroke: RED, 'stroke-width': 5 }));
    });
    svg.replaceChildren(...kids);
    say.textContent = (vi ? `Các hàng: ${rows(up).join(', ') || 0}. ` : `The rows: ${rows(up).join(', ') || 0}. `) + (on ? (vi ? `Đang chọn con thứ ${place(at)}${pair ? ` và con thứ ${place(at) + 1}` : ''}. ` : `Chosen: skittle ${place(at)}${pair ? ` and skittle ${place(at) + 1}` : ''}. `) : '') + note;
    size.textContent = two ? (vi ? 'Trúng hai con' : 'Hit two') : (vi ? 'Trúng một con' : 'Hit one');
    size.setAttribute('aria-label', vi ? `${size.textContent}. Bấm để đổi.` : `${size.textContent}. Press to change.`);
    const fresh = !on && up.filter(v => v).length === DEALS[deal].reduce((a, b) => a + b, 0);
    for (const b of [mine, yours]) b.hidden = !fresh;
    for (const b of [back, on1, size, go]) b.hidden = !on;
  }
  box.append(svg, say, el('div', { class: 'row' }, mine, yours, back, on1, size, go), el('div', { class: 'row' }, same, again));
  lay();
});
