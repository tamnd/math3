Tales.start('right-drawer', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', HUE = ['#c2410c', '#1d4ed8', '#e5b31c'];
  const SLIPS = [
    [1, 0, 6, 'Five apples, all alike, for two children. A child may go without.', 'Năm quả táo giống hệt nhau, chia cho hai đứa trẻ. Có thể có đứa không được quả nào.'],
    [1, 1, 6, 'Two stamps, both alike, for four letters. No letter gets two.', 'Hai con tem giống hệt nhau, dán lên bốn lá thư. Không lá nào được dán hai con.'],
    [1, 2, 4, 'Five apples, all alike, for two children. Each child wants at least one.', 'Năm quả táo giống hệt nhau, chia cho hai đứa trẻ. Đứa nào cũng đòi ít nhất một quả.'],
    [0, 0, 81, 'Four guests each order one of three soups. The guests are handed out to the soups, and a soup may have as many as it likes.', 'Bốn người khách, mỗi người gọi một trong ba món xúp. Ta chia khách cho xúp, món nào bao nhiêu khách cũng được.'],
    [0, 1, 60, 'Three different hats for five hooks in a row. A hook holds only one hat.', 'Ba chiếc mũ khác nhau, treo lên năm cái móc xếp thành hàng. Mỗi móc chỉ treo được một mũ.'],
    [2, 1, 1, 'Four different cats and four baskets that all look alike. No basket gets two cats.', 'Bốn con mèo khác nhau và bốn cái giỏ trông y hệt nhau. Không giỏ nào có hai con.'],
    [3, 1, 1, 'Three buns, all alike, and four bags, all alike. No bag gets two buns.', 'Ba chiếc bánh giống hệt nhau và bốn cái túi giống hệt nhau. Không túi nào có hai chiếc.'],
    [0, 2, 14, 'Four different letters for two people. Nobody goes home without a letter.', 'Bốn lá thư khác nhau cho hai người. Không ai ra về tay không.'],
    [2, 2, 7, 'Four different cups go into two boxes that look alike. No box stays empty.', 'Bốn cái tách khác nhau, xếp vào hai cái hộp trông y hệt nhau. Không hộp nào để trống.'],
    [2, 0, 16, 'Five different books for two shelves that look alike. A shelf may stay empty.', 'Năm cuốn sách khác nhau, xếp lên hai cái kệ trông y hệt nhau. Có thể có kệ để trống.'],
    [3, 0, 7, 'Six coins, all alike, for three plates, all alike. A plate may stay empty.', 'Sáu đồng xu giống hệt nhau, đặt lên ba cái đĩa giống hệt nhau. Có thể có đĩa để trống.'],
    [3, 2, 3, 'Six buns, all alike, for two bags, both alike. No bag stays empty.', 'Sáu chiếc bánh giống hệt nhau, cho vào hai cái túi giống hệt nhau. Không túi nào để trống.'],
  ];
  const RULE = vi ? ['sao cũng được', 'không ai được hai', 'không ai về không'] : ['as it comes', 'nobody gets two', 'nobody gets nothing'];
  const KIND = vi ? ['vật khác nhau, chỗ khác nhau', 'vật giống nhau, chỗ khác nhau', 'vật khác nhau, chỗ giống nhau', 'vật giống nhau, chỗ giống nhau'] : ['things different, places different', 'things alike, places different', 'things different, places alike', 'things alike, places alike'];
  const EMPTY = new Set([2, 6, 8, 9, 11]), LOAD = [[2, 0, 1], [1, 0, 1], [1, 2, 1]];
  let n, full;
  const svg = el('svg', { viewBox: '0 0 418 330', role: 'group', 'aria-label': vi ? 'Cái tủ có mười hai ngăn kéo' : 'The cabinet with twelve drawers' });
  const goal = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const press = (g, f) => { g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
  const tray = (x, y, w, fill) => el('path', { d: `M${x - w / 2} ${y - 9} L${x - w / 2 + 4} ${y + 10} H${x + w / 2 - 4} L${x + w / 2} ${y - 9}`, fill, stroke: INK, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  svg.append(el('rect', { width: 418, height: 330, fill: '#fffdf6' }), el('rect', { x: 133, y: 42, width: 282, height: 278, rx: 6, fill: '#a87c4f', stroke: '#6d4f30', 'stroke-width': 3 }));
  LOAD.forEach((m, c) => m.forEach((k, i) => {
    const x = 185 + 92 * c + 29 * (i - 1);
    for (let j = 0; j < k; j++) svg.append(el('circle', { cx: x + (j - (k - 1) / 2) * 8.6, cy: 24, r: 3.8, fill: INK }));
    svg.append(tray(x, 22, 24, 'none'));
  }));
  KIND.forEach((_, r) => {
    const y = 79 + 68 * r;
    for (let i = 0; i < 3; i++) svg.append(el('circle', { cx: 13 + 15 * i, cy: y, r: 6, fill: r % 2 ? '#8c8794' : HUE[i], stroke: INK, 'stroke-width': 1.6 }), tray(74 + 22 * i, y, 18, r > 1 ? '#f7edd4' : HUE[i]));
    svg.append(el('path', { d: `M52 ${y} h10 m-4 -4 l4 4 l-4 4`, fill: 'none', stroke: INK, 'stroke-width': 2 }));
  });
  const cells = Array.from({ length: 12 }, (_, i) => {
    const r = Math.floor(i / 3), c = i % 3, x = 139 + 92 * c, y = 48 + 68 * r;
    const face = el('rect', { x, y, width: 86, height: 62, rx: 3, stroke: '#6d4f30', 'stroke-width': 2 }), num = el('text', { x: x + 43, y: y + 40, 'text-anchor': 'middle', 'font-size': 34, fill: INK });
    const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer' }, face, num, el('circle', { cx: x + 43, cy: y + 54, r: 3.6, fill: '#c89a2b', stroke: INK }));
    press(g, () => tap(i)); svg.append(g);
    return { g, face, num, name: `${KIND[r]}, ${RULE[c]}` };
  });
  function draw() {
    cells.forEach(({ g, face, num, name }, i) => {
      const s = full.get(i);
      face.setAttribute('fill', s !== undefined ? '#fff6dc' : EMPTY.has(i) ? '#b08655' : '#e9d3a8');
      num.textContent = s === undefined ? '' : s;
      g.setAttribute('aria-label', s === undefined ? name : `${name}: ${s}`);
    });
    goal.textContent = n < 12 ? `${n + 1}/12. ${SLIPS[n][vi ? 4 : 3]}` : vi ? 'Hàng người trên cầu thang đã về hết.' : 'The queue has gone home.';
  }
  function tap(i) {
    if (n > 11) return;
    const [r, c, m] = SLIPS[n], a = Math.floor(i / 3), b = i % 3;
    if (a % 2 !== r % 2) { say.textContent = vi ? `Hỏi lại câu thứ nhất: các vật được chia ra giống nhau hay khác nhau? Ngăn này dành cho ${a % 2 ? 'vật giống nhau' : 'vật khác nhau'}.` : `Ask the first question again: are the things alike that are handed out? This drawer is for things that are ${a % 2 ? 'alike' : 'different'}.`; return; }
    if ((a > 1) !== (r > 1)) { say.textContent = vi ? `Hỏi lại câu thứ hai: những chỗ nhận có phân biệt được không? Ngăn này dành cho ${a > 1 ? 'chỗ giống nhau' : 'chỗ khác nhau'}.` : `Ask the second question again: can one tell those apart who get something? This drawer is for places that are ${a > 1 ? 'alike' : 'different'}.`; return; }
    if (b !== c) { say.textContent = vi ? `Hỏi lại câu thứ ba. Ở cột này thì ${RULE[b]}.` : `Ask the third question again. In this column the rule is: ${RULE[b]}.`; return; }
    full.set(i, m); n++; draw();
    say.textContent = n === 12 ? (vi ? 'Đã nhận! Mười hai tờ giấy vào mười hai ngăn kéo. Không ngăn nào được hai tờ, và cũng không ngăn nào về không.' : 'Received! Twelve slips in twelve drawers. No drawer got two, and no drawer got nothing.')
      : EMPTY.has(i) ? (vi ? `Đã nhận! Ngăn này chưa có quy tắc. Fendrisk đã thử hết và được ${m}.` : `Received! There is no rule in this drawer yet. Fendrisk has tried it all out, and he got ${m}.`)
        : m === 1 ? (vi ? 'Đã nhận! Chỉ có một cách, vì không ai biết cái nào là cái thứ nhất.' : 'Received! There is only one way, because nobody can say which one is the first.')
          : (vi ? `Đã nhận! Có ${m} cách.` : `Received! There are ${m} ways.`);
  }
  const reset = () => { n = 0; full = new Map(); draw(); say.textContent = vi ? 'Tờ giấy này vào ngăn nào? Bên trái là vật và chỗ nhận, giống nhau hay khác nhau. Bên trên là quy tắc.' : 'Which drawer is it for? At the left you see the things and the places, alike or different. At the top is the rule.'; };
  box.append(goal, svg, say, el('div', { class: 'row' }, el('button', { type: 'button', onclick: reset }, vi ? 'Làm lại từ đầu' : 'Start again')));
  reset();
});
