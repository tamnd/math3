Tales.start('two-walkers', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2f6f8f', ORANGE = '#c2410c', GREEN = '#4d7c5a', GREY = '#8d8a86';
  const OLIVER = [1, 1], PLACES = [[-3, -1], [-1, 0], [3, 2]];
  const RULES = [
    { name: vi ? 'Bước ngang một bước' : 'One step to the side', sign: '(x, y + 1)', go: (x, y) => [x, y + 1] },
    { name: vi ? 'Kéo giãn không đều' : 'The uneven stretch', sign: '(2x, 3y)', go: (x, y) => [2 * x, 3 * y] },
    { name: vi ? 'Soi gương' : 'The mirror', sign: '(x, −y)', go: (x, y) => [x, -y] },
    { name: vi ? 'Tráo đổi lớn' : 'The great exchange', sign: '(4y, x)', go: (x, y) => [4 * y, x] },
    { name: vi ? 'Đẩy nghiêng' : 'The slanted push', sign: '(x + y, y)', go: (x, y) => [x + y, y] },
    { name: vi ? 'Dồn về một hàng' : 'All into one row', sign: '(x − 2y, 0)', go: (x, y) => [x - 2 * y, 0] },
  ];
  let rule = 0, place = 2; const guess = RULES.map(() => null), asked = RULES.map(() => false);
  const slat = ([x, y]) => 2 * y - x, show = ([x, y]) => `(${num(x, 0)}, ${num(y, 0)})`;
  const X = x => 40 + 40 * (x + 6), Y = y => 30 + 40 * (6 - y);
  const svg = el('svg', { viewBox: '0 0 640 420', role: 'img', 'aria-label': vi ? 'Sàn nhà kẻ ô với vệt sáng của nan 1. Oliver và Alice đứng trên vệt ấy, và các mũi tên chỉ nơi hai bạn dừng.' : 'The floor with the line of slat 1. Oliver and Alice stand on it, and arrows show where they end.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 17, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a, 'font-weight': 'bold', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }, s);
  const dot = ([x, y], c, r = 9) => el('circle', { cx: X(x), cy: Y(y), r, fill: c, stroke: '#fff', 'stroke-width': 1.5 });
  // the part of the line 2y - x = n inside the window
  function beam(n, c, w, more) {
    const pts = [[-6, (n - 6) / 2], [8, (n + 8) / 2], [-6 - n, -3], [12 - n, 6]].filter(([x, y]) => x >= -6 && x <= 8 && y >= -3 && y <= 6).sort((a, b) => a[0] - b[0]);
    const a = pts[0], b = pts[pts.length - 1];
    return line(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), c, w, more);
  }
  const button = (words, onclick) => el('button', { type: 'button', onclick }, words);
  const picks = RULES.map((r, k) => button(r.name, () => { rule = k; draw(); }));
  const guesses = [[true, vi ? 'Dùng được' : 'It works'], [false, vi ? 'Hỏng' : 'It breaks']].map(([g, w]) => [g, button(w, () => { guess[rule] = g; draw(); })]);
  const moves = PLACES.map((p, k) => button((vi ? 'Alice ở ' : 'Alice at ') + show(p), () => { place = k; draw(); }));
  const ask = button(vi ? 'Hỏi bước (2, 1)' : 'Ask the step (2, 1)', () => { asked[rule] = true; draw(); });
  function draw() {
    const r = RULES[rule], alice = PLACES[place], known = guess[rule] !== null, kids = [];
    for (let x = -6; x <= 8; x++) kids.push(line(X(x), Y(-3), X(x), Y(6), '#eae4d4', 1));
    for (let y = -3; y <= 6; y++) kids.push(line(X(-6), Y(y), X(8), Y(y), '#eae4d4', 1));
    kids.push(line(X(0), Y(-3), X(0), Y(6), '#d8d4c8', 6), text(X(0), 20, vi ? 'mành' : 'blind', GREY, 15), beam(1, ORANGE, 3), dot([0, 0], '#b58b45', 6));
    kids.push(text(X(8), Y(4.5) - 12, vi ? 'nan 1' : 'slat 1', ORANGE, 16, 'end'));
    const a = r.go(...OLIVER), b = r.go(...alice), same = slat(a) === slat(b), meet = a[0] === b[0] && a[1] === b[1];
    if (known) {
      [...new Set([slat(a), slat(b)])].forEach(n => kids.push(beam(n, same ? GREEN : GREY, 3, { 'stroke-dasharray': '2 9' })));
      [[OLIVER, a, BLUE], [alice, b, INK]].forEach(([p, q, c]) => kids.push(arrow(X(p[0]), Y(p[1]), X(q[0]), Y(q[1]), c, 2.5)));
      kids.push(dot(a, BLUE, 7), dot(b, INK, meet ? 4 : 7));
    }
    kids.push(dot(OLIVER, BLUE), dot(alice, INK), text(X(1) + 12, Y(1) + 24, 'Oliver', BLUE, 17, 'start'), text(X(alice[0]) + 12, Y(alice[1]) + 24, 'Alice', INK, 17, 'start'));
    svg.replaceChildren(...kids);
    picks.forEach((k, i) => k.setAttribute('aria-pressed', String(i === rule)));
    moves.forEach((k, i) => k.setAttribute('aria-pressed', String(i === place)));
    guesses.forEach(([g, k]) => k.setAttribute('aria-pressed', String(guess[rule] === g)));
    ask.disabled = !known;
    const head = vi ? `${r.name}: (x, y) chuyển tới ${r.sign}. ` : `${r.name}: (x, y) goes to ${r.sign}. `;
    if (!known) {
      say.textContent = head + (vi ? `Oliver đứng ở ${show(OLIVER)}, Alice đứng ở ${show(alice)}. Hai bạn có luôn dừng trên cùng một vệt không? Hãy đoán trước.` : `Oliver stands at ${show(OLIVER)}, Alice at ${show(alice)}. Will they always end on one line? Guess first.`);
      return;
    }
    let s = head + (vi ? `Oliver dừng ở ${show(a)}, nan ${num(slat(a), 0)}. Alice dừng ở ${show(b)}, nan ${num(slat(b), 0)}. ` : `Oliver ends at ${show(a)}, slat ${num(slat(a), 0)}. Alice ends at ${show(b)}, slat ${num(slat(b), 0)}. `);
    if (!same) {
      s += vi ? 'Hai nan khác nhau, nên quy tắc này hỏng. ' : 'Two slats, so this rule breaks. ';
      s += guess[rule] ? (vi ? 'Bạn đã đoán khác.' : 'You had guessed otherwise.') : (vi ? 'Bạn đoán đúng.' : 'Your guess was right.');
    } else if (!asked[rule]) s += vi ? 'Lần này cùng một nan. Đó chưa phải là chứng minh. Hãy dời Alice, hoặc hỏi bước (2, 1).' : 'The same slat this time. This is no proof yet. Move Alice, or ask the step (2, 1).';
    if (asked[rule]) {
      const o = r.go(1, 1), q = r.go(3, 2), d = [q[0] - o[0], q[1] - o[1]], ok = slat(d) === 0;
      s += vi ? ` Bước (2, 1) biến thành ${show(d)}, ` : ` The step (2, 1) becomes ${show(d)}, `;
      s += ok ? (vi ? `tức ${num(d[1], 0)} lần (2, 1). Vậy mọi chỗ trên vệt đều dừng trên cùng một vệt, và quy tắc dùng được. ` : `which is ${num(d[1], 0)} times (2, 1). So all places of the line end on one line, and the rule works. `) + (guess[rule] ? (vi ? 'Bạn đoán đúng.' : 'Your guess was right.') : (vi ? 'Bạn đã đoán khác.' : 'You had guessed otherwise.'))
        : (vi ? 'không phải là bội của (2, 1).' : 'which is no multiple of (2, 1).');
    }
    say.textContent = s.replace(/ {2,}/g, ' ');
  }
  const row = (...k) => el('div', { class: 'row' }, ...k);
  box.append(svg, say, row(...picks), row(...guesses.map(g => g[1])), row(...moves, ask)); draw();
});
