// Two plays: three ways to lay spaghetti on a lid, and a trade with thirty-six kites.
Tales.start('straw-ways', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#8a8a8a', TINT = ['#2a6fbb', '#d9730d', '#3f7d4f'];
  const NAME = vi ? ['Mép', 'Thước', 'Đậu lăng'] : ['Edge', 'Ruler', 'Lentil'];
  const R = 130, CX = 160, CY = 155;
  let guess = -1, way = 0, last = [], count = [0, 0, 0], total = [0, 0, 0];
  const rnd = Math.random;
  // the distance of the middle of the piece from the centre, in radii
  function distance(w) {
    if (w === 0) return Math.abs(Math.cos(Math.PI * (rnd() - rnd())));
    if (w === 1) return rnd();
    for (;;) { const d = Math.hypot(2 * rnd() - 1, 2 * rnd() - 1); if (d < 1) return d; }
  }
  const svg = el('svg', { viewBox: '0 0 640 310', role: 'img', 'aria-label': vi ? 'Bên trái: cái nắp với những sợi mì vừa đặt. Bên phải: độ dài trung bình của mỗi cách.' : 'On the left the lid with the last pieces of spaghetti. On the right the mean length for each way.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'start', fill = INK, bold) => el('text', { x, y, 'text-anchor': at, 'font-size': 18, 'font-weight': bold ? 700 : 400, fill }, s);
  function throwing(k) {
    last = [];
    for (let i = 0; i < k; i++) {
      const d = distance(way), h = Math.sqrt(1 - d * d), turn = 2 * Math.PI * rnd();
      last.push([d, h, turn]);
      count[way]++; total[way] += 20 * h;
    }
    show();
  }
  function draw() {
    const kids = [el('circle', { cx: CX, cy: CY, r: R, fill: '#e6eaec', stroke: GREY, 'stroke-width': 3 })];
    for (const [d, h, a] of last) {
      const at = v => [CX + R * (d * Math.cos(a) - v * Math.sin(a)), CY + R * (d * Math.sin(a) + v * Math.cos(a))];
      const [x1, y1] = at(-h), [x2, y2] = at(h), [x, y] = at(0);
      kids.push(el('line', { x1, y1, x2, y2, stroke: TINT[way], 'stroke-width': last.length > 1 ? 2.5 : 5, opacity: 0.8 }), el('circle', { cx: x, cy: y, r: 4, fill: INK }));
    }
    kids.push(el('circle', { cx: CX, cy: CY, r: 3, fill: GREY }), text(340, 34, vi ? 'Độ dài trung bình (cm)' : 'Mean length (cm)', 'start', INK, true));
    NAME.forEach((n, i) => {
      const y = 62 + 78 * i, m = count[i] ? total[i] / count[i] : 0;
      kids.push(
        text(340, y + 16, `${n}, ${vi ? 'số lần' : 'pieces'}: ${count[i]}`),
        el('rect', { x: 340, y: y + 26, width: 220, height: 24, fill: '#f3f1ea' }),
        el('rect', { x: 340, y: y + 26, width: 11 * m, height: 24, fill: TINT[i], opacity: 0.85 }),
        text(570, y + 45, count[i] ? num(m, 1) : '?'));
    });
    svg.replaceChildren(...kids);
  }
  function tell() {
    if (guess < 0) { say.textContent = vi ? 'Bạn đoán trước đã: cách nào cho dây cung dài nhất, tính trung bình?' : 'First your guess: which way gives the longest chords on the average?'; return; }
    let s = vi ? `Bạn đoán: ${NAME[guess]}. Đang đặt theo cách: ${NAME[way]}. ` : `Your guess: ${NAME[guess]}. The way now: ${NAME[way]}. `;
    const m = total.map((v, i) => v / count[i]), order = [0, 1, 2].filter(i => count[i]).sort((a, b) => m[b] - m[a]).map(i => `${NAME[i]} ${num(m[i], 1)}`).join(vi ? '; ' : ', ');
    if (last.length === 1) s += vi ? `Dây cung vừa rồi dài ${num(20 * last[0][1], 1)} cm. ` : `The last chord is ${num(20 * last[0][1], 1)} cm long. `;
    const least = Math.min(...count);
    if (!Math.max(...count)) s += vi ? 'Bây giờ chọn một cách rồi đặt mì. Bán kính của nắp là 10 cm.' : 'Now choose a way and lay the spaghetti. The radius of the lid is 10 cm.';
    else if (!least) s += vi ? `Trung bình đến giờ: ${order}. Hãy thử cả ba cách.` : `The means so far: ${order}. Try all three ways.`;
    else {
      s += vi ? `Từ dài đến ngắn: ${order}. ` : `From long to short: ${order}. `;
      s += least < 200 ? (vi ? 'Đặt thêm nữa thì thứ tự còn giữ nguyên không?' : 'Does the order stay if you lay more?') : (vi ? 'Bạn có tính được ba số trung bình ấy trên giấy không?' : 'Can you compute the three means on paper?');
    }
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const guesses = NAME.map((n, i) => button(n, vi ? `Đoán: ${n}` : `Guess: ${n}`, () => { guess = i; show(); }));
  const ways = NAME.map((n, i) => button(n, vi ? `Đặt mì theo cách: ${n}` : `Lay the spaghetti in the way: ${n}`, () => { way = i; last = []; show(); }));
  const go = [1, 20, 200].map(k => button(vi ? `Đặt ${k}` : `Lay ${k}`, vi ? `Đặt mì ${k} lần` : `Lay the spaghetti ${k} times`, () => throwing(k)));
  const first = el('div', { class: 'row' }, ...guesses), then = el('div', {},
    el('div', { class: 'row' }, el('span', {}, vi ? 'Cách đặt:' : 'The way:'), ...ways),
    el('div', { class: 'row' }, ...go, button(vi ? 'Làm lại' : 'Again', vi ? 'Xóa hết và đoán lại' : 'Clear all and guess again', () => { guess = -1; last = []; count = [0, 0, 0]; total = [0, 0, 0]; show(); })));
  function show() {
    first.style.display = guess < 0 ? '' : 'none';
    then.style.display = guess < 0 ? 'none' : '';
    ways.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === way)); b.style.fontWeight = i === way ? '700' : '400'; });
    draw(); tell();
  }
  box.append(svg, say, first, then);
  show();
});

