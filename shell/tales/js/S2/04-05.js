// Magnus waits: lay the new rods into the trays, tie ten, and give Magnus what has a band. At the end no hand holds a rod and nothing waits on an edge.
Tales.start('magnus-waits', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', DARK = '#8a6238', CREAM = '#fffaf0', GOLD = '#f2c230', GREEN = '#b5c266', STEM = '#56691f', RED = '#cf4a3c', BLUE = '#2f66b0';
  const SUMS = [[34, 25], [58, 24], [263, 154], [452, 48]], parts = n => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
  // the three trays: where they begin, how wide they are, and the size of a groove
  const X = [20, 226, 432], WIDE = 194, TOP = 128, TRAY = ['#5b92d4', '#e07264', '#e5cf9c'], SLOT = ['#3e6ba3', '#aa463c', '#ad8a5c'], GROOVE = [56, 30, 14];
  let sum = 1, s, past, word, shown;
  const fresh = () => { s = { lie: parts(SUMS[sum][0]), hand: parts(SUMS[sum][1]), edge: [0, 0] }; past = []; word = ''; shown = false; };
  const svg = el('svg', { viewBox: '0 0 646 606', role: 'img' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), digits = el('p', { class: 'say', 'aria-live': 'polite' });

  // one thing with its foot at (x, y): kind 0 is a big bundle, 1 a bundle, 2 a loose rod
  function thing(kind, x, y, turn = 0) {
    const g = el('g', { transform: `translate(${x} ${y}) rotate(${turn})` }), line = { stroke: STEM, 'stroke-width': 1.6, fill: GREEN };
    if (kind === 2) g.append(el('rect', { x: -4, y: -56, width: 8, height: 56, rx: 4, ...line }));
    if (kind === 1) {
      for (const [a, b] of [[-5, -50], [5, -50], [0, -56]]) g.append(el('circle', { cx: a, cy: b, r: 5, ...line, fill: '#eef0c4' }));
      for (let i = 0; i < 4; i++) g.append(el('rect', { x: -12 + 6 * i, y: -46, width: 6, height: 46, ...line }));
      g.append(el('rect', { x: -14, y: -28, width: 28, height: 9, rx: 2, fill: RED, stroke: '#8e2f25', 'stroke-width': 1.5 }));
    }
    if (kind === 0) {
      // ten bundles, each with its own ends and its own red band
      for (let i = 0; i < 10; i++) {
        const a = -26 + 5.2 * i;
        g.append(el('rect', { x: a + .3, y: -44, width: 4.6, height: 44, ...line, 'stroke-width': .9 }));
        for (const [b, c] of [[1.5, -45], [3.7, -45], [2.6, -48]]) g.append(el('circle', { cx: a + b, cy: c, r: 1.3, fill: '#eef0c4', stroke: STEM, 'stroke-width': .6 }));
        g.append(el('rect', { x: a, y: -40, width: 5.2, height: 6, rx: 1, fill: RED, stroke: '#8e2f25', 'stroke-width': .7 }));
      }
      g.append(el('rect', { x: -28, y: -28, width: 56, height: 13, rx: 2, fill: BLUE, stroke: '#1d4378', 'stroke-width': 1.5 }));
    }
    return g;
  }
  // while nothing waits for him, he sits on his chair with folded arms
  function magnus(x, sits) {
    const g = el('g', { transform: `translate(${x} ${sits ? 130 : 108})` }), arm = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    if (sits) g.append(el('path', { d: 'M-34 0 V-66 H34 V0', fill: '#dfc08f', stroke: DARK, 'stroke-width': 6, 'stroke-linejoin': 'round' }));
    g.append(el('path', { d: 'M-25 0 V-62 Q-25 -70 -16 -70 H16 Q25 -70 25 -62 V0 Z', fill: '#b94e1d' }), el('circle', { cy: -84, r: 15, fill: '#efcaa6' }),
      el('path', { d: 'M-16 -86 Q-16 -102 0 -102 Q16 -102 16 -86 Q0 -96 -16 -86 Z', fill: '#d9b051' }), el('path', { d: 'M-12 -74 Q-6 -84 0 -79 Q6 -84 12 -74 Q5 -76 0 -74 Q-5 -76 -12 -74 Z', fill: '#d9b051', stroke: '#a27d2b' }),
      el('circle', { cx: -5, cy: -87, r: 1.8, fill: INK }), el('circle', { cx: 5, cy: -87, r: 1.8, fill: INK }), el('rect', { x: -26, y: -20, width: 52, height: 10, fill: BLUE }), el('rect', { x: -7, y: -22, width: 14, height: 14, fill: GOLD, stroke: INK }));
    if (sits) for (const d of ['M-22 -60 L-27 -34 L10 -40', 'M22 -60 L27 -32 L-10 -42']) g.append(el('path', { d, ...arm, stroke: CREAM, 'stroke-width': 14 }), el('path', { d, ...arm, stroke: '#b94e1d', 'stroke-width': 11 }));
    if (sits) g.append(el('circle', { cx: -12, cy: -42, r: 6, fill: '#efcaa6' }));
    return g;
  }
  function draw() {
    const wait = s.edge[0] ? 0 : s.edge[1] ? 1 : -1;
    const kids = [el('rect', { width: 646, height: 606, rx: 10, fill: '#dfeecb' }), magnus(wait < 0 ? 323 : X[wait] + 40, wait < 0), el('rect', { x: 8, y: TOP - 20, width: 630, height: 288, rx: 10, fill: '#c69a68', stroke: DARK, 'stroke-width': 3 })];
    X.forEach((x, t) => {
      kids.push(el('rect', { x, y: TOP - 8, width: WIDE, height: 264, rx: 9, fill: TRAY[t], stroke: SLOT[t], 'stroke-width': 3 }), el('rect', { x: x + 5, y: TOP - 3, width: WIDE - 10, height: 32, rx: 6, fill: '#fff', opacity: .35 }));
      for (let i = 0; i < 9; i++) {
        const a = x + WIDE * (i % 3 + .5) / 3, b = TOP + 104 + 70 * Math.floor(i / 3);
        kids.push(el('rect', { x: a - GROOVE[t] / 2, y: b - 62, width: GROOVE[t], height: 66, rx: 6, fill: SLOT[t], opacity: .65 }));
        if (i < s.lie[t]) kids.push(thing(t, a, b));
      }
      if (t < 2 && s.edge[t]) kids.push(t ? thing(1, x + WIDE / 2 - 28, TOP + 14, 90) : thing(0, x + WIDE / 2, TOP + 32));
    });
    kids.push(el('rect', { x: 20, y: 412, width: 606, height: 178, rx: 10, fill: CREAM, stroke: DARK, 'stroke-width': 3 }));
    // the things that still wait on the cloth: two rows of at most five in each part
    s.hand.forEach((n, t) => { for (let i = 0; i < n; i++) kids.push(thing(t, [64, 262, 474][t] + [68, 36, 26][t] * (i % 5), 488 + 84 * Math.floor(i / 5))); });
    svg.replaceChildren(...kids);
    svg.setAttribute('aria-label', vi ? `Khay xanh dương: ${s.lie[0]} bó to. Khay đỏ: ${s.lie[1]} bó. Khay gỗ: ${s.lie[2]} que lẻ. Trên tấm vải: ${s.hand[0]} bó to, ${s.hand[1]} bó, ${s.hand[2]} que lẻ. Trên mép khay: ${s.edge[0] + s.edge[1]} bó.`
      : `Blue tray: ${s.lie[0]}. Red tray: ${s.lie[1]}. Plain tray: ${s.lie[2]}. On the cloth: big bundles ${s.hand[0]}, bundles ${s.hand[1]}, loose rods ${s.hand[2]}. Waiting on an edge: ${s.edge[0] + s.edge[1]}.`);
  }
  const ended = () => !s.hand.some(n => n) && !s.edge.some(n => n);
  const copy = () => ({ lie: [...s.lie], hand: [...s.hand], edge: [...s.edge] });
  function turn(f) { const before = copy(); if (f()) past.push(before); show(); }

  const lay = t => turn(() => {
    if (!s.hand[t]) { word = vi ? 'Trên tấm vải không còn thứ ấy nữa.' : 'There is none of these left on the cloth.'; return false; }
    if (s.lie[t] > 8) { word = vi ? 'Khay ấy hết rãnh rồi. Làm thế nào bây giờ?' : 'No groove is left in that tray. What now?'; return false; }
    s.lie[t]++; s.hand[t]--;
    word = vi ? ['Một bó to đã nằm trong khay xanh dương.', 'Một bó đã nằm trong khay đỏ.', 'Một que đã nằm trong khay gỗ.'][t] : ['A big bundle lies in the blue tray.', 'A bundle lies in the red tray.', 'A rod lies in the plain tray.'][t];
    return true;
  });
  // ten things of one kind, from the edge, from the cloth and from the tray, become one thing on the edge of the next tray
  const tie = t => turn(() => {
    const edge = t === 1 ? s.edge[1] : 0;
    if (s.lie[t] + s.hand[t] + edge < 10) { word = vi ? (t === 2 ? 'Chưa đủ mười que lẻ. Chín que thì nằm.' : 'Chưa đủ mười bó. Chín bó thì nằm.') : (t === 2 ? 'There are not ten loose rods. Nine may lie.' : 'There are not ten bundles. Nine may lie.'); return false; }
    const hand = Math.min(s.hand[t], 10 - edge);
    s.lie[t] -= 10 - edge - hand; s.hand[t] -= hand; if (t === 1) s.edge[1] = 0;
    s.edge[t - 1]++;
    word = vi ? (t === 2 ? 'Em đã buộc mười que bằng dây đỏ. Bó mới chờ trên mép khay đỏ.' : 'Em đã buộc mười bó bằng dây xanh dương. Bó to chờ trên mép khay xanh dương.') : (t === 2 ? 'Ten rods are in a red band. The new bundle waits on the edge of the red tray.' : 'Ten bundles are in a blue band. The big bundle waits on the edge of the blue tray.');
    return true;
  });
  const give = () => turn(() => {
    const t = s.edge[0] ? 0 : 1;
    if (!s.edge[t]) { word = vi ? 'Magnus vẫn ngồi chờ. Trên mép khay chưa có bó nào cho ông.' : 'Magnus stays on his chair. No edge has a bundle for him.'; return false; }
    if (s.lie[t] > 8) { word = vi ? 'Magnus nhấc bó que lên, nhìn quanh rồi lại đặt xuống mép khay. Hết rãnh rồi. Em đếm cả bó ấy nữa xem.' : 'Magnus lifts the bundle, looks round and puts it back on the edge. No groove is left. Count this bundle too.'; return false; }
    s.edge[t] = 0; s.lie[t]++;
    word = vi ? 'Magnus đặt bó que vào rãnh.' : 'Magnus lays it in a groove.';
    return true;
  });
  const button = (text, f) => el('button', { type: 'button', onclick: f }, text);
  const picks = SUMS.map(([a, b], i) => button(`${a} + ${b}`, () => { sum = i; fresh(); show(); }));
  const lays = [button(vi ? 'Đặt một que' : 'Lay a rod', () => lay(2)), button(vi ? 'Đặt một bó' : 'Lay a bundle', () => lay(1)), button(vi ? 'Đặt một bó to' : 'Lay a big bundle', () => lay(0))];
  const ties = [button(vi ? 'Buộc mười que' : 'Tie ten rods', () => tie(2)), button(vi ? 'Buộc mười bó' : 'Tie ten bundles', () => tie(1)), button(vi ? 'Nhờ Magnus' : 'Ask Magnus', give)];
  const back = button(vi ? 'Lùi một bước' : 'One step back', () => { s = past.pop() || s; word = ''; show(); }), again = button(vi ? 'Làm lại từ đầu' : 'From the start', () => { fresh(); show(); });
  const read = button(vi ? 'Xem chữ số' : 'Show the digits', () => { shown = true; show(); });
  function show() {
    const end = ended(), [a, b] = SUMS[sum];
    if (!end) shown = false;
    picks.forEach((p, i) => p.setAttribute('aria-pressed', String(i === sum)));
    lays[2].hidden = a < 100;
    back.disabled = !past.length; read.hidden = !end;
    say.textContent = end ? (vi ? 'Tấm vải trống, mép khay cũng trống. Em đọc các khay từ trái sang phải. Số mấy? Đọc xong hãy bấm “Xem chữ số”.' : 'The cloth is empty, and no edge has a bundle. Read the trays from left to right. Which number is it? Then press “Show the digits”.')
      : word || (vi ? `Trên bàn có ${a} que, trên tấm vải có ${b} que. Theo em, Magnus có phải đứng dậy không? Em đoán đi rồi hãy đặt que vào khay.` : `${a} rods lie on the table and ${b} on the cloth. Will Magnus have to get up? Guess first. Then lay the rods into the trays.`);
    digits.textContent = shown ? `${a} + ${b} = ${a + b}` : '';
    draw();
  }
  fresh();
  box.append(el('div', { class: 'row' }, ...picks), svg, say, el('div', { class: 'row' }, ...lays), el('div', { class: 'row' }, ...ties), el('div', { class: 'row' }, back, again, read), digits);
  show();
});
