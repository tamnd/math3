// Two baskets: one apple after the other goes from basket to basket. The two numbers change, and the sum stays.
Tales.start('two-baskets', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#cf4a3c', GOLD = '#f2c230', DARK = '#8a6238', CREAM = '#fffaf0';
  const TASKS = [[27, 8], [37, 9], [28, 34], [56, 27]];
  const GUESS = vi ? ['nhiều hơn', 'ít hơn', 'vẫn bằng lúc đầu'] : ['more', 'fewer', 'just as many'];
  let task = 0, moved = 0, guess = -1, shown = false, seen = [];      // moved: how many apples have come into the round basket; less than 0: into the tall one
  const now = () => [TASKS[task][0] + moved, TASKS[task][1] - moved];
  const svg = el('svg', { viewBox: '0 0 640 322', role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), list = el('p', {});

  // n apples as tens, each ten in two rows of five; the last `late` of them have the colour of the other basket
  function apples(x0, n, late, own, other) {
    return Array.from({ length: n }, (_, i) => {
      const ten = Math.floor(i / 10), j = i % 10, x = x0 + 97 * (ten % 3) + 17 * (j % 5), y = 138 + 56 * Math.floor(ten / 3) + 20 * Math.floor(j / 5);
      return el('circle', { cx: x, cy: y, r: 7.6, fill: i >= n - late ? other : own, stroke: DARK, 'stroke-width': 1.6 });
    });
  }
  function basket(x, tall, n) {
    const mid = x + 150, line = { stroke: DARK, 'stroke-width': 4, 'stroke-linejoin': 'round' };
    return el('g', {},
      el('path', { d: tall ? `M${mid - 60} 80 C${mid - 60} -12 ${mid + 60} -12 ${mid + 60} 80` : `M${mid - 120} 80 C${mid - 110} -14 ${mid + 110} -14 ${mid + 120} 80`, fill: 'none', stroke: DARK, 'stroke-width': 8 }),
      el('path', { d: tall ? `M${x} 80 H${x + 300} V314 H${x} Z` : `M${x} 80 H${x + 300} V262 Q${x + 292} 314 ${x + 236} 314 H${x + 64} Q${x + 8} 314 ${x} 262 Z`, fill: '#ead0a0', ...line }),
      el('rect', { x: mid - 46, y: 42, width: 92, height: 64, rx: 9, fill: CREAM, stroke: DARK, 'stroke-width': 3 }),
      el('text', { x: mid, y: 91, 'text-anchor': 'middle', 'font-size': 48, 'font-weight': 700, fill: INK }, String(n)));
  }
  function draw() {
    const [a, b] = now();
    svg.replaceChildren(el('rect', { width: 640, height: 322, rx: 14, fill: '#dce8c4' }), basket(10, false, a), basket(330, true, b),
      ...apples(29, a, Math.max(0, moved), RED, GOLD), ...apples(349, b, Math.max(0, -moved), GOLD, RED));
    svg.setAttribute('aria-label', vi ? `Giỏ tròn có ${a} quả táo, giỏ cao có ${b} quả táo.` : `There are ${a} apples in the round basket and ${b} in the tall one.`);
  }
  function tell() {
    const [a, b] = now(), full = a % 10 === 0 || b % 10 === 0;
    if (guess < 0) say.textContent = vi ? `Giỏ tròn có ${a} quả, giỏ cao có ${b} quả. Nếu một quả chuyển sang giỏ kia thì cả hai giỏ sẽ có nhiều hơn, ít hơn, hay vẫn bằng lúc đầu? Em đoán đi.`
      : `There are ${a} apples in the round basket and ${b} in the tall one. If one apple moves over, are there more, fewer, or just as many in both together? Press your guess.`;
    else if (shown) say.textContent = vi ? `${a} với ${b} là ${a + b}. Em đã đoán: ${GUESS[guess]}. Em nhìn các cặp số ở dưới xem. Số nào đổi, số nào không đổi?`
      : `${a} and ${b} is ${a + b}. Your guess was: ${GUESS[guess]}. Look at the pairs below. Which numbers change, and which one does not?`;
    else if (a === 0 || b === 0) say.textContent = vi ? 'Bây giờ tất cả táo nằm trong một giỏ. Em đọc số trên giỏ ấy, rồi bấm “Xem”.'
      : 'Now all the apples are in one basket. Read the number on it, and then press “Look”.';
    else if (full) say.textContent = vi ? `Bây giờ là ${a} với ${b}. Một trong hai giỏ đã tròn chục. Em nói to xem cả hai giỏ có bao nhiêu quả, rồi bấm “Xem”.`
      : `Now it is ${a} and ${b}. One basket has only full tens. Say aloud how many there are together. Then press “Look”.`;
    else say.textContent = vi ? `Bây giờ là ${a} với ${b}. Em chuyển táo đến khi đọc ra được ngay cả hai giỏ có bao nhiêu quả.`
      : `Now it is ${a} and ${b}. Move apples until you can say at once how many there are together.`;
    list.textContent = seen.map(([p, q]) => `${p} + ${q}`).join(shown ? ' = ' : ', ') + (shown ? ` = ${a + b}` : '');
  }
  const button = (text, label, f) => el('button', { type: 'button', 'aria-label': label, onclick: f }, text);
  function move(d) {
    if (now()[d > 0 ? 1 : 0] === 0) return;
    moved += d; shown = false;
    const pair = now();
    seen = [...seen.filter(p => p[0] !== pair[0]), pair].slice(-6);
    show();
  }
  const left = button(vi ? '← Một quả sang trái' : '← One to the left', vi ? 'Chuyển một quả từ giỏ cao sang giỏ tròn' : 'Move one apple from the tall basket to the round one', () => move(1));
  const right = button(vi ? 'Một quả sang phải →' : 'One to the right →', vi ? 'Chuyển một quả từ giỏ tròn sang giỏ cao' : 'Move one apple from the round basket to the tall one', () => move(-1));
  const look = button(vi ? 'Xem' : 'Look', vi ? 'Xem cả hai giỏ có bao nhiêu quả' : 'See how many there are together', () => { shown = true; show(); });
  const next = button(vi ? 'Hai giỏ khác' : 'Two other baskets', vi ? 'Lấy hai giỏ với số táo khác' : 'Take two baskets with other numbers', () => { task = (task + 1) % TASKS.length; begin(); });
  const picks = GUESS.map((g, i) => button(g, (vi ? 'Em đoán: ' : 'I guess: ') + g, () => { guess = i; show(); }));
  function show() {
    const [a, b] = now();
    picks.forEach((p, i) => { p.disabled = guess >= 0; p.setAttribute('aria-pressed', String(guess === i)); });
    left.disabled = guess < 0 || b === 0; right.disabled = guess < 0 || a === 0; look.disabled = guess < 0 || seen.length < 2 || shown;
    draw(); tell();
  }
  function begin() { moved = 0; guess = -1; shown = false; seen = [now()]; show(); }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, left, right), el('div', { class: 'row' }, look, next), list);
  begin();
});