Tales.start('kite-trade', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d';
  const COL = vi ? ['trái', 'giữa', 'phải'] : ['left', 'middle', 'right'], ROW = vi ? ['cao', 'thấp'] : ['high', 'low'];
  let low = [2, 4, 6], swaps = 0;
  const found = new Set();
  const svg = el('svg', { viewBox: '0 0 640 310', role: 'img', 'aria-label': vi ? 'Sáu ô thẻ: cao và thấp, ở bên trái, ở giữa và bên phải' : 'Six fields with cards: high and low, on the left, in the middle and on the right' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at) => el('text', { x, y, 'text-anchor': at, 'font-size': 19, 'font-weight': 700, fill: INK }, s);
  function draw() {
    const kids = [];
    COL.forEach((c, j) => {
      const X = 82 + 184 * j;
      kids.push(text(X + 86, 24, c, 'middle'));
      [12 - low[j], low[j]].forEach((n, i) => {
        const Y = 36 + 136 * i;
        kids.push(el('rect', { x: X, y: Y, width: 172, height: 126, rx: 6, fill: '#f6f2e8', stroke: INK, 'stroke-width': 1.5 }));
        for (let k = 0; k < n; k++) kids.push(el('rect', { x: X + 12 + 25 * (k % 6), y: Y + 12 + 38 * Math.floor(k / 6), width: 20, height: 31, rx: 3, fill: i ? ORANGE : BLUE, stroke: INK, opacity: 0.85 }));
        kids.push(text(X + 162, Y + 116, String(n), 'end'));
      });
    });
    ROW.forEach((r, i) => kids.push(text(70, 105 + 136 * i, r, 'end')));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const c = low[0] - low[2], free = low.every(v => v === 4), sign = c < 0 ? '−' : '';
    let s = vi ? `Lần đổi: ${swaps}. Thẻ thấp: ${low.join('; ')}. Hiệp phương sai: ${c ? `${sign}${Math.abs(c)}/36` : '0'}. ` : `Swaps: ${swaps}. Low cards: ${low.join(', ')}. Covariance: ${c ? `${sign}${Math.abs(c)}/36` : '0'}. `;
    s += free ? (vi ? 'Độc lập. ' : 'Independent. ') : (vi ? 'Không độc lập. ' : 'Not independent. ');
    if (!c && !free) { found.add(low.join()); s += vi ? 'Đúng là một bảng ta tìm! ' : 'That is a table of the kind we look for! '; }
    if (found.size) s += vi ? `Bạn đã tìm được: ${found.size}. Còn bảng nào khác không?` : `Found so far: ${found.size}. Is there another one?`;
    say.textContent = s;
  }
  const moves = [[0, 1], [1, 0], [1, 2], [2, 1]].map(([a, b]) => {
    const f = el('button', { type: 'button', 'aria-label': vi ? `Một con diều thấp từ cột ${COL[a]} sang cột ${COL[b]}, một con diều cao đi ngược lại` : `One low kite from the ${COL[a]} column to the ${COL[b]} column, one high kite back`, onclick: () => { low[a]--; low[b]++; swaps++; show(); } }, `${COL[a]} → ${COL[b]}`);
    return { a, b, f };
  });
  function show() {
    for (const { a, b, f } of moves) f.disabled = !(low[a] > 0 && low[b] < 12);
    draw(); tell();
  }
  box.append(svg, say,
    el('p', {}, vi ? 'Một con diều thấp đi theo mũi tên, và một con diều cao đi ngược lại:' : 'One low kite goes with the arrow, and one high kite goes back:'),
    el('div', { class: 'row' }, ...moves.map(m => m.f), el('button', { type: 'button', onclick: () => { low = [2, 4, 6]; swaps = 0; found.clear(); show(); } }, vi ? 'Làm lại' : 'Again')));
  show();
});
