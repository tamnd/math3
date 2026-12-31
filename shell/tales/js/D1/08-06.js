Tales.start('coin-rows', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', ORANGE = '#e08a3c', GOLD = '#f2d98d', GREY = '#8a857a';
  const STARTS = [[10], [7, 3], [2, 2, 2, 2, 2], Array(10).fill(1)], ended = new Set();
  let start = 1, way = [STARTS[1]];
  const move = heap => [...heap.filter(row => row > 1).map(row => row - 1), heap.length].sort((a, b) => b - a);
  const sum = heap => heap.join(' + '), same = (a, b) => sum(a) === sum(b);
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Mười đồng xu xếp thành hàng, hàng dài nhất nằm dưới cùng. Bên phải là danh sách các đống đã đi qua.' : 'Ten coins in rows, the longest row at the bottom. On the right is the list of the heaps so far.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2) => el('line', { x1, y1, x2, y2, stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' });
  const names = vi ? ['một hàng 10', '7 + 3', 'năm hàng 2', 'mười hàng 1'] : ['one row of 10', '7 + 3', 'five rows of 2', 'ten rows of 1'];
  const picks = names.map((s, i) => el('button', { type: 'button', onclick: () => { start = i; way = [STARTS[i]]; draw(); } }, s));
  const step = el('button', { type: 'button', onclick: () => { way.push(move(way[way.length - 1])); draw(); } }, vi ? 'Đi một nước' : 'Make one move');
  const back = el('button', { type: 'button', onclick: () => { way = [STARTS[start]]; draw(); } }, vi ? 'Xếp lại từ đầu' : 'Start again');
  function draw() {
    const n = way.length - 1, heap = way[n], old = n ? way[n - 1] : null, rest = n > 0 && same(heap, old), kids = [line(24, 332, 24, 18), line(24, 332, 344, 332)];
    const fresh = old ? heap.indexOf(old.length) : -1;
    heap.forEach((row, i) => { for (let j = 0; j < row; j++) kids.push(el('circle', { cx: 43 + 31 * j, cy: 314 - 31 * i, r: 14, fill: i === fresh ? ORANGE : GOLD, stroke: INK, 'stroke-width': 1.3 })); });
    way.forEach((h, i) => kids.push(el('text', { x: 372, y: 34 + 31 * i, fill: i === n ? INK : GREY, 'font-size': 16, 'font-weight': i === n ? 700 : 400 }, `${i}:  ${sum(h)}`)));
    svg.replaceChildren(...kids);
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(i === start)));
    step.disabled = rest; back.disabled = n === 0;
    if (rest) ended.add(start);
    if (!n) say.textContent = vi ? `Đống xu là ${sum(heap)}. Theo bạn, có lúc nào nó đứng yên không?` : `The heap is ${sum(heap)}. Do you think that it will ever stand still?`;
    else if (!rest) say.textContent = vi ? `Nước đi ${n}: ${old.length === 1 ? 'hàng duy nhất' : `mỗi hàng trong ${old.length} hàng`} mất một đồng xu, và hàng mới có ${old.length} đồng. Đống xu là ${sum(heap)}.` : `Move ${n}: ${old.length === 1 ? 'the only row' : `each of the ${old.length} rows`} gave one coin, and the new row has ${old.length}. The heap is ${sum(heap)}.`;
    else {
      const all = ended.size === 4;
      say.textContent = vi ? `Nước đi ${n} lại cho ${sum(heap)}. Đống xu đứng yên từ nước đi ${n - 1}.` + (all ? ' Cả bốn cách bắt đầu đều dừng ở cùng một đống.' : ' Các đống khác thì sao?')
        : `Move ${n} gives ${sum(heap)} again. The heap has stood still since move ${n - 1}.` + (all ? ' All four starts end in the same heap.' : ' What about the other starts?');
    }
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, step, back)); draw();
});
