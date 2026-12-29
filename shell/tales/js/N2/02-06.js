Tales.start('dry-feet', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', S = 38, W = 11, H = 7;
  // north is up. M is the mule at the hay, G is the gate, and # is water
  const MAPS = [
    '...........  ......#....  ......#....  .G....#....  ......#..M.  ......#....  ......#....',
    '..#........  ..#........  ..##.......  .G.##......  ....##...M.  .....###...  .......#...',
    '...#.......  ...#...#...  ...#...#...  .G.#...#.M.  ...#...#...  ...#...#...  .......#...'];
  let job = 0, done = false, map, at, seen, steps;
  const svg = el('svg', { viewBox: '0 0 418 266', role: 'img', 'aria-label': t('A meadow in squares in the fog. Only the squares near the mule can be seen', 'Đồng cỏ chia ô trong sương. Chỉ thấy những ô gần con la') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const cell = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? null : map[j][i];
  const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function look() { for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) if (cell(at[0] + i, at[1] + j)) seen.add(`${at[0] + i} ${at[1] + j}`); }
  // all squares that the mule can reach with dry feet, and the water that lies around them
  function reach() {
    const todo = [at], dry = new Set([at.join(' ')]), shore = new Set();
    for (const [i, j] of todo) {
      for (const [a, b] of NEXT) {
        const c = cell(i + a, j + b), k = `${i + a} ${j + b}`;
        if (c === '#') shore.add(k);
        else if (c && !dry.has(k)) { dry.add(k); todo.push([i + a, j + b]); }
      }
    }
    return { dry, shore };
  }
  const go = (a, b) => () => {
    const c = cell(at[0] + a, at[1] + b);
    if (!c) say.textContent = t('There is the fence.', 'Đến hàng rào rồi.');
    else if (c === '#') { seen.add(`${at[0] + a} ${at[1] + b}`); say.textContent = t('Water. The mule does not go in.', 'Nước. Con la không bước vào.'); }
    else {
      at = [at[0] + a, at[1] + b]; steps += 1; look();
      if (c === 'G') win(t('The mule is at the gate with dry feet. It is one meadow. Steps: ', 'Con la đã đến cổng, chân khô nguyên. Đây là một đồng cỏ. Số bước: ') + steps + '.');
      else say.textContent = t('Steps: ', 'Số bước: ') + steps + '.';
    }
    draw();
  };
  const MOVES = [button(t('West', 'Tây'), go(-1, 0)), button(t('North', 'Bắc'), go(0, -1)), button(t('South', 'Nam'), go(0, 1)), button(t('East', 'Đông'), go(1, 0))];
  const none = button(t('There is no way', 'Không có đường'), () => {
    const { dry, shore } = reach(), known = [...shore].every(k => seen.has(k));
    if (dry.has(map.flatMap((r, j) => [...r].map((c, i) => c === 'G' ? `${i} ${j}` : '')).find(Boolean))) say.textContent = t('Are you sure about all of the water? Somewhere it stops.', 'Bạn có chắc về toàn bộ dòng nước không? Nó dừng ở đâu đó.');
    else if (!known) say.textContent = t('Perhaps. But there is a piece of the bank that you have not seen. Oliver said it too early as well.', 'Có thể. Nhưng còn một quãng bờ bạn chưa nhìn thấy. Oliver cũng đã nói quá sớm như thế.');
    else win(t('Right. You have seen the whole bank, from fence to fence. These are two meadows.', 'Đúng rồi. Bạn đã xem hết cả bờ nước, từ rào này đến rào kia. Đây là hai đồng cỏ.'));
    draw();
  });
  const next = button(t('Next meadow', 'Đồng cỏ tiếp theo'), () => { job += 1; begin(); });
  function win(s) { done = true; say.textContent = s + (job === 2 ? t(' That was the last meadow.', ' Đó là đồng cỏ cuối cùng.') : ''); }
  function draw() {
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 266, fill: '#e4e9ea' }));
    map.forEach((row, j) => [...row].forEach((c, i) => {
      if (done || seen.has(`${i} ${j}`)) svg.append(el('rect', { x: S * i + 1, y: S * j + 1, width: S - 2, height: S - 2, rx: 5, fill: c === '#' ? '#5b8fb0' : '#b9d1a3' }));
      if (c === 'G') svg.append(el('path', { d: `M${S * i + 7} ${S * j + 32}V8M${S * i + 31} ${S * j + 32}V8`.replaceAll('V8', `V${S * j + 8}`) + `M${S * i + 7} ${S * j + 14}H${S * i + 31}M${S * i + 7} ${S * j + 23}H${S * i + 31}`, stroke: RED, 'stroke-width': 3.5, fill: 'none' }));
    }));
    const x = S * at[0], y = S * at[1];
    svg.append(el('g', { transform: `translate(${x} ${y})`, fill: INK }, el('path', { d: 'M7 17Q15 13 24 16L28 7L30 1L32 7L36 14L33 17L29 16L27 22V33H24V24H12V33H9V22Q5 24 4 29Q3 21 7 17Z' })));
    for (const b of [...MOVES, none]) b.style.display = done ? 'none' : '';
    next.style.display = done && job < 2 ? '' : 'none';
  }
  function begin() {
    map = MAPS[job].split(/ +/); done = false; seen = new Set(); steps = 0;
    map.forEach((row, j) => { if (row.includes('M')) at = [row.indexOf('M'), j]; });
    look();
    say.textContent = [t('Meadow 1 of 3. The gate is in the west. The rest is fog.', 'Đồng cỏ 1 trên 3. Cổng ở phía tây. Còn lại là sương.'), t('Meadow 2 of 3. The water has found a new way.', 'Đồng cỏ 2 trên 3. Nước đã tìm được lối khác.'), t('Meadow 3 of 3. This time it comes from two sides.', 'Đồng cỏ 3 trên 3. Lần này nước đến từ hai phía.')][job];
    draw();
  }
  box.append(svg, say, el('div', { class: 'row' }, ...MOVES), el('div', { class: 'row' }, none, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
