// Two plays: a painted piece of the street that may convict a postman, and a walk through the compartments of the box.
Tales.start('catch-tear', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', RED = '#b3392b';
  let a = 1.5, b = 4.5, second = true;
  const X = v => 80 + 88 * v, show1 = v => num(v, Number.isInteger(v) ? 0 : Number.isInteger(2 * v) ? 1 : 2);
  // the moments between two ends: [from, is it in, to], or nothing
  const honest = () => a < b ? [a < 2 ? a : 3 + (a - 2) / 2, false, b <= 2 ? b : 3 + (b - 2) / 2] : null;
  const quick = () => a >= b || (a >= 2 && b <= 4) ? null : a < 2 ? [a, false, b <= 4 ? Math.min(b, 2) : b - 2] : a < 4 ? [2, true, b - 2] : [a - 2, false, b - 2];
  const svg = el('svg', { viewBox: '0 0 640 270', role: 'img', 'aria-label': vi ? 'Trên: con phố từ 0 đến 6 với quãng được sơn. Dưới: các thời điểm người đưa thư ở trong quãng ấy.' : 'Above, the street from 0 to 6 with the painted piece. Below, the moments at which the postman is in it.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'middle', bold = 400) => el('text', { x, y, 'text-anchor': at, 'font-size': 18, 'font-weight': bold, fill: INK }, s);
  const line = (x1, y1, x2, y2, w = 2, dash = 'none') => el('line', { x1, y1, x2, y2, stroke: INK, 'stroke-width': w, 'stroke-dasharray': dash });
  function draw() {
    const kids = [], m = second ? quick() : honest();
    const axis = (y, last, name, piece, colour) => {
      kids.push(text(8, y + 6, name, 'start'), line(X(0), y, X(last), y));
      for (let n = 0; n <= last; n++) kids.push(line(X(n), y - 6, X(n), y + 6), text(X(n), y + 36, String(n)));
      if (!piece) return;
      const [u, inside, v] = piece;
      kids.push(el('rect', { x: X(u), y: y - 9, width: X(v) - X(u), height: 18, fill: colour, opacity: 0.4 }), line(X(u), y - 20, X(u), y + 20, 3.5, inside ? 'none' : '4 5'), line(X(v), y - 20, X(v), y + 20, 3.5, '4 5'));
    };
    axis(76, 6, vi ? 'phố' : 'street', a < b ? [a, false, b] : null, BLUE);
    axis(190, second ? 4 : 5, vi ? 'giờ' : 'time', m, m && m[1] ? RED : ORANGE);
    if (a < b) kids.push(text(X((a + b) / 2), 44, 'V', 'middle', 700));
    kids.push(text(X(0), 262, vi ? 'mép đứt: không thuộc tập; mép liền: thuộc tập' : 'dashed edge: not in the set, solid edge: in the set', 'start'));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const m = second ? quick() : honest();
    let s = second ? (vi ? 'Người đưa thư thứ hai. ' : 'The second postman. ') : (vi ? 'Người đưa thư thứ nhất. ' : 'The first postman. ');
    if (a >= b) s += vi ? 'Quãng này rỗng. Hãy đặt đầu a nhỏ hơn đầu b.' : 'This piece is empty. Put the end a below the end b.';
    else if (!m) s += vi ? 'Không có thời điểm nào. Tập rỗng mở, nên quãng này không kết tội được ông.' : 'There is no moment. The empty set is open, so this piece does not convict him.';
    else {
      s += vi ? `Các thời điểm: ${show1(m[0])} ${m[1] ? '≤' : '<'} t < ${show1(m[2])}. ` : `The moments: ${show1(m[0])} ${m[1] ? '≤' : '<'} t < ${show1(m[2])}. `;
      if (!m[1]) s += vi ? 'Tập này mở, nên quãng này không kết tội được ông.' : 'This set is open, so this piece does not convict him.';
      else if (b - a === 4) s += vi ? 'Ngay trước 2 giờ ông không ở trong quãng, nên tập này không mở. Ông bị bắt, và không có quãng nào dài hơn!' : 'Just before 2 he is not in the piece, so this set is not open. He is caught, and no longer piece can do it!';
      else s += vi ? `Ngay trước 2 giờ ông không ở trong quãng, nên tập này không mở. Ông bị bắt với quãng dài ${show1(b - a)}. Có quãng nào dài hơn không?` : `Just before 2 he is not in the piece, so this set is not open. He is caught with a piece of length ${show1(b - a)}. Is there a longer one?`;
    }
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const slider = (label, name, value, set) => {
    const out = el('span', {}, show1(value));
    const input = el('input', { type: 'range', name: label, min: 0, max: 6, step: 0.5, value, 'aria-label': name, oninput: e => { const v = Math.round(+e.target.value * 2) / 2; set(v); out.textContent = show1(v); show(); } });
    return el('label', {}, label + ' ', input, ' ', out);
  };
  const who = el('button', { type: 'button', onclick: () => { second = !second; name(); show(); } });
  const name = () => { who.textContent = second ? (vi ? 'Thử người thứ nhất' : 'Try the first postman') : (vi ? 'Trở lại người thứ hai' : 'Back to the second postman'); };
  name();
  box.append(svg, say, el('div', { class: 'row' },
    slider('a', vi ? 'Đầu bên trái của quãng' : 'The left end of the piece', a, v => { a = v; }),
    slider('b', vi ? 'Đầu bên phải của quãng' : 'The right end of the piece', b, v => { b = v; })), el('div', { class: 'row' }, who));
  show();
});

Tales.start('three-stamps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', ORANGE = '#d9730d', GREY = '#777777', SAND = '#f5efe4', L = vi ? 'LMĐ' : 'COK', R = 'abc';
  const OPEN = ['', 'a', 'ab', 'abc'], CLOSED = ['', 'c', 'bc', 'abc'], NONE = vi ? 'không dấu' : 'none';
  const NAMES = [L, L[0] + L[1], L[0] + L[2], L[0], L[1] + L[2], L[1], L[2], NONE];
  let m, found, presses;
  const image = s => [...R].filter(r => [...s].some(p => m[R.indexOf(p)] === r)).join('');
  const back = s => [...R].filter((_, i) => s.includes(m[i])).join('');
  const stamps = () => [OPEN.every(u => OPEN.includes(back(u))), OPEN.every(u => OPEN.includes(image(u))), CLOSED.every(u => CLOSED.includes(image(u)))];
  const word = () => { const s = stamps().map((on, i) => on ? L[i] : '').join(''); return s || NONE; };
  const svg = el('svg', { viewBox: '0 0 640 290', role: 'img', 'aria-label': vi ? 'Bên trái: búp bê của ba phòng đi ngủ ở đâu. Bên phải: chiếc hộp tám ngăn.' : 'On the left, where the dolls of the three rooms sleep. On the right, the box with eight compartments.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 18, fill = INK, bold = 400) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': bold, fill }, s);
  function draw() {
    const kids = [], y = i => 200 - 60 * i;
    for (const x of [14, 176]) {
      kids.push(el('polygon', { points: `${x - 8},50 ${x + 32},22 ${x + 72},50`, fill: SAND, stroke: INK, 'stroke-width': 2 }));
      for (let i = 0; i < 3; i++) kids.push(el('rect', { x, y: y(i) - 30, width: 64, height: 60, fill: '#fff', stroke: INK, 'stroke-width': 2 }), text(x + 32, y(i) + 7, R[i], 20, INK, 700));
    }
    kids.push(text(46, 262, vi ? 'giường mình' : 'own bed', 16), text(208, 262, vi ? 'đêm nay' : 'tonight', 16));
    [...m].forEach((bed, i) => kids.push(Tales.arrow(84, y(i), 170, y(R.indexOf(bed)) + 7 * (i - 1), ORANGE, 3)));
    const now = word();
    NAMES.forEach((name, k) => {
      const x = 274 + 91 * (k % 4), top = 30 + 104 * Math.floor(k / 4), here = name === now;
      kids.push(el('rect', { x, y: top, width: 86, height: 98, fill: found[name] ? SAND : '#fff', stroke: here ? ORANGE : INK, 'stroke-width': here ? 4 : 1.5 }),
        text(x + 43, top + 28, name, name === NONE ? 14 : 18, name === NONE ? GREY : INK, name === NONE ? 400 : 700));
      if (found[name]) kids.push(text(x + 43, top + 70, found[name], 21, ORANGE, 700));
    });
    svg.replaceChildren(...kids);
  }
  function tell() {
    const n = Object.keys(found).length, w = m.join(''), got = word(), set = s => s ? `{${[...s].join(', ')}}` : '∅';
    let s = vi ? `Ánh xạ ${w}: ${got === NONE ? 'không được dấu nào' : 'được ' + got}. ` : `The map ${w}: ${got === NONE ? 'no stamp' : 'stamps ' + got}. `;
    const u = OPEN.find(v => !OPEN.includes(back(v)));
    if (u) s += vi ? `Không liên tục, vì đến ${set(u)} là các búp bê của ${set(back(u))}, tập này không mở. ` : `It is not continuous, for the dolls that come to ${set(u)} are those of ${set(back(u))}, and this set is not open. `;
    s += vi ? `Số ngăn đã lấp: ${n}. Số lần bấm: ${presses}. ` : `Compartments filled: ${n}. Presses: ${presses}. `;
    if (n === 7) s += presses === 6 ? (vi ? 'Đúng sáu lần, không thể ít hơn! Ngăn cuối cùng thì ngôi nhà này không lấp được.' : 'Six presses, and fewer cannot do it! The last compartment no map of this house can fill.')
      : (vi ? 'Đủ bảy ngăn. Làm lại từ đầu, có bớt được lần bấm nào không?' : 'All seven are filled. Begin again: can you do it with fewer presses?');
    say.textContent = s;
  }
  const show = () => { const w = word(); found[w] = found[w] || m.join(''); draw(); tell(); };
  const again = () => { m = [...R]; found = {}; presses = 0; show(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  box.append(svg, say, el('div', { class: 'row' },
    ...[...R].map((r, i) => button(vi ? `Búp bê ${r} lên` : `Doll of ${r} up`, vi ? `Cho búp bê của phòng ${r} lên một phòng, từ gác mái thì xuống bếp` : `Send the doll of room ${r} one room up, or from the attic to the kitchen`, () => { m[i] = R[(R.indexOf(m[i]) + 1) % 3]; presses++; show(); })),
    button(vi ? 'Làm lại' : 'Begin again', vi ? 'Trở về lúc đầu, búp bê nào nằm giường nấy' : 'Go back to the start with each doll in her own bed', again)));
  again();
});
