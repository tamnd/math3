Tales.start('quick-yes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', halls = [[3, 5], [3, 7], [3, 11], [5, 7], [5, 11], [7, 11]];
  let h = 0, a = 2, turn = 0, open = false, rounds = 0, hits = 0;
  const svg = el('svg', { viewBox: '0 0 360 220', role: 'img', 'aria-label': vi ? 'Hang lớn có hai hang nhỏ bên trong' : 'The large hall with the two small halls inside' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const b = el('button', { type: 'button', onclick: f }, label); if (name) b.setAttribute('aria-label', name); return b; };
  const is = (x, m) => { for (let y = 1; y < m; y++) if (y * y % m === x % m) return true; return false; };
  const word = y => vi ? (y ? 'mở' : 'đóng') : (y ? 'open' : 'shut'), n = () => halls[h][0] * halls[h][1];
  const quick = () => is(a, halls[h][0]) === is(a, halls[h][1]);
  const T = (x, y, s, t, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': s, 'font-weight': 700, fill: c || '#3b3a36' }, String(t));
  const arch = (x, y, w, t, fill) => el('path', { d: `M${x - w / 2} ${y} V${y - t + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - t + w / 2} V${y} Z`, fill, stroke: '#3b3a36', 'stroke-width': 2 });
  function draw() {
    const kids = [arch(180, 208, 300, 196, '#efe6d2'), T(180, 48, 26, n())];
    halls[h].forEach((p, i) => {
      const x = 115 + 130 * i, y = is(a, p), c = open ? y ? '#fffdf7' : '#3b3a36' : '#d9d2c3', ink = open && !y ? '#fffdf7' : '#3b3a36';
      kids.push(arch(x, 208, 90, 124, c), T(x, 122, 20, open ? p : '?', ink));
      if (open) kids.push(T(x, 176, 32, a % p, ink));
    });
    svg.replaceChildren(...kids);
  }
  function next(k) {
    if (k !== undefined) { h = k; turn = 0; }
    const m = n(), all = [...Array(m).keys()].filter(x => x > 1 && x % halls[h][0] && x % halls[h][1]), yes = all.filter(x => is(x, halls[h][0]) === is(x, halls[h][1])), no = all.filter(x => !yes.includes(x));
    const list = turn % 4 === 3 ? no : yes; a = list[(turn * 5 + 1) % list.length]; turn++; open = false;
    H.forEach((b, i) => b.setAttribute('aria-pressed', i === h)); draw();
    say.textContent = vi ? `Hang ${m}, cổng ${a}. Câu đáp nhanh là ${quick() ? 'có' : 'không'}. Cổng có mở không?` : `The hall of ${m}, gate ${a}. The quick answer is ${quick() ? 'yes' : 'no'}. Does the gate open?`;
  }
  function guess(w) {
    if (open) { say.textContent = vi ? 'Bạn bấm "Cổng khác" nhé.' : 'Take another gate.'; return; }
    const [p, q] = halls[h], x = is(a, p), y = is(a, q), ok = w === (x && y); open = true; rounds++; if (ok) hits++; draw();
    say.textContent = (ok ? (vi ? 'Đúng! ' : 'Right! ') : (vi ? 'Không phải. ' : 'No. ')) + (vi ? `Trong hang ${p} đó là cổng ${a % p}, ${word(x)}. Trong hang ${q} đó là cổng ${a % q}, ${word(y)}. ` : `In the hall of ${p} it is gate ${a % p}, ${word(x)}. In the hall of ${q} it is gate ${a % q}, ${word(y)}. `)
      + (x && y ? (vi ? 'Cả hai đều mở, vậy là cổng mở. ' : 'Two yeses, so it opens. ') : x === y ? (vi ? 'Hai chữ "không" gộp thành một chữ "có", mà cổng vẫn đóng. ' : 'Two noes make a yes, and it stays shut. ') : (vi ? 'Đã nói không thì đúng là không. ' : 'A no is always right. '))
      + (vi ? `Bạn đúng ${hits} trên ${rounds} lượt.` : `You have ${hits} right out of ${rounds}.`);
  }
  const H = halls.map(([p, q], i) => btn(String(p * q), () => next(i), vi ? `Hang ${p * q}` : `The hall of ${p * q}`));
  box.append(el('div', { class: 'row' }, el('span', {}, vi ? 'Hang:' : 'Hall:'), ...H), svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Mở' : 'It opens', () => guess(true)), btn(vi ? 'Vẫn đóng' : 'It stays shut', () => guess(false)), btn(vi ? 'Cổng khác' : 'Another gate', () => next())));
  next(0);
});
