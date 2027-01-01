// The play: fifteen strings in two colours on six nails. Guess the number of triangles of one colour, then count the corners.
Tales.start('fifteen-strings', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c0392b', BLUE = '#2a6fbb', NAILS = [1, 2, 3, 4, 5, 6];
  const PAIRS = NAILS.flatMap(a => NAILS.filter(b => b > a).map(b => [a, b]));
  const TRIPLES = PAIRS.flatMap(([a, b]) => NAILS.filter(c => c > b).map(c => [a, b, c]));
  const at = v => [320 + 125 * Math.sin((v - 1) * Math.PI / 3), 160 - 125 * Math.cos((v - 1) * Math.PI / 3)];
  const red = new Set(['12', '14', '16', '24', '34', '35', '45']);
  let guess = 1, open = false;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Sáu cái đinh và mười lăm sợi dây giữa chúng. Dây đỏ vẽ nét liền, dây xanh vẽ nét đứt.' : 'Six nails and the fifteen strings between them. Red is a full line, blue a dashed one.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const isRed = (a, b) => red.has(`${a}${b}`);
  const reds = v => PAIRS.filter(p => p.includes(v) && isRed(...p)).length;
  const same = () => TRIPLES.filter(([a, b, c]) => isRed(a, b) === isRed(a, c) && isRed(a, b) === isRed(b, c));
  function draw() {
    const kids = [];
    if (open) for (const t of same()) kids.push(el('polygon', { points: t.map(v => at(v).join()).join(' '), fill: isRed(t[0], t[1]) ? RED : BLUE, opacity: 0.16 }));
    for (const [a, b] of PAIRS) {
      const [x1, y1] = at(a), [x2, y2] = at(b), r = isRed(a, b);
      kids.push(el('line', { x1, y1, x2, y2, stroke: r ? RED : BLUE, 'stroke-width': 4, 'stroke-dasharray': r ? 'none' : '11 6' }));
    }
    for (const v of NAILS) {
      const [x, y] = at(v), r = reds(v), side = { 1: [62, 0], 4: [62, 8] }[v] || [v < 4 ? 62 : -62, 6];
      kids.push(el('circle', { cx: x, cy: y, r: 17, fill: INK }), el('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#fff' }, String(v)));
      if (open) kids.push(el('text', { x: x + side[0], y: y + side[1], 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#a85507' }, `${r} · ${5 - r} = ${r * (5 - r)}`));
    }
    svg.replaceChildren(...kids);
  }
  function tell() {
    if (!open) {
      say.textContent = vi ? `Bạn đoán có ${guess} tam giác cùng màu. Đổi số đoán, đổi màu dây, hoặc bấm "Đếm".` : `Your guess: ${guess} of one colour. Change the guess, change a string, or press "Count".`;
      return;
    }
    const corners = NAILS.map(v => reds(v) * (5 - reds(v))), sum = corners.reduce((a, b) => a + b), n = 20 - sum / 2;
    let s = vi ? `Góc lẫn màu: ${corners.join(' + ')} = ${sum}. Một nửa là ${sum / 2}, và 20 − ${sum / 2} = ${n}. ` : `Mixed corners: ${corners.join(' + ')} = ${sum}. Half of this is ${sum / 2}, and 20 − ${sum / 2} = ${n}. `;
    s += n === guess ? (vi ? 'Bạn đoán đúng. ' : 'Your guess was right. ') : (vi ? `Bạn đã đoán ${guess}. ` : `You had guessed ${guess}. `);
    if (n === 2) s += vi ? 'Ít hơn hai thì không được.' : 'Fewer than two cannot be reached.';
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const strings = PAIRS.map(([a, b]) => button('', '', () => {
    const k = `${a}${b}`;
    if (!red.delete(k)) red.add(k);
    open = false; show();
  }));
  function show() {
    strings.forEach((s, i) => {
      const [a, b] = PAIRS[i], r = isRed(a, b);
      s.textContent = `${a}–${b}`;
      s.style.color = r ? RED : BLUE;
      s.style.border = `2px ${r ? 'solid' : 'dashed'} ${r ? RED : BLUE}`;
      s.setAttribute('aria-label', vi ? `Dây từ ${a} đến ${b} màu ${r ? 'đỏ' : 'xanh'}. Bấm để đổi màu.` : `The string from ${a} to ${b} is ${r ? 'red' : 'blue'}. Press to change it.`);
    });
    draw(); tell();
  }
  const more = k => () => { guess = Math.max(0, Math.min(20, guess + k)); open = false; show(); };
  box.append(svg, say,
    el('div', { class: 'row' },
      button(vi ? 'Đoán ít hơn' : 'Guess less', vi ? 'Giảm số đoán đi một' : 'Make the guess smaller by one', more(-1)),
      button(vi ? 'Đoán nhiều hơn' : 'Guess more', vi ? 'Tăng số đoán thêm một' : 'Make the guess larger by one', more(1)),
      button(vi ? 'Đếm' : 'Count', vi ? 'Đếm các góc lẫn màu' : 'Count the mixed corners', () => { open = true; show(); }),
      button(vi ? 'Bảng khác' : 'New board', vi ? 'Chăng dây ngẫu nhiên' : 'Hang the strings at random', () => { red.clear(); for (const [a, b] of PAIRS) if (Math.random() < 0.5) red.add(`${a}${b}`); open = false; show(); })),
    el('p', {}, vi ? 'Bấm vào một sợi dây để đổi màu:' : 'Press a string to change its colour:'),
    el('div', { class: 'row' }, ...strings));
  show();
});
