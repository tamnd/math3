// How many pipes: the reader opens the pipes of an endless sum and decides when the answer is right to one hundredth.
Tales.start('enough-pipes', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREY = '#8a8a8a', ORANGE = '#d9730d', BLUE = '#2a6fbb';
  const NEAR = 0.01, MOST = 40, TAPS = { 1: [Math.exp, 0, 1], 3: [Math.cos, 0, 2], 4: [Math.sin, 1, 2] };
  let tap = 3, minute = 5, open = 1, stopped = false;
  const pipe = i => {
    const k = TAPS[tap][1] + i * TAPS[tap][2];
    let v = 1;
    for (let j = 1; j <= k; j++) v *= minute / j;
    return { k, v: tap !== 1 && Math.floor(k / 2) % 2 ? -v : v };
  };
  const level = n => { let s = 0; for (let i = 0; i < n; i++) s += pipe(i).v; return s; };
  const far = n => Math.abs(level(n) - TAPS[tap][0](minute));
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Mỗi cột là phần của một ống. Cột đi xuống là nước bị lấy đi.' : 'Each bar is what one pipe brings. A bar that goes down is water that is taken away.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at, fill = INK, size = 16) => el('text', { x, y, 'text-anchor': at, 'font-size': size, fill }, s);
  function draw() {
    const seen = Array.from({ length: open }, (_, i) => pipe(i)), top = Math.max(1, ...seen.map(p => p.v)), low = Math.min(0, ...seen.map(p => p.v));
    const X0 = 80, X1 = 625, y = v => 300 - (v - low) / (top - low) * 260, step = (X1 - X0) / Math.max(12, open);
    const kids = [text(X0 - 8, y(top) + 5, num(top, top < 10 ? 1 : 0), 'end', GREY, 14), text(X0 - 8, y(0) + 5, '0', 'end', GREY, 14)];
    if (low < 0) kids.push(text(X0 - 8, y(low) + 5, num(low, low > -10 ? 1 : 0), 'end', GREY, 14));
    seen.forEach((p, i) => {
      const a = y(Math.max(p.v, 0)), b = y(Math.min(p.v, 0));
      kids.push(el('rect', { x: X0 + i * step + step * 0.15, y: a, width: step * 0.7, height: Math.max(1.5, b - a), fill: p.v > 0 ? BLUE : ORANGE }));
      if (open <= 20 || i % 5 === 0) kids.push(text(X0 + (i + 0.5) * step, 325, String(p.k), 'middle', GREY, 14));
    });
    kids.push(el('line', { x1: X0, x2: X1, y1: y(0), y2: y(0), stroke: INK, 'stroke-width': 1.5 }), text(X1, 345, vi ? 'số thứ tự của ống' : 'number of the pipe', 'end', GREY, 14));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const last = pipe(open - 1), at = num(level(open), 4), v = num(last.v, 4);
    const unit = tap === 1 ? (vi ? 'lít' : 'litres') : (vi ? 'mét' : 'metres');
    let s = vi ? `Đã mở đến ống số ${last.k}. Ống này mang vào ${v} ${unit}. Cộng lại: ${at}. ` : `Open up to pipe ${last.k}. This pipe brings ${v} ${unit}. Together: ${at}. `;
    if (stopped) {
      const d = far(open), off = num(d, d < 1 ? 4 : 1);
      if (d >= NEAR) s += vi ? `Còn lệch ${off} ${unit}. Chưa đạt, hãy mở tiếp.` : `It is still ${off} ${unit} off. Not right yet, go on.`;
      else if (open > 1 && far(open - 1) < NEAR) s += vi ? `Chỉ lệch ${off} ${unit}, đạt rồi. Nhưng dừng sớm hơn cũng được.` : `It is only ${off} ${unit} off, and that is right. But you could have stopped earlier.`;
      else s += vi ? `Chỉ lệch ${off} ${unit}, và bớt một ống thì chưa đạt. Không dừng sớm hơn được.` : `It is only ${off} ${unit} off, and with one pipe less it was not right. Nobody can stop earlier.`;
    }
    say.textContent = s;
  }
  const button = (label, f) => el('button', { type: 'button', onclick: () => { f(); show(); } }, label);
  const choice = (label, get, set) => { const b = button(label, () => { set(); open = 1; stopped = false; }); b.on = get; return b; };
  const taps = [[1, vi ? 'Vòi 1' : 'Tap 1'], [3, vi ? 'Bể 3' : 'Tank 3'], [4, vi ? 'Bể 4' : 'Tank 4']].map(([n, s]) => choice(s, () => tap === n, () => { tap = n; }));
  const minutes = [1, 2, 5, 10].map(m => choice((vi ? 'Phút ' : 'Minute ') + m, () => minute === m, () => { minute = m; }));
  function show() {
    for (const b of [...taps, ...minutes]) b.setAttribute('aria-pressed', b.on());
    draw(); tell();
  }
  box.append(svg, say, el('div', { class: 'row' }, ...taps), el('div', { class: 'row' }, ...minutes), el('div', { class: 'row' },
    button(vi ? 'Mở thêm một ống' : 'Open one more pipe', () => { open = Math.min(MOST, open + 1); stopped = false; }),
    button(vi ? 'Khóa ống cuối' : 'Close the last pipe', () => { open = Math.max(1, open - 1); stopped = false; }),
    button(vi ? 'Dừng ở đây' : 'Stop here', () => { stopped = true; })));
  show();
});
