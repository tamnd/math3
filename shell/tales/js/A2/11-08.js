// Two plays: a table from one pair or from two, and a bean that walks over the sheet of two lids.
Tales.start('pair-table', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREEN = '#398d76', BLUE = '#2a6fbb', ORANGE = '#c2650c', GREY = '#77736a';
  const GOALS = [[[2, -1], [4, -2]], [[3, 1], [1, 1]], [[0, 2], [0, 3]], [[0, 1], [1, 0]], [[6, 4], [9, 6]]];
  const show = n => String(n).replace('-', '−');
  let goal = 0, guess = 0, second = false, p = [1, 1, 2, 1], q = [0, 0, 0, 0];
  const svg = el('svg', { viewBox: '0 0 640 270', role: 'img', 'aria-label': vi ? 'Bên trái là bảng phải làm, bên phải là bảng của bạn. Ô đúng có màu xanh.' : 'On the left the table to be made, on the right your table. Squares that are right are green.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, fill = INK, size = 22, weight = 700) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': weight, fill }, s);
  const entry = (i, j) => p[i] * p[2 + j] + (second ? q[i] * q[2 + j] : 0);
  const right = () => [0, 1].flatMap(i => [0, 1].map(j => entry(i, j) === GOALS[goal][i][j])).filter(Boolean).length;
  function draw() {
    const kids = [text(150, 24, vi ? 'bảng phải làm' : 'to be made', GREY, 19, 400), text(470, 24, vi ? 'bảng của bạn' : 'your table', GREY, 19, 400)];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const good = entry(i, j) === GOALS[goal][i][j];
      kids.push(
        el('rect', { x: 62 + 90 * j, y: 82 + 90 * i, width: 84, height: 84, rx: 5, fill: BLUE, opacity: 0.2 }), text(104 + 90 * j, 132 + 90 * i, show(GOALS[goal][i][j]), INK, 26),
        el('rect', { x: 382 + 90 * j, y: 82 + 90 * i, width: 84, height: 84, rx: 5, fill: good ? GREEN : '#ffffff', 'fill-opacity': good ? 0.3 : 1, stroke: GREY }), text(424 + 90 * j, 132 + 90 * i, show(entry(i, j)), INK, 26));
    }
    for (let k = 0; k < 2; k++) {
      kids.push(text(424 + 90 * k, second ? 50 : 70, show(p[2 + k]), ORANGE), text(second ? 322 : 356, 132 + 90 * k, show(p[k]), ORANGE));
      if (second) kids.push(text(424 + 90 * k, 73, show(q[2 + k]), BLUE), text(356, 132 + 90 * k, show(q[k]), BLUE));
    }
    svg.replaceChildren(...kids);
  }
  function tell() {
    const n = right(), g = guess === 1 ? (vi ? 'một cặp' : 'one pair') : (vi ? 'hai cặp' : 'two pairs');
    let s = vi ? `Bảng ${goal + 1}. ` : `Table ${goal + 1}. `;
    if (!guess) s += vi ? 'Hãy đoán trước: một cặp có đủ không, hay cần hai cặp?' : 'Guess first: is one pair enough, or does it take two?';
    else if (n < 4) s += vi ? `Đúng ${n} trên 4 ô. Bạn đã đoán ${g}.` : `${n} of 4 squares are right. You guessed ${g}.`;
    else if (!second) s += vi ? `Xong, chỉ với một cặp. Bạn đã đoán ${g}.` : `Done, with one pair. You guessed ${g}.`;
    else s += vi ? `Xong, với hai cặp. Bạn đã đoán ${g}. Hãy nhân chéo trong bảng bên trái: một cặp có đủ không?` : `Done, with two pairs. You guessed ${g}. Multiply crosswise in the table on the left: would one pair be enough?`;
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const sliders = (list, k, name) => {
    const out = el('span', {}, show(list[k])), input = el('input', { type: 'range', name, min: -3, max: 3, step: 1, value: list[k], 'aria-label': name, oninput: e => { list[k] = +e.target.value; out.textContent = show(list[k]); draw(); tell(); } });
    return { label: el('label', {}, name + ' ', input, ' ', out), input, set: v => { list[k] = v; input.value = v; out.textContent = show(v); } };
  };
  const SIDE = vi ? ['trái 1', 'trái 2', 'phải 1', 'phải 2'] : ['left 1', 'left 2', 'right 1', 'right 2'];
  const first = SIDE.map((w, k) => sliders(p, k, w)), other = SIDE.map((w, k) => sliders(q, k, (vi ? 'cặp hai, ' : 'second pair, ') + w));
  const rowA = el('div', { class: 'row' }, ...first.map(x => x.label)), rowB = el('div', { class: 'row' }, ...other.map(x => x.label));
  const more = button('', '', () => { second = !second; change(); });
  function change() {
    rowB.style.display = second ? '' : 'none';
    [...first, ...other].forEach(x => { x.input.disabled = !guess; });
    more.disabled = !guess;
    more.textContent = second ? (vi ? 'Bỏ cặp thứ hai' : 'Without the second pair') : (vi ? 'Thêm cặp thứ hai' : 'Add a second pair');
    more.setAttribute('aria-label', more.textContent);
    draw(); tell();
  }
  const pick = k => () => { goal = k; guess = 0; second = false; [1, 1, 2, 1].forEach((v, i) => first[i].set(v)); other.forEach(x => x.set(0)); change(); };
  const bet = n => () => { guess = n; change(); };
  box.append(svg, say,
    el('div', { class: 'row' }, ...GOALS.map((_, k) => button((vi ? 'Bảng ' : 'Table ') + (k + 1), (vi ? 'Chọn bảng ' : 'Take table ') + (k + 1), pick(k)))),
    el('div', { class: 'row' }, button(vi ? 'Tôi đoán: một cặp' : 'I guess: one pair', vi ? 'Đoán một cặp' : 'Guess one pair', bet(1)), button(vi ? 'Tôi đoán: hai cặp' : 'I guess: two pairs', vi ? 'Đoán hai cặp' : 'Guess two pairs', bet(2)), more),
    rowA, rowB);
  change();
});

