Tales.start('tower-path', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', C = ['', '#d8d0bd', '#c4553b', '#e0b13a', '#5a7fb0', '#6f9a58'];
  let n = 3, pegs, held = null, path;
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), size = el('div', { class: 'row' }), row = el('div', { class: 'row' });
  const pic = el('svg', { viewBox: '0 0 440 190', width: '100%', style: 'max-width:520px', 'aria-hidden': 'true' });
  const top = p => pegs[p][pegs[p].length - 1], name = p => t(`peg ${p + 1}`, `cọc ${p + 1}`);
  const min = () => 2 ** n - 1;
  function begin(k) {
    n = k; held = null; path = []; pegs = [Array.from({ length: n }, (_, i) => n - i), [], []]; draw();
    say.textContent = t(`${n} discs. All of them should go to peg 3. Tap a peg to lift its top disc, and then the peg where it should go.`, `Có ${n} đĩa. Tất cả phải sang cọc 3. Chạm vào một cọc để nhấc đĩa trên cùng, rồi chạm vào cọc bạn muốn đặt xuống.`);
  }
  function tap(p) {
    if (held === null) {
      if (!pegs[p].length) { say.textContent = t('There is no disc on this peg.', 'Cọc này không có đĩa nào.'); return; }
      held = p; draw(); say.textContent = t('And where should it go?', 'Đặt nó sang đâu?'); return;
    }
    const from = held, d = top(from); held = null;
    if (p === from) { draw(); say.textContent = t('Down again. This was not a move.', 'Lại đặt xuống. Thế không tính là một lần chuyển.'); return; }
    if (pegs[p].length && top(p) < d) { draw(); say.textContent = t('No, there is a smaller disc on that peg.', 'Không được, trên cọc ấy có đĩa nhỏ hơn.'); return; }
    pegs[p].push(pegs[from].pop()); path.push(d); draw();
    if (pegs[2].length === n) return finish();
    say.textContent = path.length === 1 ? t('1 move, 1 stone.', '1 lần chuyển, 1 viên đá.') : t(`${path.length} moves, ${path.length} stones.`, `${path.length} lần chuyển, ${path.length} viên đá.`);
  }
  function finish() {
    const k = path.length, same = path.join() === [...path].reverse().join();
    say.textContent = k === min() ? t(`Done with ${k} stones, and nobody can do it with fewer. The path is the same from both ends. With one disc more it would be ${2 * k + 1}: this path, one new stone, this path again. Count a doorstep too, and it is ${k + 1} now and ${2 * k + 2} then.`, `Xong, với ${k} viên đá, và không ai làm ít hơn được. Lối đi đọc hai chiều giống nhau. Thêm một đĩa thì sẽ là ${2 * k + 1}: lối đi này, một viên mới, rồi lại lối đi này. Đếm cả bậc cửa thì bây giờ là ${k + 1}, khi ấy là ${2 * k + 2}.`)
      : t(`Done with ${k} stones. It can be done with ${min()}. ${same ? 'Even so, your path is the same from both ends.' : 'And read your path from the other end: it is not the same.'} Try again, and ask first where the small tower must stand when the largest disc moves.`, `Xong, với ${k} viên đá. Có thể làm chỉ với ${min()} viên. ${same ? 'Dù vậy lối đi của bạn đọc hai chiều vẫn giống nhau.' : 'Và thử đọc lối đi từ đầu kia xem: không giống.'} Làm lại nhé, và trước hết hãy hỏi: lúc đĩa lớn nhất chuyển đi thì cái tháp nhỏ phải đứng ở đâu?`);
  }
  function draw() {
    const done = pegs[2].length === n;
    pic.replaceChildren(el('rect', { x: 20, y: 116, width: 400, height: 10, rx: 3, fill: '#8a6436' }));
    pegs.forEach((p, i) => {
      const x = 90 + i * 130; pic.append(el('path', { d: `M${x} 116 V30`, stroke: '#8a6436', 'stroke-width': 7, 'stroke-linecap': 'round' }));
      p.forEach((d, j) => { const up = held === i && j === p.length - 1; pic.append(el('rect', { x: x - 10 - d * 9, y: up ? 6 : 101 - j * 15, width: 20 + d * 18, height: 15, rx: 5, fill: C[d], stroke: INK, 'stroke-width': 1.4 })); });
    });
    const u = Math.min(26, 420 / Math.max(path.length, 1));
    path.forEach((d, i) => pic.append(el('rect', { x: 10 + i * u + .8, y: 146, width: Math.max(u - 1.6, 1), height: 28, rx: Math.min(5, u / 4), fill: C[d], stroke: INK, 'stroke-width': u > 8 ? 1.3 : .5 })));
    size.replaceChildren(...[2, 3, 4, 5].map(k => el('button', { type: 'button', 'aria-pressed': String(k === n), onclick: () => begin(k) }, t(`${k} discs`, `${k} đĩa`))));
    row.replaceChildren(...(done ? [] : [0, 1, 2].map(p => el('button', { type: 'button', 'aria-pressed': String(held === p), onclick: () => tap(p) }, name(p)))), ...(path.length ? [el('button', { type: 'button', onclick: () => begin(n) }, t('from the start', 'từ đầu'))] : []));
  }
  box.append(size, pic, row, say);
  begin(3);
});
