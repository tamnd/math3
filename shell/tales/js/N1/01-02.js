Tales.start('stop-finder', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', W = 420, H = 330, INK = '#3b3a36', BLUE = '#1d4ed8', GREEN = '#4d7c5a', RED = '#c2410c';
  const PAIRS = [[40, 100, 100], [60, 90, 70], [30, 120, 130]];   // from, to, and the price of the second job
  let pair = 0, job = 0, seen = new Set(), done = [false, false, false];
  const from = () => PAIRS[pair][0], to = () => PAIRS[pair][1], gap = () => to() - from(), dear = () => PAIRS[pair][2];
  const price = s => Math.abs(s - from()) + Math.abs(to() - s);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Sợi dây với hai cái cọc và chỗ dừng, bên dưới là giá của những chỗ đã thử' : 'The rope with two posts and the stop, and below it the prices of the stops that you have tried' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slide = el('input', { type: 'range', min: 0, max: 150, step: 1, value: 20, 'aria-label': vi ? 'Chỗ dừng' : 'The stop', style: 'width:100%;min-height:44px' });
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const names = () => vi ? [`Rẻ hơn ${gap()} mét`, `Đúng ${dear()} mét`, `Đúng ${gap()} mét`] : [`Less than ${gap()} metres`, `Exactly ${dear()} metres`, `Exactly ${gap()} metres`];
  const jobs = [0, 1, 2].map(i => button('', () => pick(i)));
  const hits = () => job === 0 ? price(+slide.value) < gap() : price(+slide.value) === (job === 1 ? dear() : gap());
  function pick(i) {
    job = i; why.style.display = 'none'; draw();
    say.textContent = vi ? `Đi từ cọc ${from()} đến cọc ${to()}, dừng một lần ở đâu tùy bạn. Cả quãng phải ${['ngắn hơn', 'dài đúng', 'dài đúng'][i]} ${i === 1 ? dear() : gap()} mét. Có bao nhiêu chỗ dừng như thế?`
      : `Go from the post at ${from()} to the post at ${to()}, with one stop anywhere. The whole way must be ${['shorter than', 'exactly', 'exactly'][i]} ${i === 1 ? dear() : gap()} metres. How many such stops are there?`;
  }
  function finish(t) { done[job] = true; draw(); say.textContent = t + (done.every(Boolean) ? (vi ? ' Xong cả ba việc.' : ' All three jobs are done.') : ''); }
  function answer(k) {
    why.style.display = 'none';
    if (job === 0) {
      if (k > 0) say.textContent = vi ? 'Thế thì bạn đặt chỗ dừng vào một chỗ như vậy đi, bà Fenoth xóa bảng ngay.' : 'Then move the stop to such a place, and Fenoth wipes the slate.';
      else { why.style.display = ''; say.textContent = vi ? 'Bà Fenoth hỏi: "Vì sao?"' : 'Fenoth asks: "Why not?"'; }
      return;
    }
    if (k === 0) { say.textContent = vi ? 'Có đấy. Cứ kéo chỗ dừng đi thêm một lúc và đọc hóa đơn.' : 'There is one. Move the stop a little longer and read the bill.'; return; }
    if (!hits()) { say.textContent = vi ? 'Có thể lắm. Nhưng trước hết hãy đặt chỗ dừng vào một chỗ đúng giá đã.' : 'That may be. But first put the stop at one place that has this price.'; return; }
    const over = (dear() - gap()) / 2;
    if (job === 1) {
      if (k === 1) finish(vi ? `Đúng. Phần giữa hai cọc tốn ${gap()} mét, còn ${dear() - gap()} mét là đi quá rồi quay lại. Vậy phải ra ngoài đúng ${over} mét, và phía ngoài thì có hai: ${from() - over} và ${to() + over}.` : `Yes. The bit between the posts costs ${gap()} metres, and ${dear() - gap()} metres are for running past and coming back. So the stop is ${over} metres outside, and there are two outsides: ${from() - over} and ${to() + over}.`);
      else say.textContent = vi ? 'Xích chỗ dừng đi một mét xem. Hóa đơn có giữ nguyên không?' : 'Move the stop by one metre. Does the bill stay the same?';
    } else if (k === 2) finish(vi ? 'Đúng. Chỗ nào giữa hai cọc cũng được, kể cả chính hai cái cọc. Dừng ở giữa thì không mất gì.' : 'Yes. Each place between the posts will do, and also the posts. A stop between costs nothing extra.');
    else say.textContent = vi ? 'Đúng là hai cái cọc thì được. Bây giờ hãy thử một chỗ ở giữa.' : 'The two posts will do, that is true. Now try a place between them.';
  }
  const replies = (vi ? ['Không có chỗ nào', 'Có đúng hai chỗ', 'Có nhiều không đếm xuể'] : ['There is none', 'There are exactly two', 'There are more than I can count']).map((t, k) => button(t, () => answer(k)));
  const why = el('div', { class: 'row' },
    button(vi ? 'Tôi thử nhiều chỗ rồi' : 'I have tried so many', () => { say.textContent = vi ? `Bạn đã thử ${seen.size} chỗ. Trên dây còn nhiều chỗ hơn thế, và bà Fenoth có thì giờ.` : `You have tried ${seen.size} place${seen.size === 1 ? '' : 's'}. There are more places than that on the rope, and Fenoth has time.`; }),
    button(vi ? 'Đi quá thì phải quay lại' : 'If you run past, you must come back', () => { say.textContent = vi ? 'Đúng, vì thế chỗ dừng ở ngoài thì đắt hơn. Nhưng còn những chỗ ở giữa?' : 'True, and so a stop outside is dearer. But what about the stops between?'; }),
    button(vi ? 'Mét nào giữa hai cọc cũng phải đi qua ít nhất một lần' : 'Each metre between the posts must be ridden at least once', () => { why.style.display = 'none'; finish(vi ? `Bà Fenoth gật đầu. Dừng ở đâu thì ${gap()} mét ấy cũng nằm trong hóa đơn. Một lý do mà đủ cho mọi chỗ dừng. Bây giờ thì đi quét nhựa.` : `Fenoth nods. Wherever you stop, those ${gap()} metres are on the bill. One reason is enough for all the stops. And now the tar, please.`); }));
  why.style.display = 'none';
  const X = v => 24 + 2.48 * v, Y = c => 312 - .54 * c;
  function draw() {
    const s = +slide.value, a = Math.abs(s - from()), b = Math.abs(to() - s), kids = [el('rect', { width: W, height: H, fill: '#fffdf7' })];
    const label = (x, y, t, fill = INK, size = 15) => el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', fill }, String(t));
    kids.push(el('rect', { x: X(0) - 6, y: 104, width: X(150) - X(0) + 12, height: 12, fill: '#d9c49a', stroke: '#8a7348' }));
    for (let v = 0; v <= 150; v += 10) kids.push(el('line', { x1: X(v), x2: X(v), y1: 104, y2: 116, stroke: INK, 'stroke-width': v % 50 ? 1 : 2 }));
    for (const v of [from(), to()]) kids.push(el('rect', { x: X(v) - 5, y: 68, width: 10, height: 36, rx: 2, fill: '#fff', stroke: INK, 'stroke-width': 1.5 }), label(X(v), 134, v));
    if (a) kids.push(arrow(X(from()), 54, X(s), 54, BLUE, 3.5)); if (b) kids.push(arrow(X(s), 38, X(to()), 38, GREEN, 3.5));
    kids.push(el('path', { d: `M${X(s) - 7} 88 L${X(s) - 9} 104 H${X(s) + 9} L${X(s) + 7} 88 Z`, fill: '#b08a5b', stroke: INK }), el('circle', { cx: X(s), cy: 82, r: 7, fill: RED, stroke: INK }));
    kids.push(label(W / 2, 22, `${a} + ${b} = ${a + b}`, hits() ? RED : INK, 20));
    seen.add(s);
    kids.push(el('line', { x1: X(0), x2: X(150), y1: Y(0), y2: Y(0), stroke: INK, 'stroke-width': 1.5 }), el('line', { x1: X(0), x2: X(150), y1: Y(gap()), y2: Y(gap()), stroke: '#a9a08a', 'stroke-dasharray': '4 5' }), label(X(150) + 8, Y(gap()) - 5, gap(), '#6d6652', 13));
    if (job === 1) kids.push(el('line', { x1: X(0), x2: X(150), y1: Y(dear()), y2: Y(dear()), stroke: RED, 'stroke-dasharray': '4 5' }), label(X(150) + 6, Y(dear()) - 5, dear(), RED, 13));
    for (const v of seen) kids.push(el('circle', { cx: X(v), cy: Y(price(v)), r: 2.6, fill: '#c79a2b' }));
    kids.push(el('circle', { cx: X(s), cy: Y(a + b), r: 5.5, fill: '#c79a2b', stroke: INK, 'stroke-width': 1.4 }));
    svg.replaceChildren(...kids);
    names().forEach((t, i) => { jobs[i].textContent = (done[i] ? '✓ ' : '') + t; jobs[i].setAttribute('aria-pressed', i === job); });
  }
  slide.addEventListener('input', draw);
  const other = button(vi ? 'Hai cọc khác' : 'Two other posts', () => { pair = (pair + 1) % PAIRS.length; seen = new Set(); done = [false, false, false]; slide.value = 20; pick(0); });
  box.append(svg, slide, el('div', { class: 'row' }, ...jobs), say, el('div', { class: 'row' }, ...replies), why, el('div', { class: 'row' }, other));
  pick(0);
});