Tales.start('two-lids', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#77736a', TINT = ['#2a6fbb', '#d9730d'];
  const CASES = [[4, 3], [4, 6], [5, 6], [6, 6], [6, 3]];
  let pick = 1, beat = 0, two = false;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Tờ giấy kẻ ô. Mỗi nhịp, hạt đậu đi xuống một ô và sang phải một ô.' : 'A sheet of squares. At each beat the bean goes one square down and one to the right.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const at = (start, k) => [(start[0] + k) % CASES[pick][0], (start[1] + k) % CASES[pick][1]];
  const home = () => { let k = 1; while (at([0, 0], k).some(Boolean)) k++; return k; };
  // the first square that the first bean never visits, or null
  const free = () => { const [m, n] = CASES[pick], seen = new Set(); for (let k = 0; k < home(); k++) seen.add(String(at([0, 0], k))); for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (!seen.has(String([i, j]))) return [i, j]; return null; };
  const starts = () => two ? [[0, 0], free()] : [[0, 0]];
  function draw() {
    const [m, n] = CASES[pick], c = 50, x0 = 320 - n * c / 2, y0 = 165 - m * c / 2, kids = [];
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) kids.push(el('rect', { x: x0 + c * j, y: y0 + c * i, width: c - 4, height: c - 4, rx: 4, fill: '#ffffff', stroke: GREY }));
    starts().forEach((s, b) => {
      const last = Math.min(beat, home() - 1);
      for (let k = 0; k <= last; k++) {
        const [i, j] = at(s, k);
        kids.push(el('rect', { x: x0 + c * j, y: y0 + c * i, width: c - 4, height: c - 4, rx: 4, fill: TINT[b], opacity: 0.25 }), el('text', { x: x0 + c * j + 17, y: y0 + c * i + 23, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: INK }, k));
      }
      const [i, j] = at(s, beat);
      kids.push(el('ellipse', { cx: x0 + c * j + 32, cy: y0 + c * i + 35, rx: 10, ry: 7, fill: b ? '#e3a45c' : '#8fb3d9', stroke: INK, 'stroke-width': 2 }));
    });
    svg.replaceChildren(...kids);
  }
  function tell() {
    const [m, n] = CASES[pick], h = home(), done = beat >= h;
    let s = vi ? `Nắp có ${m} và ${n} vạch, nhịp ${beat}. ` : `Lids with ${m} and ${n} marks, beat ${beat}. `;
    if (!beat) s += vi ? 'Hãy đoán trước: sau bao nhiêu nhịp thì về chỗ cũ, và có bao nhiêu ô bị bỏ trống?' : 'Guess first: after how many beats is the bean home, and how many squares stay empty?';
    else if (!done) s += two ? (vi ? 'Hai hạt đậu chưa về ô xuất phát.' : 'The two beans are not home yet.') : vi ? 'Hạt đậu chưa về ô xuất phát.' : 'The bean is not home yet.';
    else if (two) s += vi ? 'Cả hai hạt đều đã về, và chưa gặp nhau lần nào.' : 'Both beans are home, and they have never met.';
    else s += h === m * n ? (vi ? 'Hạt đậu đã về và đã ghé qua mọi ô.' : 'The bean is home and has visited every square.') : (vi ? `Hạt đậu đã về. Còn ${m * n - h} ô trống.` : `The bean is home. ${m * n - h} squares are empty.`);
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const more = button(vi ? 'Thêm hạt thứ hai' : 'Add a second bean', vi ? 'Đặt hạt đậu thứ hai vào một ô trống' : 'Put a second bean on an empty square', () => { two = true; beat = 0; show(); });
  const show = () => { more.disabled = two || beat < home() || home() === CASES[pick][0] * CASES[pick][1]; draw(); tell(); };
  const go = k => () => { beat = Math.min(home(), beat + k); show(); };
  box.append(svg, say,
    el('div', { class: 'row' }, ...CASES.map(([m, n], k) => button(vi ? `${m} và ${n}` : `${m} and ${n}`, vi ? `Nắp có ${m} và ${n} vạch` : `Lids with ${m} and ${n} marks`, () => { pick = k; beat = 0; two = false; show(); }))),
    el('div', { class: 'row' }, button(vi ? 'Một nhịp' : 'One beat', vi ? 'Đi một nhịp' : 'Go one beat', go(1)), button(vi ? 'Đi đến khi về' : 'Until home', vi ? 'Đi đến khi về ô xuất phát' : 'Go until the bean is home', go(99)),
      button(vi ? 'Làm lại' : 'Again', vi ? 'Trở về nhịp 0' : 'Back to beat 0', () => { beat = 0; two = false; show(); }), more));
  show();
});
