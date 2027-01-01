// Pull up the bars: the eggs stay as they are, the worth of one square changes. The child says first what the bars will do: whole squares, a cut square, or through the roof.
Tales.start('pull-bars', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', HIGH = 10, SIZE = 32, X = 78, Y = 440, MOST = 50;
  const birds = [{ name: vi ? 'gà' : 'hens', of: vi ? 'Trứng gà' : 'Eggs of the hens', colour: '#e59a4a', n: 30, x: X + 50 }, { name: vi ? 'vịt' : 'ducks', of: vi ? 'Trứng vịt' : 'Eggs of the ducks', colour: '#5f97c9', n: 45, x: X + 130 }];
  let each = 10, up = false, old = null, note = '';
  const svg = el('svg', { viewBox: '0 0 640 490', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, stroke, width, more = {}) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': width, ...more });
  const words = (x, y, t, size = 19, at = 'middle') => el('text', { x, y, 'font-size': size, 'font-weight': 600, 'text-anchor': at, fill: INK }, String(t));
  const eggs = k => (vi ? `${k} quả` : `${k} egg${k === 1 ? '' : 's'}`);

  function squares(k) {
    const whole = Math.floor(k / each), rest = k % each, s = vi ? `${whole} ô` : `${whole} square${whole === 1 ? '' : 's'}`;
    if (!rest) return s;
    if (rest * 2 === each) return vi ? (whole ? `${whole} ô rưỡi` : 'nửa ô') : (whole ? `${whole} and a half squares` : 'half a square');
    const piece = vi ? `một mẩu cho ${eggs(rest)}` : `a piece for ${eggs(rest)}`;
    return whole ? `${s} ${vi ? 'và' : 'and'} ${piece}` : piece;
  }
  const truth = () => (birds.some(b => b.n > each * HIGH) ? 'roof' : birds.some(b => b.n % each) ? 'cut' : 'whole');

  function draw() {
    const top = Y - HIGH * SIZE, parts = [el('rect', { x: 0, y: 0, width: 640, height: 490, fill: '#dfe8d6' }),
      el('rect', { x: 12, y: top - 26, width: 262, height: HIGH * SIZE + 66, rx: 6, fill: '#fdf6e6', stroke: '#b98a55', 'stroke-width': 10 })];
    for (let m = 0; m <= HIGH; m++) {
      const y = Y - m * SIZE;
      if (m) parts.push(line(X, y, 262, y, '#d9cdb4', 1.8));
      parts.push(line(X - 8, y, X, y, INK, 2.8), words(X - 13, y + 6, m * each, 17, 'end'));
    }
    parts.push(line(X, Y, X, top - 8, INK, 3), line(X, Y, 262, Y, INK, 3));
    birds.forEach((b, i) => {
      if (up) for (let m = 0; m * each < b.n && Y - m * SIZE > 0; m++) {
        const h = Math.min(each, b.n - m * each) * SIZE / each;
        parts.push(el('rect', { x: b.x, y: Y - m * SIZE - h, width: SIZE, height: h, fill: b.colour, stroke: INK, 'stroke-width': 2 }));
      }
      if (old && old[i]) parts.push(el('rect', { x: b.x - 5, y: Y - old[i] * SIZE, width: SIZE + 10, height: old[i] * SIZE, fill: 'none', stroke: INK, 'stroke-width': 2.2, 'stroke-dasharray': '6 6' }));
      parts.push(words(b.x + SIZE / 2, Y + 25, b.name, 20), words(340, (i ? 290 : 70), `${b.name}: ${b.n}`, 20, 'start'));
      for (let k = 0; k < b.n; k++) parts.push(el('ellipse', { cx: 350 + 29 * (k % 10), cy: (i ? 314 : 94) + 33 * Math.floor(k / 10), rx: 10.5, ry: 14, fill: b.colour, stroke: INK, 'stroke-width': 1.5 }));
    });
    svg.replaceChildren(...parts);
    const seen = birds.map(b => (vi ? `${b.name} ${eggs(b.n)}${up ? `, ${squares(b.n)}` : ''}` : `${b.name} ${eggs(b.n)}${up ? `, ${squares(b.n)}` : ''}`)).join('; ');
    svg.setAttribute('aria-label', vi ? `Bảng cao ${HIGH} ô, mỗi ô ${eggs(each)}. ${seen}.` : `A board ${HIGH} squares high, one square is ${eggs(each)}. ${seen}.`);
  }
  function ask() {
    draw();
    say.textContent = note + (vi ? `Mỗi ô là ${eggs(each)}. Kéo cột lên thì sẽ thế nào? Em đoán trước đi.` : `One square is ${eggs(each)}. What will the bars do when you pull them up? Say it first.`);
    note = '';
    birds.forEach((b, i) => { counts[i].textContent = b.n; });
    scales.forEach(b => b.setAttribute('aria-pressed', String(+b.value === each)));
    scales.forEach(b => { b.style.outline = +b.value === each ? `3px solid ${INK}` : ''; });
  }
  function pull(guess) {
    const t = truth();
    up = true;
    draw();
    const bars = birds.map(b => (vi ? `${b.name} ${squares(b.n)}` : `${b.name} ${squares(b.n)}`)).join(', ');
    const what = { roof: vi ? `Bảng chỉ cao ${HIGH} ô, nên có cột đâm thủng nóc! Muốn cột thấp xuống thì một ô phải là nhiều quả hơn.` : `But the board is only ${HIGH} squares high, so a bar goes through the roof! If each square is worth more eggs, the bars get lower.`,
      cut: vi ? 'Có ô phải cắt ra.' : 'Here a square must be cut.', whole: vi ? 'Không phải cắt ô nào.' : 'No square is cut.' }[t];
    const you = guess === t ? (vi ? 'Em đoán đúng như thế.' : 'That is what you said.') : (vi ? 'Em đã đoán khác.' : 'You said something else.');
    const same = old ? (vi ? ' Nét đứt là cột lần trước.' : ' The dashes show the bars from before.') : '';
    say.textContent = `${vi ? 'Cao' : 'This high'}: ${bars}. ${what} ${you}${same}`;
  }
  // The bars that stood there stay as a dashed line, measured in squares, and the new ones wait for a guess.
  function change(f) {
    const before = up ? birds.map(b => b.n / each) : old;
    f();
    old = before; up = false;
    ask();
  }
  const look = 'font-size:1.1rem;min-width:2.9rem;min-height:3rem;padding:.3rem .35rem';
  const button = (label, title, f, more = {}) => el('button', { type: 'button', 'aria-label': title, onclick: f, style: look, ...more }, label);
  const counts = birds.map(() => el('span', { style: 'font-size:1.2rem;font-weight:600;min-width:2rem;text-align:center' }));
  const by = (b, d) => button(`${d < 0 ? '−' : '+'}${Math.abs(d)}`, vi ? `${b.of}: ${d < 0 ? 'bớt' : 'thêm'} ${Math.abs(d)}` : `${b.of}: ${Math.abs(d)} ${d < 0 ? 'fewer' : 'more'}`, () => {
    if (b.n + d < 0 || b.n + d > MOST) { note = vi ? `Ở đây chỉ có từ 0 đến ${MOST} quả. ` : `Here one can have 0 to ${MOST} eggs. `; ask(); return; }
    change(() => { b.n += d; });
  });
  const scales = [1, 2, 5, 10].map(k => button(String(k), vi ? `Mỗi ô là ${eggs(k)}` : `One square is ${eggs(k)}`, () => { if (k !== each) change(() => { each = k; }); }, { value: k }));
  const tag = t => el('span', { style: 'font-weight:600;min-width:2.9rem' }, t);
  const row = (...c) => el('div', { class: 'row' }, ...c);
  box.append(svg, say,
    row(button(vi ? 'Toàn ô nguyên' : 'Whole squares', vi ? 'Đoán: không phải cắt ô nào' : 'Guess: no square is cut', () => pull('whole')), button(vi ? 'Có ô bị cắt' : 'One is cut', vi ? 'Đoán: có ô phải cắt ra' : 'Guess: a square must be cut', () => pull('cut')), button(vi ? 'Thủng nóc' : 'Through the roof', vi ? 'Đoán: có cột đâm thủng nóc' : 'Guess: a bar goes through the roof', () => pull('roof'))),
    row(tag(vi ? 'Một ô là' : 'One square'), ...scales),
    ...birds.map((b, i) => row(tag(b.name), by(b, -10), by(b, -1), counts[i], by(b, 1), by(b, 10))));
  ask();
});
