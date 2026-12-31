// The four boards of the painter: hit the first two numbers with two amounts, lift the cloth, find the board with the mistake.
Tales.start('painted-boards', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', PLACES = [1, 2, 3, 4, 5];
  const BOARD = { A: [5, 7, 17, 31, 65], B: [4, 2, 10, 14, 34], C: [3, 3, 9, 15, 35], D: [1, 3, 5, 11, 21] };
  // the amounts are counted in thirds, so that every sum is exact
  let name = 'B', b = 3, c = 0, lifted = false;
  const third = k => (k < 0 ? '−' : '') + (Math.abs(k) >= 3 || k === 0 ? Math.floor(Math.abs(k) / 3) : '') + ['', '⅓', '⅔'][Math.abs(k) % 3];
  const two = n => b * 2 ** n, one = n => c * (-1) ** n, sum = n => two(n) + one(n), fits = n => sum(n) === 3 * BOARD[name][n - 1];
  const svg = el('svg', { viewBox: '0 0 640 290', role: 'img', 'aria-label': vi ? 'Năm chỗ của dãy trộn, và tấm bảng nằm bên dưới. Ba chỗ cuối của bảng bị vải che.' : 'Five places of the mixture, and below them the board. A cloth hides the last three places of the board.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'middle', size = 20, weight = 400, fill = INK) => el('text', { x, y, 'text-anchor': at, 'font-size': size, 'font-weight': weight, fill }, s);
  function draw() {
    const kids = [text(120, 28, vi ? 'chỗ thứ' : 'place', 'end', 18)];
    const lines = [['b · 2ⁿ', two, '#f3ede1'], ['c · (−1)ⁿ', one, '#f3ede1'], [vi ? 'tổng' : 'sum', sum, '#a9c6e4'], [(vi ? 'bảng ' : 'board ') + name, n => 3 * BOARD[name][n - 1], '#f0b98a']];
    PLACES.forEach((n, i) => kids.push(text(184 + 98 * i, 28, n, 'middle', 18)));
    lines.forEach(([label, value, fill], r) => {
      const y = 42 + 56 * r + (r === 3 ? 14 : 0);
      kids.push(text(120, y + 29, label, 'end', 18, r > 1 ? 700 : 400));
      PLACES.forEach((n, i) => {
        const x = 140 + 98 * i, hidden = r === 3 && n > 2 && !lifted;
        const ring = r === 3 && !hidden ? (fits(n) ? '#2f7d4f' : '#c2410c') : INK;
        kids.push(el('rect', { x, y, width: 88, height: 44, rx: 6, fill: hidden ? '#8a8a8a' : fill, stroke: ring, 'stroke-width': ring === INK ? 1.5 : 4, 'stroke-dasharray': ring === '#c2410c' ? '7 4' : 'none' }),
          text(x + 44, y + 29, hidden ? '?' : third(value(n)), 'middle', 21, r > 1 ? 700 : 400, hidden ? '#fff' : INK));
      });
    });
    svg.replaceChildren(...kids);
  }
  function gap(n) {
    const d = sum(n) - 3 * BOARD[name][n - 1], size = third(Math.abs(d));
    if (!d) return vi ? `Chỗ thứ ${n} đã khớp. ` : `Place ${n} fits. `;
    return vi ? `Ở chỗ thứ ${n}, tổng ${d > 0 ? 'thừa' : 'thiếu'} ${size}. ` : `At place ${n} the sum is ${size} too ${d > 0 ? 'large' : 'small'}. `;
  }
  function tell(extra = '') {
    let s = vi ? `Bảng ${name}. b = ${third(b)}; c = ${third(c)}. ` : `Board ${name}. b = ${third(b)}, c = ${third(c)}. `;
    if (!lifted) {
      s += gap(1) + gap(2);
      if (fits(1) && fits(2)) s += vi ? 'Hãy đoán xem ba chỗ bị che có khớp không, rồi nhấc tấm vải.' : 'Guess whether the three hidden places fit too, and then lift the cloth.';
    } else {
      const wrong = PLACES.filter(n => !fits(n));
      if (!wrong.length) s += vi ? 'Cả ba chỗ bị che đều khớp. Bảng này theo đúng quy tắc.' : 'All three hidden places fit too. This board keeps the rule.';
      else s += wrong.map(n => vi ? `Ở chỗ thứ ${n}, dãy trộn là ${third(sum(n))}, còn trên bảng là ${BOARD[name][n - 1]}. ` : `At place ${n} the mixture has ${third(sum(n))}, and the board has ${BOARD[name][n - 1]}. `).join('') + (vi ? 'Bảng này không theo đúng quy tắc.' : 'This board does not keep the rule.');
    }
    say.textContent = s + extra;
  }
  const show = extra => { draw(); tell(extra); };
  const slider = (label, title, value, set) => {
    const out = el('span', {}, third(value));
    const input = el('input', { type: 'range', name: label, min: -9, max: 9, step: 1, value, 'aria-label': title, 'aria-valuetext': third(value), oninput: e => { set(+e.target.value); lifted = false; out.textContent = third(+e.target.value); e.target.setAttribute('aria-valuetext', out.textContent); show(); } });
    return el('label', {}, label + ' ', input, ' ', out);
  };
  const boards = Object.keys(BOARD).map(k => el('button', { type: 'button', 'aria-pressed': k === name, onclick: () => { name = k; lifted = false; boards.forEach(x => x.setAttribute('aria-pressed', x.textContent.endsWith(k))); show(); } }, (vi ? 'Bảng ' : 'Board ') + k));
  const lift = el('button', { type: 'button', onclick: () => { lifted = fits(1) && fits(2); show(lifted ? '' : vi ? ' Tấm vải còn ghim chặt, đợi đến khi hai chỗ đầu khớp.' : ' The cloth is pinned down until the first two places fit.'); } }, vi ? 'Nhấc tấm vải' : 'Lift the cloth');
  box.append(svg, say, el('div', { class: 'row' }, ...boards),
    el('div', { class: 'row' }, slider('b', vi ? 'Số phần b của các lũy thừa của 2' : 'The amount b of the powers of 2', b, v => { b = v; }), slider('c', vi ? 'Số phần c của các lũy thừa của −1' : 'The amount c of the powers of −1', c, v => { c = v; })),
    el('div', { class: 'row' }, lift));
  show();
});
