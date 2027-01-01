// Two plays: five slips in a ring that lose their minus signs, and a machine with eight coins.
Tales.start('five-slips', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', ORANGE = '#d9730d', BLUE = '#2a6fbb', GREY = '#8a8a8a';
  const STARTS = [[2, -3, 4, -1, 1], [1, 1, -5, 3, 1], [-2, 4, -3, 5, -1], [3, -4, 1, -2, 4]];
  let at = 0, ring = [...STARTS[0]], moves = 0, before = [], seen = false, hidden = true;
  const minus = v => String(v).replace('-', '−');
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Năm tấm vé xếp thành vòng tròn, mỗi tấm một số nguyên.' : 'Five slips of paper in a ring, each with a whole number.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  // the sum of the squares of the differences of the two neighbours of each slip
  const unrest = () => ring.reduce((s, _, i) => s + (ring[(i + 1) % 5] - ring[(i + 4) % 5]) ** 2, 0);
  function turn(i) {
    const y = ring[i];
    if (y >= 0) return;
    ring[i] = -y; ring[(i + 1) % 5] += y; ring[(i + 4) % 5] += y;
    moves++; show();
  }
  const slips = ring.map((_, i) => el('button', { type: 'button', onclick: () => turn(i) }));
  function draw() {
    const kids = [el('circle', { cx: 320, cy: 172, r: 112, fill: 'none', stroke: GREY, 'stroke-width': 2 })];
    ring.forEach((v, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 5, x = 320 + 112 * Math.cos(a), y = 172 + 112 * Math.sin(a);
      const g = el('g', { onclick: () => turn(i), style: v < 0 ? 'cursor:pointer' : '' },
        el('rect', { x: x - 38, y: y - 26, width: 76, height: 52, rx: 6, fill: '#fff', stroke: v < 0 ? ORANGE : GREY, 'stroke-width': v < 0 ? 4 : 2 }),
        el('text', { x, y: y + 9, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: v < 0 ? RED : INK }, minus(v)));
      kids.push(g);
    });
    kids.push(el('text', { x: 320, y: 168, 'text-anchor': 'middle', 'font-size': 20, fill: INK }, vi ? 'số nước đi' : 'moves'), el('text', { x: 320, y: 200, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: BLUE }, moves));
    svg.replaceChildren(...kids);
    slips.forEach((b, i) => {
      b.textContent = `${i + 1}: ${minus(ring[i])}`;
      b.disabled = ring[i] >= 0;
      b.setAttribute('aria-label', vi ? `Mảnh ${i + 1}, số ${minus(ring[i])}. Bấm để bỏ dấu trừ.` : `Slip ${i + 1}, number ${minus(ring[i])}. Press to take its minus sign away.`);
    });
  }
  function tell() {
    const bad = ring.filter(v => v < 0).length, sum = ring.reduce((a, b) => a + b), list = ring.map(minus).join('; ');
    let s = vi ? `Vòng số: ${list}. Số nước đi: ${moves}. Số dấu trừ: ${bad}. Tổng: ${sum}. ` : `The ring: ${list}. Moves: ${moves}. Minus signs: ${bad}. Sum: ${sum}. `;
    if (!hidden) s += vi ? `Con số ẩn: ${unrest()}. ` : `The hidden number: ${unrest()}. `;
    if (!bad) {
      if (!seen) { before.push(moves); seen = true; }
      s += vi ? `Hết ván. Các ván với vòng này mất: ${before.join('; ')} nước. Hãy chơi lại theo thứ tự khác.` : `The game is over. Your games with this ring took ${before.join(', ')} moves. Play it again in another order.`;
    } else s += vi ? 'Hãy chọn một tấm vé có dấu trừ.' : 'Choose a slip with a minus sign.';
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const again = () => { ring = [...STARTS[at]]; moves = 0; seen = false; show(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const peek = button(vi ? 'Hiện con số ẩn' : 'Show the hidden number', vi ? 'Hiện hoặc giấu con số giảm sau mỗi nước đi' : 'Show or hide the number that falls at each move', () => { hidden = !hidden; peek.textContent = hidden ? (vi ? 'Hiện con số ẩn' : 'Show the hidden number') : (vi ? 'Giấu con số ấy' : 'Hide the number'); show(); });
  box.append(svg, say, el('div', { class: 'row' }, ...slips), el('div', { class: 'row' },
    button(vi ? 'Chơi lại vòng này' : 'This ring again', vi ? 'Quay về lúc đầu của vòng này' : 'Go back to the start of this ring', again),
    button(vi ? 'Vòng khác' : 'Another ring', vi ? 'Lấy vòng số tiếp theo' : 'Take the next ring', () => { at = (at + 1) % STARTS.length; before = []; again(); }), peek));
  show();
});

Tales.start('eight-coins', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', NAME = vi ? { G: 'V', S: 'B' } : { G: 'G', S: 'S' };
  const FILL = { G: '#e8b64c', S: '#cfd3d6' }, RIM = { G: '#8f6a17', S: '#8a8a8a' };
  let row = [...'GSGGSSSG'], finger = 7, pulls = 0, seen = [row.join('')], back = false;
  const svg = el('svg', { viewBox: '0 0 640 170', role: 'img', 'aria-label': vi ? 'Tám đồng xu nằm thành hàng, một ngón tay chỉ vào một đồng.' : 'Eight coins in a row, and a finger that points at one of them.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const blocks = () => row.reduce((n, c, i) => n + (i === 0 || c !== row[i - 1]), 0);
  // the first and the last place of the block under the finger
  function block() {
    let a = finger - 1, b = a;
    while (a > 0 && row[a - 1] === row[a]) a--;
    while (b < 7 && row[b + 1] === row[b]) b++;
    return [a, b];
  }
  function draw() {
    const kids = [], [a, b] = block(), X = i => 72 + i * 71;
    kids.push(el('rect', { x: X(a) - 33, y: 70, width: (b - a) * 71 + 66, height: 66, rx: 33, fill: '#f6efe2', stroke: '#d9730d', 'stroke-width': 4 }));
    row.forEach((c, i) => kids.push(
      el('circle', { cx: X(i), cy: 103, r: 27, fill: FILL[c], stroke: RIM[c], 'stroke-width': 2.5 }),
      el('text', { x: X(i), y: 111, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 700, fill: INK }, NAME[c]),
      el('text', { x: X(i), y: 160, 'text-anchor': 'middle', 'font-size': 18, fill: INK }, i + 1)));
    const f = X(finger - 1);
    kids.push(el('polygon', { points: `${f - 14},30 ${f + 14},30 ${f},62`, fill: BLUE }));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const n = blocks(), word = row.map(c => NAME[c]).join('');
    let s = vi ? `Hàng xu ${word}. Ngón tay ở vị trí ${finger}. Số khối: ${n}. Số lần kéo: ${pulls}. ` : `Row ${word}. Finger at place ${finger}. Blocks: ${n}. Pulls: ${pulls}. `;
    if (n === 2) s += vi ? 'Máy mở.' : 'The machine is open.';
    else if (back) s += vi ? 'Hàng này đã gặp rồi, nên từ đây cứ đi vòng mãi. Máy không bao giờ mở.' : 'This row was there before, so it goes round for ever. The machine never opens.';
    else s += vi ? 'Máy còn đóng.' : 'The machine is shut.';
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const fresh = () => { pulls = 0; back = false; seen = [row.join('')]; show(); };
  function pull() {
    const [a, b] = block();
    row = [...row.slice(a, b + 1), ...row.slice(0, a), ...row.slice(b + 1)];
    pulls++; back = back || seen.includes(row.join('')); seen.push(row.join(''));
    show();
  }
  function shuffle() {
    for (let i = 7; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [row[i], row[j]] = [row[j], row[i]]; }
    fresh();
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const put = d => () => { finger = Math.min(8, Math.max(1, finger + d)); fresh(); };
  const swaps = [0, 1, 2, 3, 4, 5, 6].map(i => button(`${i + 1}⇄${i + 2}`, vi ? `Đổi chỗ hai đồng ở vị trí ${i + 1} và ${i + 2}` : `Exchange the coins at the places ${i + 1} and ${i + 2}`, () => { [row[i], row[i + 1]] = [row[i + 1], row[i]]; fresh(); }));
  box.append(svg, say, el('div', { class: 'row' },
    button(vi ? 'Kéo' : 'Pull', vi ? 'Kéo một lần' : 'Pull once', pull),
    button('◀', vi ? 'Ngón tay sang trái một vị trí' : 'Finger one place to the left', put(-1)),
    button('▶', vi ? 'Ngón tay sang phải một vị trí' : 'Finger one place to the right', put(1)),
    button(vi ? 'Hàng xu khác' : 'Another row', vi ? 'Xáo tám đồng xu' : 'Mix the eight coins', shuffle)),
  el('p', {}, vi ? 'Muốn tự xếp hàng xu, hãy đổi chỗ hai đồng sát nhau:' : 'To lay a row of your own, exchange two neighbours:'),
  el('div', { class: 'row' }, ...swaps));
  show();
});
